import type { ShapeName } from "@/lib/particles/shapes";

type Side = "left" | "right";

export const profile = {
  year: "2027",
  firstName: "Karim",
  lastName: "Khaled",
  intro:
    "Software engineer in Cairo. I build backend systems that stay up while they change, and AI agents that take on real engineering work.",
  statement:
    "At Digitas I helped refactor a live employment platform serving about 500,000 people, and kept shipping features while we did it.",
  github: "https://github.com/karim549549",
};

export const platformWork = [
  {
    title: "Permissions",
    text: "Redesigned cross-service access into one capability-based system that every service shares.",
  },
  {
    title: "Notifications",
    text: "Rebuilt notifications across every service and retired the legacy scheduler behind them.",
  },
  {
    title: "Report exports",
    text: "Built and extended asynchronous exports for about 14 Arabic and English report types, queued in RabbitMQ and streamed to S3.",
  },
];

export const projects: {
  name: string;
  summary: string;
  detail: string;
  stack: string[];
  links: { label: string; href: string }[];
  shape: ShapeName;
  side: Side;
}[] = [
  {
    name: "Notification Service",
    summary: "One event in, the right message out to every audience and channel.",
    detail:
      "Delayed retries, a dead-letter queue and duplicate-safe intake. I wrote it twice, in NestJS and in Go, from one shared specification, with PostgreSQL as the delivery queue.",
    stack: ["NestJS", "Go", "PostgreSQL", "RabbitMQ", "Docker"],
    links: [
      { label: "View the code", href: "https://github.com/karim549549/NOTIFICATION-MS" },
      {
        label: "Read the article",
        href: "https://dev.to/karimkhaled/a-notification-service-is-not-an-sdk-ic1",
      },
    ],
    shape: "bell",
    side: "left",
  },
  {
    name: "Devs Arena",
    summary: "Timed coding challenges, solo or in teams, with a public leaderboard.",
    detail:
      "Judging is AI-assisted. Companies can sponsor a challenge and evaluate candidates on real work instead of resumes.",
    stack: ["Next.js", "Prisma", "PostgreSQL"],
    links: [{ label: "Visit the site", href: "https://magazine-mauve.vercel.app" }],
    shape: "trophy",
    side: "right",
  },
  {
    name: "Shoflak Sha2a",
    summary: "Turns messy real-estate posts into listings you can search.",
    detail:
      "A pipeline that reads unstructured Arabic and English posts and extracts price, size, location and payment plan, even when no two posts look alike.",
    stack: ["Python", "Playwright", "Google Gemini", "FastAPI"],
    links: [],
    shape: "house",
    side: "left",
  },
];

export const skills = [
  {
    area: "Backend",
    items: ["TypeScript", "Node.js", "NestJS", "Python", "FastAPI", "C# and .NET", "GraphQL", "WebSockets"],
  },
  {
    area: "Data and messaging",
    items: ["PostgreSQL", "Redis", "MongoDB", "RabbitMQ", "BullMQ", "TypeORM", "Prisma"],
  },
  {
    area: "AI and frontend",
    items: ["Multi-agent systems", "MCP servers", "LLM APIs", "React", "Next.js", "Playwright"],
  },
  {
    area: "Cloud and operations",
    items: ["AWS", "Azure", "Docker", "OpenTelemetry", "Sentry"],
  },
];

export const history = [
  { when: "Since Sep 2025", what: "Software Engineer", where: "Digitas, Publicis Groupe" },
  { when: "2025", what: "BSc Computer Science, AI major", where: "Helwan University" },
  { when: "Summer 2023", what: "Software Engineering Intern", where: "PGESCO" },
];
