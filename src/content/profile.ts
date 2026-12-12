import type { CourseGroup } from "./types";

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
    "I started SpiderThread without a tutorial because I wanted to work out each step myself. I’m looking for a software engineering internship for Summer 2027.",
  ],
  about: [
    "I’m most curious about what sits below the code I call: how a request travels, what a response looks like before a library tidies it up, and why one data structure fits a job when another doesn’t.",
    "That pulls me toward backend and systems work, networking, distributed systems and the fundamentals under them. I’m also interested in game development, especially in C++, and in data engineering. I want to build practical projects that go beyond CRUD apps.",
    "I like growing a project in steps. SpiderThread started by printing one page’s HTML. It now follows the links it finds. Stopping a crawl and better error handling are in progress, and concurrency and storage are planned.",
  ],
} as const;

export const education = {
  degree: "B.S. Computer Science & Systems",
  school: "University of Washington Tacoma",
  period: "Expected November 2027",
  /** Add course names here and the placeholder disappears. */
  coursework: [
    {
      title: "Programming and software",
      courses: [
        { code: "TCSS 141", title: "Programming for All" },
        { code: "TCSS 142", title: "Programming Principles" },
        { code: "TCSS 143", title: "Fundamentals of Object-Oriented Programming" },
        { code: "TCSS 305", title: "Programming Practicum" },
      ],
    },
    {
      title: "Computer science core",
      courses: [
        { code: "TCSS 342", title: "Data Structures" },
        { code: "TCSS 371", title: "Machine Organization" },
        { code: "TCSS 321", title: "Discrete Structures I" },
      ],
    },
    {
      title: "Mathematics",
      courses: [
        { code: "TMATH 124", title: "Calculus with Analytic Geometry I" },
        { code: "TMATH 125", title: "Calculus with Analytic Geometry II" },
        { code: "TMATH 126", title: "Calculus with Analytic Geometry III" },
      ],
    },
    {
      // Update this group each quarter, then move finished courses into the groups above.
      title: "In progress, Autumn 2026",
      inProgress: true,
      courses: [
        { code: "TCSS 343", title: "Design and Analysis of Algorithms" },
        { code: "TCSS 360", title: "Software Development and Quality Assurance" },
        { code: "TMATH 413", title: "Coding Theory" },
      ],
    },
  ] as CourseGroup[],
  earlier: {
    degree: "Associate in Arts",
    school: "South Puget Sound Community College",
    period: "August 2024",
  },
};
