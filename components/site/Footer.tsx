// The footer on the desk: how to reach me, and the three profiles in content/profile.ts.
// Line links only; the one rhodamine thing on a page belongs to the page.
import { StampMark, TextLink } from "@/components/squared";
import { profile } from "@/content/profile";

const LINKS: [string, string][] = [
  ["GitHub", profile.links.github],
  ["LinkedIn", profile.links.linkedin],
  ["Google Scholar", profile.links.scholar],
];

export default function Footer() {
  return (
    <footer className="site-foot">
      <StampMark size={48} ink="patina-deep" />
      <p className="site-foot-mail">
        Write to me at <TextLink href={`mailto:${profile.email}`}>{profile.email}</TextLink>
      </p>
      <ul className="site-foot-links">
        {LINKS.map(([label, href]) => (
          <li key={label}>
            <TextLink href={href}>{label}</TextLink>
          </li>
        ))}
      </ul>
    </footer>
  );
}
