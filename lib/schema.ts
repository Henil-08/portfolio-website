// What the pages say, in schema.org's words, for search engines and AI. Built from content/ only, and
// only about what the page shows. One person, one site: everything points at them by @id.
import type { Work } from "@/components/research/works";
import { education, experience } from "@/content/experience";
import { profile } from "@/content/profile";
import type { Project } from "@/content/projects";
import { at } from "@/lib/site";

const ME = { "@id": at("/#henil") };
const SITE = { "@id": at("/#site") };

const person = {
  "@type": "Person",
  ...ME,
  name: profile.name,
  url: at("/"),
  image: at("/brand/og.jpg"),
  email: `mailto:${profile.email}`,
  jobTitle: profile.role,
  description: `${profile.name} is an ${profile.role} at ${profile.company}, based in ${profile.location}.`,
  worksFor: { "@type": "Organization", name: profile.company },
  address: { "@type": "PostalAddress", addressLocality: "Boston", addressRegion: "MA", addressCountry: "US" },
  alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
  knowsAbout: ["Machine learning", "Large language models", "AI agents", "Retrieval-augmented generation", "Computer vision", "Embedded systems"],
  sameAs: Object.values(profile.links),
};
const site = { "@type": "WebSite", ...SITE, url: at("/"), name: profile.name, inLanguage: "en", publisher: ME };

/** The way from the home page to this one. */
const trail = (...steps: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [[profile.name, "/"] as const, ...steps].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: at(path) })),
});

const paper = (w: Work) => ({
  "@type": w.id === "solar" ? "CreativeWork" : "ScholarlyArticle",
  name: w.title,
  headline: w.title,
  description: w.about,
  author: [ME, ...w.others.map((name) => ({ "@type": "Person", name }))],
  creativeWorkStatus: w.patent && w.id === "solar" ? w.patent : w.href ? "Published" : w.where,
  ...(w.href ? { url: w.href, sameAs: w.href } : {}),
});

export const homeSchema = (works: Work[]) => [
  site,
  { "@type": "ProfilePage", "@id": at("/"), url: at("/"), name: `${profile.name}, ${profile.role}`, isPartOf: SITE, mainEntity: ME },
  person,
  ...works.map(paper),
];

export const experienceSchema = () => [
  site,
  { ...person, hasOccupation: experience.map((r) => ({ "@type": "Occupation", name: `${r.title}, ${r.company}`, description: r.points[0], skills: r.tags.join(", ") })) },
  trail(["Experience", "/experience"]),
];

export const researchSchema = (works: Work[]) => [
  site,
  person,
  { "@type": "CollectionPage", "@id": at("/research"), url: at("/research"), name: `What ${profile.name} has published`, isPartOf: SITE, about: ME, hasPart: works.map(paper) },
  trail(["Research", "/research"]),
];

export const projectSchema = (p: Project) => [
  site,
  person,
  {
    "@type": p.repo ? "SoftwareSourceCode" : "CreativeWork",
    name: p.name,
    alternateName: p.short,
    description: p.line,
    url: at(`/projects/${p.slug}`),
    keywords: p.tags.join(", "),
    creator: ME,
    ...(p.repo ? { codeRepository: p.repo } : {}),
  },
  trail(["Projects", "/#projects"], [p.short, `/projects/${p.slug}`]),
];
