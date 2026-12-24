import { captionsOf } from "./captions";
import { layerFill, loadTerrain, type Terrain } from "./load-terrain";
import { clamp, easeInOut, easeOut, lerp, range, type Fade } from "./motion";
import { LAYER_COLORS } from "./palette";
import { addScene, fitCanvas, isLive, isWide } from "./scenes";

const CAPTIONS: Fade[] = [
  [-1, 0, 0.07, 0.11],
  [0.11, 0.15, 0.34, 0.38],
  [0.38, 0.42, 0.62, 0.66],
  [0.7, 0.76, 2, 3],
];
const TURN = -0.2;
const SQUASH = 0.62;
const SLAB = 4;
const INK = "#fff6ef";
/** Size of the pre-drawn names: font size, row height and how many sit side by side. */
const NAME = { size: 20, height: 28, columns: 4 };
/** The pre-drawn dot that marks a place: its radius, and the side of the square around it. */
const DOT = { radius: 4, side: 10 };

interface Place {
  name: string;
  x: number;
  y: number;
  layer: number;
  row: number;
  scatterX: number;
  scatterY: number;
  near: number;
  tilt: number;
  delay: number;
}

/** The same places every visit, so the scattered view is composed rather than random. */
function seededRandom(seed: number) {
  let state = seed;
  return () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
}

function preparePlaces(terrain: Terrain): Place[] {
  const random = seededRandom(1931);
  const rows = new Map(terrain.places.map(([name]) => name).sort((a, b) => a.localeCompare(b)).map((name, row) => [name, row]));
  return terrain.places.map(([name, x, y, layer]) => ({
    name, x, y, layer,
    row: rows.get(name)!,
    scatterX: random(),
    scatterY: random(),
    near: random(),
    tilt: (random() - 0.5) * 2.6,
    delay: random() * 0.5,
  }));
}

/** Real places go from scattered, to sorted, to connected on the map. */
export function startMapStory(root: HTMLElement) {
  const canvas = root.querySelector("canvas")!;
  const context = canvas.getContext("2d");
  const showCaption = captionsOf(root, CAPTIONS);
  const font = getComputedStyle(document.body).fontFamily;
  let view = { width: 0, height: 0, density: 1 };
  let density = 1.75;
  let wide = true;
  let terrain: Terrain | undefined;
  let places: Place[] = [];
  let slabs: HTMLCanvasElement[] = [];
  let names: ReturnType<typeof drawNames> | undefined;
  let map = { x: 0, y: 0, scale: 1, gap: 13, left: 0, top: 0, width: 0, height: 0 };

  const cos = Math.cos(TURN);
  const sin = Math.sin(TURN);
  /** Map position to screen position, for something resting on a given layer. */
  const onMap = (x: number, y: number, layer: number): [number, number] => [
    map.x + (x * cos - y * sin) * map.scale,
    map.y + (x * sin + y * cos) * map.scale * SQUASH - (layer + 1) * map.gap,
  ];

  const placeMap = ({ width, height, shapes }: Terrain) => {
    wide = isWide();
    const live = isLive();
    const scale = (view.width * (wide ? 0.62 : 1.75)) / width;
    const gap = wide ? 13 : 9;
    // Short, wide windows get a smaller map, so that its edges aren't cut off.
    const tall = (width * Math.abs(sin) + height * cos) * SQUASH * scale + shapes.length * gap;
    const fit = wide ? Math.min(1, (view.height * 0.9) / tall) : 1;
    map = { ...map, x: 0, y: 0, scale: scale * fit, gap: gap * fit };
    const [middleX, middleY] = onMap(width * (wide ? 0.5 : 0.53), height * 0.5, 3);
    map.x = view.width * (wide && live ? 0.735 : 0.52) - middleX;
    map.y = view.height * (wide || !live ? 0.53 : 0.72) - middleY;
    const corners = [onMap(0, 0, -1), onMap(width, 0, -1), onMap(0, height, -1), onMap(width, height, -1)];
    const margin = 40;
    map.left = Math.min(...corners.map(([x]) => x)) - margin;
    map.top = Math.min(...corners.map(([, y]) => y)) - margin;
    map.width = Math.max(...corners.map(([x]) => x)) + margin - map.left;
    map.height = Math.max(...corners.map(([, y]) => y)) + margin - map.top;
    slabs = [];
  };

  /** Draws the next layer once, with its cut edge and shadow. After that it is only moved. */
  const cutNextSlab = (loaded: Terrain) => {
    const i = slabs.length;
    const shape = loaded.shapes[i]!;
    const slab = document.createElement("canvas");
    slab.width = Math.ceil(map.width * view.density);
    slab.height = Math.ceil(map.height * view.density);
    const pen = slab.getContext("2d")!;
    const d = view.density;
    const at = (depth: number) =>
      pen.setTransform(
        d * cos * map.scale, d * sin * map.scale * SQUASH, -d * sin * map.scale, d * cos * map.scale * SQUASH,
        d * (map.x - map.left), d * (map.y - map.top + depth),
      );
    pen.shadowColor = "rgb(2 12 20 / 0.5)";
    pen.shadowBlur = 16 * d;
    pen.shadowOffsetY = 9 * d;
    pen.fillStyle = "#0b1f2c";
    at(SLAB);
    pen.fill(shape, "evenodd");
    pen.shadowColor = "transparent";
    pen.fillStyle = `color-mix(in srgb, ${LAYER_COLORS[i]!.shade} 62%, #081b29)`;
    for (let depth = SLAB; depth > 0; depth--) {
      at(depth);
      pen.fill(shape, "evenodd");
    }
    at(0);
    pen.fillStyle = layerFill(pen, loaded, i);
    pen.fill(shape, "evenodd");
    slabs.push(slab);
  };

  /**
   * Draws every name, and one dot, once onto a hidden sheet. While names turn upright they are moved as
   * pictures, because turning 300 live labels makes the browser redraw every letter each frame. Phones
   * also use the pictures for the scattered names, which slower ones can't draw as text without stuttering.
   */
  const drawNames = () => {
    const sheet = document.createElement("canvas");
    const pen = sheet.getContext("2d")!;
    const nameFont = `450 ${NAME.size}px ${font}`;
    pen.font = nameFont;
    const widths = places.map(({ name }) => Math.ceil(pen.measureText(name).width) + 2);
    const cell = Math.max(...widths);
    const d = view.density;
    sheet.width = Math.ceil(cell * NAME.columns * d);
    const dotY = Math.ceil(places.length / NAME.columns) * NAME.height;
    sheet.height = Math.ceil((dotY + DOT.side) * d);
    pen.scale(d, d);
    pen.font = nameFont;
    pen.fillStyle = INK;
    pen.textBaseline = "middle";
    const cells = places.map(({ name }, i) => {
      const x = (i % NAME.columns) * cell;
      const y = Math.floor(i / NAME.columns) * NAME.height;
      pen.fillText(name, x, y + NAME.height / 2);
      return { x: x * d, y: y * d, sheetWidth: widths[i]! * d, sheetHeight: NAME.height * d, width: widths[i]! };
    });
    pen.beginPath();
    pen.arc(DOT.side / 2, dotY + DOT.side / 2, DOT.radius, 0, Math.PI * 2);
    pen.fill();
    return { sheet, cells, dotY: dotY * d, dotSide: DOT.side * d };
  };

  const drawMap = (loaded: Terrain, progress: number) => {
    const rise = range(progress, 0.61, 0.8);
    if (!context || rise <= 0) return;
    while (slabs.length < loaded.shapes.length) cutNextSlab(loaded);
    slabs.forEach((slab, i) => {
      const settled = easeOut(range(rise, i * 0.05, 0.6 + i * 0.05));
      if (settled <= 0) return;
      context.globalAlpha = Math.min(1, settled * 1.6);
      const lift = (1 - settled) * (150 + i * 34) - (i + 1) * map.gap;
      context.drawImage(slab, map.left, map.top + lift, map.width, map.height);
    });
    context.globalAlpha = 1;
  };

  const positionPlaces = (progress: number) => {
    const { width, height } = view;
    const columns = wide ? 3 : 2;
    const listLeft = wide ? width * 0.45 : 24;
    const columnWidth = (width - listLeft - (wide ? 40 : 8)) / columns;
    const rowHeight = wide ? 34 : 27;
    const listTop = height * (wide ? 0.08 : 0.44) + rowHeight - range(progress, 0.36, 0.72) * rowHeight * 26;
    const arrive = easeOut(range(progress, 0.02, 0.14));
    return places.map((place) => {
      const sorted = easeInOut(clamp(range(progress, 0.34, 0.5) * 1.5 - place.delay));
      const mapped = easeInOut(clamp(range(progress, 0.59, 0.8) * 1.5 - place.delay));
      const drift = (0.5 - progress) * (0.4 + place.near * 1.5) * height * 0.9;
      const scatterX = wide ? width * (0.42 + place.scatterX * 0.62) : width * (place.scatterX * 1.1 - 0.05);
      const scatterY =
        height * (wide ? place.scatterY * 1.5 - 0.35 : 0.42 + place.scatterY * 0.75) + drift + (1 - arrive) * height * 0.7;
      const listX = listLeft + (place.row % columns) * columnWidth;
      const listY = listTop + Math.floor(place.row / columns) * rowHeight;
      const [mapX, mapY] = onMap(place.x, place.y, place.layer);
      return {
        place, sorted, mapped, arrive, columnWidth,
        x: lerp(lerp(scatterX, listX, sorted), mapX, mapped),
        y: lerp(lerp(scatterY, listY, sorted), mapY, mapped),
      };
    });
  };

  const draw = (progress: number) => {
    if (isLive()) showCaption(progress);
    if (!context || !terrain || !names) return;
    const { width, height } = view;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.density, 0, 0, view.density, 0, 0);
    // Cut the layers one at a time, spread out before the map appears, so scrolling never waits for all of them.
    if (slabs.length < terrain.shapes.length && progress > 0.12 + slabs.length * 0.06) cutNextSlab(terrain);
    drawMap(terrain, progress);

    const spots = positionPlaces(progress);
    const linking = range(progress, 0.77, 0.93);
    if (linking > 0) {
      context.lineWidth = 1.1;
      context.strokeStyle = INK;
      terrain.links.forEach(([a, b], i) => {
        const drawn = easeInOut(clamp(linking * 1.8 - ((i % 97) / 97) * 0.8));
        if (drawn <= 0) return;
        const from = spots[a]!;
        const to = spots[b]!;
        const endX = lerp(from.x, to.x, drawn);
        const endY = lerp(from.y, to.y, drawn);
        const arch = Math.min(26, Math.hypot(from.x - to.x, from.y - to.y) * 0.32) * drawn;
        context.globalAlpha = 0.72 * drawn;
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.quadraticCurveTo((from.x + endX) / 2, (from.y + endY) / 2 - arch, endX, endY);
        context.stroke();
      });
    }

    context.textBaseline = "middle";
    context.fillStyle = INK;
    for (const [i, { place, sorted, mapped, arrive, columnWidth, x, y }] of spots.entries()) {
      if (y < -40 || y > height + 40) continue;
      // Names fade out before they reach the menu or, on phones, the caption above them.
      const clear = lerp(wide ? range(y, 56, 120) : range(y, height * 0.4, height * 0.47), 1, mapped);
      const label = (1 - range(mapped, 0.05, 0.6)) * lerp(0.28 + place.near * 0.6, 0.94, sorted) * arrive * clear;
      if (label > 0.01) {
        const size = lerp(lerp(9 + place.near * 17, wide ? 17 : 14, sorted), 9, mapped);
        context.save();
        context.translate(x, y);
        context.rotate(place.tilt * (1 - sorted));
        context.globalAlpha = label;
        const maxWidth = lerp(width, columnWidth - 22, sorted);
        if (sorted < 1 && (sorted > 0 || !wide)) {
          const cell = names.cells[i]!;
          const scale = size / NAME.size;
          const tall = NAME.height * scale;
          const drawnWidth = Math.min(cell.width * scale, maxWidth);
          context.drawImage(names.sheet, cell.x, cell.y, cell.sheetWidth, cell.sheetHeight, 12, -tall / 2, drawnWidth, tall);
        } else {
          context.font = `450 ${size.toFixed(1)}px ${font}`;
          context.fillText(place.name, 12, 0, maxWidth);
        }
        context.restore();
      }
      const radius = lerp(lerp(1.4 + place.near * 1.6, 2.6, sorted), wide ? 2.5 : 1.8, mapped);
      context.globalAlpha = lerp(arrive * clear * lerp(0.35 + place.near * 0.5, 0.95, sorted), 1, mapped);
      // One shared picture: with 300 dots drawn as new shapes each frame, Firefox stops using the graphics card.
      const side = (radius / DOT.radius) * DOT.side;
      context.drawImage(names.sheet, 0, names.dotY, names.dotSide, names.dotSide, x - side / 2, y - side / 2, side, side);
    }
    context.globalAlpha = 1;
  };

  let placedFor = "";
  const resize = () => {
    view = fitCanvas(canvas, density);
    // A phone's address bar triggers resizes that don't change the canvas. Keep the cut layers then.
    const size = `${view.width}x${view.height} at ${view.density}`;
    if (!terrain || size === placedFor) return;
    placedFor = size;
    placeMap(terrain);
  };

  let redraw = () => draw(1);
  if (isLive()) {
    redraw = addScene({
      element: root,
      resize,
      draw,
      simplify: () => {
        density = 1;
        resize();
      },
    });
  } else {
    addEventListener("resize", () => {
      resize();
      draw(1);
    });
  }

  Promise.all([loadTerrain(), document.fonts.ready]).then(
    ([loaded]) => {
      terrain = loaded;
      places = preparePlaces(loaded);
      resize();
      names = drawNames();
      redraw();
    },
    (error: unknown) => {
      console.warn(error); // The captions still tell the story.
      if (!isLive()) canvas.remove();
    },
  );
}
