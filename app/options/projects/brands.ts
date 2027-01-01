// Stand-ins until each project has its own logo and colours: two letters on one colour.
// `began` and `latest` are the first and last commits in the repo, `people` how many committed to it.
import type { Project } from "@/content/projects";

type Brand = { mark: string; bg: string; fg: string; metal: string; began?: string; latest?: string; people?: number };
const BRANDS: Record<string, Brand> = {
  "coverage-agent": { mark: "Cv", bg: "#0f6b5f", fg: "#d9fff4", metal: "Coverage/agent", began: "October 2026", people: 1 },
  "shopping-copilot": { mark: "Sh", bg: "#ffc7dc", fg: "#7a0f3a", metal: "Shopping/copilot", began: "November 2024", latest: "January 2026", people: 7 },
  appsage: { mark: "As", bg: "#f26a1b", fg: "#ffffff", metal: "AppSageAI", began: "July 2024", latest: "September 2025", people: 1 },
  freemoji: { mark: "Fm", bg: "#25d366", fg: "#06351a", metal: "Freemoji", began: "January 2025", latest: "October 2025", people: 1 },
  "gpt-from-scratch": { mark: "Gp", bg: "#17181b", fg: "#f4f4f5", metal: "GPT from/scratch", began: "March 2026", people: 1 },
  "api-anomaly": { mark: "An", bg: "#e5484d", fg: "#ffffff", metal: "API anomaly/detection", began: "March 2026", people: 1 },
  "kidney-tumor": { mark: "Kt", bg: "#c9dcf7", fg: "#123a75", metal: "Kidney tumor/classifier", began: "June 2024", people: 1 },
  "solar-vehicle": { mark: "Sv", bg: "#ffe98a", fg: "#a84700", metal: "Solar/vehicle", began: "August 2022", people: 1 },
  "frisbee-metrics": { mark: "Fr", bg: "#7c5cff", fg: "#ffffff", metal: "Frisbee/metrics" },
  "verilog-image": { mark: "Vl", bg: "#d6d3cb", fg: "#1c1b19", metal: "Verilog/image filter" },
};
export const brandOf = (p: Project) => BRANDS[p.slug];
