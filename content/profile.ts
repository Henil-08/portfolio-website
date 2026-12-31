// Who I am, in facts. Sources: my two résumés (Latest, and DV+ML) and my publications list.
// Nothing here is typed from memory: if it isn't on one of those, it doesn't go on the site.
// Never add the phone number.

export const profile = {
  name: "Henil Gajjar",
  short: "Henil",
  /** Written the way I want it read; the résumés say "Software Engineer, AI/ML". */
  role: "AI/ML Software Engineer",
  company: "Waters Corporation",
  location: "Boston, MA",
  relocation: "Open to relocation",
  email: "henil.gajjar2102@gmail.com",
  links: {
    github: "https://github.com/Henil-08",
    linkedin: "https://www.linkedin.com/in/henilgajjar/",
    scholar: "https://scholar.google.com/citations?user=RdSGiWYAAAAJ&hl=en",
  },
  /** The pitch, in one line. Copy, not a claim. */
  oneLiner: "I build AI that works in the real world.",
};

/**
 * The timeline's chapters (index tabs). Places and years only, from the résumés' dates:
 * Nirma (Jun 2019 – May 2023), Hyperlab (Jan 2022 – Aug 2023), Northeastern (Sep 2023 – Dec 2025),
 * Waters (Jun 2025 – now).
 */
export const chapters = [
  { lap: 1, place: "Ahmedabad", years: "2019 to 2023", title: "B.Tech in Electronics and Communication at Nirma" },
  { lap: 2, place: "Hyperlab", years: "2022 to 2023", title: "Founding ML engineer" },
  { lap: 3, place: "Boston", years: "2023 to 2025", title: "MS in Data Science at Northeastern" },
  { lap: 4, place: "Waters", years: "2025 to now", title: "Software engineer, AI/ML" },
] as const;
