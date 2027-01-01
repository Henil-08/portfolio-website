// Every project on my two résumés, including the ones commented out of the .tex, in the order I'd
// show them. Facts come from the résumés and the projects' own repos; the coverage agent's 10/10
// is my number for the 4-bit adder run. Images are copied from each repo into public/projects/.

/** A picture, or with `video` a silent loop that has the picture as its first frame.
 *  With `bg` it is shown whole, on that colour, instead of filling the slot. */
export type Shot = { src: string; alt: string; w: number; h: number; video?: string; bg?: string };

export type Project = {
  slug: string;
  /** A stand-in until the project has its own logo and colours (docs/ROADMAP.md): two letters on one colour. */
  logo: { text: string; bg: string; fg: string };
  /** From the repo: its first and last commits, and how many people committed. */
  commits?: { began: string; latest?: string; people: number };
  /** Only I can write these three. Until I do, visitors don't see them; on localhost a grey box marks the place. */
  why?: string;
  role?: string;
  timeline?: [when: string, what: string][];
  name: string;
  /** For the tabs. */
  short: string;
  /** One plain line. */
  line: string;
  headline?: { value: string; label: string };
  /** The two or three results in the boxes: what it is, in a few words. The first one leads. */
  kpis: [value: string, label: string][];
  tags: string[];
  points: string[];
  specs: [string, string][];
  repo?: string;
  links: { label: string; href: string }[];
  shots?: Shot[];
  /** emoji-style shots sit on the paper as a grid instead of a framed screenshot */
  shotStyle?: "screen" | "sticker";
};

export const projects: Project[] = [
  {
    slug: "coverage-agent",
    logo: { text: "Cv", bg: "#0f6b5f", fg: "#d9fff4" },
    commits: { began: "October 2026", people: 1 },
    name: "AI Agent for Coverage-Guided Hardware Verification",
    short: "Coverage agent",
    line: "LLM agents that test SystemVerilog designs until coverage is closed.",
    headline: { value: "10/10", label: "planted bugs caught" },
    kpis: [
      ["10/10", "planted bugs caught"],
      ["4", "kinds of coverage: functional, toggle, branch and expression"],
    ],
    tags: ["SystemVerilog", "Verilator", "LangGraph", "MCP", "React"],
    points: [
      "Built agents that run the verification flow on RTL: read the spec, plan, write the testbench and assertions, then generate tests for whatever is still uncovered",
      "Collected functional, toggle, branch and expression coverage from Verilator and triaged every failure",
      "Checked the tests with mutation testing: on the 4-bit adder they caught all 10 planted bugs",
      "Exposed simulation, sessions and mutation scoring as MCP tools, so Claude Code can drive the whole flow",
      "Any agent can run on Groq, Claude, OpenAI or a local model, and every step streams live into a React UI",
    ],
    specs: [
      ["Bugs caught", "10 of 10"],
      ["Simulator", "Verilator"],
      ["Coverage", "functional, toggle, branch, expression"],
      ["Testbench", "SystemVerilog or UVM"],
    ],
    repo: "https://github.com/Henil-08/rtl-coverage-agents",
    links: [],
    shots: [
      { src: "/projects/coverage-agent/session.jpg", alt: "A live session: the agents' steps, coverage rings and the log", w: 1600, h: 1066 },
      { src: "/projects/coverage-agent/waves.jpg", alt: "Waveforms of the design next to the reference model", w: 1600, h: 1066 },
      { src: "/projects/coverage-agent/design.jpg", alt: "A design's spec sheet with the run settings", w: 1600, h: 1066 },
    ],
  },
  {
    slug: "shopping-copilot",
    logo: { text: "Sh", bg: "#ffc7dc", fg: "#7a0f3a" },
    commits: { began: "November 2024", latest: "January 2026", people: 7 },
    name: "Personal Shopping Copilot",
    short: "Shopping copilot",
    line: "A shopping chatbot with four LLMs behind it.",
    headline: { value: "20K", label: "queries a second" },
    kpis: [
      ["20K", "queries a second"],
      ["250ms", "p95 to the first token"],
      ["0.87", "answer relevancy"],
    ],
    tags: ["LangGraph", "FAISS", "BigQuery", "FastAPI", "Redis", "Cloud Run"],
    points: [
      "Built a multi-agent RAG chatbot on 4 LLMs with LangGraph, Guardrails, FAISS and BigQuery",
      "Evaluated it with DeepEval (correctness 0.81, answer relevancy 0.87), served from FastAPI on Google Cloud Run at 20k queries a second",
      "Tracked experiments in MLflow and traces in LangSmith, and fed human feedback back into the model",
      "Added layered Redis caching for 3x faster answers under 6x load: 1.5s p95 end to end, 250ms p95 to the first token",
    ],
    specs: [
      ["LLMs", "4"],
      ["Correctness", "0.81"],
      ["Answer relevancy", "0.87"],
      ["p95 first token", "250ms"],
    ],
    repo: "https://github.com/eCom-dev5/verta-chatbot",
    links: [],
    shots: [{ src: "/projects/shopping-copilot/architecture.jpg", alt: "Architecture: data ingestion, the chatbot API, evaluation, deployment and monitoring", w: 1341, h: 1400 }],
  },
  {
    slug: "appsage",
    logo: { text: "As", bg: "#f26a1b", fg: "#ffffff" },
    commits: { began: "July 2024", latest: "September 2025", people: 1 },
    name: "Privacy-First AI Resume Analyzer",
    short: "AppSageAI",
    line: "Checks your résumé against a job post, and keeps your data encrypted.",
    headline: { value: "<1s", label: "p99 to the first token" },
    kpis: [
      ["20K+", "chats a day"],
      ["600+", "daily users"],
      ["<1s", "p99 to the first token"],
    ],
    tags: ["Gemini", "RAG", "FAISS", "TypeScript", "FastAPI", "Firebase"],
    points: [
      "Connected Gemini 2.5 Pro on Vertex AI to a RAG pipeline (FAISS and Hugging Face embeddings) handling 20K+ chats a day",
      "Built the full stack in TypeScript and FastAPI, with SSE streaming, JWT auth and CI/CD to Cloud Run",
      "Encrypted user data with AES-256 and rotating keys in Firebase, GDPR compliant, while keeping p99 time to first token under 1s for 600+ daily users",
    ],
    specs: [
      ["Chats a day", "20K+"],
      ["Daily users", "600+"],
      ["p99 first token", "under 1s"],
      ["Encryption", "AES-256"],
    ],
    repo: "https://github.com/Henil-08/AppSageAI",
    links: [{ label: "Live app", href: "https://appsageai-frontend-964026407675.us-central1.run.app/" }],
    shots: [
      { src: "/projects/appsage/home.jpg", alt: "AppSageAI's start page", w: 1352, h: 848 },
      { src: "/projects/appsage/architecture.jpg", alt: "AppSageAI's architecture on Google Cloud", w: 1600, h: 986 },
    ],
  },
  {
    slug: "freemoji",
    logo: { text: "Fm", bg: "#25d366", fg: "#06351a" },
    commits: { began: "January 2025", latest: "October 2025", people: 1 },
    name: "Freemoji",
    short: "Freemoji",
    line: "Apple's Genmoji, for WhatsApp.",
    headline: { value: "+40%", label: "inference speed" },
    kpis: [
      ["1,646", "emojis it learned from"],
      ["+40%", "inference speed"],
    ],
    tags: ["Flux.1", "LoRA", "DeepSpeed", "vLLM", "MLX"],
    points: [
      "Fine-tuned Flux.1-dev on 1,646 WhatsApp emojis with LoRA and DeepSpeed ZeRO-2 on 2 A100 GPUs, down to a loss of 0.245",
      "Added Prompt Assist (2-shot prompting with Llama 3.3) to clean up what people type before it reaches the model",
      "Made inference 40% faster with vLLM/MLX, Diffusers/Mflux and Int8 quantization, behind a Streamlit app",
    ],
    specs: [
      ["Training emojis", "1,646"],
      ["GPUs", "2× A100"],
      ["Final loss", "0.245"],
      ["Inference speed", "+40%"],
    ],
    repo: "https://github.com/Henil-08/freemoji",
    links: [
      {
        label: "Medium",
        href: "https://medium.com/@henilgajjar08/freemoji-genmoji-for-whatsapp-23bed688dd99?source=friends_link&sk=4c1727669343c5e2705050b08548b7f3",
      },
    ],
    shotStyle: "sticker",
    shots: [
      { src: "/projects/freemoji/squirrel-holding-an-iphone.png", alt: "A squirrel holding an iPhone", w: 360, h: 360 },
      { src: "/projects/freemoji/teddy-bear-in-a-suit.png", alt: "A teddy bear in a suit", w: 360, h: 360 },
      { src: "/projects/freemoji/dinosaur-on-the-beach.png", alt: "A dinosaur on the beach", w: 360, h: 360 },
      { src: "/projects/freemoji/man-riding-motorbike.png", alt: "A man riding a motorbike", w: 360, h: 360 },
      { src: "/projects/freemoji/yellow-duck-in-bathtub.png", alt: "A yellow duck in a bathtub", w: 360, h: 360 },
      { src: "/projects/freemoji/eiffel-tower-in-desert.png", alt: "The Eiffel Tower in a desert", w: 360, h: 360 },
    ],
  },
  {
    slug: "gpt-from-scratch",
    logo: { text: "Gp", bg: "#17181b", fg: "#f4f4f5" },
    commits: { began: "March 2026", people: 1 },
    name: "GPT from Scratch",
    short: "GPT from scratch",
    line: "A Transformer I wrote myself in PyTorch, trained to translate.",
    headline: { value: "38.5", label: "BLEU" },
    kpis: [
      ["38.5", "BLEU, English to Italian"],
      ["2", "ways to decode: beam search and greedy"],
    ],
    tags: ["PyTorch", "Transformers", "WandB", "AWS EC2", "Streamlit"],
    points: [
      "Wrote a sequence-to-sequence Transformer in PyTorch: multi-head self-attention, causal masking and positional embeddings",
      "Trained it on the Opus Books bilingual dataset on an A100, tracked in WandB, reaching 38.5 BLEU",
      "Added beam search and greedy decoding for inference",
      "Deployed it on an AWS EC2 GPU instance behind a Streamlit app",
    ],
    specs: [
      ["BLEU", "38.5"],
      ["Dataset", "Opus Books"],
      ["GPU", "A100"],
      ["Decoding", "beam and greedy"],
    ],
    repo: "https://github.com/Henil-08/GPT-from-scratch",
    links: [],
  },
  {
    slug: "api-anomaly",
    logo: { text: "An", bg: "#e5484d", fg: "#ffffff" },
    commits: { began: "March 2026", people: 1 },
    name: "API Traffic Anomaly Detection",
    short: "API anomaly detection",
    line: "Finds latency spikes in API traffic, with retraining every week.",
    headline: { value: "0.94", label: "ROC-AUC" },
    kpis: [
      ["0.94", "ROC-AUC"],
      ["50M+", "log lines a day"],
      ["40%", "less prep time"],
    ],
    tags: ["PyTorch", "LSTM", "SQL", "Airflow", "MLflow"],
    points: [
      "Built a time-series anomaly detector with an LSTM autoencoder that flags API latency spikes, at 0.94 ROC-AUC",
      "Tuned the SQL pipelines that aggregate 50M+ log lines a day, cutting preprocessing time by 40%",
      "Ran batch inference and weekly retraining in Airflow, with MLflow tracking model decay and versions",
    ],
    specs: [
      ["ROC-AUC", "0.94"],
      ["Logs a day", "50M+"],
      ["Preprocessing", "40% faster"],
      ["Retraining", "weekly"],
    ],
    repo: "https://github.com/Henil-08/API-traffic-anomaly-detection",
    links: [],
  },
  {
    slug: "kidney-tumor",
    logo: { text: "Kt", bg: "#c9dcf7", fg: "#123a75" },
    commits: { began: "June 2024", people: 1 },
    name: "End-to-End Kidney Tumor Classification",
    short: "Kidney tumor classifier",
    line: "Looks at a kidney CT scan and says tumor or normal.",
    headline: { value: "0.96", label: "F1 score" },
    kpis: [
      ["0.96", "F1 score"],
      ["VGG16", "the network I modified"],
    ],
    tags: ["PyTorch", "VGG16", "Airflow", "DVC", "Docker", "AWS EC2"],
    points: [
      "Built an image classification pipeline on a modified VGG16 in PyTorch, at an F1 score of 0.96",
      "Automated ingestion, training and evaluation with Airflow, MLflow and DVC",
      "Explained the model with feature importance and SHAP, and calibrated it to reduce bias",
      "Shipped it as a Flask app on AWS EC2 with Docker and GitHub Actions",
    ],
    specs: [
      ["F1 score", "0.96"],
      ["Model", "modified VGG16"],
      ["Pipelines", "Airflow, MLflow, DVC"],
    ],
    repo: "https://github.com/Henil-08/end-to-end-kidney-tumor-classification",
    links: [],
    shots: [
      { src: "/projects/kidney-tumor/tumor.jpg", alt: "The app classifying a CT scan as tumor", w: 1600, h: 719, bg: "#eef3fa" },
      { src: "/projects/kidney-tumor/home.jpg", alt: "The app's upload page", w: 1600, h: 700, bg: "#eef3fa" },
    ],
  },
  {
    slug: "solar-vehicle",
    logo: { text: "Sv", bg: "#ffe98a", fg: "#a84700" },
    commits: { began: "August 2022", people: 1 },
    name: "Self-Driving Solar Vehicle",
    short: "Solar vehicle",
    line: "A solar car that follows a track of cones by itself.",
    headline: { value: "96.7%", label: "navigation accuracy" },
    kpis: [
      ["96.7%", "navigation accuracy"],
      ["24 FPS", "steering"],
      ["120ms", "latency"],
    ],
    tags: ["TensorFlow", "OpenCV", "CNN", "Jetson Nano"],
    points: [
      "Built a track-following solar vehicle that tells 2 kinds of cones apart with OpenCV and a custom CNN",
      "Raised mAP to 0.93 with data augmentation (daylight shifts, motion blur) and K-Means anchor boxes",
      "Ran it on an NVIDIA Jetson Nano, with the math optimized on an STM32 microcontroller, steering at 24 FPS",
      "Pruned and quantized the model: 120ms latency and 96.7% navigation accuracy",
    ],
    specs: [
      ["mAP", "0.93"],
      ["Steering", "24 FPS"],
      ["Latency", "120ms"],
      ["Navigation accuracy", "96.7%"],
    ],
    repo: "https://github.com/Henil-08/Traffic-Cone-Detector",
    links: [{ label: "Patent", href: "https://drive.google.com/file/d/1PHsbRP8XvvJiKLJOHzhg9wW9EBXtglZS/view?usp=drive_link" }],
    shots: [{ src: "/projects/solar-vehicle/cones.jpg", video: "/projects/solar-vehicle/cones.mp4", alt: "The detector boxing cones on the test track", w: 1280, h: 720 }],
  },
  {
    slug: "frisbee-metrics",
    logo: { text: "Fr", bg: "#7c5cff", fg: "#ffffff" },
    name: "Performance Metrics for Ultimate Frisbee Athletes",
    short: "Frisbee metrics",
    line: "Player ratings that account for who else was on the field.",
    headline: { value: "+20%", label: "predictive accuracy" },
    kpis: [
      ["+20%", "predictive accuracy"],
      ["+15%", "ranking robustness"],
    ],
    tags: ["XGBoost", "Bayesian", "DVC", "MLflow"],
    points: [
      "Built player rating models that combine XGBoost with mixed-effects linear models",
      "Designed on/off plus-minus models with Bayesian methods, 20% more accurate at predicting offensive and defensive impact",
      "Combined several player features into one score, making the rankings 15% more robust",
      "Kept training and validation reproducible with DVC and MLflow",
    ],
    specs: [
      ["Predictive accuracy", "+20%"],
      ["Ranking robustness", "+15%"],
    ],
    links: [],
  },
  {
    slug: "verilog-image",
    logo: { text: "Vl", bg: "#d6d3cb", fg: "#1c1b19" },
    name: "Neighborhood Image Processing in Verilog",
    short: "Verilog image filter",
    line: "An image filter built in hardware, checked pixel by pixel.",
    kpis: [
      ["Edge detection", "and convolution, in hardware"],
      ["Python", "the model I checked every pixel against"],
    ],
    tags: ["Verilog", "ModelSim", "Python"],
    points: [
      "Designed a hardware neighborhood filter for convolution and edge detection in Verilog",
      "Wrote a Python reference model and checked the RTL's output against it pixel by pixel",
      "Ran simulation tests across image patterns and kernels, and automated the whole check",
    ],
    specs: [
      ["Checks", "pixel by pixel"],
      ["Simulator", "ModelSim"],
    ],
    links: [],
  },
];
