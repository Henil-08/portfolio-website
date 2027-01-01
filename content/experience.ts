// Work and education, from my two résumés. Bullets follow the "Latest" résumé; education adds the
// B.Tech from the DV+ML one. Dates are "Mon YYYY – Mon YYYY" or "… – Present" (the timeline parses them).

export type Role = {
  company: string;
  title: string;
  place: string;
  dates: string;
  kind: "Full time" | "Internship" | "Founding team";
  tags: string[];
  points: string[];
};

export const experience: Role[] = [
  {
    company: "Waters Corporation",
    title: "Software Engineer, AI/ML",
    place: "Milford, MA",
    dates: "Jan 2026 – Present",
    kind: "Full time",
    tags: ["LangGraph", "Claude", "MCP", "SAP", "SQL"],
    points: [
      "Built an agentic framework for the company-wide S/4HANA migration, cutting SQL updates and validation from 50h to 11h in a 96h window",
      "Developed an agentic onboarding workflow (LangGraph, Claude) with custom SAP MCPs, saving 5+ days per customer (500+ days a year)",
      "Designed a parallel sub-agent architecture with self-healing retries (automatic error detection and reruns) across 50+ SQL workflows",
      "Deployed MCP servers that let business users safely edit database entries, replacing engineering ticket queues in the website migration",
      "Optimized SQL pipelines over 20M+ B2B records (via SAP HAC) for real-time validation dashboards; mentored 3+ ML/AI interns",
    ],
  },
  {
    company: "Waters Corporation",
    title: "GenAI and ML Intern",
    place: "Milford, MA",
    dates: "Jun 2025 – Aug 2025",
    kind: "Internship",
    tags: ["RAGAS", "LLM-as-a-Judge", "AWS Bedrock", "OpenSearch"],
    points: [
      "Implemented an LLM evaluation framework for an AI search engine, automating multi-dimensional RAGAS and LLM-as-a-Judge testing",
      "Generated 2K+ synthetic test samples with Claude via AWS Bedrock across 3 query types, cutting SME review time by 50%",
      "Integrated retrieval pipelines (OpenSearch + S3) over 400K+ chunks, scaling resources 2.5x across teams",
    ],
  },
  {
    company: "Edlight, PBC",
    title: "Machine Learning Intern",
    place: "Ventnor City, NJ",
    dates: "Sep 2024 – Dec 2024",
    kind: "Internship",
    tags: ["LangGraph", "FastAPI", "AWS Lambda", "PostgreSQL", "ChromaDB"],
    points: [
      "Delivered a multi-agent chatbot with guardrails using LangGraph and FastAPI, with streaming REST endpoints on AWS Lambda",
      "Reached 180ms p95 TTFT with dynamic agent routing: SQL for curriculum, RAG for resources, direct answers for general questions",
      "Built a SQL agent with custom tools that fetches data from multiple PostgreSQL tables from natural-language questions",
      "Improved ChromaDB retrieval with CRAG and hybrid search: faithfulness +13.4%, hallucinations -32.5%",
      "Cut multi-modal API latency by 80% with queuing and threading while sustaining 30K+ monthly requests",
    ],
  },
  {
    company: "Hyperlab Sportech",
    title: "Founding ML Engineer",
    place: "Gandhinagar, India",
    dates: "Jan 2022 – Aug 2023",
    kind: "Founding team",
    tags: ["PyTorch", "Ray", "AWS Glue", "Spark", "CoreML"],
    points: [
      "Launched an ML-driven app with 50K+ downloads and 20K+ DAU; secured $100K funding via Shark Tank and angel investors",
      "Built ETL pipelines with AWS Glue, Spark and Kinesis over 10TB+ of athlete performance data",
      "Cut SQL query latency 2x (1.5s to 750ms) for athlete performance insights behind Tableau dashboards",
      "Ran multi-GPU distributed training of an LSTM with Ray on 4 NVIDIA GPUs, containerized and deployed on AWS EC2",
      "Trained a custom CNN (PyTorch, SageMaker) to a 0.95 true-positive rate, deployed on-device to iOS via CoreML",
    ],
  },
];

export const education = [
  {
    school: "Northeastern University",
    degree: "MS, Data Science",
    place: "Boston, MA",
    grade: "4.0/4.0",
    detail: "GPA 4.0/4.0",
    dates: "Sep 2023 – Dec 2025",
    courses: ["MLOps", "Natural Language Processing", "LLMOps"],
    assistant: ["Data Modeling", "ML and Data Mining II", "Artificial Intelligence (RL)"],
  },
  {
    school: "Nirma University",
    degree: "B.Tech, Electronics and Communication Engineering",
    place: "Ahmedabad, India",
    grade: "3.9/4.0",
    detail: "GPA 3.9/4.0",
    dates: "Jun 2019 – May 2023",
    courses: ["VLSI Design", "Computer Architecture", "Embedded Systems", "Analog Circuits"],
  },
];
