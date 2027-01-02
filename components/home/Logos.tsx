// GitHub, LinkedIn and Google Scholar as round buttons that open to their name. The names are short, and about as
// long as each other (.lg in home.css).
import { profile } from "@/content/profile";

const LOGOS = [
  {
    name: "GitHub",
    href: profile.links.github,
    d: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  },
  {
    name: "LinkedIn",
    href: profile.links.linkedin,
    d: "M2.2 8.1h4.5v14.6H2.2zM4.45.9a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM9.6 8.1h4.3v2h.06c.6-1.13 2.06-2.32 4.24-2.32 4.54 0 5.4 2.98 5.4 6.86v8.06h-4.5v-7.14c0-1.7-.03-3.9-2.38-3.9-2.37 0-2.73 1.86-2.73 3.78v7.26H9.6z",
  },
  {
    name: "Google Scholar",
    short: "Scholar",
    href: profile.links.scholar,
    d: "M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z",
  },
];

export default function Logos({ repos }: { repos?: number }) {
  return (
    <ul>
      {LOGOS.map((l) => (
        <li key={l.name}>
          <a className="lg" href={l.href} target="_blank" rel="noopener" aria-label={l.name}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={l.d} />
            </svg>
            <span>{l.name === "GitHub" && repos ? `${repos} repos` : (l.short ?? l.name)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
