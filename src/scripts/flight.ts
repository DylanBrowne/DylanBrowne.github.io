/**
 * Three made-up flights for the Drone Monitor scene, checked with the limits the real project uses.
 * Shared by the static diagram and the scroll scene, so it uses no browser APIs.
 */

import { clamp, lerp, range, type Fade } from "./motion.ts";
import { obliqueView, spot, SQUASH, TURN } from "./oblique.ts";

/** What a drone reports once a second. Position in meters, altitude in meters, speed in mph. */
export interface Reading {
  x: number;
  y: number;
  altitude: number;
  speed: number;
  heading: number;
  battery: number;
}

/** From DroneMonitorController.java in the drone project. */
const LIMITS = { altitude: 120, altitudeChange: 10, speed: 60, speedChange: 20, turn: 45, jump: 50, battery: 15 };

export interface Problem {
  check: "altitude" | "altitude change" | "speed" | "speed change" | "turn" | "jump" | "battery";
  label: string;
}

/** The project's seven checks, each comparing a reading with the one before it. */
export function findProblems(previous: Reading, current: Reading): Problem[] {
  const climbed = current.altitude - previous.altitude;
  const sped = current.speed - previous.speed;
  const turned = Math.abs(current.heading - previous.heading);
  const moved = Math.hypot(current.x - previous.x, current.y - previous.y);
  const problems: [failed: boolean, check: Problem["check"], label: string][] = [
    [moved > LIMITS.jump, "jump", `Jumped ${moved.toFixed(0)} m`],
    [current.speed > LIMITS.speed, "speed", `Over ${LIMITS.speed} mph`],
    [current.battery <= LIMITS.battery && previous.battery > LIMITS.battery, "battery", `Battery at ${LIMITS.battery}%`],
    [turned > LIMITS.turn, "turn", `Turned ${turned.toFixed(0)}°`],
    [Math.abs(sped) >= LIMITS.speedChange, "speed change", `${sped < 0 ? "Slowed" : "Sped up"} ${Math.abs(sped).toFixed(0)} mph`],
    [current.altitude > LIMITS.altitude, "altitude", `Above ${LIMITS.altitude} m`],
    [Math.abs(climbed) >= LIMITS.altitudeChange, "altitude change", `${climbed < 0 ? "Dropped" : "Climbed"} ${Math.abs(climbed).toFixed(0)} m`],
  ];
  return problems.filter(([failed]) => failed).map(([, check, label]) => ({ check, label }));
}

/** The ground the drones fly over, in meters. */
export const AREA = { width: 760, depth: 460 };

const METERS_PER_SECOND = 0.44704;
const BATTERY_PER_SECOND = 0.5;

/** A stretch of flight that eases to new values. One second makes the change abrupt. */
interface Leg {
  seconds: number;
  heading?: number;
  speed?: number;
  altitude?: number;
  /** A false position report: the drone appears somewhere else. */
  jump?: [x: number, y: number];
}

function fly(start: Reading, legs: Leg[]): Reading[] {
  const flight = [start];
  for (const leg of legs) {
    const from = flight.at(-1)!;
    for (let i = 1; i <= leg.seconds; i++) {
      const last = flight.at(-1)!;
      const toward = (key: "heading" | "speed" | "altitude") => from[key] + (((leg[key] ?? from[key]) - from[key]) * i) / leg.seconds;
      const [heading, speed, altitude] = [toward("heading"), toward("speed"), toward("altitude")];
      const angle = (heading * Math.PI) / 180;
      flight.push({
        heading,
        speed,
        altitude,
        x: last.x + Math.cos(angle) * speed * METERS_PER_SECOND + (leg.jump?.[0] ?? 0),
        y: last.y + Math.sin(angle) * speed * METERS_PER_SECOND + (leg.jump?.[1] ?? 0),
        battery: last.battery - BATTERY_PER_SECOND,
      });
    }
  }
  return flight;
}

export const TROUBLED_FLIGHT = fly({ x: 40, y: 360, altitude: 12, speed: 18, heading: 10, battery: 46 }, [
  { seconds: 9, heading: -40, speed: 30, altitude: 62 },
  { seconds: 10, heading: -95, speed: 32, altitude: 88 },
  { seconds: 9, heading: 35, speed: 34, altitude: 80 },
  { seconds: 1, heading: 100 },
  { seconds: 5, heading: 60, speed: 38, altitude: 76 },
  { seconds: 1, altitude: 58 },
  { seconds: 5, heading: -35, speed: 40, altitude: 96 },
  { seconds: 1, jump: [44, -58] },
  { seconds: 4, heading: 10, altitude: 118 },
  { seconds: 1, altitude: 124 },
  { seconds: 4, heading: 45, speed: 54, altitude: 102 },
  { seconds: 1, speed: 63 },
  { seconds: 3, heading: 95, speed: 50, altitude: 88 },
  { seconds: 1, speed: 22 },
  { seconds: 10, heading: 200, altitude: 34 },
]);

export const CALM_FLIGHTS = [
  fly({ x: 330, y: 70, altitude: 24, speed: 10, heading: 10, battery: 98 }, [
    { seconds: 22, heading: 15, speed: 16, altitude: 40 },
    { seconds: 22, heading: -35, speed: 16, altitude: 52 },
    { seconds: 21, heading: 80, speed: 12, altitude: 34 },
  ]),
  fly({ x: 690, y: 410, altitude: 20, speed: 14, heading: 200, battery: 90 }, [
    { seconds: 20, heading: 170, speed: 22, altitude: 44 },
    { seconds: 25, heading: 200, speed: 20, altitude: 36 },
    { seconds: 20, heading: 280, speed: 16, altitude: 52 },
  ]),
];

/** Every reading that failed a check, in the order it happened. */
export const FLAGGED = TROUBLED_FLIGHT.flatMap((reading, second) =>
  second === 0 ? [] : findProblems(TROUBLED_FLIGHT[second - 1]!, reading).map((problem) => ({ ...problem, second, reading })),
);

/** A time in the flight, as shown in the list. */
export const clock = (second: number) => `${Math.floor(second / 60)}:${String(second % 60).padStart(2, "0")}`;

/** When each caption shows. The checks get the longest one, because seven problems show up during it. */
export const CAPTIONS: Fade[] = [
  [-1, 0, 0.06, 0.09],
  [0.09, 0.13, 0.26, 0.3],
  [0.3, 0.34, 0.74, 0.77],
  [0.78, 0.83, 2, 3],
];

/** Where in the scroll the drones take off, the first and last problems show, and the drones stop. */
const PACE = { takeoff: 0.04, firstProblem: 0.33, lastProblem: 0.73, end: 0.77 };

/** Scroll positions, each with the second of the flight it shows. Every problem gets an equal share of the scroll. */
const STOPS = [
  [PACE.takeoff, 0],
  ...FLAGGED.map(({ second }, i) => [lerp(PACE.firstProblem, PACE.lastProblem, i / (FLAGGED.length - 1)), second + 0.6]),
  [PACE.end, TROUBLED_FLIGHT.length - 1],
] as [at: number, second: number][];

/** How far into the flight a scroll position is, in seconds. The flight slows down at each problem, so its label can be read. */
export function flightTime(progress: number) {
  const next = STOPS.findIndex(([at]) => at > progress);
  if (next === 0) return 0;
  if (next < 0) return TROUBLED_FLIGHT.length - 1;
  const [[from, start], [to, end]] = [STOPS[next - 1]!, STOPS[next]!];
  const t = range(progress, from, to);
  return lerp(start, end, t - (0.8 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI));
}

/** How visible a problem's ring and label are, `time` seconds into the flight. A label fades before the next problem. */
export function problemShown(index: number, time: number) {
  const next = FLAGGED[index + 1]?.second ?? Infinity;
  const ring = clamp((time - FLAGGED[index]!.second + 0.4) / 0.8);
  return { ring, label: ring * (1 - clamp((time - next + 1.6) / 1.2)) };
}

/** Size of the drawing, seen at an angle from above. */
export const VIEW = { width: 1000, height: 660 };
/** Height is stretched so that climbs and drops are easy to see. */
export const toView = obliqueView({ area: AREA, center: [VIEW.width / 2, 444], scale: 1.1, lift: 2.5 });

const isJump = (from: Reading, to: Reading) => findProblems(from, to).some(({ check }) => check === "jump");

const ARM = 22;
const ROTOR = 10;

/** Arms and four rotors, turned to face the heading and tilted like the ground. */
function droneShape(heading: number): string {
  const angle = (heading * Math.PI) / 180 + TURN;
  return [45, 135, 225, 315]
    .map((offset) => {
      const a = angle + (offset * Math.PI) / 180;
      const x = Math.cos(a) * ARM;
      const y = Math.sin(a) * ARM * SQUASH;
      const arc = `a${ROTOR} ${(ROTOR * SQUASH).toFixed(1)} 0 1 0`;
      return `M0 0L${spot([x, y])}M${spot([x - ROTOR, y])}${arc} ${ROTOR * 2} 0${arc} ${-ROTOR * 2} 0`;
    })
    .join("");
}

/** How much evening light a wall standing along this line on the ground catches. */
function lightOn(from: Reading, to: Reading): "lit" | "dim" | "dark" {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const light = Math.abs(dx * 0.8 - dy * 0.6) / (Math.hypot(dx, dy) || 1);
  return light > 0.8 ? "lit" : light > 0.4 ? "dim" : "dark";
}

/** Everything needed to draw one flight as it looks `time` seconds in, as SVG path data. */
export function flightFrame(flight: Reading[], time: number) {
  const second = Math.min(flight.length - 1, Math.floor(time));
  const from = flight[second]!;
  const to = flight[Math.min(flight.length - 1, second + 1)]!;
  // A false position report isn't travel, so the drone doesn't glide there.
  const part = isJump(from, to) ? 0 : time - second;
  const mix = (key: keyof Reading) => from[key] + (to[key] - from[key]) * part;
  const now: Reading = { x: mix("x"), y: mix("y"), altitude: mix("altitude"), speed: mix("speed"), heading: mix("heading"), battery: mix("battery") };

  let line = "";
  let gap = "";
  let shadow = "";
  let beads = "";
  /** The flight as a folded strip of paper standing on the ground, split by how light falls on it. */
  const wall = { lit: "", dim: "", dark: "" };
  const seen = [...flight.slice(0, second + 1), now];
  seen.forEach((reading, i) => {
    const point = spot(toView(reading.x, reading.y, reading.altitude));
    const ground = spot(toView(reading.x, reading.y, 0));
    const jumped = i > 0 && isJump(seen[i - 1]!, reading);
    if (jumped) gap = line.slice(Math.max(line.lastIndexOf("L"), line.lastIndexOf("M"))).replace("L", "M") + `L${point}`;
    line += (i === 0 || jumped ? "M" : "L") + point;
    shadow += (i === 0 || jumped ? "M" : "L") + ground;
    if (i > 0 && !jumped) {
      const previous = seen[i - 1]!;
      const [startTop, startGround] = [spot(toView(previous.x, previous.y, previous.altitude)), spot(toView(previous.x, previous.y, 0))];
      wall[lightOn(previous, reading)] += `M${startTop}L${point}L${ground}L${startGround}Z`;
    }
    if (i <= second) beads += `M${point}h0`;
  });
  const [x, y] = toView(now.x, now.y, now.altitude);
  const [groundX, groundY] = toView(now.x, now.y, 0);
  return { line, gap, shadow, beads, ...wall, drone: { x, y, groundX, groundY, shape: droneShape(now.heading) }, now };
}
