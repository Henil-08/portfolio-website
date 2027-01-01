// The /experience page: content/experience.ts said plainly, job by job, newest first. Every number is from
// there and is said once: in `kpis` or in a line, never both. When a fact changes, change it in both files.
type Span = {
  id: string;
  name: string;
  role: string;
  place: string;
  dates: string;
  /** its first month and the one after its last, counted from January 2000 (no end: still there) */
  from: number;
  to?: number;
};
export type Job = Span & { kpis: [value: string, label: string][]; did: string[]; with: string };
export type School = Span & { gpa: string; courses: string[]; taught?: string[]; also?: string };

const m = (year: number, month: number) => (year - 2000) * 12 + month - 1;

export const jobs: Job[] = [
  {
    id: "waters",
    name: "Waters",
    role: "AI/ML Software Engineer",
    place: "Milford, MA",
    dates: "January 2026 to now",
    from: m(2026, 1),
    kpis: [
      ["11h", "to update and check the SQL for our move to SAP S/4HANA. It used to take 50."],
      ["5+ days", "saved on every new customer that agents set up"],
      ["50+", "SQL workflows running side by side"],
    ],
    did: [
      "I built the agents behind the company's move to SAP S/4HANA.",
      "I built the workflow that sets up new customers, with MCP servers I wrote for SAP.",
      "When a SQL workflow fails, an agent finds the error and runs it again.",
      "Business users now edit the database safely by themselves. Before, they waited on a ticket.",
      "I made the SQL behind our live dashboards faster. It runs over more than 20 million business records.",
      "I mentored our ML and AI interns.",
    ],
    with: "LangGraph, Claude, MCP, SAP and SQL",
  },
  {
    id: "waters-intern",
    name: "Waters",
    role: "GenAI and ML Intern",
    place: "Milford, MA",
    dates: "June to August 2025",
    from: m(2025, 6),
    to: m(2025, 9),
    kpis: [
      ["2K+", "test samples generated with Claude"],
      ["Half", "the time our experts needed to review"],
      ["400K+", "chunks of text behind the search"],
    ],
    did: [
      "I built the tests for an AI search engine: RAGAS scores, and an LLM as the judge. They run by themselves.",
      "The samples cover three kinds of questions.",
      "I connected the search to its documents, which scaled our resources 2.5 times across teams.",
    ],
    with: "RAGAS, AWS Bedrock, OpenSearch and S3",
  },
  {
    id: "edlight",
    name: "Edlight",
    role: "Machine Learning Intern",
    place: "Ventnor City, NJ",
    dates: "September to December 2024",
    from: m(2024, 9),
    to: m(2025, 1),
    kpis: [
      ["180ms", "or less until it starts to answer, 95% of the time"],
      ["32.5%", "fewer hallucinations, from better search"],
      ["80%", "less waiting on the multi-modal API"],
    ],
    did: [
      "I built a chatbot out of several agents, with guardrails. It streams its answers.",
      "It picks how to answer: SQL for the curriculum, search for resources, or straight away.",
      "One of its agents turns a plain question into SQL and reads from several tables.",
      "Its answers stay 13.4% closer to the source than before.",
      "The API takes over 30,000 requests a month.",
    ],
    with: "LangGraph, FastAPI, AWS Lambda, PostgreSQL and ChromaDB",
  },
  {
    id: "hyperlab",
    name: "Hyperlab",
    role: "Founding ML Engineer",
    place: "Gandhinagar, India",
    dates: "January 2022 to August 2023",
    from: m(2022, 1),
    to: m(2023, 9),
    kpis: [
      ["50K+", "downloads of the app we launched"],
      ["20K+", "people using it every day"],
      ["$100K", "raised through Shark Tank and angel investors"],
    ],
    did: [
      "I trained a neural network that runs on the iPhone itself, with a 95% true positive rate.",
      "I trained an LSTM across four NVIDIA GPUs at once, and put it on AWS.",
      "I built the pipelines for over 10 TB of athlete data.",
      "I made the queries behind our dashboards twice as fast, from 1.5 seconds to 750 milliseconds.",
    ],
    with: "PyTorch, Ray, AWS Glue, Spark, Kinesis and CoreML",
  },
];

export const schools: School[] = [
  {
    id: "northeastern",
    name: "Northeastern University",
    role: "MS in Data Science",
    place: "Boston, MA",
    dates: "September 2023 to December 2025",
    from: m(2023, 9),
    to: m(2026, 1),
    gpa: "4.0",
    courses: ["Machine Learning Operations", "Natural Language Processing", "Large Language Models"],
    taught: ["Data Modeling", "ML and Data Mining II", "Artificial Intelligence"],
  },
  {
    id: "nirma",
    name: "Nirma University",
    role: "B.Tech in Electronics and Communication",
    place: "Ahmedabad, India",
    dates: "June 2019 to May 2023",
    from: m(2019, 6),
    to: m(2023, 6),
    gpa: "3.9",
    also: "I captained our student team's solar electric car.",
    courses: ["VLSI Design", "Computer Architecture", "Embedded Systems", "Analog Circuits"],
  },
];
