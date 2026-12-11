import type { CrawlGraph } from "@/lib/crawl";
import { projectOrder, projects } from "./projects";

/** The page described as a link graph. The hero crawls this, and each node jumps to its anchor. */
const sections = [
  { id: "about", label: "about", links: ["education", "top"] },
  { id: "projects", label: "projects", links: [...projectOrder, "top"] },
  { id: "skills", label: "skills", links: ["projects", "top"] },
  { id: "experience", label: "experience", links: ["top"] },
  { id: "contact", label: "contact", links: ["top"] },
];

export const SEED = "top";

export const siteGraph: CrawlGraph = Object.fromEntries([
  [SEED, { label: "home", links: sections.map((section) => section.id) }],
  ...sections.map(({ id, label, links }) => [id, { label, links }]),
  ["education", { label: "education", links: ["about", SEED] }],
  ...projectOrder.map((id) => [id, { label: projects[id].shortName, links: ["projects", SEED] }]),
]);

export const navLinks = [
  { id: "about", label: "About" },
  { id: "education", label: "Education" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];
