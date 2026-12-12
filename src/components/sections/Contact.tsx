import { Section } from "@/components/layout/Section";
import { profile } from "@/content/profile";
import { CopyButton } from "./CopyButton";

export function Contact() {
  return (
    <Section id="contact" title="Contact">
      <p className="mt-4 max-w-[36rem] text-muted">
        I’m looking for a software engineering internship for Summer 2027. Email is the best place to start.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <a className="link break-all text-xl sm:text-2xl" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <CopyButton text={profile.email} label="Copy address" />
      </div>
      <ul className="mt-6 flex gap-6">
        <li>
          <a className="link inline-block py-2" href={profile.github}>
            GitHub
          </a>
        </li>
        <li>
          <a className="link inline-block py-2" href={profile.linkedin}>
            LinkedIn
          </a>
        </li>
      </ul>
    </Section>
  );
}
