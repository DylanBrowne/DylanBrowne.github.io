import assert from "node:assert/strict";
import { test } from "node:test";

// Just enough of a browser to run the scroll loop by hand.
const listeners: Record<string, (() => void)[]> = {};
let waiting: ((time: number) => void)[] = [];
let time = 0;
Object.assign(globalThis, {
  innerHeight: 800,
  addEventListener: (name: string, run: () => void) => (listeners[name] ??= []).push(run),
  requestAnimationFrame: (run: (time: number) => void) => waiting.push(run),
});
const { addScene } = await import("../src/scripts/scenes.ts");

const HEIGHT = 2400;
const scroll = () => listeners.scroll!.forEach((run) => run());
const nextFrame = (gap: number) => {
  time += gap;
  const due = waiting;
  waiting = [];
  due.forEach((run) => run(time));
};

/** A scene three screens tall that writes down everything asked of it. */
function fakeScene() {
  const scene = { top: 0, log: [] as (number | "simplify")[] };
  const element = { getBoundingClientRect: () => ({ top: scene.top, bottom: scene.top + HEIGHT, height: HEIGHT }) };
  addScene({
    element: element as unknown as HTMLElement,
    draw: (progress) => scene.log.push(progress),
    simplify: () => scene.log.push("simplify"),
  });
  return scene;
}

const resting = fakeScene();
const moving = fakeScene();
/** Scrolls back and forth without stopping, at a steady speed. */
const keepScrolling = (frames: number, gap: number) => {
  for (let i = 0; i < frames; i++) {
    moving.top = i % 80 < 40 ? -1600 : 0;
    scroll();
    nextFrame(gap);
  }
};

test("a scene catches up with the scrollbar, then stops asking for frames", () => {
  nextFrame(16);
  assert.deepEqual(moving.log, [0]);
  moving.top = -800;
  scroll();
  nextFrame(16);
  assert.ok((moving.log.at(-1) as number) > 0 && (moving.log.at(-1) as number) < 0.5);
  for (let i = 0; i < 80; i++) nextFrame(16);
  assert.equal(moving.log.at(-1), 0.5);
  assert.equal(waiting.length, 0);
});

test("30 frames a second, as in a phone's low power mode, isn't treated as slow", () => {
  keepScrolling(200, 33.4);
  assert.ok(!moving.log.includes("simplify"));
});

test("a slow device is asked to draw less once, and then every scene is drawn again", () => {
  keepScrolling(300, 60);
  for (const { log } of [moving, resting]) {
    assert.equal(log.filter((entry) => entry === "simplify").length, 1);
    assert.equal(typeof log[log.indexOf("simplify") + 1], "number");
  }
});
