import { describe, expect, it } from "vitest";
import { APP_THRESHOLD_G, SAMPLE_HZ, detect, score } from "@/lib/signal";
import { BOARD_COLUMNS, BOARD_ROWS, DANGER_HEIGHT, addRow, isDanger, rowCells } from "@/lib/stack";

describe("pothole trigger sketch", () => {
  it("waits five seconds between detections", () => {
    const samples = Array.from({ length: 120 }, () => 3);
    expect(detect(samples, APP_THRESHOLD_G)).toEqual([0, 5 * SAMPLE_HZ, 10 * SAMPLE_HZ]);
  });

  it("ignores readings at or below the threshold", () => {
    expect(detect([2.5, 2.5, 1], 2.5)).toEqual([]);
  });

  it("shows the trade-off the caption describes at every slider position", () => {
    for (let tenths = 15; tenths <= 36; tenths += 1) {
      const { caught, potholes, falseAlarms } = score(tenths / 10);
      expect(caught === potholes && falseAlarms === 0).toBe(false);
    }
  });
});

describe("stack sketch", () => {
  it("never grows past the board", () => {
    expect(addRow(BOARD_ROWS)).toBe(BOARD_ROWS);
  });

  it("warns from the danger height up", () => {
    expect(isDanger(DANGER_HEIGHT - 1)).toBe(false);
    expect(isDanger(DANGER_HEIGHT)).toBe(true);
  });

  it("leaves exactly one gap in each row", () => {
    for (let row = 0; row < BOARD_ROWS; row += 1) {
      expect(rowCells(row).filter(Boolean)).toHaveLength(BOARD_COLUMNS - 1);
    }
  });
});
