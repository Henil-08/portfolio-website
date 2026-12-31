// Where the nav, the buttons and Ask me's answers lead. The Projects, Experience, Research and
// Contact sections aren't built in Quicksilver yet, so for now each one leads to where that lives
// today. When a section goes up, change its line here to its anchor ("/#projects") and nothing else.
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

export const PROJECTS = `${profile.links.github}?tab=repositories`;
export const EXPERIENCE = profile.links.linkedin;
export const RESEARCH = profile.links.scholar;
export const CONTACT = `mailto:${profile.email}`;

export const nav = [
  { label: "Projects", href: PROJECTS },
  { label: "Experience", href: EXPERIENCE },
  { label: "Research", href: RESEARCH },
  { label: "Contact", href: CONTACT },
];

/** What an answer can point to, by its code (REFS in lib/knowledge.ts). */
export const places: Record<string, { label: string; href: string }> = {
  experience: { label: "Experience", href: EXPERIENCE },
  research: { label: "Research", href: RESEARCH },
  contact: { label: "Email me", href: CONTACT },
  ...Object.fromEntries(projects.filter((p) => p.repo).map((p) => [p.slug, { label: p.short, href: p.repo! }])),
};
