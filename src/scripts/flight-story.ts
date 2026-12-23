import { captionsOf } from "./captions";
import { CALM_FLIGHTS, FLAGGED, flightFrame, flightTime, toView, TROUBLED_FLIGHT, VIEW } from "./flight";
import { clamp, easeInOut, easeOut, fadeBetween, lerp, range, type Fade } from "./motion";
import { addScene, isLive } from "./scenes";

/** The checks get the longest caption, because seven problems show up during it. The flight's own pace is in flight.ts. */
const CAPTIONS: Fade[] = [
  [-1, 0, 0.06, 0.09],
  [0.09, 0.13, 0.26, 0.3],
  [0.3, 0.34, 0.74, 0.77],
  [0.78, 0.83, 2, 3],
];
/** The part of the scroll during which the failed readings move to the list. */
const FILING = [0.77, 0.92] as const;
const LAST = TROUBLED_FLIGHT.length - 1;

/** Drones report as they fly. Readings that fail a check light up, then collect in a list. */
export function startFlightStory(root: HTMLElement) {
  if (!isLive()) return; // The finished picture is already on the page.
  const showCaption = captionsOf(root, CAPTIONS);
  const picture = root.querySelector<HTMLElement>("[data-flight]")!;
  const svg = picture.querySelector("svg")!;
  const readout = picture.querySelector<HTMLElement>("[data-readout]")!;
  const rings = [...picture.querySelectorAll<SVGElement>("[data-ring]")];
  const rows = [...picture.querySelectorAll<HTMLElement>("[data-flag]")];
  const groups = [...picture.querySelectorAll<SVGElement>("[data-drone]")];
  const drones = [...CALM_FLIGHTS, TROUBLED_FLIGHT].map((flight, i) => {
    const part = (name: string) => groups[i]!.querySelector(`[data-part="${name}"]`);
    return { flight, group: groups[i]!, parts: { line: part("line"), gap: part("gap"), shadow: part("shadow"), beads: part("beads"), lit: part("lit"), dim: part("dim"), dark: part("dark") }, body: part("body")!, ground: part("ground")! };
  });

  /** Where drawing coordinates end up inside the picture, and where each list row belongs. */
  let toPicture = (x: number, y: number): [number, number] => [x, y];
  let homes: { x: number; y: number; width: number; height: number }[] = [];
  let width = 0;
  let readoutSize = { width: 110, height: 72 };

  const resize = () => {
    const box = picture.getBoundingClientRect();
    const art = svg.getBoundingClientRect();
    const scale = Math.min(art.width / VIEW.width, art.height / VIEW.height);
    const left = art.left - box.left + (art.width - VIEW.width * scale) / 2;
    const top = art.top - box.top + (art.height - VIEW.height * scale) / 2;
    toPicture = (x, y) => [left + x * scale, top + y * scale];
    homes = rows.map((row) => ({ x: row.offsetLeft, y: row.offsetTop, width: row.offsetWidth, height: row.offsetHeight }));
    width = box.width;
    readoutSize = { width: 110, height: readout.offsetHeight || 72 };
  };

  /** Up and to the right of a point, kept inside the picture. */
  const above = (x: number, y: number, itemWidth: number, itemHeight: number): [number, number] => {
    const [px, py] = toPicture(x, y);
    return [clamp(px + 12, 0, width - itemWidth), py - itemHeight - 16];
  };

  const draw = (progress: number) => {
    showCaption(progress);
    const time = flightTime(progress);
    const filing = range(progress, ...FILING);

    for (const { flight, group, parts, body, ground } of drones) {
      const { drone, ...paths } = flightFrame(flight, time);
      for (const [name, element] of Object.entries(parts)) element?.setAttribute("d", paths[name as keyof typeof parts]);
      body.setAttribute("d", drone.shape);
      body.setAttribute("transform", `translate(${drone.x.toFixed(1)} ${drone.y.toFixed(1)})`);
      ground.setAttribute("cx", drone.groundX.toFixed(1));
      ground.setAttribute("cy", drone.groundY.toFixed(1));
      group.style.opacity = lerp(1, 0.5, filing).toFixed(3);
    }

    const { now, drone } = flightFrame(TROUBLED_FLIGHT, time);
    readout.textContent = `${now.altitude.toFixed(0)} m high\n${now.speed.toFixed(0)} mph\n${now.battery.toFixed(0)}% battery`;
    const [readoutX, readoutY] = above(drone.x, drone.y, readoutSize.width, readoutSize.height);
    readout.style.transform = `translate(${(readoutX + 10).toFixed(1)}px, ${readoutY.toFixed(1)}px)`;
    readout.style.opacity = fadeBetween(progress, [0.08, 0.12, 0.26, 0.3]).toFixed(3);

    FLAGGED.forEach(({ second, reading }, i) => {
      const ring = rings[i]!;
      const row = rows[i]!;
      const home = homes[i]!;
      const found = clamp((time - second + 0.4) / 0.8);
      ring.style.opacity = found.toFixed(3);
      ring.style.transform = `scale(${lerp(2.6, 1, easeOut(found)).toFixed(3)})`;

      // Each label shows until the next problem, then waits to be filed.
      const next = FLAGGED[i + 1]?.second ?? LAST + 4;
      const filed = easeInOut(clamp(filing * 1.6 - i * 0.1));
      const label = Math.max(found * (1 - clamp((time - next + 1.6) / 1.2)), range(filed, 0, 0.35));
      const [x, y] = above(...toView(reading.x, reading.y, reading.altitude), home.width, home.height);
      row.style.opacity = label.toFixed(3);
      row.style.transform = `translate(${(lerp(x - home.x, 0, filed)).toFixed(1)}px, ${lerp(y - home.y, 0, filed).toFixed(1)}px)`;
    });
  };

  const redraw = addScene({ element: root, resize, draw });
  // The list changes size once its font arrives.
  document.fonts.ready.then(() => {
    resize();
    redraw();
  });
}
