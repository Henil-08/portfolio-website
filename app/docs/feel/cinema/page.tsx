import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import Film, { type Panel, type Place } from "./Film";

const pick = (slug: string) => {
  const p = projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`missing project ${slug}`);
  return p;
};

const waters = experience[0];
const project = (slug: string, kicker: string): Panel => {
  const p = pick(slug);
  return {
    kicker,
    name: p.name,
    tagline: p.tagline,
    value: p.headline.value,
    label: p.headline.label,
    specs: (p.specs ?? []).slice(0, 4),
    stack: p.stack.slice(0, 5),
    link: p.links[0],
  };
};

const panels: Panel[] = [
  {
    kicker: "Waters · 2026",
    name: "Migration agents",
    tagline: "Agents for our company-wide SAP S/4HANA migration",
    value: "50h → 11h",
    label: "SQL updates and validation",
    specs: [
      ["Window", "96h"],
      ["SQL workflows", "50+"],
      ["Sub-agents", "Parallel"],
      ["Retries", "Self-healing"],
    ],
    stack: waters.tags.slice(0, 5),
  },
  project("rtl-coverage-agents", "AI for hardware"),
  project("verilog-coder", "Fine-tuning"),
  project("freemoji", "Generative AI"),
  project("appsage", "Full-stack AI"),
];

const short = (d: string) => d.replace(" – Present", " – now");
const byCompany = (name: string) => experience.filter((r) => r.company === name);
const place = (company: string, label = company): Place => {
  const roles = byCompany(company);
  return {
    company: label,
    role: roles[0].title,
    dates: roles.length > 1 ? `${roles.at(-1)!.dates.slice(-4)} – now` : short(roles[0].dates),
  };
};

const places: Place[] = [
  place("Waters Corporation", "Waters"),
  place("Edlight, PBC", "Edlight"),
  place("Impacter AI"),
  place("Northeastern University", "Northeastern"),
  place("Hyperlab Sportech", "Hyperlab"),
];

export default function Page() {
  return (
    <Film
      panels={panels}
      places={places}
      profile={{
        role: profile.role,
        company: profile.company,
        location: profile.location,
        coords: profile.coords,
        email: profile.email,
        lede: profile.oneLiner.split(". ")[1] ?? "",
        links: [
          { label: "GitHub", href: profile.links.github },
          { label: "LinkedIn", href: profile.links.linkedin },
          { label: "Scholar", href: profile.links.scholar },
          { label: "Hugging Face", href: profile.links.huggingface },
          { label: "Résumé", href: profile.resume },
        ],
      }}
    />
  );
}
