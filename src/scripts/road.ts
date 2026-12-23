/** A made-up stretch of road, with the motion a phone would feel driving along it. */

export const ROAD_LENGTH = 760;
export const POTHOLE = 455;

/** The app starts recording above this, in g. From index.tsx in the pothole project. */
export const TRIGGER = 2.5;

/** Half a second at 30 mph, if the drawn road is 40 meters long. */
const RECORDING = 127;

/** Total acceleration in g. A phone at rest feels 1 g. */
export function joltAt(x: number): number {
  const rumble = 0.14 * Math.sin(x / 9) + 0.09 * Math.sin(x / 4.3 + 1);
  const since = x - POTHOLE;
  const jolt = since < 0 ? 0 : 2.4 * Math.exp(-since / 40) * Math.cos(since / 13);
  return Math.max(0.15, 1 + rumble + jolt);
}

const start = Array.from({ length: ROAD_LENGTH }, (_, x) => x).find((x) => joltAt(x) > TRIGGER)!;

/** The part of the road the app records. */
export const BURST = { start, end: start + RECORDING };
