import "server-only";
// What the Ask field may answer from: content/*.ts and nothing else. The free Groq tier takes 8,000
// tokens a minute, so a question gets a short index of everything plus the full detail of only the
// few projects, jobs and papers it's about (picked by the words they share).
import { education, experience } from "@/content/experience";
import { papers, patents } from "@/content/publications";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { skills } from "@/content/skills";

/** Places on the page an answer can point to. */
export const REFS = new Set<string>([...projects.map((p) => p.slug), "experience", "research", "contact"]);

const STOP = new Set("a an and are as at be been by can could did do does for from had has have he her his how i in is it its me my of on or our she so that the their them they this to us was we were what when where which who why will with work worked you your about tell any know use used using henil experience project projects".split(" "));
const words = (s: string) => new Set((s.toLowerCase().match(/[a-z0-9+#]{2,}/g) ?? []).filter((w) => !STOP.has(w)).map((w) => (w.length > 4 ? w.replace(/(ing|es|s)$/, "") : w)));

const INDEX = [
  `Name: ${profile.name}. Role: ${profile.role} at ${profile.company}. Based in ${profile.location}. ${profile.relocation}. Email: ${profile.email}.`,
  "Story: studied electronics at Nirma in Ahmedabad, India, and captained the student team's autonomous electric car, which is how machine learning came in. Founding ML engineer at Hyperlab in Gandhinagar; its sports app was on Shark Tank India. Moved to Boston in 2023 for the master's, interned at Edlight and Waters, stayed at Waters.",
  `Jobs:\n${experience.map((r) => `- ${r.title}, ${r.company} (${r.kind}, ${r.dates}, ${r.place}): ${r.tags.join(", ")}`).join("\n")}`,
  `Education:\n${education.map((e) => `- ${e.degree}, ${e.school}, ${e.dates}, ${e.detail}${e.assistant ? `. Teaching assistant there for ${e.assistant.join(", ")}` : ""}`).join("\n")}`,
  `Skills: ${skills.map((g) => `${g.group}: ${g.items.join(", ")}`).join(". ")}.`,
  `Projects, separate from the jobs, each with its REFS code in brackets:\n${projects.map((p) => `- ${p.name} [${p.slug}]. ${p.line} ${p.tags.join(", ")}`).join("\n")}`,
  `Published papers (${papers.filter((p) => p.status === "Published").length}): ${papers.filter((p) => p.status === "Published").map((p) => `"${p.title}" (${p.venue}, ${p.date})`).join("; ")}. Not published yet: ${papers.filter((p) => p.status !== "Published").map((p) => `"${p.title}" (${p.status.toLowerCase()}, ${p.venue})`).join("; ")}. Patents (${patents.length}): ${patents.map((p) => `"${p.title}" (${p.office}, ${p.status ?? p.date})`).join("; ")}.`,
].join("\n\n");

const DETAILS = [
  ...projects.map((p) => ({
    key: words(`${p.slug} ${p.name} ${p.short} ${p.line} ${p.tags.join(" ")} ${p.points.join(" ")}`),
    text: `Project ${p.name} [${p.slug}], not part of any job:\n${p.headline ? `- ${p.headline.value} ${p.headline.label}\n` : ""}${p.points.map((x) => `- ${x}`).join("\n")}`,
  })),
  ...experience.map((r) => ({
    key: words(`${r.company} ${r.title} ${r.tags.join(" ")} ${r.points.join(" ")}`),
    text: `Job, ${r.title} at ${r.company} (${r.dates}):\n${r.points.map((x) => `- ${x}`).join("\n")}`,
  })),
];

// a word that's in nearly every entry says little about which one is meant
const weight = (w: string) => 1 / (1 + DETAILS.filter((d) => d.key.has(w)).length);

/** The facts to answer `question` from. */
export function factsFor(question: string, most = 3) {
  const q = [...words(question)];
  const hits = DETAILS.map((d) => ({ d, n: q.reduce((a, w) => a + (d.key.has(w) ? weight(w) : 0), 0) }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, most);
  return hits.length ? `${INDEX}\n\nIn detail:\n${hits.map((h) => h.d.text).join("\n\n")}` : INDEX;
}
