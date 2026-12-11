"use client";

import { useState } from "react";
import { Section } from "@/components/layout/Section";
import { otherRepos, projects } from "@/content/projects";
import { skillGroups } from "@/content/skills";
import type { OtherRepoId, ProjectId } from "@/content/types";

function evidence(id: ProjectId | OtherRepoId) {
  return id in projects
    ? { name: projects[id as ProjectId].name, href: `#${id}` }
    : { name: otherRepos[id as OtherRepoId].title, href: otherRepos[id as OtherRepoId].href };
}

export function Skills() {
  const [selected, setSelected] = useState("Java");
  const skill = skillGroups.flatMap((group) => group.skills).find((item) => item.name === selected);

  return (
    <Section id="skills" title="Skills">
      <p className="mt-4 max-w-[40rem] text-muted">
        Things I’ve used or studied. Select one to see where it shows up.
      </p>

      <div className="panel mt-6 min-h-24 p-5" aria-live="polite" data-testid="skill-evidence">
        <p className="font-medium">{selected}</p>
        {skill && skill.usedIn.length > 0 ? (
          <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
            {skill.usedIn.map((id) => {
              const item = evidence(id);
              return (
                <li key={id}>
                  <a className="link inline-block py-0.5" href={item.href}>
                    {item.name}
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-1 text-muted">Studied or used outside the projects on this page.</p>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group) => (
          <div key={group.title}>
            <h3 className="text-base">{group.title}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {group.skills.map((item) => (
                <li key={item.name}>
                  <button
                    type="button"
                    className="button !min-h-9 !px-3 !py-1 text-sm"
                    aria-pressed={selected === item.name}
                    onClick={() => setSelected(item.name)}
                  >
                    {item.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
