"use client";

// Tuck's own spot on the recruiters' card, right of its tabs. He lives there on a loop: says hi,
// wanders to the tabs and knocks on them, yawns, sits, peeks over the card's edge and jumps.
// Click him and he reacts; while Ask me is working on an answer he thinks (`thinking`). While he's on screen the loose Tuck steps out (html[data-hero]).
// Reduced motion: he stands still and only answers clicks.
import { useEffect, useRef, useState } from "react";
import { Sprite, reduced } from "@/components/squared";

const SCALE = 3;
const BODY = 26 * SCALE; // the sprite's width on screen
const PX_S = 46; // walking speed, the same as the loose Tuck's at this scale

type Beat = { anim: string; dur?: number; to?: number; say?: string; flip?: boolean };

// `to` is where he walks, 0 = by the tabs, 1 = the card's right edge. He faces left when flip is set.
const SCRIPT: Beat[] = [
  { anim: "idle", dur: 1400, flip: true },
  { anim: "wave", dur: 2000, say: "Hi!", flip: true },
  { anim: "walk", to: 0, flip: true },
  { anim: "knock", dur: 1700, say: "Knock knock.", flip: true },
  { anim: "idle", dur: 900, flip: true },
  { anim: "walk", to: 0.55 },
  { anim: "yawn", dur: 1600 },
  { anim: "sit", dur: 3000 },
  { anim: "think", dur: 2000 },
  { anim: "walk", to: 1 },
  { anim: "peek", dur: 2200 },
  { anim: "celebrate", dur: 1100, flip: true },
];

const POKES = ["Hey!", "Boop.", "That tickles.", "Hi again!", "Hiring?"];

// where he stands during beat k: where the last walk at or before it took him
const posAt = (k: number) => {
  for (let j = 0; j < SCRIPT.length; j++) {
    const b = SCRIPT[(((k - j) % SCRIPT.length) + SCRIPT.length) % SCRIPT.length];
    if (b.to !== undefined) return b.to;
  }
  return 1;
};

export default function HeroTuck({ thinking = false }: { thinking?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0); // how far he can walk, in px
  const [still, setStill] = useState(false);
  const [i, setI] = useState(0);
  const [from, setFrom] = useState<number | null>(null); // where a click stopped him, 0..1
  const [poke, setPoke] = useState<string | null>(null);
  const pokes = useRef(0);

  // measure the room beside the tabs, and tell the loose Tuck to step out while this one is seen
  useEffect(() => {
    const el = stage.current!;
    const ro = new ResizeObserver(() => {
      setStill(reduced());
      setRoom(Math.max(0, el.clientWidth - BODY));
    });
    ro.observe(el);
    const root = document.documentElement;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? root.setAttribute("data-hero", "") : root.removeAttribute("data-hero")), {
      rootMargin: "-10% 0px -10% 0px",
    });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      root.removeAttribute("data-hero");
    };
  }, []);

  const beat = SCRIPT[i];
  const walking = !still && !poke && beat.to !== undefined;
  const start = from ?? posAt(i - 1);
  const move = walking ? Math.max(300, (Math.abs(beat.to! - start) * room * 1000) / PX_S) : 0;
  const x = poke && from !== null ? from : walking ? beat.to! : still ? 1 : posAt(i);

  // play the script: each beat waits out its time, a walk waits until he gets there
  useEffect(() => {
    const hold = thinking && !walking; // he finishes his walk first
    if (still || poke || hold || !room) return;
    const t = setTimeout(
      () => {
        setFrom(null);
        setI((n) => (n + 1) % SCRIPT.length);
      },
      walking ? move : (beat.dur ?? 1000),
    );
    return () => clearTimeout(t);
  }, [i, poke, room, still, walking, move, beat.dur, thinking]);

  useEffect(() => {
    if (!poke) return;
    const t = setTimeout(() => setPoke(null), 1400);
    return () => clearTimeout(t);
  }, [poke]);

  const onPoke = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (poke) return;
    // he stops where he is
    if (room) {
      const now = e.currentTarget.getBoundingClientRect().left - stage.current!.getBoundingClientRect().left;
      setFrom(Math.min(1, Math.max(0, now / room)));
    }
    setPoke(POKES[pokes.current++ % POKES.length]);
  };

  const busy = thinking && !walking && !poke;
  const anim = busy ? "think" : still ? (poke ? "wave" : "idle") : poke ? "celebrate" : beat.anim;
  const say = poke ?? (still || busy ? null : beat.say);
  const steps = Math.max(1, Math.round(((move / 1000) * PX_S) / SCALE));

  return (
    <div className="ht" ref={stage}>
      <button
        type="button"
        className="ht-tuck"
        aria-label="Tuck, say hi"
        onClick={onPoke}
        data-beat={poke ? "poke" : anim}
        style={{
          translate: `${Math.round(x * room)}px 0`,
          transition: walking ? `translate ${Math.round(move)}ms steps(${steps})` : "none",
        }}
      >
        <span className="ht-say" data-on={say ? "1" : "0"} aria-live="polite">
          {say ?? ""}
        </span>
        <Sprite key={anim} anim={anim} scale={SCALE} flip={still ? true : !!beat.flip} />
      </button>
    </div>
  );
}
