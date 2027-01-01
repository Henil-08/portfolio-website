// Where the nav, the buttons and Ask me's answers lead. The Research and Contact sections
// aren't built in Quicksilver yet, so for now each one leads to where that lives today. When one goes
// up, change its line here to its address, as Projects has, and nothing else.
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

export const PROJECTS = "/#projects";
export const EXPERIENCE = "/experience";
export const RESEARCH = profile.links.scholar;
export const CONTACT = `mailto:${profile.email}`;

export const nav = [
  { label: "Experience", href: EXPERIENCE },
  { label: "Projects", href: PROJECTS },
  { label: "Research", href: RESEARCH },
  { label: "Contact", href: CONTACT },
];

/** What an answer can point to, by its code (REFS in lib/knowledge.ts). */
export const places: Record<string, { label: string; href: string }> = {
  experience: { label: "Experience", href: EXPERIENCE },
  research: { label: "Research", href: RESEARCH },
  contact: { label: "Email me", href: CONTACT },
  ...Object.fromEntries(projects.map((p) => [p.slug, { label: p.short, href: `/projects/${p.slug}` }])),
};
