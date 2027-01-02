import "server-only";
// Everything on the site as markdown, built from content/ so it can't say anything the pages don't.
import { getWorks } from "@/components/research/works";
import { education, experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { skills } from "@/content/skills";
import { tools } from "@/content/tools";
import { at } from "@/lib/site";

export async function markdown() {
  const works = await getWorks();
  const list = (all: string[]) => all.map((x) => `- ${x}`).join("\n");
  return `# ${profile.name}

${profile.name} is an ${profile.role} at ${profile.company}, based in ${profile.location}. ${profile.relocation}.

${list([`Website: ${at("/")}`, `Email: ${profile.email}`, `Book a call or write to me: ${at("/#contact")}`, `GitHub: ${profile.links.github}`, `LinkedIn: ${profile.links.linkedin}`, `Google Scholar: ${profile.links.scholar}`])}

## Experience

Full page: ${at("/experience")}

${experience.map((r) => `### ${r.title}, ${r.company}\n\n${r.kind}, ${r.dates}, ${r.place}. ${r.tags.join(", ")}.\n\n${list(r.points)}`).join("\n\n")}

## Education

${list(education.map((e) => `${e.degree}, ${e.school}, ${e.dates}. ${e.detail}`))}

## Projects

${projects.map((p) => `### ${p.name}\n\n${p.line} ${at(`/projects/${p.slug}`)}${p.repo ? `\n\nCode: ${p.repo}` : ""}\n\n${list(p.points)}`).join("\n\n")}

## Research

${list(works.map((w) => [`"${w.title}"`, w.patent, w.where, w.about.replace(/\.$/, ""), w.cites ? `${w.cites} citations` : null, w.href].filter(Boolean).join(". ")))}

## Skills

${list(skills.map((g) => `${g.group}: ${g.items.join(", ")}`))}

## Apps I use every day

${tools.map((a) => a.name).join(", ")}.
`;
}
