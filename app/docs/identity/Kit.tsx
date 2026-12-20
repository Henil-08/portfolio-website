// The same eight artboards for every route, so the routes compare like for like.
import { Tag } from "./marks";

type Props = {
  logo: React.ReactNode;
  word: React.ReactNode;
  icons: React.ReactNode;
  palette: string[];
  type: React.ReactNode;
  card: React.ReactNode;
  banner: React.ReactNode;
  resume: React.ReactNode;
};

export default function Kit({ logo, word, icons, palette, type, card, banner, resume }: Props) {
  return (
    <section className="kit">
      <div className="kit-a">
        <figure className="tile tile-logo">
          {logo}
          <Tag>Mark</Tag>
        </figure>
        <figure className="tile tile-word">
          {word}
          <Tag>Wordmark</Tag>
        </figure>
      </div>
      <div className="kit-b">
        <figure className="tile">
          {icons}
          <Tag>App icon · avatar</Tag>
        </figure>
        <figure className="tile">
          <div className="swatches">
            {palette.map((c) => (
              <span key={c} style={{ background: c }} title={c} />
            ))}
          </div>
          <Tag>Colour</Tag>
        </figure>
        <figure className="tile">
          {type}
          <Tag>Type</Tag>
        </figure>
      </div>
      <div className="kit-c">
        <figure className="tile tile-card">
          {card}
          <Tag>Project card</Tag>
        </figure>
        <figure className="tile tile-resume">
          {resume}
          <Tag>Résumé header</Tag>
        </figure>
      </div>
      <figure className="tile tile-banner">
        {banner}
        <Tag>LinkedIn banner · 1584 × 396 · circle marks where the profile photo sits</Tag>
      </figure>
    </section>
  );
}
