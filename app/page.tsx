import { Button, Paper, PunchNumber } from "@/components/squared";
import TuckControls from "@/components/site/TuckControls";
import { profile, stats } from "@/content/profile";

// Home (S01). My name is the headline and Tuck stands on it. Role, company and city are set apart
// by layout and spacing, never by separator characters. Three numbers from the résumés back it up.
// Work isn't built yet, so the one press button goes to the research page.
const proof = stats.slice(0, 3);

export default function Home() {
  return (
    <Paper as="section" stock="squared" className="site-sheet home">
      <header className="home-id">
        <h1 className="home-name" data-ledge="his name" data-spawn>
          {profile.name}
        </h1>
        <p className="home-role">{profile.role}</p>
        <ul className="home-meta" aria-label="Where">
          <li>{profile.company}</li>
          <li>{profile.location}</li>
        </ul>
      </header>

      <div className="home-pitch">
        <p className="home-line">{profile.oneLiner}</p>
        <p className="home-idea">My work is putting exact things in messy places. Pipelines over 20M+ records. Models inside a chip test.</p>
        <div className="site-ctas">
          <Button href="/research">Read my research</Button>
        </div>
      </div>

      <ul className="home-proof" aria-label="A few numbers from my work">
        {proof.map((s) => (
          <li key={s.label}>
            <Paper stock="sticker" className="home-proof-card" data-ledge={s.label}>
              <PunchNumber value={s.value} cell={9} />
              <span className="home-proof-label">{s.label}</span>
            </Paper>
          </li>
        ))}
      </ul>

      <TuckControls />
    </Paper>
  );
}
