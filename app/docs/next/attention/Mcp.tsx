"use client";

// "Connect your AI to me": the site's MCP server (app/mcp/route.ts), shown live. On mount it sends
// initialize and tools/list to /mcp and lists what comes back; any tool can be run from here, so
// the block shows the real server rather than describing it.
import { useEffect, useState, useSyncExternalStore } from "react";

type ToolInfo = { name: string; description: string; inputSchema?: { properties?: Record<string, unknown> } };
type Server = { name: string; version: string; protocol: string };

const noop = () => () => {};
let rpcId = 0;

async function rpc(method: string, params?: Record<string, unknown>) {
  const t0 = performance.now();
  const res = await fetch("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++rpcId, method, params }),
  });
  const body = await res.json();
  return { status: res.status, ms: Math.round(performance.now() - t0), body };
}

const CLIENTS = ["Claude Code", "Cursor", "curl"] as const;

export default function Mcp() {
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const url = `${origin || "https://<this site>"}/mcp`;
  const [client, setClient] = useState<(typeof CLIENTS)[number]>("Claude Code");
  const [copied, setCopied] = useState(false);
  const [server, setServer] = useState<Server | null>(null);
  const [tools, setTools] = useState<ToolInfo[]>([]);
  const [error, setError] = useState("");
  const [run, setRun] = useState<{ tool: string; status: number; ms: number; text: string } | null>(null);
  const [busy, setBusy] = useState("");
  const [search, setSearch] = useState("agents");

  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const init = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "portfolio-page", version: "1" } });
        const list = await rpc("tools/list");
        if (off) return;
        const r = init.body.result;
        setServer({ name: r.serverInfo.name, version: r.serverInfo.version, protocol: r.protocolVersion });
        setTools(list.body.result.tools);
      } catch {
        if (!off) setError("Could not reach /mcp from this page.");
      }
    })();
    return () => {
      off = true;
    };
  }, []);

  const snippet = {
    "Claude Code": `claude mcp add --transport http henil ${url}`,
    Cursor: `{\n  "mcpServers": {\n    "henil": { "url": "${url}" }\n  }\n}`,
    curl: `curl -s ${url} \\\n  -H 'content-type: application/json' \\\n  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
  }[client];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {}
  };

  const call = async (tool: ToolInfo) => {
    setBusy(tool.name);
    try {
      const args = tool.inputSchema?.properties?.query ? { query: search } : {};
      const r = await rpc("tools/call", { name: tool.name, arguments: args });
      const text = r.body.result?.content?.[0]?.text ?? r.body.error?.message ?? "";
      setRun({ tool: tool.name, status: r.status, ms: r.ms, text });
    } catch {
      setRun({ tool: tool.name, status: 0, ms: 0, text: "Request failed." });
    }
    setBusy("");
  };

  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-8">
      <div className="col-span-12 lg:col-span-5">
        <p className="max-w-[44ch] text-[17px] leading-relaxed">
          This site is also an MCP server. Add it to Claude Code, Cursor or any MCP client, then ask your own AI about my work.
        </p>
        <dl className="mt-6 grid grid-cols-[110px_1fr] gap-y-2 border-t border-[var(--rule)] pt-3 font-mono text-[12px]">
          <dt className="text-[var(--graphite)]">endpoint</dt>
          <dd className="truncate">{url}</dd>
          <dt className="text-[var(--graphite)]">transport</dt>
          <dd>Streamable HTTP, stateless</dd>
          <dt className="text-[var(--graphite)]">server</dt>
          <dd>{server ? `${server.name} ${server.version}` : error ? "unreachable" : "connecting…"}</dd>
          <dt className="text-[var(--graphite)]">protocol</dt>
          <dd>{server?.protocol ?? "…"}</dd>
        </dl>

        <div className="mt-8">
          <div className="flex items-end justify-between border-b border-[var(--ink)]">
            <div role="tablist" aria-label="MCP client" className="flex">
              {CLIENTS.map((c) => (
                <button
                  key={c}
                  role="tab"
                  type="button"
                  aria-selected={client === c}
                  aria-controls="att-mcp-snippet"
                  onClick={() => setClient(c)}
                  className="-mb-px border-b-2 border-transparent px-3 py-2 text-[13px] text-[var(--graphite)] transition-colors aria-selected:border-[var(--ink)] aria-selected:text-[var(--ink)]"
                >
                  {c}
                </button>
              ))}
            </div>
            <button type="button" onClick={copy} className="mb-1.5 border border-[var(--ink)] px-2 py-1 font-mono text-[11px] transition-colors hover:bg-[var(--ink)] hover:text-[var(--paper)]">
              {copied ? "copied" : "copy"}
            </button>
          </div>
          <pre id="att-mcp-snippet" role="tabpanel" className="overflow-x-auto bg-[var(--ink)] p-4 font-mono text-[12.5px] leading-relaxed whitespace-pre text-[var(--paper)]">
            {snippet}
          </pre>
        </div>
      </div>

      <div className="col-span-12 lg:col-span-7">
        <div className="flex items-baseline justify-between border-b border-[var(--ink)] pb-2">
          <h3 className="att-label">tools/list · live</h3>
          <span className="font-mono text-[11px] text-[var(--graphite)]">{tools.length ? `${tools.length} tools` : error || "…"}</span>
        </div>
        <ul>
          {tools.map((t) => {
            const takesQuery = !!t.inputSchema?.properties?.query;
            return (
              <li key={t.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-b border-[var(--rule)] py-3">
                <span className="min-w-0">
                  <span className="block font-mono text-[13px] font-semibold">{t.name}</span>
                  <span className="block text-[13px] leading-snug text-[var(--graphite)]">{t.description}</span>
                  {takesQuery && (
                    <label className="mt-2 flex items-center gap-2 font-mono text-[12px]">
                      <span className="text-[var(--graphite)]">query</span>
                      <input value={search} onChange={(e) => setSearch(e.target.value)} className="w-40 border border-[var(--rule)] bg-[#fbfaf7] px-2 py-1 outline-none focus:border-[var(--ink)]" />
                    </label>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => call(t)}
                  disabled={!!busy}
                  className="border border-[var(--ink)] px-3 py-1.5 font-mono text-[12px] transition-colors hover:bg-[var(--ink)] hover:text-[var(--paper)] disabled:opacity-50"
                >
                  {busy === t.name ? "…" : "run"}
                </button>
              </li>
            );
          })}
        </ul>
        {run && (
          <div className="mt-4 border border-[var(--ink)]">
            <div className="flex items-center justify-between border-b border-[var(--ink)] px-3 py-2 font-mono text-[11px]">
              <span>tools/call · {run.tool}</span>
              <span className="text-[var(--graphite)]">
                {run.status} · {run.ms} ms
              </span>
            </div>
            <pre className="max-h-[320px] overflow-auto p-3 font-mono text-[12px] leading-relaxed whitespace-pre-wrap" aria-live="polite">
              {run.text}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
