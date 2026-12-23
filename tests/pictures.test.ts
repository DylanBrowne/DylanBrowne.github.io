import assert from "node:assert/strict";
import { test } from "node:test";
import { crawl, SITE } from "../src/scripts/crawl.ts";
import { passProgress } from "../src/scripts/motion.ts";
import { BURST, joltAt, POTHOLE, ROAD_LENGTH, TRIGGER } from "../src/scripts/road.ts";
import { BOARD, buildStack, heightOf, HEIGHTS, stateFor } from "../src/scripts/stack.ts";

test("the crawler visits every page once, nearest pages first", () => {
  const { order } = crawl(SITE, "home");
  assert.equal(new Set(order).size, order.length);
  assert.deepEqual([...order].sort(), Object.keys(SITE).sort());
  assert.deepEqual(order.slice(0, 4), ["home", ...SITE.home!]);
});

test("a page linked from several places is only found once", () => {
  const { found, repeats } = crawl({ a: ["b", "c"], b: ["c", "a"], c: ["b"] }, "a");
  assert.deepEqual(found, [["a", "b"], ["a", "c"]]);
  assert.deepEqual(repeats, [["b", "c"], ["b", "a"], ["c", "b"]]);
});

test("only the pothole sets off a recording", () => {
  for (let x = 0; x < POTHOLE; x++) assert.ok(joltAt(x) <= TRIGGER, `ordinary road triggers at ${x}`);
  assert.ok(joltAt(BURST.start) > TRIGGER);
  for (let x = BURST.end; x <= ROAD_LENGTH; x++) assert.ok(joltAt(x) <= TRIGGER, `still triggering at ${x}`);
});

test("warnings start at the same heights as in the game", () => {
  assert.equal(stateFor(11), "Normal");
  assert.equal(stateFor(12), "Worry");
  assert.equal(stateFor(16), "Worry");
  assert.equal(stateFor(17), "Panic");
});

test("a stack is made of whole pieces that fit the board without overlapping", () => {
  assert.deepEqual(HEIGHTS.map(stateFor), ["Normal", "Worry", "Panic"]);
  for (const target of HEIGHTS) {
    const pieces = buildStack(target);
    const cells = pieces.flatMap(({ cells }) => cells);
    assert.ok(pieces.every(({ cells }) => cells.length === 4));
    assert.equal(new Set(cells.map(([c, r]) => `${c},${r}`)).size, cells.length);
    assert.ok(cells.every(([c, r]) => c >= 0 && c < BOARD.columns && r >= 0 && r < BOARD.rows));
    assert.equal(heightOf(pieces), target);
  }
});

test("no row is complete, because the game would have cleared it", () => {
  const cells = buildStack(18).flatMap(({ cells }) => cells);
  for (let row = 0; row < BOARD.rows; row++) assert.ok(cells.filter(([, r]) => r === row).length < BOARD.columns);
});

test("a picture starts drawing as it enters and finishes when centered", () => {
  assert.equal(passProgress(900, 400, 900), 0);
  assert.equal(passProgress(250, 400, 900), 1);
  assert.ok(passProgress(500, 400, 900) > 0.3 && passProgress(500, 400, 900) < 0.7);
  assert.equal(passProgress(-200, 1500, 900), 1);
});
