// The story, in short. Facts are from content/ (experience, intro, publications, projects) and the
// teaching assistant line of the "Latest" résumé. `photo` says which picture would go there; `ask` is
// what only he can tell. Nothing in between is made up.
export type Chapter = {
  id: string;
  /** for the list of years */
  year: string;
  title: string;
  text: string;
  more?: string;
  photo: string;
  video?: { src: string; poster: string; alt: string };
  ask?: string;
};

export const chapters: Chapter[] = [
  {
    id: "nirma",
    year: "2019",
    title: "I started with electronics",
    text: "I joined Nirma University in Ahmedabad to study electronics and communication.",
    photo: "You at Nirma in the first year",
  },
  {
    id: "car",
    year: "The car",
    title: "A car got me into machine learning",
    text: "I captained our student team's solar electric car. It had to see a track of cones and steer by itself, and that's how I found machine learning.",
    photo: "The car and the team",
    video: { src: "/projects/solar-vehicle/cones.mp4", poster: "/projects/solar-vehicle/cones.jpg", alt: "The detector boxing cones on the test track" },
    ask: "Which year did you join the team?",
  },
  {
    id: "hyperlab",
    year: "2022",
    title: "I became a founding ML engineer",
    text: "I joined Hyperlab while I was still at Nirma. Our sports app got over 50,000 downloads and made it onto Shark Tank India.",
    photo: "Hyperlab, or Shark Tank",
  },
  {
    id: "boston",
    year: "2023",
    title: "I moved to Boston to go further",
    text: "I came for a master's in data science at Northeastern, and finished it with a 4.0.",
    photo: "First days in Boston",
  },
  {
    id: "ta",
    year: "TA",
    title: "I taught, and did research",
    text: "I was a teaching assistant for data modeling, data mining, and artificial intelligence. My research went into making RAG answer faster.",
    photo: "A class you taught, or a research poster",
    ask: "When was this, and which other research projects belong here?",
  },
  {
    id: "edlight",
    year: "2024",
    title: "My first internship in the US",
    text: "At Edlight I built a chatbot out of several agents. 95% of the time it starts to answer within 180 milliseconds.",
    photo: "Edlight, or your desk then",
  },
  {
    id: "intern",
    year: "2025",
    title: "A lot of interviews later, Waters",
    text: "I spent the summer there as a GenAI and ML intern, testing an AI search engine.",
    photo: "First day at Waters",
    ask: "How many interviews was it, and do you want the companies named?",
  },
];

export const now = {
  title: "AI/ML Software Engineer, since January 2026",
  lines: [
    "I built the agents for our move to SAP S/4HANA. Updating and checking the SQL took 50 hours, now it takes 11.",
    "Agents set up new customers, which saves over 5 days on each one.",
  ],
};
