// The making-of journal, for the "How I built this" page and the brand page to be written from later.
// usage: node scripts/journal.mjs [folder of screenshots to keep]
//
// Reads this project's Claude Code sessions on this Mac and writes journal/ (git-ignored, because the
// raw words are private until the owner picks what to publish):
//   journal/log.md     every message he sent, word for word, what came back, and the commits in between
//   journal/refs/      the pictures he attached
//   journal/shots/     screenshots of each round, named by when they were taken
//   journal/raw/       the full sessions, compressed
// Safe to run again at any time: it rebuilds the log and only adds pictures. The log starts where
// Squared (the pixel identity) ended.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { extname, join } from "node:path";
import { gzipSync } from "node:zlib";

const START = Date.parse("2026-12-22T04:39:00Z");
const root = process.cwd();
const from = join(homedir(), ".claude/projects", root.replace(/[^a-zA-Z0-9]/g, "-"));
const out = join(root, "journal");
for (const d of ["refs", "shots", "raw"]) mkdirSync(join(out, d), { recursive: true });
const at = (t) => new Date(t).toLocaleString("sv-SE").slice(0, 16);
const stamp = (t) => at(t).replace(/[-: ]/g, "").replace(/^(\d{8})/, "$1-");

const events = [];
for (const f of readdirSync(from).filter((f) => f.endsWith(".jsonl"))) {
  const path = join(from, f);
  if (statSync(path).mtimeMs < START) continue;
  const text = readFileSync(path, "utf8");
  let used = false;
  let said = null; // the last thing Claude wrote before his next message: the hand-over
  const asked = new Map();
  for (const line of text.split("\n")) {
    if (!line) continue;
    const d = JSON.parse(line);
    const t = Date.parse(d.timestamp ?? "");
    if (!(t >= START) || d.isSidechain || d.isMeta || d.isCompactSummary) continue;
    const parts = typeof d.message?.content === "string" ? [{ type: "text", text: d.message.content }] : (d.message?.content ?? []);
    if (d.type === "assistant") {
      for (const p of parts) {
        if (p.type === "text" && p.text.trim()) said = { t, who: "claude", text: p.text.trim() };
        if (p.type === "tool_use" && p.name === "AskUserQuestion") asked.set(p.id, p.input.questions?.map((q) => q.question) ?? []);
      }
    }
    if (d.type !== "user") continue;
    const answer = parts.find((p) => p.type === "tool_result" && asked.has(p.tool_use_id));
    if (answer) {
      const a = typeof answer.content === "string" ? answer.content : (answer.content ?? []).map((c) => c.text ?? "").join("\n");
      events.push({ t, who: "me", text: a.trim(), kind: "answers" });
      continue;
    }
    if (d.origin?.kind !== "human") continue;
    let words = parts.filter((p) => p.type === "text").map((p) => p.text).join("\n");
    const command = words.match(/<command-name>([\s\S]*?)<\/command-name>/)?.[1];
    if (command) words = `${command} ${words.match(/<command-args>([\s\S]*?)<\/command-args>/)?.[1] ?? ""}`;
    words = words.replace(/<(system-reminder|ide_\w+)>[\s\S]*?<\/\1>/g, "").trim();
    const pics = parts.filter((p) => p.type === "image" && p.source?.data).map((p, i) => {
      const name = `${stamp(t)}-${i + 1}.${p.source.media_type.split("/")[1]}`;
      writeFileSync(join(out, "refs", name), Buffer.from(p.source.data, "base64"));
      return name;
    });
    if (said) events.push(said);
    said = null;
    events.push({ t, who: "me", text: words, pics });
    used = true;
  }
  if (said && used) events.push(said);
  if (used) writeFileSync(join(out, "raw", `${f}.gz`), gzipSync(text));
}

const commits = execFileSync("git", ["log", `--since=${new Date(START).toISOString()}`, "--format=%ct%x09%h%x09%s"], { encoding: "utf8" }).trim().split("\n").filter(Boolean);
for (const c of commits) {
  const [s, hash, title] = c.split("\t");
  events.push({ t: s * 1000, who: "git", text: `${hash} ${title}` });
}

const shots = process.argv[2];
let kept = 0;
if (shots && existsSync(shots))
  for (const f of readdirSync(shots, { recursive: true })) {
    const path = join(shots, String(f));
    if (!/\.(jpe?g|png|webp)$/i.test(path)) continue;
    const to = join(out, "shots", `${stamp(statSync(path).mtimeMs)}-${String(f).replace(/[/\\]/g, "-").replace(extname(path), "")}${extname(path)}`);
    if (existsSync(to)) continue;
    copyFileSync(path, to);
    kept++;
  }

events.sort((a, b) => a.t - b.t);
let n = 0;
const quote = (s) => s.split("\n").map((l) => `> ${l}`).join("\n");
const body = events.map((e) => {
  if (e.who === "git") return `\`${at(e.t)}\` commit ${e.text}`;
  if (e.who === "claude") return `**Claude, ${at(e.t)}**\n\n${e.text}`;
  const title = e.kind ? `## My answers, ${at(e.t)}` : `## Me, message ${++n}, ${at(e.t)}`;
  return `${title}\n\n${quote(e.text || "(pictures only)")}${(e.pics ?? []).map((p) => `\n\n![](refs/${p})`).join("")}`;
});
writeFileSync(join(out, "log.md"), `# The making of Quicksilver\n\nBuilt by scripts/journal.mjs. Private: not in git.\n\n${body.join("\n\n")}\n`);
console.log(`${n} messages, ${commits.length} commits, ${kept} new screenshots`);
