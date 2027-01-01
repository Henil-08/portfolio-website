// The jobs and schools in content/experience.ts, said in short. Every fact and number is from there.
// When one option is picked, this moves into content/.
export type Job = {
  id: string;
  name: string;
  role: string;
  place: string;
  dates: string;
  /** the year it started, and its months, counted from January 2000 (no end: still there) */
  year: number;
  from: number;
  to?: number;
  /** what came out of it: a number, and what it's the number of */
  result?: [string, string];
  /** the first line tells the same thing as `result` */
  lines: string[];
  school?: true;
};
const m = (year: number, month: number) => (year - 2000) * 12 + month - 1;

export const jobs: Job[] = [
  {
    id: "waters",
    name: "Waters",
    role: "AI/ML Software Engineer",
    place: "Milford, MA",
    dates: "January 2026 to now",
    year: 2026,
    from: m(2026, 1),
    result: ["11h", "to update and check the SQL for our move to SAP S/4HANA. It used to take 50."],
    lines: [
      "I built the agents for our move to SAP S/4HANA. Updating and checking the SQL took 50 hours, now it takes 11.",
      "Agents set up new customers, which saves over 5 days on each one.",
      "More than 50 SQL workflows run side by side. When one fails, an agent finds the error and runs it again.",
      "Business users edit the database safely by themselves, without waiting on a ticket.",
    ],
  },
  {
    id: "waters-intern",
    name: "Waters",
    role: "GenAI and ML Intern",
    place: "Milford, MA",
    dates: "June to August 2025",
    year: 2025,
    from: m(2025, 6),
    to: m(2025, 9),
    result: ["2K+", "test samples, generated with Claude. Our experts needed half the time to review."],
    lines: [
      "I generated over 2,000 test samples with Claude, and our experts needed half the time to review.",
      "I automated the testing of an AI search engine, with an LLM as the judge.",
      "I connected its search to over 400,000 chunks of text.",
    ],
  },
  {
    id: "edlight",
    name: "Edlight",
    role: "Machine Learning Intern",
    place: "Ventnor City, NJ",
    dates: "September to December 2024",
    year: 2024,
    from: m(2024, 9),
    to: m(2025, 1),
    result: ["180ms", "or less until the chatbot I built starts to answer, 95% of the time."],
    lines: [
      "I built a chatbot out of several agents. 95% of the time it starts to answer within 180 milliseconds.",
      "It picks how to answer: SQL for the curriculum, search for resources, or straight away.",
      "Better search cut its hallucinations by 32.5%.",
      "I made the multi-modal API 80% faster, at over 30,000 requests a month.",
    ],
  },
  {
    id: "hyperlab",
    name: "Hyperlab",
    role: "Founding ML Engineer",
    place: "Gandhinagar, India",
    dates: "January 2022 to August 2023",
    year: 2022,
    from: m(2022, 1),
    to: m(2023, 9),
    result: ["50K+", "downloads of the app we launched. Over 20,000 people used it every day."],
    lines: [
      "We launched an app with over 50,000 downloads. Over 20,000 people used it every day.",
      "We raised $100K through Shark Tank and angel investors.",
      "I trained a neural network that runs on the iPhone itself, with a 95% true positive rate.",
      "I built the pipelines for over 10 TB of athlete data.",
    ],
  },
];

export const schools: Job[] = [
  {
    id: "northeastern",
    name: "Northeastern",
    role: "MS in Data Science",
    place: "Boston, MA",
    dates: "September 2023 to December 2025",
    year: 2023,
    from: m(2023, 9),
    to: m(2026, 1),
    lines: ["GPA 4.0 out of 4.0.", "MLOps, LLMOps, natural language processing, data mining and reinforcement learning."],
    school: true,
  },
  {
    id: "nirma",
    name: "Nirma",
    role: "B.Tech in Electronics and Communication",
    place: "Ahmedabad, India",
    dates: "June 2019 to May 2023",
    year: 2019,
    from: m(2019, 6),
    to: m(2023, 6),
    lines: ["GPA 3.9 out of 4.0.", "Chip design, computer architecture, embedded systems and analog circuits."],
    school: true,
  },
];

export const all = [...jobs, ...schools].sort((a, b) => b.from - a.from);
