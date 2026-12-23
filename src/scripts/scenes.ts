import { lerp, sceneProgress } from "./motion";

export interface Scene {
  element: HTMLElement;
  /** Called at the start and whenever the window changes size. */
  resize?: () => void;
  /** How far along the scene is, given where it is on screen. By default, how far a tall scene has scrolled past. */
  progress?: (box: DOMRect) => number;
  /** Draws the scene at a scroll position from 0 to 1. */
  draw: (progress: number) => void;
  /** Called once if this device can't keep up, so the scene can draw less. */
  simplify?: () => void;
}

/** How quickly a scene catches up with the scrollbar, per frame. */
const FOLLOW = 0.18;
const SLOW_FRAME_MS = 30;
const SAMPLE = 40;

export const isLive = () => document.documentElement.classList.contains("live");

const running: { scene: Scene; now: number | null; dirty: boolean }[] = [];
let frame = 0;
let previous = 0;
let samples: number[] = [];

function watchSpeed(time: number) {
  if (previous) samples.push(time - previous);
  previous = time;
  if (samples.length < SAMPLE) return;
  const middle = samples.sort((a, b) => a - b)[SAMPLE >> 1]!;
  samples = [];
  if (middle > SLOW_FRAME_MS) running.forEach(({ scene }) => scene.simplify?.());
}

function tick(time: number) {
  let moving = false;
  for (const entry of running) {
    const box = entry.scene.element.getBoundingClientRect();
    if (box.bottom < -innerHeight || box.top > innerHeight * 2) continue;
    const goal = entry.scene.progress?.(box) ?? sceneProgress(box.top, box.height, innerHeight);
    const next = entry.now === null ? goal : lerp(entry.now, goal, FOLLOW);
    const progress = Math.abs(next - goal) < 0.0003 ? goal : next;
    if (progress !== entry.now || entry.dirty) {
      entry.now = progress;
      entry.dirty = false;
      entry.scene.draw(progress);
    }
    if (progress !== goal) moving = true;
  }
  if (moving) {
    watchSpeed(time);
    frame = requestAnimationFrame(tick);
  } else {
    frame = 0;
    previous = 0;
  }
}

function wake() {
  if (!frame) frame = requestAnimationFrame(tick);
}

let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  addEventListener("scroll", wake, { passive: true });
  let timer = 0;
  addEventListener("resize", () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      running.forEach((entry) => {
        entry.scene.resize?.();
        entry.dirty = true;
      });
      wake();
    }, 80);
  });
}

/** Ties a scene to the scrollbar. Returns a function that redraws it at the current position. */
export function addScene(scene: Scene) {
  const entry = { scene, now: null as number | null, dirty: true };
  running.push(entry);
  scene.resize?.();
  listen();
  wake();
  return () => {
    entry.dirty = true;
    wake();
  };
}

/** Matches a canvas to its size on screen, limiting how many extra pixels a sharp display asks for. */
export function fitCanvas(canvas: HTMLCanvasElement, maxDensity: number) {
  const density = Math.min(devicePixelRatio || 1, maxDensity);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  return { width, height, density };
}

/** Sets opacity and vertical shift, hiding fully faded elements from the pointer and keyboard. */
export function reveal(element: HTMLElement, opacity: number, shift = 0) {
  element.style.opacity = opacity.toFixed(3);
  element.style.transform = shift ? `translate3d(0, ${shift.toFixed(1)}px, 0)` : "";
  element.style.visibility = opacity < 0.01 ? "hidden" : "";
}
