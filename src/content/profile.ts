/**
 * Placeholders mark information that has not been supplied yet.
 * Set this to false to hide every one of them before sharing the site.
 */
export const showPlaceholders = true;

export const profile = {
  name: "Dylan Browne",
  role: "Computer Science & Systems student",
  school: "University of Washington Tacoma",
  email: "dylanb.connect@gmail.com",
  github: "https://github.com/DylanBrowne",
  linkedin: "https://www.linkedin.com/in/dbrowne31/",
  description:
    "Dylan Browne is a Computer Science & Systems student at UW Tacoma who builds crawlers, APIs and apps to understand how software works underneath.",
  intro: [
    "I like knowing what happens underneath. My web crawler began as HTTP requests written by hand over raw sockets, reading the server’s reply one byte at a time.",
    "I started SpiderThread without a tutorial because I wanted to work out each step myself. I’m looking for software engineering internships.",
  ],
  about: [
    "I’m most curious about what sits below the code I call: how a request travels, what a response looks like before a library tidies it up, and why one data structure fits a job when another doesn’t.",
    "That pulls me toward backend and systems work, networking, distributed systems and the fundamentals under them. I also enjoy making games, where state, timing and structure all have to cooperate.",
    "I like growing a project in steps. SpiderThread started by printing one page’s HTML. It now follows the links it finds. Stopping a crawl and better error handling are in progress, and concurrency and storage are planned.",
  ],
} as const;

export const education = {
  degree: "B.S. Computer Science & Systems",
  school: "University of Washington Tacoma",
  period: "Expected November 2027",
  /** Add course names here and the placeholder disappears. */
  coursework: [] as string[],
  earlier: {
    degree: "Associate in Arts",
    school: "South Puget Sound Community College",
    period: "August 2024",
  },
};
