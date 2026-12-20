"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { publications } from "@/content/research";
import { bibtex } from "./data";

const noop = () => () => {};
const useOrigin = () => useSyncExternalStore(noop, () => window.location.origin, () => "");

function useCopy() {
  const [done, setDone] = useState("");
  const copy = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(key);
      window.setTimeout(() => setDone((d) => (d === key ? "" : d)), 1600);
    } catch {}
  }, []);
  return [done, copy] as const;
}

/* ---------- contents, with the section in view marked ---------- */

export function Toc({ items }: { items: { id: string; n: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav className="mc-toc" aria-label="Contents">
      <p className="mc-toc-h">Contents</p>
      <ol>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "location" : undefined}>
              <span>{i.n}</span>
              {i.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PrintButton() {
  return (
    <button type="button" className="mc-btn" onClick={() => window.print()}>
      Save as PDF
    </button>
  );
}

/* ---------- publications with BibTeX built from research.ts ---------- */

export function Publications() {
  const [open, setOpen] = useState<number | null>(null);
  const [done, copy] = useCopy();
  return (
    <ol className="mc-refs">
      {publications.map((p, i) => {
        const bib = bibtex(i);
        return (
          <li key={p.title} className="mc-ref-item">
            <span className="mc-ref-n">[{i + 1}]</span>
            <div>
              <p className="mc-ref-title">{p.title}.</p>
              <p className="mc-ref-meta">
                <em>{p.venue}</em>, {p.date}.
              </p>
              <div className="mc-ref-actions">
                <button type="button" className="mc-link-btn" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                  {open === i ? "Hide BibTeX" : "BibTeX"}
                </button>
                <button type="button" className="mc-link-btn" onClick={() => copy(`b${i}`, bib)}>
                  {done === `b${i}` ? "Copied" : "Copy BibTeX"}
                </button>
              </div>
              {open === i && <pre className="mc-code mc-bib">{bib}</pre>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- MCP: the live endpoint ---------- */

type ToolInfo = { name: string; description: string; inputSchema?: { properties?: Record<string, unknown> } };
type Init = { protocolVersion: string; serverInfo: { name: string; version: string } };

async function rpc<T>(method: string, params: Record<string, unknown> = {}) {
  const res = await fetch("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const body = (await res.json()) as { result?: T; error?: { message: string } };
  if (!body.result) throw new Error(body.error?.message ?? `HTTP ${res.status}`);
  return body.result;
}

async function timed<T>(fn: () => Promise<T>) {
  const t0 = performance.now();
  try {
    return { value: await fn(), ms: Math.round(performance.now() - t0) };
  } catch (e) {
    return { error: (e as Error).message, ms: Math.round(performance.now() - t0) };
  }
}

export function Mcp() {
  const origin = useOrigin();
  const url = `${origin || ""}/mcp`;
  const [done, copy] = useCopy();
  const [tools, setTools] = useState<ToolInfo[] | null>(null);
  const [init, setInit] = useState<Init | null>(null);
  const [err, setErr] = useState("");
  const [call, setCall] = useState<{ name: string; text: string; ms: number } | null>(null);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    let live = true;
    Promise.all([
      rpc<Init>("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "modelcard", version: "1" } }),
      rpc<{ tools: ToolInfo[] }>("tools/list"),
    ])
      .then(([i, t]) => {
        if (!live) return;
        setInit(i);
        setTools(t.tools);
      })
      .catch((e: Error) => live && setErr(e.message));
    return () => {
      live = false;
    };
  }, []);

  const [query, setQuery] = useState("");
  const run = async (name: string, args: Record<string, string> = {}) => {
    setBusy(name);
    const r = await timed(() => rpc<{ content: { text: string }[] }>("tools/call", { name, arguments: args }));
    const text = "value" in r && r.value ? r.value.content.map((c) => c.text).join("\n") : (r.error ?? "");
    setCall({ name, text, ms: r.ms });
    setBusy("");
  };

  const cc = `claude mcp add --transport http henil ${url}`;
  const json = `{\n  "mcpServers": {\n    "henil": { "url": "${url}" }\n  }\n}`;
  const hasQuery = (t: ToolInfo) => !!t.inputSchema?.properties && "query" in t.inputSchema.properties;

  return (
    <div className="mc-mcp">
      <div className="mc-mcp-cfg">
        <div className="mc-kv">
          <span>Endpoint</span>
          <code>{url}</code>
          <span>Transport</span>
          <code>Streamable HTTP, JSON-RPC 2.0</code>
          <span>Server</span>
          <code>{init ? `${init.serverInfo.name} ${init.serverInfo.version}` : err ? "unreachable" : "…"}</code>
          <span>Protocol</span>
          <code>{init ? init.protocolVersion : "…"}</code>
        </div>
        <p className="mc-label">Claude Code</p>
        <button type="button" className="mc-code mc-copy" onClick={() => copy("cc", cc)} aria-label="Copy the Claude Code command">
          <span className="mc-copy-k">{done === "cc" ? "Copied" : "Copy"}</span>
          <span>$ {cc}</span>
        </button>
        <p className="mc-label">Cursor and other MCP clients</p>
        <button type="button" className="mc-code mc-copy" onClick={() => copy("json", json)} aria-label="Copy the JSON config">
          <span className="mc-copy-k">{done === "json" ? "Copied" : "Copy"}</span>
          <span>{json}</span>
        </button>
      </div>
      <div className="mc-mcp-tools">
        <p className="mc-label">
          tools/list <span className="mc-live" data-ok={tools ? "" : undefined}>{tools ? "live" : err ? "offline" : "loading"}</span>
        </p>
        {tools ? (
          <ul className="mc-tools">
            {tools.map((t) => (
              <li key={t.name}>
                <div className="mc-tool-h">
                  <code>{t.name}</code>
                  {!hasQuery(t) && (
                    <button type="button" className="mc-link-btn" disabled={!!busy} onClick={() => run(t.name)}>
                      {busy === t.name ? "Calling…" : "Call"}
                    </button>
                  )}
                </div>
                <p>{t.description}</p>
                {hasQuery(t) && (
                  <form
                    className="mc-q"
                    onSubmit={(e) => {
                      e.preventDefault();
                      run(t.name, { query });
                    }}
                  >
                    <label className="mc-sr" htmlFor={`q-${t.name}`}>
                      query
                    </label>
                    <input
                      id={`q-${t.name}`}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="query"
                      maxLength={200}
                      autoComplete="off"
                    />
                    <button type="submit" className="mc-link-btn" disabled={!!busy}>
                      {busy === t.name ? "Calling…" : "Call"}
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mc-none">{err || "Asking the server for its tools…"}</p>
        )}
        {call && (
          <div className="mc-out">
            <p className="mc-label">
              tools/call {call.name} · {call.ms} ms
            </p>
            <pre className="mc-code">{call.text}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- cite this page ---------- */

export function CiteSelf({ name }: { name: string }) {
  const origin = useOrigin();
  const [done, copy] = useCopy();
  const key = name.toLowerCase().split(" ").reverse().join("");
  const bib = `@misc{${key},\n  author = {${name}},\n  title = {${name}: model card},\n  howpublished = {\\url{${origin}/docs/next/modelcard}}\n}`;
  return (
    <button type="button" className="mc-code mc-copy" onClick={() => copy("self", bib)} aria-label="Copy citation">
      <span className="mc-copy-k">{done === "self" ? "Copied" : "Copy"}</span>
      <span>{bib}</span>
    </button>
  );
}
