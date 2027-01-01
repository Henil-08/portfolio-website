import Back from "@/components/site/Back";
import Loose from "@/components/site/Loose";
import type { Work } from "@/components/research/works";

const listed = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

/** The top of the page, the same in every option. */
export function Top({ works, scholar }: { works: Work[]; scholar: string }) {
  const total = works.reduce((sum, w) => sum + (w.cites ?? 0), 0);
  return (
    <>
      <Back to="/#research">Back to home</Back>
      <h1>
        <Loose text="Papers and patents" />
      </h1>
      <p className="rp-sum">
        Six papers and two patents{total ? `, cited ${total} times by OpenAlex’s count` : ""}.{" "}
        <a href={scholar} target="_blank" rel="noopener">
          See me on Google Scholar
        </a>
      </p>
    </>
  );
}

/** Where it was published, who with, and the way to read it. */
export const Facts = ({ w, cites = true }: { w: Work; cites?: boolean }) => (
  <>
    <p className="rp-facts">
      {w.where}.{w.others.length ? <> With {listed(w.others)}.</> : null}
    </p>
    {w.href || (cites && w.cites) ? (
      <div className="rp-end">
        {w.href ? (
          <a className="pill on" href={w.href} target="_blank" rel="noopener">
            Read it
          </a>
        ) : null}
        {cites && w.cites ? <span>{w.cites === 1 ? "Cited once" : `Cited ${w.cites} times`}</span> : null}
      </div>
    ) : null}
  </>
);
