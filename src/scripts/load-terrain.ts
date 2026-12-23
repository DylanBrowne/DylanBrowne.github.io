import terrainUrl from "../data/terrain.json?url";
import { LAYER_COLORS } from "./palette";
import { decodeRing, traceRing, type TerrainData } from "./terrain";

export interface Terrain extends TerrainData {
  /** One drawable shape per layer, lowest first. */
  shapes: Path2D[];
}

let loading: Promise<Terrain> | undefined;

/** Downloads the map once, however many scenes ask for it. */
export function loadTerrain(): Promise<Terrain> {
  loading ??= prepareTerrain();
  return loading;
}

async function prepareTerrain(): Promise<Terrain> {
  const response = await fetch(terrainUrl);
  if (!response.ok) throw new Error(`Map data failed to load: HTTP ${response.status}`);
  const data = (await response.json()) as TerrainData;
  const shapes: Path2D[] = [];
  for (const { rings } of data.layers) {
    const shape = new Path2D();
    rings.forEach((ring) => traceRing(decodeRing(ring), shape));
    shapes.push(shape);
    // Let the browser respond to scrolling and taps before the next layer.
    await new Promise((resolve) => setTimeout(resolve));
  }
  return { ...data, shapes };
}

/** Light falls across the middle of each layer. */
export function layerFill(context: CanvasRenderingContext2D, { width, height }: TerrainData, layer: number) {
  const { shade, lit } = LAYER_COLORS[layer]!;
  const light = context.createLinearGradient(0, 0, width, height);
  light.addColorStop(0, shade);
  light.addColorStop(0.55, lit);
  light.addColorStop(1, shade);
  return light;
}
