// The story in seven moments, for versions J, K and L. Facts are from content/ and the teaching
// assistant line of the "Latest" résumé; "a lot of interviews" is from him. Nothing is made up.
export type Moment = {
  id: string;
  year: string;
  /** L: a sentence with its key word in metal, so the word is never in the rest of it */
  before: string;
  word: string;
  after: string;
  /** J and K: a heading and a line */
  title: string;
  text: string;
  /** the picture, until he sends his: a word set big, on silver or on night */
  stand: string;
  night?: true;
  /** L: jobs on the full timeline it leads to */
  more?: [id: string, label: string][];
  video?: { src: string; poster: string; alt: string };
};

export const moments: Moment[] = [
  {
    id: "nirma",
    year: "2019",
    before: "In 2019 I started studying",
    word: "electronics",
    after: "That was at Nirma University in Ahmedabad.",
    title: "I started with electronics",
    text: "I went to Nirma University in Ahmedabad to study electronics and communication.",
    stand: "Nirma",
  },
  {
    id: "car",
    year: "At Nirma",
    before: "There I captained our student team's solar",
    word: "car",
    after: "It had to see the track and steer by itself. That's how I found machine learning.",
    title: "A car got me into machine learning",
    text: "I captained our student team's solar electric car. It had to see the track and steer by itself.",
    stand: "Car",
    video: { src: "/projects/solar-vehicle/cones.mp4", poster: "/projects/solar-vehicle/cones.jpg", alt: "The detector boxing cones on the test track" },
  },
  {
    id: "hyperlab",
    year: "2022",
    before: "Still a student, I became the founding ML engineer at",
    word: "Hyperlab",
    after: "Our sports app passed 50,000 downloads and got onto Shark Tank India.",
    title: "I became a founding ML engineer",
    text: "I joined Hyperlab while still a student. Our sports app passed 50,000 downloads and got onto Shark Tank India.",
    stand: "Hyperlab",
    more: [["hyperlab", "What I did at Hyperlab"]],
    night: true,
  },
  {
    id: "boston",
    year: "2023",
    before: "I wanted to go deeper, so in 2023 I moved to",
    word: "Boston",
    after: "I did my master's in data science at Northeastern.",
    title: "I moved to Boston to go deeper",
    text: "I came for a master's in data science at Northeastern.",
    stand: "Boston",
  },
  {
    id: "research",
    year: "At Northeastern",
    before: "I was a teaching assistant for three courses, and did",
    word: "research",
    after: "It was about making RAG answer faster.",
    title: "I taught, and did research",
    text: "I was a teaching assistant for three courses. My research was on making RAG answer faster.",
    stand: "Research",
    night: true,
  },
  {
    id: "interviews",
    year: "2024 and 2025",
    before: "Then came a lot of",
    word: "interviews",
    after: "I interned at Edlight, and the summer after that at Waters.",
    title: "A lot of interviews, two internships",
    text: "First at Edlight, and the summer after that at Waters.",
    stand: "Hired",
    more: [
      ["edlight", "What I did at Edlight"],
      ["waters-intern", "What I did at Waters"],
    ],
  },
];

/** Where everything is, in detail. */
export const FULL = "/experience";

export const today = {
  before: "And since January 2026 I'm full time at",
  word: "Waters",
  after: "I'm an AI/ML software engineer there, and I build agents.",
};

/** The same story told in sentences that lead into each other, for U. Still only what's in content/,
 *  what he said and what hyperlab.life says; his own full telling replaces it. */
export const told: { id: string; say: string; tab?: string }[] = [
  { id: "start", say: "I started with electronics.", tab: "2019" },
  { id: "car", say: "I captained the team that made this car." },
  { id: "steer", say: "Our solar car had to steer by itself." },
  { id: "found", say: "That's how I found machine learning." },
  { id: "startup", say: "Still a student, I joined Hyperlab as its founding ML engineer.", tab: "2022" },
  { id: "laser", say: "We made a laser that trains athletes, and it went to Shark Tank." },
  { id: "boston", say: "I wanted to go deeper, so I moved to Boston.", tab: "2023" },
  { id: "taught", say: "I taught, and I did research." },
  { id: "interviews", say: "Then came a lot of interviews.", tab: "2024" },
  { id: "interned", say: "Two of them turned into internships." },
  { id: "now", say: "Now I build agents at", tab: "2026" },
];
