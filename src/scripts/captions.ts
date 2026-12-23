import { fadeBetween, range, type Fade } from "./motion";
import { reveal } from "./scenes";

/**
 * Returns a function that shows the right caption for a scroll position. `fades` says when each one is
 * on screen: the title, then the three layers every pictured project has.
 */
export function captionsOf(root: HTMLElement, fades: Fade[]) {
  const captions = [...root.querySelectorAll<HTMLElement>("[data-caption]")];
  return (progress: number) =>
    captions.forEach((caption, i) => {
      const fade = fades[i]!;
      reveal(caption, fadeBetween(progress, fade), 26 * (1 - range(progress, fade[0], fade[1])) - 26 * range(progress, fade[2], fade[3]));
    });
}
