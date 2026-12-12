import { Section } from "@/components/layout/Section";
import { education } from "@/content/profile";

export function Education() {
  return (
    <Section id="education" title="Education" className="py-12">
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10">
        <div>
          <h3 className="text-lg">{education.school}</h3>
          <p>{education.degree}</p>
          <p className="text-muted">{education.period}</p>
        </div>
        <div>
          <h3 className="text-lg">{education.earlier.school}</h3>
          <p>{education.earlier.degree}</p>
          <p className="text-muted">{education.earlier.period}</p>
        </div>
      </div>

      {education.coursework.length > 0 && (
        <div className="mt-10">
          <h3 className="text-lg">Coursework at UW Tacoma</h3>
          <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {education.coursework.map((group) => (
              <div key={group.title}>
                <h4 className="text-base font-semibold">{group.title}</h4>
                <ul className={`${group.inProgress ? "ticks ticks-progress" : "ticks"} mt-3 space-y-2 text-muted`}>
                  {group.courses.map((course) => (
                    <li key={course.code}>
                      <span className="tabular-nums">{course.code}</span> {course.title}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </Section>
  );
}
