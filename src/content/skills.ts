/**
 * Only technologies the owner has used or studied. `usedIn` links a skill to evidence;
 * leave it empty when no project shown on the site demonstrates it. No proficiency ratings.
 */
import type { SkillGroup } from "./types";

export const skillGroups: SkillGroup[] = [
  {
    title: "Programming languages",
    skills: [
      { name: "Java", usedIn: ["spiderthread", "transcript-summarizer", "drone-monitor", "tetris", "neetcode-submissions"] },
      { name: "Python", usedIn: ["leetcode-tracker"] },
      { name: "TypeScript", usedIn: ["pothole-detection"] },
      { name: "SQL", usedIn: ["drone-monitor", "pothole-detection", "leetcode-tracker"] },
      { name: "JavaScript", usedIn: [] },
      { name: "C++", usedIn: [] },
    ],
  },
  {
    title: "Frameworks and libraries",
    skills: [
      { name: "Spring Boot", usedIn: ["transcript-summarizer"] },
      { name: "JavaFX", usedIn: ["spiderthread"] },
      { name: "Swing", usedIn: ["tetris"] },
      { name: "React Native", usedIn: ["pothole-detection"] },
      { name: "Expo", usedIn: ["pothole-detection"] },
      { name: "JSoup", usedIn: ["transcript-summarizer"] },
      { name: "JUnit", usedIn: [] },
    ],
  },
  {
    title: "Databases",
    skills: [{ name: "SQLite", usedIn: ["drone-monitor", "pothole-detection", "leetcode-tracker"] }],
  },
  {
    title: "Networking and systems",
    skills: [
      { name: "HTTP and HTTPS", usedIn: ["spiderthread", "transcript-summarizer", "pothole-detection"] },
      { name: "TCP sockets", usedIn: ["spiderthread"] },
      { name: "REST APIs", usedIn: ["transcript-summarizer", "pothole-detection"] },
      { name: "JSON", usedIn: ["transcript-summarizer", "pothole-detection"] },
      { name: "Web scraping", usedIn: ["spiderthread", "transcript-summarizer"] },
    ],
  },
  {
    title: "Development tools",
    skills: [
      { name: "Git and GitHub", usedIn: ["spiderthread", "transcript-summarizer", "pothole-detection"] },
      { name: "Maven", usedIn: ["spiderthread", "transcript-summarizer"] },
      { name: "Ollama", usedIn: ["transcript-summarizer"] },
    ],
  },
  {
    title: "Concepts and methods",
    skills: [
      { name: "Object-oriented design", usedIn: ["spiderthread", "drone-monitor", "tetris"] },
      { name: "Data structures", usedIn: ["spiderthread"] },
      { name: "MVC", usedIn: ["spiderthread", "drone-monitor"] },
      { name: "Observer pattern", usedIn: ["tetris"] },
      { name: "Strategy pattern", usedIn: ["drone-monitor"] },
      { name: "UML", usedIn: ["drone-monitor"] },
      { name: "Sensor data processing", usedIn: ["pothole-detection"] },
      { name: "API integration", usedIn: ["transcript-summarizer", "pothole-detection"] },
      { name: "Unit testing", usedIn: [] },
    ],
  },
];
