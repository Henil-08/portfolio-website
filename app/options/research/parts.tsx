"use client";

// What the options share: the top of the page with the total, the two fields, and the facts of one paper.
import { useEffect, useState } from "react";
import { cited } from "@/components/research/cited";
import type { Work } from "@/components/research/works";
import Back from "@/components/site/Back";
import Loose from "@/components/site/Loose";
import type { Field } from "@/content/publications";

export const FIELDS: Field[] = ["Machine learning", "Electronics"];
export const inField = (works: Work[], f: Field) => works.filter((w) => w.field === f);
const listed = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

/** All my citations, at the top right, always: once the big number has scrolled away, a strip under the
 *  nav has it, with the field you're in ([data-field]) at its left. */
export function Total({ works, scholar }: { works: Work[]; scholar: string }) {
  const [away, setAway] = useState(false);
  const [field, setField] = useState("");
  useEffect(() => {
    const see = () => {
      setAway(scrollY > 190);
      const all = [...document.querySelectorAll<HTMLElement>("[data-field]")];
      setField(all.findLast((e) => e.getBoundingClientRect().top < 125)?.dataset.field ?? "");
    };
    see();
    addEventListener("scroll", see, { passive: true });
    return () => removeEventListener("scroll", see);
  }, []);
  const total = works.reduce((sum, w) => sum + (w.cites ?? 0), 0);
  if (!total) return null;
  return (
    <>
      <a className="rp-total" href={scholar} target="_blank" rel="noopener">
        <b>
          <Loose text={String(total)} />
        </b>
        citations
      </a>
      <div className="rp-strip" data-on={away ? "" : undefined} aria-hidden="true">
        {field ? <Loose text={field} /> : null}
        <a className="pill on" href={scholar} target="_blank" rel="noopener" tabIndex={-1}>
          {cited(total)}
        </a>
      </div>
    </>
  );
}

export function Top({ works, scholar }: { works: Work[]; scholar: string }) {
  return (
    <>
      <Back to="/#research">Back to home</Back>
      <Total works={works} scholar={scholar} />
      <h1>
        <Loose text="Papers and patents" />
      </h1>
    </>
  );
}

/** Its patent, as a label you can't miss, and its citations. */
export const Tags = ({ w }: { w: Work }) =>
  w.patent || w.cites ? (
    <span className="tags">
      {w.patent ? <span className="tag">{w.patent}</span> : null}
      {w.cites ? <span>{cited(w.cites)}</span> : null}
    </span>
  ) : null;

/** Where it was published, and who with. */
export const Where = ({ w }: { w: Work }) => (
  <p className="rp-facts">
    {w.where}.{w.others.length ? <> With {listed(w.others)}.</> : null}
  </p>
);

export const ReadIt = ({ w }: { w: Work }) =>
  w.href ? (
    <a className="pill on" href={w.href} target="_blank" rel="noopener" aria-label={`Read ${w.title}`}>
      Read it
    </a>
  ) : null;

/** One paper in a list: its shape, what it is, and its numbers at the right. */
export const Row = ({ w, on, pick }: { w: Work; on: boolean; pick: () => void }) => (
  <article className="row1" data-on={on ? "" : undefined} onPointerEnter={pick}>
    <i data-shape={w.shape} />
    <div>
      <h3>{w.title}</h3>
      <p>{w.about}</p>
      <Where w={w} />
      <ReadIt w={w} />
    </div>
    <Tags w={w} />
  </article>
);
