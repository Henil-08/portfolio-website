import { Button, CutMark, Paper } from "@/components/squared";
import TuckControls from "@/components/site/TuckControls";
import { profile } from "@/content/profile";

// Home (S01 in the book): the giant cut mark with Tuck on its head, who I am in one line, the idea
// line, and one way in. Work isn't built yet, so the press button goes to the research page.
const company = profile.company.replace(" Corporation", "");
const city = profile.location.split(",")[0];

export default function Home() {
  return (
    <Paper as="section" stock="squared" className="site-sheet home">
      <div className="home-mark">
        <CutMark size={360} title="The mark: Tuck's hood, cut from paper" />
        {/* the top of the hood is a ledge: he lands on his own head */}
        <span className="home-crown" data-ledge="his own head" data-spawn aria-hidden />
      </div>
      <div className="home-copy">
        <p className="site-kick">
          {profile.name} · {profile.role} at {company}, {city}
        </p>
        <h1 className="home-title" data-ledge="the headline">
          {profile.oneLiner}
        </h1>
        <p className="home-idea">My work is putting exact things in messy places. Pipelines over 20M+ records. Models inside a chip test.</p>
        <div className="site-ctas">
          <Button href="/research">Read my research</Button>
        </div>
        <TuckControls />
      </div>
    </Paper>
  );
}
