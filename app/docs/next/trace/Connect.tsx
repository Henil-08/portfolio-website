"use client";

// "Connect your AI to me": the MCP server at /mcp (app/mcp/route.ts), shown as it is. The tool list
// and the outputs below come from the live server when you press the buttons, not from this file.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SectionHead, wrap } from "./Sections";

const noop = () => () => {};
const useOrigin = () =>
  useSyncExternalStore(
    noop,
    () => window.location.origin,
    () => "",
  );

type Tool = { name: string; description: string };
type Call = { tool: string; ms: number; text: string } | null;

async function rpc(method: string, params?: Record<string, unknown>) {
  const t = performance.now();
  const res = await fetch("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const body = await res.json();
  return { body, ms: Math.round(performance.now() - t) };
}

export default function Connect() {
  const origin = useOrigin();
  const url = `${origin || "https://this-site"}/mcp`;
  const [tab, setTab] = useState<"claude" | "cursor" | "curl">("claude");
  const [tools, setTools] = useState<Tool[] | null>(null);
  const [listMs, setListMs] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [call, setCall] = useState<Call>(null);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);

  const snippets = {
    claude: `claude mcp add --transport http henil ${url}`,
    cursor: JSON.stringify({ mcpServers: { henil: { url } } }, null, 2),
    curl: `curl -X POST ${url} \\\n  -H 'content-type: application/json' \\\n  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
  };
  const where = { claude: "Terminal", cursor: "~/.cursor/mcp.json", curl: "Terminal" };

  const list = async () => {
    setBusy("tools/list");
    setErr("");
    try {
      const { body, ms } = await rpc("tools/list");
      if (body.error) throw new Error(body.error.message);
      setTools(body.result.tools);
      setListMs(ms);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(null);
    }
  };

  const run = async (name: string) => {
    setBusy(name);
    setErr("");
    try {
      const args = name === "search_projects" ? { query: "agents" } : {};
      const { body, ms } = await rpc("tools/call", { name, arguments: args });
      if (body.error) throw new Error(body.error.message);
      setCall({
        tool: name === "search_projects" ? `search_projects { query: "agents" }` : name,
        ms,
        text: body.result.content[0]?.text ?? "",
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Request failed");
    } finally {
      setBusy(null);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippets[tab]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {}
  };

  const MAX = 900;

  // ask the live server for its tools once, when the section comes into view
  const sec = useRef<HTMLElement>(null);
  const asked = useRef(false);
  const listRef = useRef(list);
  useEffect(() => {
    listRef.current = list;
  });
  useEffect(() => {
    const el = sec.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting) && !asked.current) {
          asked.current = true;
          io.disconnect();
          void listRef.current();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="mcp" ref={sec} className={`${wrap} scroll-mt-16 pt-24 md:pt-32`}>
      <SectionHead
        n="05"
        label="MCP"
        title="Connect your AI to me"
        aside="streamable http · json-rpc"
        deck="This site runs an MCP server. Add it to Claude Code, Cursor or any MCP client and ask your own assistant about me."
      />

      <div className="mt-12 grid grid-cols-12 gap-y-10 lg:gap-x-8">
        {/* install */}
        <div className="col-span-12 lg:col-span-6">
          <p className="label">Endpoint</p>
          <p className="mono mt-2 break-all text-[17px]">{url}</p>

          <div className="mt-8 flex gap-1 border-b hair" role="tablist" aria-label="Client">
            {(
              [
                ["claude", "Claude Code"],
                ["cursor", "Cursor"],
                ["curl", "curl"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={`-mb-px border-b-2 px-3 py-2.5 text-[14px] transition-colors ${tab === k ? "border-[var(--ink)] text-[var(--ink)]" : "border-transparent text-[var(--mute)] hover:text-[var(--ink)]"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="relative mt-4 border hair bg-[var(--ink)] p-5 text-[#ecebe5]" role="tabpanel">
            <div className="mb-3 flex items-center justify-between">
              <span className="mono text-[11px] uppercase tracking-[0.06em] text-[#a9a79f]">{where[tab]}</span>
              <button type="button" onClick={copy} className="mono text-[11.5px] text-[#d8d6cf] hover:text-white">
                {copied ? "copied" : "copy"}
              </button>
            </div>
            <pre className="mono overflow-x-auto whitespace-pre text-[13px] leading-[20px]">{snippets[tab]}</pre>
          </div>
          <p className="ink2 mt-6 max-w-[520px] text-[15px]">Then try asking it what I built with agents, or what I did at Waters.</p>
        </div>

        {/* live */}
        <div className="col-span-12 lg:col-span-6">
          <div className="flex items-center justify-between">
            <p className="label">Live server</p>
            <button type="button" onClick={list} disabled={!!busy} className="btn btn-line h-9 px-4 text-[13.5px]">
              {busy === "tools/list" ? "Asking…" : tools ? "Ask again" : "Send tools/list"}
            </button>
          </div>
          <div className="mt-4 border-t hair" aria-live="polite">
            {!tools ? (
              <p className="mono py-5 text-[12.5px] text-[var(--mute)]">Press the button to ask the real server which tools it has.</p>
            ) : (
              <>
                <p className="mono py-3 text-[11.5px] text-[var(--mute)]">
                  {tools.length} tools · answered in {listMs} ms
                </p>
                <ul>
                  {tools.map((t) => (
                    <li key={t.name} className="rise grid grid-cols-[1fr_auto] items-start gap-x-4 border-t hair2 py-3.5">
                      <div className="min-w-0">
                        <p className="mono text-[13.5px]">{t.name}</p>
                        <p className="ink2 mt-1 text-[14px] leading-[1.45]">{t.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => run(t.name)}
                        disabled={!!busy}
                        className="mono mt-0.5 rounded-full border hair px-3 py-1 text-[12px] hover:border-[var(--live)] hover:text-[var(--live)]"
                      >
                        {busy === t.name ? "…" : "call"}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {err ? <p className="mono py-3 text-[12.5px] text-[#b3261e]">{err}</p> : null}
          </div>
          {call ? (
            <div className="rise mt-4 border hair bg-[var(--sheet)]">
              <div className="flex items-center justify-between border-b hair2 px-4 py-2.5">
                <span className="mono truncate text-[12px]">{call.tool}</span>
                <span className="mono shrink-0 text-[11.5px] text-[var(--mute)]">{call.ms} ms</span>
              </div>
              <pre className="mono scrollbox max-h-[260px] overflow-auto whitespace-pre-wrap px-4 py-3 text-[12px] leading-[18px] text-[var(--ink2)]">
                {call.text.length > MAX ? `${call.text.slice(0, MAX)}\n… ${call.text.length - MAX} more characters` : call.text}
              </pre>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
