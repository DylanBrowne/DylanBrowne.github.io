/**
 * A made-up accelerometer trace for illustrating the pothole trigger. Not recorded data.
 * The 2.5 g threshold and 5 s cooldown match the values in the app.
 */
export const SAMPLE_HZ = 10;
export const APP_THRESHOLD_G = 2.5;
export const COOLDOWN_SECONDS = 5;

export type JoltKind = "pothole" | "speed bump" | "dropped phone";

export const jolts: { at: number; peak: number; kind: JoltKind }[] = [
  { at: 6, peak: 3.4, kind: "pothole" },
  { at: 15, peak: 1.9, kind: "speed bump" },
  { at: 23, peak: 2.3, kind: "pothole" },
  { at: 32, peak: 3.1, kind: "dropped phone" },
];

export const DURATION_SECONDS = 40;

/** Total acceleration in g: about 1 g of gravity, road noise, and the jolts above. */
export const trace: number[] = Array.from({ length: DURATION_SECONDS * SAMPLE_HZ + 1 }, (_, i) => {
  const noise = 0.09 * Math.sin(i * 1.7) + 0.06 * Math.sin(i * 0.53) + 0.04 * Math.sin(i * 4.1);
  const jolt = jolts.find((j) => Math.abs(i - j.at * SAMPLE_HZ) <= 2);
  if (!jolt) return 1 + noise;
  const falloff = [1, 0.55, 0.2][Math.abs(i - jolt.at * SAMPLE_HZ)] ?? 0;
  return 1 + (jolt.peak - 1) * falloff;
});

/** Sample indexes where the trigger would fire. */
export function detect(samples: readonly number[], threshold: number): number[] {
  const hits: number[] = [];
  let readyAt = 0;
  samples.forEach((value, i) => {
    if (value > threshold && i >= readyAt) {
      hits.push(i);
      readyAt = i + COOLDOWN_SECONDS * SAMPLE_HZ;
    }
  });
  return hits;
}

export function score(threshold: number) {
  const fired = detect(trace, threshold).map((i) =>
    jolts.find((j) => Math.abs(i - j.at * SAMPLE_HZ) <= 2),
  );
  const potholes = jolts.filter((j) => j.kind === "pothole").length;
  const caught = fired.filter((j) => j?.kind === "pothole").length;
  return { potholes, caught, falseAlarms: fired.length - caught };
}
