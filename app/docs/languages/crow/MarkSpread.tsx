"use client";

import Crow from "./Crow";
import Wordmark, { Avatar, MarkSymbol } from "./Mark";
import { Page, Perch, type SpreadProps } from "./Spreads";

export function MarkSpread({ folio }: SpreadProps) {
  return (
    <>
      <Page side="l" ground="bone" folio={folio} scroll>
        <h2 className="cw-h2">
          <Perch>The mark</Perch>
        </h2>
        <p className="cw-body">
          My name in full, set in Gloock and cut to outlines. The i has no dot. Rook took it, and he&apos;s standing on the l holding it. That dot is the only brass in the logo.
        </p>
        <div className="cw-markhero">
          <Wordmark className="cw-markprimary" />
          <span className="cw-markcap">Primary. Name and crow, always together at large sizes.</span>
        </div>
        <div className="cw-markrow">
          <figure>
            <Wordmark crow={false} className="cw-marksecondary" />
            <figcaption>Secondary. Rook is out; the dot is back, still brass.</figcaption>
          </figure>
          <figure>
            <MarkSymbol className="cw-marksymbol" />
            <figcaption>Symbol. Rook with the dot.</figcaption>
          </figure>
          <figure>
            <div className="cw-avatars">
              <Avatar size={112} />
              <Avatar size={64} ground="var(--cw-roost)" />
              <Avatar size={36} ground="var(--cw-sky)" />
            </div>
            <figcaption>Avatar. Head, beak, dot. Reads at 36px.</figcaption>
          </figure>
        </div>
      </Page>
      <Page side="r" ground="sky" folio={folio + 1} scroll>
        <h3 className="cw-h3">On every ground</h3>
        <div className="cw-grounds">
          <div className="g-persimmon">
            <Wordmark />
          </div>
          <div className="g-roost">
            <Wordmark ink="var(--cw-bone)" />
          </div>
          <div className="g-bone">
            <Wordmark />
          </div>
        </div>
        <p className="cw-cap">On Roost the name turns Bone. Rook stays ink; his eye and the sheen carry him.</p>
        <h3 className="cw-h3">Please don&apos;t</h3>
        <div className="cw-donts">
          <figure>
            <div className="cw-dontart">
              <Wordmark crow={false} dot="ink" />
            </div>
            <figcaption>Put the dot back in ink. It&apos;s his.</figcaption>
          </figure>
          <figure>
            <div className="cw-dontart">
              <p className="cw-badword">henil</p>
            </div>
            <figcaption>Lowercase, first name only, or any other face.</figcaption>
          </figure>
          <figure>
            <div className="cw-dontart">
              <Crow expr="pleased" />
              <svg className="cw-hat" viewBox="0 0 40 40" aria-hidden>
                <path d="M8 36 L20 2 L32 36 Z" />
                <circle cx={20} cy={4} r={4} />
              </svg>
            </div>
            <figcaption>Dress him up. No hats, no laptops, no costumes.</figcaption>
          </figure>
          <figure>
            <div className="cw-dontart">
              <Crow expr={{ lid: 0, tilt: 0, low: 0, head: -8, jaw: 0, px: 0, py: 0, ruff: 0, eye: 2.2 }} />
              <span className="cw-blush" />
            </div>
            <figcaption>Make him cute. Big eyes and blush turn him into someone else.</figcaption>
          </figure>
        </div>
      </Page>
    </>
  );
}
