import assert from "node:assert/strict";
import { test } from "node:test";
import { AREA, CALM_FLIGHTS, findProblems, flightFrame, TROUBLED_FLIGHT, VIEW, type Reading } from "../src/scripts/flight.ts";

const calm: Reading = { x: 100, y: 100, altitude: 80, speed: 40, heading: 10, battery: 50 };
const checksFor = (change: Partial<Reading>, before: Partial<Reading> = {}) =>
  findProblems({ ...calm, ...before }, { ...calm, ...change }).map(({ check }) => check);

test("an ordinary reading passes every check", () => {
  assert.deepEqual(checksFor({ x: 118, altitude: 84, speed: 44, heading: 20, battery: 49.5 }), []);
});

test("each limit matches the drone project's own rule, including at the edge", () => {
  assert.deepEqual(checksFor({ altitude: 120 }, { altitude: 115 }), []);
  assert.deepEqual(checksFor({ altitude: 120.5 }, { altitude: 115 }), ["altitude"]);
  assert.deepEqual(checksFor({ altitude: 70 }), ["altitude change"]);
  assert.deepEqual(checksFor({ speed: 60 }, { speed: 55 }), []);
  assert.deepEqual(checksFor({ speed: 61 }, { speed: 55 }), ["speed"]);
  assert.deepEqual(checksFor({ speed: 20 }), ["speed change"]);
  assert.deepEqual(checksFor({ heading: 55 }), []);
  assert.deepEqual(checksFor({ heading: 56 }), ["turn"]);
  assert.deepEqual(checksFor({ x: 150 }), []);
  assert.deepEqual(checksFor({ x: 151 }), ["jump"]);
});

test("low battery is reported once, when it first reaches the limit", () => {
  assert.deepEqual(checksFor({ battery: 15 }, { battery: 15.5 }), ["battery"]);
  assert.deepEqual(checksFor({ battery: 14.5 }, { battery: 15 }), []);
});

const problemsIn = (flight: Reading[]) =>
  flight.flatMap((reading, second) => (second ? findProblems(flight[second - 1]!, reading).map(({ check }) => ({ check, second })) : []));

test("the troubled flight sets off all seven checks once, one at a time", () => {
  const problems = problemsIn(TROUBLED_FLIGHT);
  assert.equal(problems.length, 7);
  assert.equal(new Set(problems.map(({ check }) => check)).size, 7);
  assert.equal(new Set(problems.map(({ second }) => second)).size, 7);
});

test("nothing goes wrong until the first caption has had its say", () => {
  assert.ok(problemsIn(TROUBLED_FLIGHT)[0]!.second / (TROUBLED_FLIGHT.length - 1) > 0.42);
});

test("the other drones fly without a problem", () => {
  for (const flight of CALM_FLIGHTS) assert.deepEqual(problemsIn(flight), []);
});

test("every drone stays over the ground and inside the picture", () => {
  for (const flight of [TROUBLED_FLIGHT, ...CALM_FLIGHTS]) {
    flight.forEach(({ x, y, altitude }, second) => {
      assert.ok(x >= 0 && x <= AREA.width && y >= 0 && y <= AREA.depth && altitude > 0, `leaves the area at ${second}s: ${x.toFixed(0)}, ${y.toFixed(0)}`);
      const { drone } = flightFrame(flight, second);
      assert.ok(drone.x > 20 && drone.x < VIEW.width - 20 && drone.y > 15 && drone.y < VIEW.height, `leaves the picture at ${second}s`);
    });
  }
});

test("a frame only draws the readings received so far", () => {
  const beads = (time: number) => flightFrame(TROUBLED_FLIGHT, time).beads.split("M").length - 1;
  assert.equal(beads(0), 1);
  assert.equal(beads(10.6), 11);
  assert.equal(beads(TROUBLED_FLIGHT.length - 1), TROUBLED_FLIGHT.length);
});
