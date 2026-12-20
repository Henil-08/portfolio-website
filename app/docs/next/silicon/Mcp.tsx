"use client";

// "Connect your AI to me": the install lines for the site's real MCP server (app/mcp/route.ts),
// and a live console that calls it from the browser. Every tool name and description shown here
// comes back from the server's own tools/list, so this block can never drift from it.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

type Tool = { name: string; description: string; inputSchema?: { properties?: Record<string, unknown> } };

const noop = () => () => {};
const NAME = "henil-gajjar";
let seq = 0;

async function rpc(method: string, params?: Record<string, unknown>) {
  const res = await fetch("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++seq, method, params }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body || body.error) throw new Error(body?.error?.message ?? `HTTP ${res.status}`);
  return body.result;
}

async function timed(method: string, params?: Record<string, unknown>) {
  const t0 = performance.now();
  const result = await rpc(method, params);
  return { result, ms: Math.round(performance.now() - t0) };
}

export default function Mcp() {
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const url = `${origin}/mcp`;
  const [tab, setTab] = useState<"claude" | "cursor" | "curl">("claude");
  const [copied, setCopied] = useState(false);
  const [tools, setTools] = useState<Tool[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [out, setOut] = useState<{ name: string; text: string; ms: number } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [query, setQuery] = useState("verilog");
  const box = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  const snippets = {
    claude: `claude mcp add --transport http ${NAME} \\\n  ${url}`,
    cursor: JSON.stringify({ mcpServers: { [NAME]: { url } } }, null, 2),
    curl: `curl -s ${url} \\\n  -H 'content-type: application/json' \\\n  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
  };

  const list = useCallback(async () => {
    setErr(null);
    setBusy("tools/list");
    try {
      const r = await rpc("tools/list");
      setTools(r.tools as Tool[]);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(null);
    }
  }, []);

  // Ask the server for its tools once the block scrolls into view.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !asked.current) {
        asked.current = true;
        void list();
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [list]);

  async function call(t: Tool) {
    setBusy(t.name);
    setErr(null);
    try {
      const args = t.inputSchema?.properties?.query ? { query } : {};
      const { result, ms } = await timed("tools/call", { name: t.name, arguments: args });
      const text = (result.content as { text: string }[]).map((c) => c.text).join("\n");
      setOut({ name: t.name, text, ms });
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippets[tab]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {}
  }

  return (
    <div className="si-mcp" ref={box}>
      <div className="si-mcp-setup">
        <p className="si-cap">Endpoint</p>
        <p className="si-mcp-url si-mono">{url}</p>
        <div className="si-tabs" role="tablist" aria-label="Client">
          {(
            [
              ["claude", "Claude Code"],
              ["cursor", "Cursor"],
              ["curl", "curl"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`si-tab-${id}`}
              aria-selected={tab === id}
              aria-controls="si-tabpanel"
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="si-code" role="tabpanel" id="si-tabpanel" aria-labelledby={`si-tab-${tab}`}>
          {tab === "cursor" && <p className="si-code-file si-mono">~/.cursor/mcp.json</p>}
          <pre className="si-mono">{snippets[tab]}</pre>
          <button type="button" className="si-copy" onClick={copy}>
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <p className="si-ask">
          Then ask it something like <q>What has Henil built with agents?</q>
        </p>
      </div>

      <div className="si-console">
        <div className="si-console-head">
          <span className="si-mono">tools/list</span>
          <span className={`si-live ${tools ? "is-on" : ""}`}>{tools ? "live" : busy ? "asking" : "idle"}</span>
        </div>
        {err && <p className="si-console-err">The server didn&apos;t answer: {err}</p>}
        {!tools && !err && <p className="si-console-wait si-mono">…</p>}
        {tools && (
          <ul className="si-tools">
            {tools.map((t) => (
              <li key={t.name}>
                <div className="si-tool-top">
                  <span className="si-mono si-tool-name">{t.name}</span>
                  {t.inputSchema?.properties?.query ? (
                    <input
                      className="si-mono si-tool-q"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      aria-label="search_projects query"
                      maxLength={60}
                    />
                  ) : null}
                  <button type="button" className="si-run" onClick={() => call(t)} disabled={!!busy}>
                    {busy === t.name ? "…" : "Run"}
                  </button>
                </div>
                <p className="si-tool-desc">{t.description}</p>
              </li>
            ))}
          </ul>
        )}
        {out && (
          <div className="si-out">
            <p className="si-mono si-out-head">
              tools/call {out.name} · {out.ms} ms
            </p>
            <pre className="si-mono">{out.text}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
