"use client";

import { useState } from "react";

type Mode = "text" | "url";

const bodies: Record<Mode, string> = {
  text: `{
  "text": "Today we covered hash maps...",
  "maxWords": 50
}`,
  url: `{
  "url": "https://example.com/article",
  "maxWords": 50
}`,
};

const steps: { who: string; does: string; urlOnly?: boolean }[] = [
  { who: "SummarizeController", does: "Receives POST /api/summarize" },
  { who: "OllamaService", does: "Checks that there is something to summarize" },
  { who: "JSoup", does: "Downloads the page and keeps its text", urlOnly: true },
  { who: "OllamaService", does: "Builds the prompt, including the word limit" },
  { who: "Ollama on localhost:11434", does: "Runs Llama 3.1 and returns one JSON reply" },
  { who: "SummarizeController", does: "Trims to maxWords and returns the summary" },
];

export function RequestFlow() {
  const [mode, setMode] = useState<Mode>("text");

  return (
    <figure className="panel m-0 p-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a request to follow">
        {(["text", "url"] as const).map((option) => (
          <button
            key={option}
            type="button"
            className="button text-sm"
            aria-pressed={mode === option}
            onClick={() => setMode(option)}
          >
            {option === "text" ? "Send text" : "Send a URL"}
          </button>
        ))}
      </div>
      <pre className="mt-4 whitespace-pre-wrap break-words font-mono text-[0.8125rem] text-built">
        <code>{bodies[mode]}</code>
      </pre>
      <ol className="mt-4" aria-live="polite">
        {steps.map((step) => {
          const skipped = step.urlOnly && mode === "text";
          return (
            <li
              key={step.does}
              data-skipped={skipped || undefined}
              className={`border-l-2 py-2 pl-4 ${skipped ? "border-dashed border-edge" : "border-built"}`}
            >
              <span className="block font-mono text-sm">{step.who}</span>
              <span className="text-sm text-muted">
                {skipped ? "Skipped: plain text needs no download" : step.does}
              </span>
            </li>
          );
        })}
      </ol>
      <figcaption className="mt-3 text-sm text-muted">The path a request takes through the layers.</figcaption>
    </figure>
  );
}
