"use client";

import { useState } from "react";

const fields = ["GPS", "Altitude", "Battery", "Orientation", "Velocity"];

const rules = [
  { name: "Low battery", reads: "Battery", flags: "a drone whose charge has fallen to an unsafe level" },
  { name: "Sharp turn", reads: "Orientation", flags: "a heading change too abrupt to be normal flight" },
  { name: "GPS jump", reads: "GPS", flags: "a position that moved further than the drone could have" },
];

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-edge p-3">
      <p className="text-sm font-medium">{title}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}

const Arrow = () => <div aria-hidden="true" className="mx-auto h-5 w-px bg-edge" />;

export function DroneSketch() {
  const [selected, setSelected] = useState(0);
  const rule = rules[selected] ?? rules[0]!;

  return (
    <figure className="panel m-0 p-5">
      <Box title="Simulated telemetry from each drone">
        <ul className="flex flex-wrap gap-1.5 font-mono text-xs">
          {fields.map((field) => (
            <li
              key={field}
              data-read={field === rule.reads || undefined}
              className="border border-line px-1.5 py-1 data-[read]:border-alert data-[read]:text-alert"
            >
              {field}
            </li>
          ))}
        </ul>
      </Box>
      <Arrow />
      <Box title="Anomaly strategies (select one)">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Anomaly strategies">
          {rules.map((item, index) => (
            <button
              key={item.name}
              type="button"
              className="button text-sm"
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted" aria-live="polite">
          Reads <span className="text-alert">{rule.reads}</span> and flags {rule.flags}.
        </p>
      </Box>
      <Arrow />
      <div className="grid grid-cols-2 gap-3">
        <Box title="Dashboard">
          <p className="text-sm text-muted">The view: shows telemetry as it arrives</p>
        </Box>
        <Box title="SQLite">
          <p className="text-sm text-muted">Keeps a lasting record of anomalies</p>
        </Box>
      </div>
      <figcaption className="mt-3 text-sm text-muted">
        A generic sketch of how Strategy and MVC can fit a monitor like this. It is not the team’s code, and the real class layout may differ.
      </figcaption>
    </figure>
  );
}
