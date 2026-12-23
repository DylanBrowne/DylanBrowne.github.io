import { passProgress } from "./motion";
import { addScene, isLive } from "./scenes";

/** Shows each part of a picture once the scroll reaches its `data-at`. Scrolling back hides it again. */
export function startPicture(root: HTMLElement) {
  const parts = [...root.querySelectorAll<HTMLElement | SVGElement>("[data-at]")].map((element) => ({ element, at: Number(element.dataset.at) }));
  if (!isLive() || !parts.length) return; // The finished picture is already on the page.
  addScene({
    element: root,
    progress: ({ top, height }) => passProgress(top, height, innerHeight),
    draw: (progress) => parts.forEach(({ element, at }) => element.classList.toggle("on", progress > 0 && progress >= at)),
  });
}
