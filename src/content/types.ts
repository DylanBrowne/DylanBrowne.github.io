export type ProjectId =
  | "spiderthread"
  | "transcript-summarizer"
  | "drone-monitor"
  | "pothole-detection"
  | "tetris";

export type OtherRepoId = "leetcode-tracker" | "neetcode-submissions";

export interface Course {
  /** As on the transcript, e.g. "TCSS 342". */
  code: string;
  title: string;
}

export interface CourseGroup {
  title: string;
  /** Marks a group of courses that are still being taken. */
  inProgress?: boolean;
  courses: Course[];
}

export interface Note {
  title: string;
  body: string;
}

export interface Project {
  id: ProjectId;
  name: string;
  /** Short label used in the crawl map and project index. */
  shortName: string;
  summary: string;
  /** "Solo project", "Team of three", ... */
  team: string;
  /** Solo projects need no separate "my part" list: all of it is the owner's work. */
  solo: boolean;
  /** null renders a placeholder until the real dates are known. */
  period: string | null;
  /** null renders a placeholder. Never put a guessed URL here. */
  repo: string | null;
  /** Hackathon submission page, when there is one. */
  devpost?: string;
  technologies: string[];
  highlights: string[];
  decisions: Note[];
  /** What the owner personally built. null renders a placeholder on team projects. */
  myPart: string[] | null;
  learned: string[];
}

export interface Skill {
  name: string;
  usedIn: (ProjectId | OtherRepoId)[];
}

export interface SkillGroup {
  title: string;
  skills: Skill[];
}

export interface Role {
  title: string;
  organization: string;
  location: string;
  period: string;
  note?: string;
  points: string[];
}
