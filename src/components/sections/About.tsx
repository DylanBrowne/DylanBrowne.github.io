import { Section } from "@/components/layout/Section";
import { profile } from "@/content/profile";

export function About() {
  return (
    <Section id="about" title="About me">
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-10">
        {profile.about.map((paragraph) => (
          <p key={paragraph} className="max-w-[34rem] text-muted">
            {paragraph}
          </p>
        ))}
      </div>
    </Section>
  );
}
