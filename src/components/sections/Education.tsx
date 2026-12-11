import { Placeholder } from "@/components/layout/Placeholder";
import { Section } from "@/components/layout/Section";
import { education, showPlaceholders } from "@/content/profile";

export function Education() {
  const hasCoursework = education.coursework.length > 0;
  return (
    <Section id="education" title="Education" className="py-12">
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10">
        <div>
          <h3 className="text-lg">{education.school}</h3>
          <p>{education.degree}</p>
          <p className="text-muted">{education.period}</p>
          {(hasCoursework || showPlaceholders) && (
            <p className="mt-2 text-muted">
              Relevant coursework:{" "}
              {hasCoursework ? education.coursework.join(", ") : <Placeholder>to be added</Placeholder>}
            </p>
          )}
        </div>
        <div>
          <h3 className="text-lg">{education.earlier.school}</h3>
          <p>{education.earlier.degree}</p>
          <p className="text-muted">{education.earlier.period}</p>
        </div>
      </div>
    </Section>
  );
}
