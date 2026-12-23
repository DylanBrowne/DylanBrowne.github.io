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
  loading ??= fetch(terrainUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`Map data failed to load: HTTP ${response.status}`);
      return response.json() as Promise<TerrainData>;
    })
    .then((data) => ({
      ...data,
      shapes: data.layers.map(({ rings }) => {
        const shape = new Path2D();
        rings.forEach((ring) => traceRing(decodeRing(ring), shape));
        return shape;
      }),
    }));
  return loading;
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
