/**
 * Turns public elevation data for Puget Sound into the layered map used across the site.
 *
 *   npm run terrain
 *
 * Reads   src/data/places.json   reviewed place names and coordinates (from Wikidata, CC0)
 * Writes  src/data/terrain.json  layer outlines, places and links between neighbours
 *         src/assets/relief.webp still image shown before, or instead of, the live map
 *
 * Elevation comes from the Terrain Tiles dataset on AWS (https://registry.opendata.aws/terrain-tiles/).
 * Downloads are cached in node_modules/.cache/terrain.
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { contours } from "d3-contour";
import sharp from "sharp";
import { DEEP, LAYER_COLORS } from "../src/scripts/palette.ts";
import { contains, decodeRing, DIVE_TARGET, encodeRing, ringsToPathData, type Point, type TerrainData } from "../src/scripts/terrain.ts";

const AREA = { west: -123.75, south: 46.95, east: -121.35, north: 47.85 };
const ZOOM = 9;
const TILE = 256;
/** Meters. Low levels follow the shoreline and seabed; high ones are smoothed into broad shapes. */
const LEVELS = [-120, -40, 2, 60, 125, 230, 520, 950];
const MIN_RING_AREA = 26;
const SIMPLIFY = 0.32;
const LINKS_PER_PLACE = 2;

const tiles = 2 ** ZOOM;
const tileX = (lon: number) => ((lon + 180) / 360) * tiles;
const tileY = (lat: number) => {
  const r = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * tiles;
};
const left = tileX(AREA.west) * TILE;
const top = tileY(AREA.north) * TILE;
const width = Math.round(tileX(AREA.east) * TILE - left);
const height = Math.round(tileY(AREA.south) * TILE - top);

async function readElevation(): Promise<Float64Array> {
  const cache = "node_modules/.cache/terrain";
  mkdirSync(cache, { recursive: true });
  const grid = new Float64Array(width * height);
  for (let ty = Math.floor(top / TILE); ty * TILE < top + height; ty++) {
    for (let tx = Math.floor(left / TILE); tx * TILE < left + width; tx++) {
      const file = `${cache}/${ZOOM}-${tx}-${ty}.png`;
      if (!existsSync(file)) {
        const response = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${ZOOM}/${tx}/${ty}.png`);
        if (!response.ok) throw new Error(`Elevation tile ${tx}/${ty} failed: HTTP ${response.status}`);
        writeFileSync(file, Buffer.from(await response.arrayBuffer()));
      }
      const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      for (let y = 0; y < TILE; y++) {
        const row = Math.round(ty * TILE + y - top);
        if (row < 0 || row >= height) continue;
        for (let x = 0; x < TILE; x++) {
          const column = Math.round(tx * TILE + x - left);
          if (column < 0 || column >= width) continue;
          const i = (y * TILE + x) * info.channels;
          grid[row * width + column] = data[i]! * 256 + data[i + 1]! + data[i + 2]! / 256 - 32768;
        }
      }
    }
  }
  return grid;
}

/** Three box-blur passes, close to a Gaussian. */
function blur(source: Float64Array, radius: number): Float64Array {
  let current = source;
  for (let pass = 0; pass < 3; pass++) {
    for (const [dx, dy] of [[1, 0], [0, 1]] as const) {
      const next = new Float64Array(current.length);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let sum = 0;
          let count = 0;
          for (let d = -radius; d <= radius; d++) {
            const nx = x + d * dx;
            const ny = y + d * dy;
            if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
            sum += current[ny * width + nx]!;
            count++;
          }
          next[y * width + x] = sum / count;
        }
      }
      current = next;
    }
  }
  return current;
}

const ringArea = (ring: Point[]) =>
  Math.abs(ring.reduce((sum, [x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length]!;
    return sum + x * ny - nx * y;
  }, 0) / 2);

/** Ramer-Douglas-Peucker: drops points that barely change the outline. */
function simplify(points: Point[], tolerance: number): Point[] {
  if (points.length < 3) return points;
  const [ax, ay] = points[0]!;
  const [bx, by] = points.at(-1)!;
  const length = Math.hypot(bx - ax, by - ay);
  let farthest = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!;
    const distance = length ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length : Math.hypot(x - ax, y - ay);
    if (distance > farthest) [farthest, index] = [distance, i];
  }
  if (farthest <= tolerance) return [points[0]!, points.at(-1)!];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}

const elevation = await readElevation();
const detailed = blur(elevation, 1);
const broad = blur(elevation, 3);
const outlines = LEVELS.map((level) => {
  const [shape] = contours().size([width, height]).thresholds([level])((level <= 60 ? detailed : broad) as unknown as number[]);
  return shape!.coordinates
    .flat()
    .map((ring) => simplify(ring as Point[], SIMPLIFY).slice(0, -1))
    .filter((ring) => ring.length > 3 && ringArea(ring) >= MIN_RING_AREA);
});

const source = JSON.parse(readFileSync("src/data/places.json", "utf8")) as [name: string, lon: number, lat: number][];
const places = source.map(([name, lon, lat]): TerrainData["places"][number] => {
  const x = +(tileX(lon) * TILE - left).toFixed(1);
  const y = +(tileY(lat) * TILE - top).toFixed(1);
  return [name, x, y, outlines.findLastIndex((rings) => contains(rings, [x, y]))];
});

const links = new Set<string>();
places.forEach(([, x, y], i) => {
  places
    .map(([, nx, ny], j) => ({ j, distance: Math.hypot(nx - x, ny - y) }))
    .filter(({ j }) => j !== i)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, LINKS_PER_PLACE)
    .forEach(({ j }) => links.add(`${Math.min(i, j)},${Math.max(i, j)}`));
});

const terrain: TerrainData = {
  width,
  height,
  layers: outlines.map((rings, i) => ({ level: LEVELS[i]!, rings: rings.map(encodeRing) })),
  places,
  links: [...links].map((pair) => pair.split(",").map(Number) as [number, number]),
};
writeFileSync("src/data/terrain.json", JSON.stringify(terrain));

// The still matches the first frame of the opening: higher layers sit slightly closer to the viewer.
const STILL_SCALE = 2.6;
const [fx, fy] = DIVE_TARGET;
const layers = terrain.layers.map(({ rings }, i) => {
  const near = 9.9 / (9.9 - (i + 1) * 0.1 * 0.92);
  const { shade, lit } = LAYER_COLORS[i]!;
  return `<linearGradient id="g${i}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${width}" y2="${height}"><stop offset="0" stop-color="${shade}"/><stop offset=".55" stop-color="${lit}"/><stop offset="1" stop-color="${shade}"/></linearGradient>
<g filter="url(#shadow)"><path transform="translate(${fx} ${fy}) scale(${near}) translate(${-fx} ${-fy})" d="${ringsToPathData(rings.map(decodeRing))}" fill="url(#g${i})" fill-rule="evenodd"/></g>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width * STILL_SCALE}" height="${height * STILL_SCALE}">
<filter id="shadow" x="-2%" y="-2%" width="104%" height="104%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.8"/><feOffset dx="1.1" dy="2" result="b"/><feFlood flood-color="#03101a" flood-opacity=".55"/><feComposite in2="b" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<rect width="${width}" height="${height}" fill="${DEEP}"/>${layers.join("\n")}</svg>`;
await sharp(Buffer.from(svg), { unlimited: true }).webp({ quality: 88 }).toFile("src/assets/relief.webp");

const kb = (file: string) => `${Math.round(statSync(file).size / 1024)} KB`;
console.log(`${terrain.layers.length} layers, ${terrain.layers.flatMap((l) => l.rings).length} outlines, ${terrain.layers.flatMap((l) => l.rings).reduce((n, r) => n + r.length / 2, 0)} points`);
console.log(`${places.length} places, ${terrain.links.length} links`);
console.log(`terrain.json ${kb("src/data/terrain.json")}, relief.webp ${kb("src/assets/relief.webp")}`);
