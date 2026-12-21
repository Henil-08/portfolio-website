// The apps open on my Mac every day, as their own icons stuck on a strip of chipboard. Icons are
// the apps' own (public/tools), each with its name under it.
import Image from "next/image";
import { Paper } from "@/components/squared";
import { Heading } from "./Section";

const TOOLS = [
  { name: "VS Code", src: "/tools/vscode.png" },
  { name: "Claude", src: "/tools/claude.png" },
  { name: "Gemini", src: "/tools/gemini.png" },
  { name: "Ardia", src: "/tools/ardia.png" },
  { name: "Notion", src: "/tools/notion.png" },
  { name: "Jira", src: "/tools/jira.svg" },
  { name: "Spotify", src: "/tools/spotify.png" },
];

export default function Tools({ level = 2 }: { level?: number }) {
  return (
    <Paper as="section" stock="chip" className="site-sheet tools" aria-label="Apps I use every day">
      <Heading level={level} className="tools-h">
        Apps I use every day
      </Heading>
      <ul className="tools-row">
        {TOOLS.map((t, i) => (
          <li key={t.name} className="tool" style={{ ["--r" as string]: `${[-3, 2, -1, 3, -2, 1, -3][i]}deg` }}>
            <Image src={t.src} alt="" width={96} height={96} />
            <span>{t.name}</span>
          </li>
        ))}
      </ul>
    </Paper>
  );
}
