import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { otherRepos, projectOrder, projects, spiderThread } from "@/content/projects";
import { navLinks, siteGraph } from "@/content/siteGraph";
import { education } from "@/content/profile";
import { skillGroups } from "@/content/skills";

const allSource = (dir: string): string =>
  readdirSync(dir, { withFileTypes: true })
    .map((entry) => {
      const path = join(dir, entry.name);
      return entry.isDirectory() ? allSource(path) : readFileSync(path, "utf8");
    })
    .join("\n");

describe("content", () => {
  it("lists every project exactly once, under its own id", () => {
    expect([...projectOrder].sort()).toEqual(Object.keys(projects).sort());
    for (const [id, project] of Object.entries(projects)) expect(project.id).toBe(id);
  });

  it("only cites evidence that exists", () => {
    const known = new Set([...Object.keys(projects), ...Object.keys(otherRepos)]);
    for (const skill of skillGroups.flatMap((group) => group.skills)) {
      for (const id of skill.usedIn) expect(known.has(id), `${skill.name} -> ${id}`).toBe(true);
    }
  });

  it("links only to the owner's repositories", () => {
    const links = [...Object.values(projects).map((p) => p.repo), ...Object.values(otherRepos).map((r) => r.href)];
    for (const link of links.filter(Boolean)) {
      expect(link).toMatch(/^https:\/\/github\.com\/DylanBrowne\/[\w-]+$/);
    }
  });

  it("never lists unfinished SpiderThread work as finished", () => {
    const finished = projects.spiderthread.highlights.join(" ").toLowerCase();
    for (const word of ["multithread", "postgres", "index", "spring boot", "docker", "crawl limit", "stopping"]) {
      expect(finished).not.toContain(word);
    }
    expect(spiderThread.planned.length).toBeGreaterThan(0);
    const names = skillGroups.flatMap((group) => group.skills.map((skill) => skill.name));
    for (const planned of ["PostgreSQL", "Docker", "Multithreading"]) expect(names).not.toContain(planned);
  });

  it("keeps phone numbers off the public site", () => {
    expect(allSource("src")).not.toMatch(/\b\d{3}[-. )]\s?\d{3}[-. ]\d{4}\b/);
  });

  it("keeps the student number and grades off the public site", () => {
    expect(allSource("src")).not.toMatch(/2476934/);
    expect(JSON.stringify(education)).not.toMatch(/gpa|grade/i);
  });

  it("lists each course once, with a code and a title", () => {
    const courses = education.coursework.flatMap((group) => group.courses);
    expect(courses.length).toBeGreaterThan(0);
    expect(new Set(courses.map((course) => course.code)).size).toBe(courses.length);
    for (const course of courses) {
      expect(course.code).toMatch(/^[A-Z]+ \d{3}$/);
      expect(course.title.length).toBeGreaterThan(3);
    }
  });

  it("links to Devpost only with a plain project address", () => {
    for (const project of Object.values(projects)) {
      if (project.devpost) expect(project.devpost).toMatch(/^https:\/\/devpost\.com\/software\/[\w-]+$/);
    }
  });

  it("has a map node for every navigation link", () => {
    for (const { id } of navLinks) expect(siteGraph[id], id).toBeDefined();
  });
});
