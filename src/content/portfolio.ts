export const profile = {
  firstName: "Karim",
  lastName: "Khaled",
  description:
    "Software engineer in Cairo. I build backend systems that stay up while they change, and AI agents that take on real engineering work.",
  email: "karimkhaled549@gmail.com",
  linkedin: "https://www.linkedin.com/in/karim-khaled-5711aa233",
  cv: "/Karim_Khaled_CV.pdf",
};

export const accounts = [
  { name: "DEV Community", href: "https://dev.to/karimkhaled" },
  { name: "Medium", href: "https://medium.com/@karimkhaled549" },
  { name: "GitHub", href: "https://github.com/karim549549" },
];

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
    summary: "A 3D gallery you walk through",
    href: "https://museum-sigma-five.vercel.app",
  },
  {
    id: "hania",
    name: "Hania Tarek",
    summary: "Fashion moodboard portfolio",
    href: "https://portfolio-v2-rho-taupe.vercel.app",
  },
  {
    id: "devs-arena",
    name: "Devs Arena",
    summary: "Timed team coding challenges",
    href: "https://magazine-mauve.vercel.app",
  },
  {
    id: "gitgraph",
    name: "GitGraph",
    summary: "Git history as a live graph",
    href: "https://git-graph-seven.vercel.app",
  },
  {
    id: "schema",
    name: "Schema Designer",
    summary: "Database tables, mapped out",
    href: "https://db-blue-rho.vercel.app",
  },
  {
    id: "global-business-gate",
    name: "Global Business Gate",
    summary: "Company formation services",
    href: "https://global-business-gate.vercel.app",
  },
];
