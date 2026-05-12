export const SITE = {
  name: "Evan Roche",
  handle: "dev",
  host: "evanmroche",
  location: "earth",
  shell: "evansh 1.0.0",
  tagline: "developer. building small, sharp things.",
  email: "dev@evanmroche.com",
  links: {
    github: "https://github.com/evanmroche",
    linkedin: "https://www.linkedin.com/in/evanmroche",
  },
  about: [
    "i build software — mostly for the web, sometimes for the terminal.",
    "i like small interfaces that do one thing well, fast feedback loops,",
    "and code that reads like a sentence. i'm currently most interested in",
    "developer tools, latency-sensitive UI, and AI-assisted workflows.",
  ],
  projects: [
    {
      name: "degreedraft.com",
      url: "https://degreedraft.com",
      blurb: "cu boulder schedule builder. conflict-free schedules from real course data.",
    },
    {
      name: "safetoship.dev",
      url: "https://safetoship.dev",
      blurb: "scans any website for security vulnerabilities in under 60 seconds.",
    },
    {
      name: "evancaplan.xyz",
      url: "https://evancaplan.xyz",
      blurb: "portfolio site for an LA-based video editor & graphic designer.",
    },
  ],
} as const;

export type Project = (typeof SITE.projects)[number];
