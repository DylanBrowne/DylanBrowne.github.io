import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { clipRing, contains, DIVE_TARGET, decodeRing, encodeRing, traceRing, type Point, type TerrainData } from "../src/scripts/terrain.ts";

test("a ring survives encoding to the nearest tenth of a unit", () => {
  const ring: Point[] = [[1.24, 2], [10.5, 2.25], [10.5, 9.98], [-3.1, 4]];
  const decoded = decodeRing(encodeRing(ring));
  assert.equal(decoded.length, ring.length);
  decoded.forEach(([x, y], i) => {
    assert.ok(Math.abs(x - ring[i]![0]) <= 0.051 && Math.abs(y - ring[i]![1]) <= 0.051);
  });
});

test("traceRing draws one smooth closed curve through the ring", () => {
  const calls: string[] = [];
  traceRing([[0, 0], [10, 0], [10, 10], [0, 10]], {
    moveTo: (x, y) => calls.push(`M${x},${y}`),
    quadraticCurveTo: (cx, cy, x, y) => calls.push(`Q${cx},${cy},${x},${y}`),
    closePath: () => calls.push("Z"),
  });
  assert.deepEqual(calls, ["M5,0", "Q10,0,10,5", "Q10,10,5,10", "Q0,10,0,5", "Q0,0,5,0", "Z"]);
});

test("clipRing cuts a ring to a box and drops rings outside it", () => {
  const box = { x: 0, y: 0, size: 10 };
  const clipped = clipRing([[-5, 2], [15, 2], [15, 8], [-5, 8]], box);
  assert.ok(clipped.length >= 4);
  assert.ok(clipped.every(([x, y]) => x >= 0 && x <= 10 && y >= 0 && y <= 10));
  assert.deepEqual(clipRing([[20, 20], [30, 20], [30, 30]], box), []);
});

test("a clipped ring keeps square corners when it is drawn", () => {
  const visited: string[] = [];
  const box = { x: 0, y: 0, size: 10 };
  traceRing(clipRing([[-5, -5], [15, -5], [15, 15], [-5, 15]], box), {
    moveTo: (x, y) => visited.push(`${x},${y}`),
    quadraticCurveTo: (_cx, _cy, x, y) => visited.push(`${x},${y}`),
    closePath: () => {},
  });
  for (const corner of ["0,0", "10,0", "10,10", "0,10"]) {
    assert.ok(visited.includes(corner), `the outline cuts across the corner at ${corner}`);
  }
});

const data = JSON.parse(readFileSync("src/data/terrain.json", "utf8")) as TerrainData;

test("the opening dives into open water, not into a hillside", () => {
  for (const layer of data.layers) {
    assert.equal(contains(layer.rings.map(decodeRing), DIVE_TARGET), false, `level ${layer.level} m covers the dive target`);
  }
});

test("layers are ordered from deepest to highest", () => {
  const levels = data.layers.map((l) => l.level);
  assert.deepEqual(levels, [...levels].sort((a, b) => a - b));
});

test("every place is on the map and every link joins two places", () => {
  assert.ok(data.places.length >= 200);
  for (const [name, x, y] of data.places) {
    assert.ok(x >= 0 && x <= data.width && y >= 0 && y <= data.height, `${name} is off the map`);
  }
  for (const [a, b] of data.links) {
    assert.ok(a !== b && data.places[a] && data.places[b]);
  }
});

test("place names contain nothing but places", () => {
  const unwanted = /suicide|murder|death|killing|shooting|attack|disaster|accident|prison|correction/i;
  assert.deepEqual(data.places.filter(([name]) => unwanted.test(name)), []);
});
