"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { SEED, siteGraph } from "@/content/siteGraph";
import { createCrawl, radialLayout, runCrawl, stepCrawl, type CrawlState } from "@/lib/crawl";

// Rings, centre and start angle are tuned so node labels do not collide from 320px wide upwards.
// Re-check them when the site graph gains or loses nodes.
const VIEW = { width: 560, height: 430, cx: 230, cy: 215 };
const RINGS = [92, 176];
const STEP_MS = 330; // the opening run finishes in under five seconds

const nodes = radialLayout(SEED, siteGraph, { cx: VIEW.cx, cy: VIEW.cy, radii: RINGS, startDegrees: -18 });
const byId = new Map(nodes.map((node) => [node.id, node]));
const labelOf = (id: string) => siteGraph[id]?.label ?? id;

const motionQuery = "(prefers-reduced-motion: reduce)";
function useReducedMotion() {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(motionQuery);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
}

export function CrawlMap() {
  const reducedMotion = useReducedMotion();
  /** null until the visitor or the opening animation has moved it. */
  const [moved, setMoved] = useState<CrawlState | null>(null);
  const [playing, setPlaying] = useState(true);

  // With reduced motion the finished map is shown straight away.
  const state = moved ?? (reducedMotion ? runCrawl(SEED, siteGraph) : createCrawl(SEED));
  const done = state.queue.length === 0;
  const animating = playing && !done && !(reducedMotion && moved === null);

  useEffect(() => {
    if (!animating) return;
    const timer = setTimeout(() => setMoved((previous) => stepCrawl(previous ?? createCrawl(SEED), siteGraph)), STEP_MS);
    return () => clearTimeout(timer);
  }, [animating, moved]);

  const step = () => {
    setPlaying(false);
    setMoved(stepCrawl(done ? createCrawl(SEED) : state, siteGraph));
  };

  const playPause = () => {
    if (animating) {
      setPlaying(false);
      setMoved(state);
    } else {
      setMoved(done ? createCrawl(SEED) : state);
      setPlaying(true);
    }
  };

  const visited = new Set(state.visited);
  const statusOf = (id: string) => (visited.has(id) ? "visited" : state.discovered.has(id) ? "queued" : "unseen");

  return (
    <figure className="@container m-0 min-w-0">
      <div role="group" aria-label="Map of this page" className="relative aspect-[560/430] w-full @max-[30rem]:aspect-[560/500]">
        <span aria-hidden="true" className="hud-grid" />
        <span aria-hidden="true" className="hud-marks" />
        <svg
          viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {RINGS.map((radius) => (
            <circle
              key={radius}
              cx={VIEW.cx}
              cy={VIEW.cy}
              r={radius}
              fill="none"
              stroke="var(--color-line)"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {nodes.map((node) => {
            const from = node.parent ? byId.get(node.parent) : undefined;
            if (!from) return null;
            const status = statusOf(node.id);
            return (
              <line
                key={node.id}
                x1={from.x}
                y1={from.y}
                x2={node.x}
                y2={node.y}
                vectorEffect="non-scaling-stroke"
                strokeWidth={status === "unseen" ? 1 : 1.75}
                strokeDasharray={status === "queued" ? "5 5" : undefined}
                style={
                  status === "unseen"
                    ? undefined
                    : { filter: `drop-shadow(0 0 3px var(--color-${status === "visited" ? "built" : "next"}))` }
                }
                stroke={
                  status === "visited"
                    ? "var(--color-built)"
                    : status === "queued"
                      ? "var(--color-next)"
                      : "var(--color-line)"
                }
              />
            );
          })}
        </svg>
        <ul>
          {nodes.map((node) => {
            const status = statusOf(node.id);
            const left = node.side === "left";
            return (
              <li
                key={node.id}
                className="absolute z-10"
                style={{ left: `${(node.x / VIEW.width) * 100}%`, top: `${(node.y / VIEW.height) * 100}%` }}
              >
                <a
                  href={`#${node.id}`}
                  data-status={status}
                  className={`group absolute top-0 flex min-h-7 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap text-[0.8125rem] sm:text-sm ${
                    left ? "right-[-7px] flex-row-reverse" : "left-[-7px]"
                  }`}
                >
                  {/* The marker is a diamond: 14px box so labels keep their spacing, 10px square turned 45 degrees. */}
                  <span aria-hidden="true" className="grid size-3.5 shrink-0 place-items-center">
                    <span
                      className={`size-2.5 rotate-45 border-2 ${
                        status === "visited"
                          ? "border-built bg-built shadow-[var(--glow-built)]"
                          : status === "queued"
                            ? "border-next bg-ink shadow-[var(--glow-next)]"
                            : "border-edge bg-ink"
                      } ${state.last?.id === node.id && !done ? "outline outline-2 outline-offset-2 outline-built" : ""}`}
                    />
                  </span>
                  <span className={`bg-ink px-1 group-hover:underline ${status === "unseen" ? "text-muted" : "text-paper"}`}>
                    {labelOf(node.id)}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className="button min-w-24" onClick={playPause}>
          {animating ? "Pause" : done ? "Replay" : "Play"}
        </button>
        <button type="button" className="button" onClick={step}>
          Step
        </button>
        <p className="text-sm text-muted" data-testid="crawl-count">
          <span className="text-built">Visited {state.visited.length}</span>
          {", "}
          <span className="text-next">queued {state.queue.length}</span>
        </p>
      </div>

      <div className="mt-3 flex h-7 items-center gap-2 overflow-hidden font-mono text-xs" data-testid="crawl-queue">
        <span className="shrink-0 text-muted">queue</span>
        {done ? (
          <span className="text-muted">empty</span>
        ) : (
          <ol className="flex gap-1.5">
            {state.queue.map((id) => (
              <li key={id} className="whitespace-nowrap border border-next px-1.5 py-0.5 text-next">
                {labelOf(id)}
              </li>
            ))}
          </ol>
        )}
      </div>

      <p className="mt-1 min-h-[1.4rem] text-sm text-muted" aria-live={animating ? "off" : "polite"}>
        {state.last &&
          `Read ${labelOf(state.last.id)}: ${state.last.added} new ${state.last.added === 1 ? "link" : "links"}, ${state.last.skipped} already seen.`}
      </p>

      <figcaption className="mt-3 max-w-[34rem] text-sm text-muted">
        SpiderThread’s crawl loop, rewritten in TypeScript and pointed at a map of this page. Select any
        node to jump there.
      </figcaption>
    </figure>
  );
}
