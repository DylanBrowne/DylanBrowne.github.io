import assert from "node:assert/strict";
import { test } from "node:test";
import { clamp, easeInOut, fadeBetween, lerp, range, sceneProgress } from "../src/scripts/motion.ts";

test("clamp keeps values inside the bounds", () => {
  assert.equal(clamp(-1), 0);
  assert.equal(clamp(0.4), 0.4);
  assert.equal(clamp(9), 1);
});

test("range maps a slice of the scroll onto 0 to 1", () => {
  assert.equal(range(0.1, 0.2, 0.4), 0);
  assert.ok(Math.abs(range(0.3, 0.2, 0.4) - 0.5) < 1e-9);
  assert.equal(range(0.9, 0.2, 0.4), 1);
});

test("easing starts and ends exactly on its limits", () => {
  assert.equal(easeInOut(0), 0);
  assert.equal(easeInOut(1), 1);
  assert.equal(lerp(10, 20, 0.5), 15);
});

test("fadeBetween is hidden, then visible, then hidden again", () => {
  const at = [0.2, 0.3, 0.6, 0.7] as const;
  assert.equal(fadeBetween(0.1, at), 0);
  assert.equal(fadeBetween(0.45, at), 1);
  assert.equal(fadeBetween(0.8, at), 0);
});

test("sceneProgress runs from entering the top to leaving the bottom", () => {
  assert.equal(sceneProgress(100, 3000, 1000), 0);
  assert.equal(sceneProgress(-1000, 3000, 1000), 0.5);
  assert.equal(sceneProgress(-2500, 3000, 1000), 1);
});

test("a scene no taller than the screen never divides by zero", () => {
  assert.equal(sceneProgress(0, 1000, 1000), 0);
  assert.equal(sceneProgress(-10, 800, 1000), 1);
});
