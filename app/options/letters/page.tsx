import Loose from "@/components/site/Loose";
import Wave from "./Wave";
import "./letters.css";

const TEXT = "AI/ML Software Engineer at Waters";

/** Slide across the letters: how they jumped, how they glide now, and a new way. */
export default function Page() {
  return (
    <div className="lt">
      <section className="lt-jump">
        <p>Before: they jump</p>
        <h2>
          <Loose text={TEXT} />
        </h2>
      </section>
      <section>
        <p>A. The glide you approved in December, live again</p>
        <h2>
          <Loose text={TEXT} />
        </h2>
      </section>
      <section>
        <p>B. New: letters swell under your pointer and go back to their own shape</p>
        <h2>
          <Wave text={TEXT} />
        </h2>
      </section>
    </div>
  );
}
