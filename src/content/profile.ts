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
    "Dylan Browne is a Computer Science & Systems student at UW Tacoma. His projects include a Java web crawler, a summarizer API and a pothole-detection app.",
  intro: [
    "I like figuring out how things work under the hood. My web crawler started as HTTP requests I wrote by hand over raw sockets, reading the reply one byte at a time.",
    "I built SpiderThread without a tutorial so I’d have to work out each step myself. I’m looking for a software engineering internship for Summer 2027.",
  ],
  about: [
    "What I enjoy most is finding out what’s under the code I call: how a request travels, what a response looks like before a library cleans it up, and why one data structure fits a job better than another.",
    "So I lean toward backend and systems work, networking and distributed systems. I’m also interested in game development in C++ and in data engineering, and I’d like my projects to be useful, not just another CRUD app.",
    "I like growing a project a step at a time. SpiderThread began by printing one page’s HTML, and now it follows the links it finds. I’m working on stopping a crawl and handling errors better, and I plan to add concurrency and storage.",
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
