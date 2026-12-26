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
  id: string;
  name: string;
  summary: string;
  href: string;
  /** A short silent recording of the site in use. */
  video: string;
};

export const projects = {
  museum: {
    id: "museum",
    name: "The Museum",
    summary: "A 3D gallery you walk through",
    href: "https://museum-sigma-five.vercel.app",
    video: "/previews/museum.mp4",
  },
  hania: {
    id: "hania",
    name: "Hania Tarek",
    summary: "A fashion moodboard portfolio",
    href: "https://portfolio-v2-rho-taupe.vercel.app",
    video: "/previews/hania.mp4",
  },
  devsArena: {
    id: "devs-arena",
    name: "Devs Arena",
    summary: "Timed coding challenges",
    href: "https://magazine-mauve.vercel.app",
    video: "/previews/devs-arena.mp4",
  },
} satisfies Record<string, Project>;
