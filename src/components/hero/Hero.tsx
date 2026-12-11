import { profile } from "@/content/profile";
import { CrawlMap } from "./CrawlMap";

export function Hero() {
  const [first, last] = profile.name.split(" ");
  return (
    <section id="top" aria-labelledby="top-title">
      <div className="wrap grid grid-cols-1 items-center gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <h1 id="top-title" className="text-[clamp(3rem,12vw,5.5rem)] leading-[0.95]">
            <span className="block">{first} </span>
            <span className="block">{last}</span>
          </h1>
          <p className="mt-6 text-xl font-medium text-built">
            {profile.role} at {profile.school}
          </p>
          {profile.intro.map((paragraph) => (
            <p key={paragraph} className="mt-4 max-w-[34rem] text-lg text-muted">
              {paragraph}
            </p>
          ))}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href="#projects" className="button button-solid">
              View projects
            </a>
            <a className="link py-2" href={profile.github}>
              GitHub
            </a>
            <a className="link py-2" href={profile.linkedin}>
              LinkedIn
            </a>
            <a className="link py-2" href={`mailto:${profile.email}`}>
              Email
            </a>
          </div>
        </div>
        <CrawlMap />
      </div>
    </section>
  );
}
