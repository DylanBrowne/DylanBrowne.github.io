import { Placeholder } from "@/components/layout/Placeholder";
import { showPlaceholders } from "@/content/profile";
import type { Project } from "@/content/types";
import { Block, Bullets, Notes } from "./parts";
import { ProjectHeader } from "./ProjectHeader";

interface ProjectArticleProps {
  project: Project;
  /** A diagram, demo or screenshot. */
  visual?: React.ReactNode;
  /** Puts the visual on the left on wide screens. Ignored when compact, which keeps a narrow right column. */
  flip?: boolean;
  /** Gives the project less room. */
  compact?: boolean;
}

/** The default project layout. Adding a project needs only data; a visual is optional. */
export function ProjectArticle({ project, visual, flip = false, compact = false }: ProjectArticleProps) {
  const learnedItems = compact ? [...project.highlights, ...project.learned] : project.learned;
  return (
    <article id={project.id} aria-labelledby={`${project.id}-title`} className="border-t border-line pt-12">
      <ProjectHeader project={project} titleClass={compact ? "text-2xl" : "text-3xl"} />
      <div
        className={`mt-8 grid grid-cols-1 items-start gap-10 ${
          compact ? "lg:grid-cols-[minmax(0,1fr)_17rem]" : "lg:grid-cols-2"
        }`}
      >
        <div className="min-w-0 space-y-8">
          {!compact && (
            <Block title="Technical highlights">
              <Bullets items={project.highlights} />
            </Block>
          )}
          {!project.solo && (project.myPart || showPlaceholders) && (
            <Block title="My part">
              {project.myPart ? (
                <Bullets items={project.myPart} />
              ) : (
                <Placeholder>my specific contribution to be added</Placeholder>
              )}
            </Block>
          )}
          <Block title="Challenges and decisions">
            <Notes items={project.decisions} />
          </Block>
          {learnedItems.length > 0 && (
            <Block title={compact ? "What it involved" : "What I learned"}>
              <Bullets items={learnedItems} className="[--tick-glow:none] [--tick:var(--color-edge)]" />
            </Block>
          )}
        </div>
        {visual && <div className={`min-w-0 ${flip && !compact ? "lg:order-first" : ""}`}>{visual}</div>}
      </div>
    </article>
  );
}
