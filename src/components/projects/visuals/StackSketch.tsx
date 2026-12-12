"use client";

import { useState } from "react";
import { BOARD_COLUMNS, BOARD_ROWS, addRow, isDanger, rowCells } from "@/lib/stack";

export function StackSketch() {
  const [height, setHeight] = useState(3);
  const danger = isDanger(height);

  return (
    <figure className="m-0 max-w-[17rem]">
      <div
        aria-hidden="true"
        data-testid="board"
        data-danger={danger || undefined}
        className={`grid gap-px border-4 bg-raised p-1 ${danger ? "flash border-alert" : "border-line"}`}
        style={{ gridTemplateColumns: `repeat(${BOARD_COLUMNS}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: BOARD_ROWS }, (_, row) => {
          const fromBottom = BOARD_ROWS - 1 - row;
          return rowCells(fromBottom).map((filled, column) => (
            <span
              key={`${row}-${column}`}
              className={`aspect-square ${
                fromBottom < height && filled ? (fromBottom % 2 ? "bg-next" : "bg-built") : "bg-ink"
              }`}
            />
          ));
        })}
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" className="button text-sm" onClick={() => setHeight(addRow)}>
          Add a row
        </button>
        <button type="button" className="button text-sm" onClick={() => setHeight(0)}>
          Clear
        </button>
      </div>
      <p className="mt-2 min-h-12 text-sm text-muted" role="status">
        Stack height {height}.{" "}
        {danger ? "The detector fired and the border listener raised a warning." : "The detector is watching."}
      </p>
      <figcaption className="mt-1 text-sm text-muted">
        A browser sketch of the detector-and-listener idea. It is not the team’s Java code.
      </figcaption>
    </figure>
  );
}
