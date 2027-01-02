// Papers and patents, from my publications list (henilgajjar.framer.ai/publications): titles,
// venues and dates as written there. DOIs and author lists are from each paper's OpenAlex record.
// Citation counts are live (lib/citations.ts), never typed here. `plain` and `about` say what each one is
// for someone who will never read it, from its title and abstract only: add nothing that isn't in there.

export type Field = "Machine learning" | "Electronics";

export type Paper = {
  id: string;
  title: string;
  /** What it's about, as it goes in "I write papers about ...". */
  plain: string;
  about: string;
  field: Field;
  /** Short venue, as on my list. */
  venue: string;
  /** Full venue, from the paper's record. */
  venueFull?: string;
  date: string;
  status: "Published" | "Under review" | "Submitted";
  authors?: string[];
  doi?: string;
  href?: string;
};

export const papers: Paper[] = [
  {
    id: "haee",
    title: "HAEE: A Heterogeneous Agentic Execution Engine for Low-Latency RAG Serving",
    plain: "making RAG answer faster",
    about: "An engine that runs agents for RAG, built so the answer comes back fast.",
    field: "Machine learning",
    venue: "MLSys 2027",
    date: "",
    status: "Under review",
  },
  {
    id: "cricket",
    title: "Cross-Format Cricket Performance Prediction Using a Multivariate Mixed-Effects Model",
    plain: "predicting how cricketers will play",
    about: "A model that predicts how a cricketer will play, across the formats of the game.",
    field: "Machine learning",
    venue: "Journal of Statistics and Data Science in Sports",
    date: "",
    status: "Submitted",
    authors: ["Henil Gajjar", "Eric Gerber"],
  },
  {
    id: "noise",
    title: "A Comparative Analysis of Various Deep-Learning Models for Noise Suppression",
    plain: "cutting out noise",
    about: "Four deep learning models, compared at taking the noise out of speech.",
    field: "Machine learning",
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
    plain: "cars that keep to their lane",
    about: "A study of how a self-driving car can find its lane with computer vision.",
    field: "Machine learning",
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
    plain: "smart homes",
    about: "Home lights you control from an app, by asking Google Assistant or Alexa, or by tapping an NFC sticker. A small M5 Stack runs all of it.",
    field: "Electronics",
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
    plain: "the low-voltage side of electric ATVs",
    about: "The low-voltage side of an electric ATV that went to India’s electric ATV competition. A microcontroller reads the sensors and switches, and runs the relays, lights and alarms.",
    field: "Electronics",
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
    plain: "self-driving cars in a simulator",
    about: "A car that learned to follow its lane in a simulator. We compared two neural networks for it, one of them based on Nvidia’s.",
    field: "Machine learning",
    venue: "IEEE Xplore",
    venueFull: "International Conference on Range Technology (ICORT)",
    date: "Feb 2023",
    status: "Published",
    authors: ["Henil Gajjar", "Dev Diwan", "Ruchi Gajjar", "Manish I. Patel"],
    doi: "10.1109/icort56052.2023.10249086",
    href: "https://ieeexplore.ieee.org/abstract/document/10249086",
  },
];

export type Patent = {
  title: string;
  office: string;
  number: string;
  /** Said on the page, next to the title. */
  says: string;
  status?: string;
  date?: string;
  plain?: string;
  about?: string;
  field: Field;
};

export const patents: Patent[] = [
  // the same work as the paper, so the site shows the two as one
  { title: "HAEE: A Heterogeneous Agentic Execution Engine for Low-Latency RAG Serving", office: "US", number: "INV-26057", says: "US patent pending", status: "Patent pending", field: "Machine learning" },
  {
    title: "Steering System for Autonomous Solar Electric Vehicle",
    plain: "how a solar car steers",
    // from my own filing
    about: "A stepper motor turns the steering column through a belt and a gearbox. It comes off when a person wants to drive.",
    office: "India",
    number: "363614-001",
    says: "Patent in India",
    date: "Jul 2022",
    field: "Electronics",
  },
];
