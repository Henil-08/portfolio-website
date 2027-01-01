// Everything in content/experience.ts, said plainly, job by job. Every number is from there and is said
// once: in `kpis` or in a line, never both. The teaching line is from the "Latest" résumé. When one
// layout is picked, this moves into content/.
import { type Job, jobs, schools } from "../experience/jobs";

export type Full = Job & { kpis: [value: string, label: string][]; did: string[]; with?: string; courses?: string[]; taught?: string[] };

const more: Record<string, Pick<Full, "kpis" | "did" | "with" | "courses" | "taught">> = {
  waters: {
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
  "waters-intern": {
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
  edlight: {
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
  hyperlab: {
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
  northeastern: {
    kpis: [["4.0", "GPA, out of 4.0"]],
    did: ["I studied MLOps, LLMOps and natural language processing.", "I was a teaching assistant for Data Modeling, ML and Data Mining II, and Artificial Intelligence."],
    courses: ["Machine Learning Operations", "Natural Language Processing", "Large Language Models"],
    taught: ["Data Modeling", "ML and Data Mining II", "Artificial Intelligence"],
  },
  nirma: {
    kpis: [["3.9", "GPA, out of 4.0"]],
    did: ["I studied chip design, computer architecture, embedded systems and analog circuits.", "I captained our student team's solar electric car."],
    courses: ["VLSI Design", "Computer Architecture", "Embedded Systems", "Analog Circuits"],
  },
};
const fill = (j: Job): Full => ({ ...j, ...more[j.id] });

export const work = jobs.map(fill);
export const study = schools.map(fill);
/** Newest first. A school sits at the time it ended, just under the job that came after it. */
export const both = [work[0], work[1], work[2], study[0], work[3], study[1]];
