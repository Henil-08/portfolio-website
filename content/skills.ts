// Skills: the union of the two résumés' skill tables, in their groups and order.
export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "SQL", "C++", "MATLAB", "Bash", "Git", "HTML/CSS"] },
  { group: "Hardware & EDA", items: ["SystemVerilog", "VHDL", "Embedded C", "Quartus", "ModelSim", "STM32", "Keil uVision", "KiCad"] },
  { group: "ML & Modeling", items: ["PyTorch", "TensorFlow", "Transformers", "Hugging Face", "CNNs", "OpenCV", "XGBoost", "Bayesian", "Pandas", "NumPy"] },
  { group: "Training & Inference", items: ["DeepSpeed ZeRO", "PyTorch FSDP", "Ray", "LoRA", "QLoRA", "Int8 quantization", "Pruning", "vLLM", "MLX", "CoreML"] },
  { group: "Eval, MLOps & Agents", items: ["DeepEval", "RAGAS", "W&B", "MLflow", "Airflow", "LangSmith", "LangChain", "LangGraph", "CrewAI", "MCP"] },
  { group: "Data, Cloud & Web", items: ["Spark", "Hadoop", "PostgreSQL", "MongoDB", "Redis", "GCP", "AWS", "Azure", "Docker", "FastAPI", "Streamlit", "CI/CD"] },
];
