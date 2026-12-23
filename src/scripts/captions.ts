import { fadeBetween, range, type Fade } from "./motion";
import { reveal } from "./scenes";

/** When each caption of a story is on screen: the title, then the three layers every pictured project has. */
const FADES: Fade[] = [
  [-1, 0, 0.1, 0.14],
  [0.15, 0.19, 0.31, 0.35],
  [0.38, 0.43, 0.6, 0.64],
  [0.72, 0.8, 2, 3],
];

/** Returns a function that shows the right caption for a scroll position. */
export function captionsOf(root: HTMLElement) {
  const captions = [...root.querySelectorAll<HTMLElement>("[data-caption]")];
  return (progress: number) =>
    captions.forEach((caption, i) => {
      const fade = FADES[i]!;
      reveal(caption, fadeBetween(progress, fade), 26 * (1 - range(progress, fade[0], fade[1])) - 26 * range(progress, fade[2], fade[3]));
    });
}
