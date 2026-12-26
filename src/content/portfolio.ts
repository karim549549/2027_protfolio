export const profile = {
  firstName: "Karim",
  lastName: "Khaled",
  description:
    "Software engineer in Cairo. I build backend systems that stay up while they change, and AI agents that take on real engineering work.",
  github: "https://github.com/karim549549",
};

export type Project = {
  /** Also names the images: `/projects/<id>.webp` and `/projects/<id>-clip.webp`. */
  id: string;
  name: string;
  summary: string;
  href: string;
};

export const projects: Project[] = [
  {
    id: "museum",
    name: "The Museum",
    summary: "A 3D gallery you walk through, for Hania Tarek",
    href: "https://museum-sigma-five.vercel.app",
  },
  {
    id: "hania",
    name: "Hania Tarek",
    summary: "Portfolio for fashion moodboards and creative direction",
    href: "https://portfolio-v2-rho-taupe.vercel.app",
  },
  {
    id: "devs-arena",
    name: "Devs Arena",
    summary: "Team hackathons and timed coding challenges",
    href: "https://magazine-mauve.vercel.app",
  },
  {
    id: "gitgraph",
    name: "GitGraph",
    summary: "Turns a Git repository into an interactive graph",
    href: "https://git-graph-seven.vercel.app",
  },
  {
    id: "schema",
    name: "Schema Designer",
    summary: "Lays out database tables and how they connect",
    href: "https://db-blue-rho.vercel.app",
  },
  {
    id: "global-business-gate",
    name: "Global Business Gate",
    summary: "Company formation site in English and Arabic",
    href: "https://global-business-gate.vercel.app",
  },
];
