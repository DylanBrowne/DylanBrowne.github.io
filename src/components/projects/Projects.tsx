import { Section } from "@/components/layout/Section";
import { otherRepos, projectOrder, projects } from "@/content/projects";
import type { ProjectId } from "@/content/types";
import { ProjectArticle } from "./ProjectArticle";
import { SpiderThreadStudy } from "./SpiderThreadStudy";
import { DroneSketch } from "./visuals/DroneSketch";
import { RequestFlow } from "./visuals/RequestFlow";
import { StackSketch } from "./visuals/StackSketch";
import { ThresholdDemo } from "./visuals/ThresholdDemo";

/** Optional visuals by project. A project without one still renders. */
const visuals: Partial<Record<ProjectId, React.ReactNode>> = {
  "transcript-summarizer": <RequestFlow />,
  "drone-monitor": <DroneSketch />,
  "pothole-detection": <ThresholdDemo />,
  tetris: <StackSketch />,
};

export function Projects() {
  return (
    <Section id="projects" title="Projects">
      <nav aria-label="Projects" className="mt-6">
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          {projectOrder.map((id) => (
            <li key={id}>
              <a className="link inline-block py-1" href={`#${id}`}>
                {projects[id].name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-12 space-y-20">
        {projectOrder.map((id, index) =>
          id === "spiderthread" ? (
            <SpiderThreadStudy key={id} />
          ) : (
            <ProjectArticle
              key={id}
              project={projects[id]}
              visual={visuals[id]}
              flip={index % 2 === 0}
              compact={id === "tetris"}
            />
          ),
        )}
      </div>

      <div className="mt-20 border-t border-line pt-8">
        <h3 className="text-xl">Also on GitHub</h3>
        <ul className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {Object.entries(otherRepos).map(([id, repo]) => (
            <li key={id}>
              <a className="link" href={repo.href}>
                {repo.title}
              </a>
              <p className="mt-1 text-muted">{repo.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
