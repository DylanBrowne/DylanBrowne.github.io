/** Math for tying a scene to the scroll position. Progress always runs from 0 to 1. */

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

/** Maps the part of `progress` between `start` and `end` onto 0 to 1. */
export const range = (progress: number, start: number, end: number) =>
  clamp((progress - start) / (end - start));

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** When something fades in (first two values) and out again (last two). */
export type Fade = readonly [inStart: number, inEnd: number, outStart: number, outEnd: number];

export const fadeBetween = (progress: number, [a, b, c, d]: Fade) =>
  range(progress, a, b) * (1 - range(progress, c, d));

/** For a picture in the normal flow of the page: 0 as it enters from below, 1 once it is centered. */
export const passProgress = (top: number, height: number, viewport: number) => {
  const start = viewport * 0.85;
  const end = Math.min(viewport * 0.5, Math.max(0, (viewport - height) / 2));
  return clamp((start - top) / (start - end));
};

/** How far a tall scene has scrolled past, given where its top edge is on screen. */
export const sceneProgress = (top: number, height: number, viewport: number) =>
  height <= viewport ? (top < 0 ? 1 : 0) : clamp(-top / (height - viewport));
