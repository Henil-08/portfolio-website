// The five projects on my two résumés, and only those. `headline` is the one number a card shows;
// it is left out when the résumé gives no number for that project.

export type Project = {
  slug: string;
  name: string;
  /** One plain line for cards. */
  line: string;
  headline?: { value: string; label: string };
  tags: string[];
  points: string[];
  specs: [string, string][];
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "coverage-agent",
    name: "AI Agent for Coverage-Guided Hardware Verification",
    line: "An agent that writes SystemVerilog tests and chases coverage gaps.",
    headline: { value: "7/10", label: "injected faults detected" },
    tags: ["SystemVerilog", "ModelSim", "LangGraph", "MCP"],
    points: [
      "Built a human-in-the-loop agent (LangGraph, Groq API, Streamlit) that generates SystemVerilog tests and assertions from RTL context",
      "Analyzed statement, branch and toggle coverage from ModelSim to find gaps and generate targeted follow-up stimulus",
      "Evaluated the loop with mutation testing on a 4-bit adder, detecting 7 of 10 injected stuck-at and inversion faults",
      "Exposed simulation and coverage as MCP tools, so an agent can drive the RTL workflow programmatically",
    ],
    specs: [
      ["Faults detected", "7 of 10"],
      ["Coverage", "statement, branch, toggle"],
      ["Simulator", "ModelSim"],
    ],
    links: [],
  },
  {
    slug: "freemoji",
    name: "Freemoji",
    line: "Apple's Genmoji, for WhatsApp.",
    headline: { value: "+40%", label: "inference speed" },
    tags: ["Flux.1", "LoRA", "DeepSpeed", "vLLM"],
    points: [
      "Fine-tuned Flux.1-dev on 1,646 WhatsApp emojis using LoRA with DeepSpeed ZeRO-2 on 2 A100 GPUs, cutting model loss to 0.245",
      "Designed Prompt Assist (2-shot prompting + Llama 3.3) to refine user inputs before the fine-tuned model, improving emoji quality",
      "Boosted performance by 40% with GPU-accelerated inference (vLLM/MLX + Diffusers/Mflux + Streamlit) and Int8 quantization",
    ],
    specs: [
      ["Training emojis", "1,646"],
      ["GPUs", "2× A100"],
      ["Final loss", "0.245"],
      ["Inference speed", "+40%"],
    ],
    links: [
      { label: "GitHub", href: "https://github.com/Henil-08/freemoji" },
      {
        label: "Medium",
        href: "https://medium.com/@henilgajjar08/freemoji-genmoji-for-whatsapp-23bed688dd99?source=friends_link&sk=4c1727669343c5e2705050b08548b7f3",
      },
    ],
  },
  {
    slug: "solar-vehicle",
    name: "Self-Driving Solar Vehicle",
    line: "A solar car that follows a track of cones by itself.",
    headline: { value: "96.7%", label: "autonomous navigation accuracy" },
    tags: ["TensorFlow", "OpenCV", "CNN", "Jetson Nano"],
    points: [
      "Built a track-following autonomous solar vehicle that tells 2 types of cones apart with OpenCV and a custom CNN",
      "Raised mAP to 0.93 with data augmentation (daylight shifts, motion blur) and K-Means anchor-box selection",
      "Deployed on an NVIDIA Jetson Nano, with algebraic operations optimized on an STM32 microcontroller, for 24 FPS real-time steering",
      "Optimized end-to-end inference with pruning and quantization: 120ms latency and 96.7% autonomous navigation accuracy",
    ],
    specs: [
      ["mAP", "0.93"],
      ["Steering", "24 FPS"],
      ["Latency", "120ms"],
      ["Navigation accuracy", "96.7%"],
    ],
    links: [{ label: "Patent", href: "https://drive.google.com/file/d/1PHsbRP8XvvJiKLJOHzhg9wW9EBXtglZS/view?usp=drive_link" }],
  },
  {
    slug: "frisbee-metrics",
    name: "Performance Metrics for Ultimate Frisbee Athletes",
    line: "Player ratings that account for who else was on the field.",
    headline: { value: "+20%", label: "predictive accuracy" },
    tags: ["XGBoost", "Bayesian", "DVC", "MLflow"],
    points: [
      "Engineered player rating models combining XGBoost and mixed-effects linear models for context-aware evaluation",
      "Designed on/off plus-minus models with Bayesian modeling, raising predictive accuracy 20% for offensive and defensive impact",
      "Developed composite scoring metrics from multiple player features, improving ranking robustness by 15%",
      "Built reproducible training and validation pipelines with DVC and MLflow",
    ],
    specs: [
      ["Predictive accuracy", "+20%"],
      ["Ranking robustness", "+15%"],
    ],
    links: [],
  },
  {
    slug: "verilog-image",
    name: "Neighborhood Image Processing in Verilog",
    line: "A hardware filter for convolution and edge detection, checked pixel by pixel.",
    tags: ["Verilog", "ModelSim", "Python"],
    points: [
      "Designed and implemented a hardware neighborhood filter for image convolution and edge detection in Verilog",
      "Built a Python reference model and verified RTL output pixel by pixel against expected results",
      "Wrote simulation test cases across image patterns and filter kernels, debugging RTL mismatches at the pixel level",
      "Automated RTL simulation and Python-based output checking across test cases",
    ],
    specs: [
      ["Checks", "pixel by pixel"],
      ["Simulator", "ModelSim"],
    ],
    links: [],
  },
];
