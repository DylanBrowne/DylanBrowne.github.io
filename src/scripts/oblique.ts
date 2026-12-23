/** The shared viewpoint of the project pictures: a sheet of paper seen at an angle from above. */

export type Spot = [x: number, y: number];

export interface View {
  /** Size of the ground being drawn. */
  area: { width: number; depth: number };
  /** Where the middle of the ground lands in the picture. */
  center: Spot;
  scale: number;
  /** How tall one unit of height is drawn. */
  lift: number;
}

export const TURN = -0.2;
export const SQUASH = 0.52;

/** Returns a function that turns a position and height into a place in the picture. */
export const obliqueView = ({ area, center, scale, lift }: View) => (x: number, y: number, height = 0): Spot => {
  const dx = x - area.width / 2;
  const dy = y - area.depth / 2;
  return [
    center[0] + (dx * Math.cos(TURN) - dy * Math.sin(TURN)) * scale,
    center[1] + (dx * Math.sin(TURN) + dy * Math.cos(TURN)) * scale * SQUASH - height * lift,
  ];
};

export const spot = ([x, y]: Spot) => `${x.toFixed(1)} ${y.toFixed(1)}`;

export const polygon = (points: Spot[]) => `M${points.map(spot).join("L")}Z`;

export const polyline = (points: Spot[]) => `M${points.map(spot).join("L")}`;
