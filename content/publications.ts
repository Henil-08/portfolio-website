// Papers and patents, from my publications list (henilgajjar.framer.ai/publications): titles,
// venues and dates as written there. DOIs and author lists are from each paper's OpenAlex record.
// Citation counts are live (lib/citations.ts), never typed here.

export type Paper = {
  id: string;
  title: string;
  /** Short venue, as on my list. */
  venue: string;
  /** Full venue, from the paper's record. */
  venueFull?: string;
  date: string;
  status: "Published" | "Under review";
  authors?: string[];
  doi?: string;
  href?: string;
};

export const papers: Paper[] = [
  {
    id: "haee",
    title: "HAEE: A Heterogeneous Agentic Execution Engine for Low-Latency RAG Serving",
    venue: "MLSys",
    date: "",
    status: "Under review",
  },
  {
    id: "noise",
    title: "A Comparative Analysis of Various Deep-Learning Models for Noise Suppression",
    venue: "EAI",
    venueFull: "EAI Endorsed Transactions on Internet of Things",
    date: "Jan 2024",
    status: "Published",
    authors: ["Henil Gajjar", "Trushti Selarka", "Absar M. Lakdawala", "Dhaval B. Shah", "P. N. Kapil"],
    doi: "10.4108/eetiot.4502",
  },
  {
    id: "lane",
    title: "A comprehensive study on lane detecting autonomous car using computer vision",
    venue: "Elsevier",
    venueFull: "Expert Systems with Applications",
    date: "Dec 2023",
    status: "Published",
    authors: ["Henil Gajjar", "Stavan Sanyal", "Manan S. Shah"],
    doi: "10.1016/j.eswa.2023.120929",
    href: "https://www.sciencedirect.com/science/article/abs/pii/S0957417423014318",
  },
  {
    id: "m5",
    title: "Enhancing home automation: a smart system with M5 stack and multiple control interfaces",
    venue: "IEEE Xplore",
    venueFull: "IEEE Region 10 Humanitarian Technology Conference",
    date: "Oct 2023",
    status: "Published",
    authors: ["Trushti Selarka", "Henil Gajjar", "Megi Talavia"],
    doi: "10.1109/r10-htc57504.2023.10461903",
  },
  {
    id: "atv",
    title: "Low Voltage Systems for Electric ATVs",
    venue: "IEEE Xplore",
    venueFull: "IEEE International Conference on Sustainable Energy and Future Electric Transportation (SEFET)",
    date: "Aug 2023",
    status: "Published",
    authors: ["Trushti Selarka", "Henil Gajjar", "Yuvrajsinh Chauhan", "P. N. Kapil", "Dhaval B. Shah", "Absar M. Lakdawala"],
    doi: "10.1109/sefet57834.2023.10245863",
    href: "https://ieeexplore.ieee.org/abstract/document/10245863",
  },
  {
    id: "cnn-sim",
    title: "Comparative analysis of CNN models for self-driving cars in a simulated environment",
    venue: "IEEE Xplore",
    venueFull: "International Conference on Range Technology (ICORT)",
    date: "Feb 2023",
    status: "Published",
    authors: ["Henil Gajjar", "Dev Diwan", "Ruchi Gajjar", "Manish I. Patel"],
    doi: "10.1109/icort56052.2023.10249086",
    href: "https://ieeexplore.ieee.org/abstract/document/10249086",
  },
];

export type Patent = { title: string; office: string; number: string; status?: string; date?: string };

export const patents: Patent[] = [
  { title: "HAEE: A Heterogeneous Agentic Execution Engine for Low-Latency RAG Serving", office: "US", number: "INV-26057", status: "Patent pending" },
  { title: "Steering System for Autonomous Solar Electric Vehicle", office: "India", number: "363614-001", date: "Jul 2022" },
];
