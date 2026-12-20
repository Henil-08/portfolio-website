// What every identity route shows. Facts only, all from content/ (profile, experience, projects).
import { profile } from "@/content/profile";

export const NAME = profile.name;
export const ROLE = profile.role;
export const PLACE = profile.location;
export const LINE = "I build AI that works in the real world.";
export const PROOF_LINE = "I build AI, and I prove it works.";

/** Three results, one per side of the work: agents in production, AI for chips, fine-tuning. */
export const WINS = [
  { value: "50h → 11h", short: "50→11h", label: "SAP migration with agents", where: "Waters" },
  { value: "10/10", short: "10/10", label: "planted bugs caught", where: "AI in Verification" },
  { value: "44.9%", short: "44.9%", label: "pass@1, up from 17.3%", where: "Verilog Coder" },
];

export const CARD = {
  name: "AI in Verification",
  tagline: "Seven agents that write and run chip tests",
  value: "10/10",
  label: "planted bugs caught",
  facts: [
    ["Agents", "7"],
    ["Coverage", "100%"],
    ["Cycles", "43"],
  ] as [string, string][],
  stack: ["LangGraph", "UVM", "MCP"],
};

export const CONTACT = {
  email: profile.email,
  linkedin: "linkedin.com/in/henilgajjar",
  github: "github.com/Henil-08",
};
