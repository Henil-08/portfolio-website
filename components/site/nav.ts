// The site is one page. Its sections, in order: each is an index tab in the nav and a row in the
// hero's "What's below". The mark is the home tab and goes back to the top.
export const SECTIONS = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "research", label: "Research" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

/** Where each section is: "#projects" on the page itself, "/#projects" from anywhere else, or a
 * blueprint's frame in the book. */
export type SectionLinks = Record<SectionId | "top", string>;

export const linksFrom = (base: "" | "/"): SectionLinks => ({
  top: `${base}#top`,
  projects: `${base}#projects`,
  experience: `${base}#experience`,
  research: `${base}#research`,
  contact: `${base}#contact`,
});
