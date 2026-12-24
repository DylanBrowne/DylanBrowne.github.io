import { layerFill, loadTerrain, type Terrain } from "./load-terrain";
import { easeInOut, easeOut, lerp, range } from "./motion";
import { DEEP } from "./palette";
import { addScene, fitCanvas, isLive, isWide, reveal } from "./scenes";
import { DIVE_TARGET } from "./terrain";

/** Camera height above the seabed at the start. The still image in build-terrain.ts assumes this too. */
const START_HEIGHT = 9;

const SHADOW = "rgb(3 16 26 / 0.55)";
/** How soft the shadows are, and how finely they are drawn, both relative to the map's own units. */
const SHADOW_BLUR = 3.1;
const SHADOW_DETAIL = 1.2;

/**
 * Draws each layer's blurred shadow once, so that diving only has to move it. Blurring on every
 * frame drops Firefox below 20 frames a second on a full screen.
 */
async function drawShadows({ width, height, shapes }: Terrain) {
  const shadows: HTMLCanvasElement[] = [];
  for (const shape of shapes) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * SHADOW_DETAIL);
    canvas.height = Math.round(height * SHADOW_DETAIL);
    const pen = canvas.getContext("2d")!;
    // The layer itself falls outside the canvas and only its shadow lands inside.
    pen.setTransform(SHADOW_DETAIL, 0, 0, SHADOW_DETAIL, -canvas.width, 0);
    pen.shadowOffsetX = canvas.width;
    pen.shadowBlur = SHADOW_BLUR * SHADOW_DETAIL;
    pen.shadowColor = SHADOW;
    pen.fill(shape, "evenodd");
    shadows.push(canvas);
    // Let the browser respond to scrolling and taps before the next one.
    await new Promise((resolve) => setTimeout(resolve));
  }
  return shadows;
}

/** Sinks a camera through the layers of the Sound until only deep water is left. */
export function startOpening(root: HTMLElement) {
  if (!isLive()) return;
  const canvas = root.querySelector("canvas")!;
  const context = canvas.getContext("2d");
  const hero = root.querySelector<HTMLElement>("[data-hero]")!;
  const shade = root.querySelector<HTMLElement>("[data-shade]")!;
  const statement = root.querySelector<HTMLElement>("[data-statement]")!;
  const [targetX, targetY] = DIVE_TARGET;
  let view = { width: 0, height: 0, density: 1 };
  let density = 1.5;
  let wide = true;
  let fills: CanvasGradient[] = [];
  let shadows: HTMLCanvasElement[] = [];
  let simplified = false;
  let terrain: Terrain | undefined;

  const drawMap = ({ width, height, shapes }: Terrain, progress: number) => {
    if (!context) return;
    const dive = easeInOut(range(progress, 0.02, 0.8));
    const cover = Math.max(view.width / width, view.height / height) * 1.05;
    const camera = lerp(START_HEIGHT, 0.1, dive);
    const spread = lerp(0.1, 0.34, easeOut(range(progress, 0, 0.3)));
    const centerX = lerp(view.width * (wide ? 0.6 : 0.56), view.width / 2, dive);
    const centerY = lerp(view.height * 0.47, view.height / 2, dive);

    const place = (scale: number, shiftX = 0, shiftY = 0) =>
      context.setTransform(
        view.density * scale, 0, 0, view.density * scale,
        view.density * (centerX - targetX * scale) + shiftX, view.density * (centerY - targetY * scale) + shiftY,
      );

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = DEEP;
    context.fillRect(0, 0, canvas.width, canvas.height);
    const drop = (2.2 + spread * 26) * view.density;
    shapes.forEach((shape, i) => {
      const distance = camera + 0.9 - (i + 1) * spread * 0.92;
      if (distance < 0.11) return; // The camera is already below this layer.
      const scale = (cover * (START_HEIGHT + 0.9)) / distance;
      const shadow = shadows[i];
      if (shadow) {
        place(scale, drop * 0.45, drop * 0.8);
        context.drawImage(shadow, 0, 0, width, height);
      }
      place(scale);
      context.fillStyle = fills[i]!;
      context.fill(shape, "evenodd");
    });
  };

  const resize = () => {
    view = fitCanvas(canvas, density);
    wide = isWide();
  };

  const redraw = addScene({
    element: root,
    resize,
    simplify: () => {
      simplified = true;
      density = 1;
      shadows = [];
      resize();
    },
    draw: (progress) => {
      if (terrain) drawMap(terrain, progress);
      const shown = 1 - range(progress, 0.05, 0.27);
      reveal(hero, shown, -90 * range(progress, 0.03, 0.29));
      hero.style.pointerEvents = shown ? "" : "none"; // Once faded, its link can't be clicked by accident.
      shade.style.opacity = String(1 - range(progress, 0.06, 0.34));
      reveal(statement, range(progress, 0.72, 0.88), lerp(36, 0, easeOut(range(progress, 0.72, 0.9))));
    },
  });

  // Tabbing back to the link brings it back into view.
  hero.addEventListener("focusin", () => {
    if (hero.querySelector(":focus-visible")) scrollTo({ top: 0 });
  });

  loadTerrain().then(
    async (loaded) => {
      if (!context) return;
      fills = loaded.shapes.map((_, i) => layerFill(context, loaded, i));
      const drawn = await drawShadows(loaded);
      if (!simplified) shadows = drawn; // A slow device may have been asked to draw less in the meantime.
      terrain = loaded;
      redraw();
      requestAnimationFrame(() => root.classList.add("drawn"));
    },
    (error: unknown) => console.warn(error), // The still image stays in place.
  );
}
