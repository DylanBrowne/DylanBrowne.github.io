"use client";

import { useState } from "react";
import { APP_THRESHOLD_G, DURATION_SECONDS, SAMPLE_HZ, detect, jolts, score, trace } from "@/lib/signal";

const MAX_G = 4;
const points = trace.map((g, i) => `${i},${((MAX_G - g) * 100).toFixed(1)}`).join(" ");
const x = (index: number) => `${(index / (trace.length - 1)) * 100}%`;
const y = (g: number) => `${((MAX_G - g) / MAX_G) * 100}%`;

export function ThresholdDemo() {
  const [threshold, setThreshold] = useState(APP_THRESHOLD_G);
  const hits = detect(trace, threshold);
  const { potholes, caught, falseAlarms } = score(threshold);

  return (
    <figure className="panel m-0 p-5">
      <p className="font-medium">Where would you set the trigger?</p>

      <div
        className="relative mt-4 h-44"
        role="img"
        aria-label={`Made-up accelerometer trace over ${DURATION_SECONDS} seconds with jolts from ${jolts
          .map((j) => `a ${j.kind} at ${j.peak} g`)
          .join(", ")}.`}
      >
        <svg
          viewBox={`0 0 ${trace.length - 1} ${MAX_G * 100}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <polyline points={points} fill="none" stroke="var(--color-paper)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="absolute inset-x-0 border-t-2 border-dashed border-alert" style={{ top: y(threshold) }} />
        {hits.map((index) => (
          <span
            key={index}
            data-testid="hit"
            className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-alert shadow-[var(--glow-alert)]"
            style={{ left: x(index), top: y(trace[index] ?? 0) }}
          />
        ))}
      </div>
      <ul className="relative h-10 text-xs text-muted" aria-hidden="true">
        {jolts.map((jolt) => (
          <li
            key={jolt.at}
            className="absolute w-16 -translate-x-1/2 text-center leading-tight"
            style={{ left: x(jolt.at * SAMPLE_HZ) }}
          >
            {jolt.kind}
          </li>
        ))}
      </ul>

      <label htmlFor="threshold" className="mt-2 block text-sm">
        Trigger threshold: <span className="font-mono">{threshold.toFixed(1)} g</span>
        {threshold === APP_THRESHOLD_G && <span className="text-muted"> (what the app uses)</span>}
      </label>
      <input
        id="threshold"
        type="range"
        min={1.5}
        max={3.6}
        step={0.1}
        value={threshold}
        onChange={(event) => setThreshold(Number(event.target.value))}
        className="mt-2 h-8 w-full cursor-pointer accent-alert"
      />
      <p className="mt-1 text-sm" role="status">
        Catches {caught} of {potholes} potholes, with {falseAlarms} false {falseAlarms === 1 ? "alarm" : "alarms"}.
      </p>
      <figcaption className="mt-3 text-sm text-muted">
        This trace is made up to show the trade-off. It isn’t data from the app. No single threshold here
        catches both potholes and ignores the dropped phone.
      </figcaption>
    </figure>
  );
}
