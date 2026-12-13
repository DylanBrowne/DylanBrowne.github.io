import { Placeholder } from "@/components/layout/Placeholder";
import { showPlaceholders } from "@/content/profile";
import type { Project } from "@/content/types";

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="text-muted">{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function ProjectHeader({ project, titleClass }: { project: Project; titleClass: string }) {
  return (
    <header>
      <h3 id={`${project.id}-title`} className={titleClass}>
        {project.name}
      </h3>
      <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-sm">
        <Fact term="Team">{project.team}</Fact>
        {(project.period || showPlaceholders) && (
          <Fact term="When">{project.period ?? <Placeholder>dates to be added</Placeholder>}</Fact>
        )}
        {(project.repo || showPlaceholders) && (
          <Fact term="Code">
            {project.repo ? (
              <a className="link" href={project.repo}>
                {project.name} on GitHub
              </a>
            ) : (
              <Placeholder>repository link to be added</Placeholder>
            )}
          </Fact>
        )}
        {project.devpost && (
          <Fact term="Devpost">
            <a className="link" href={project.devpost}>
              Hackathon submission
            </a>
          </Fact>
        )}
      </dl>
      <p className="mt-4 max-w-[44rem] text-lg text-muted">{project.summary}</p>
      <ul aria-label="Technologies" className="mt-4 flex flex-wrap gap-2 text-sm">
        {project.technologies.map((technology) => (
          <li key={technology} className="border border-line px-2 py-0.5">
            {technology}
          </li>
        ))}
      </ul>
    </header>
  );
}
