import { projects, spiderThread } from "@/content/projects";
import { asset } from "@/lib/site";
import { Block, Bullets, Notes } from "./parts";
import { ProjectHeader } from "./ProjectHeader";
import { CodeTabs } from "./visuals/CodeTabs";

const pipeline = [
  { part: "CrawlManager", does: "Takes the next URL from the front of the queue" },
  { part: "PageFetcher", does: "Requests the page with HttpClient" },
  { part: "HtmlParser", does: "Walks the HTML and collects href values" },
  { part: "UrlNormalizer", does: "Turns each one into a clean, absolute URL" },
  { part: "CrawlManager", does: "Queues any URL it has not discovered before" },
];

/** The featured case study: the same project data as the others, with room for the engineering. */
export function SpiderThreadStudy() {
  const project = projects.spiderthread;

  return (
    <article id={project.id} aria-labelledby={`${project.id}-title`} className="border-t-4 border-built pt-10">
      <ProjectHeader project={project} titleClass="text-[clamp(2.25rem,7vw,3.75rem)]" />

      <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <figure className="m-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- a static export has no image server */}
          <img
            src={asset("/images/spiderthread-dashboard.webp")}
            width={1300}
            height={1100}
            loading="lazy"
            decoding="async"
            alt="SpiderThread’s JavaFX window during a crawl: a URL field and Crawl button, the current URL, counts of processed and queued pages, and a list for each."
            className="h-auto w-full rounded border border-line"
          />
          <figcaption className="mt-2 text-sm text-muted">
            The dashboard from the repository, partway through crawling a 12-page local test site.
          </figcaption>
        </figure>

        <Block title="How one URL moves through it">
          <ol>
            {pipeline.map((step, index) => (
              <li key={step.does} className="relative flex gap-4 pb-5 last:pb-0">
                {index < pipeline.length - 1 && (
                  <span aria-hidden="true" className="absolute bottom-0 left-[0.8rem] top-7 w-px bg-edge" />
                )}
                <span
                  aria-hidden="true"
                  className="grid size-[1.65rem] shrink-0 place-items-center rounded-full border border-edge text-xs"
                >
                  {index + 1}
                </span>
                <span>
                  <span className="block font-mono text-sm text-built">{step.part}</span>
                  <span className="text-muted">{step.does}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-muted">
            After each page a CrawlProgress snapshot goes to the dashboard, and the loop repeats until the
            queue is empty.
          </p>
        </Block>
      </div>

      <div className="panel mt-12 grid grid-cols-1 gap-8 p-5 sm:p-7 md:grid-cols-3">
        <div className="border-t-2 border-built pt-3">
          <h4 className="text-lg text-built">Works today</h4>
          <Bullets items={project.highlights} className="mt-3" />
        </div>
        <div className="border-t-2 border-dashed border-built pt-3">
          <h4 className="text-lg text-built">In progress</h4>
          <Bullets items={spiderThread.inProgress} className="ticks-progress mt-3" />
        </div>
        <div className="border-t-2 border-dashed border-next pt-3">
          <h4 className="text-lg text-next">Planned, not built yet</h4>
          <Bullets items={spiderThread.planned} className="ticks-planned mt-3" />
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
        <Block title="From raw sockets to HttpClient">
          <CodeTabs />
          <p className="mt-4 text-sm text-muted">Written first, now archived in the repository:</p>
          <Bullets items={spiderThread.archived} className="mt-2 text-sm [--tick:var(--color-edge)]" />
        </Block>
        <div className="space-y-8">
          <Block title="Engineering decisions">
            <Notes items={project.decisions} />
          </Block>
          <Block title="The next hard part">
            <p className="text-muted">{spiderThread.nextChallenge}</p>
          </Block>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
        <Block title="How it grew">
          <ol className="space-y-4 border-l border-edge pl-5">
            {spiderThread.timeline.map((entry) => (
              <li key={entry.what}>
                <p className="text-sm text-built">{entry.when}</p>
                <p className="text-muted">{entry.what}</p>
              </li>
            ))}
          </ol>
        </Block>
        <Block title="What I learned">
          <Bullets items={project.learned} />
        </Block>
      </div>
    </article>
  );
}
