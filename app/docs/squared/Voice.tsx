"use client";

// Voice and rules: who speaks, how, and the rules every screen is checked against.
import { Paper, Sticker } from "@/components/squared";
import { DO, DONT, RULES, SAY, VOICES } from "./data";
import { Folio } from "./Parts";

export default function VoiceSheet() {
  return (
    <Paper as="section" id="voice" stock="card" tilt={0.25} className="tm-sheet tm-sec">
      <header className="tm-head">
        <h2 className="tm-h2" data-ledge="Voice">
          <Folio id="voice" />
          Two voices, few words.
        </h2>
        <p className="tm-lede">I write in plain first person. Tuck says a few words in pixels. Neither of us sells anything.</p>
      </header>

      <div className="tm-voices-wrap">
        <table className="tm-tokens tm-voices">
          <thead>
            <tr>
              <th>
                <span className="tm-sr">Voice</span>
              </th>
              <th>Henil</th>
              <th>Tuck</th>
            </tr>
          </thead>
          <tbody>
            {VOICES.map(([k, h, t]) => (
              <tr key={k}>
                <td>{k}</td>
                <td data-label="Henil">{k === "Sounds like" ? <q>{h}</q> : h}</td>
                <td data-label="Tuck">{k === "Sounds like" ? <Sticker tilt={-1}>{t}</Sticker> : t}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="tm-h3">Say it like this</h3>
      <div className="tm-voices-wrap">
        <table className="tm-tokens tm-say">
          <thead>
            <tr>
              <th>Write</th>
              <th>Not</th>
            </tr>
          </thead>
          <tbody>
            {SAY.map(([y, n]) => (
              <tr key={y}>
                <td>{y}</td>
                <td>
                  <s>{n}</s>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="tm-small">The number goes first, with its unit and what it counts. The last row is Tuck: deadpan, never chirpy.</p>

      <h3 className="tm-h3" data-ledge="Rules">
        Rules
      </h3>
      <ol className="tm-rulebook">
        {RULES.map(([t, b], i) => (
          <li key={t}>
            <span className="tm-code">R{String(i + 1).padStart(2, "0")}</span>
            <b>{t}.</b>
            <span>{b}</span>
          </li>
        ))}
      </ol>

      <div className="tm-rules tm-dodont">
        <div className="tm-rule-card">
          <h3>Do</h3>
          <ul>
            {DO.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <div className="tm-rule-card tm-rule-never">
          <h3>Don&apos;t</h3>
          <ul>
            {DONT.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      </div>
    </Paper>
  );
}
