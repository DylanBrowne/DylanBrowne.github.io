import { Section } from "@/components/layout/Section";
import { roles } from "@/content/experience";

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <p className="mt-4 max-w-[40rem] text-muted">
        Not software jobs, but where I practice explaining things, working in a team and being relied on.
      </p>
      <ul className="mt-8 space-y-10">
        {roles.map((role) => (
          <li key={role.organization} className="grid grid-cols-1 gap-3 md:grid-cols-[18rem_minmax(0,1fr)] md:gap-10">
            <div>
              <h3 className="text-lg">{role.organization}</h3>
              <p>{role.title}</p>
              <p className="text-sm text-muted">{role.period}</p>
              <p className="text-sm text-muted">
                {role.location}
                {role.note && `, ${role.note.toLowerCase()}`}
              </p>
            </div>
            <ul className="ticks max-w-[44rem] space-y-1.5 text-muted [--tick:var(--color-edge)]">
              {role.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </Section>
  );
}
