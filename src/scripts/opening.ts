import { layerFill, loadTerrain, type Terrain } from "./load-terrain";
import { easeInOut, easeOut, lerp, range } from "./motion";
import { DEEP } from "./palette";
import { addScene, fitCanvas, isLive, isWide, reveal } from "./scenes";
import { DIVE_TARGET } from "./terrain";

/** Camera height above the seabed at the start. The still image in build-terrain.ts assumes this too. */
const START_HEIGHT = 9;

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
  let softShadows = true;
  let terrain: Terrain | undefined;

  const drawMap = ({ width, height, shapes, ...rest }: Terrain, progress: number) => {
    if (!context) return;
    const dive = easeInOut(range(progress, 0.02, 0.74));
    const cover = Math.max(view.width / width, view.height / height) * 1.05;
    const camera = lerp(START_HEIGHT, 0.1, dive);
    const spread = lerp(0.1, 0.34, easeOut(range(progress, 0, 0.3)));
    const centerX = lerp(view.width * (wide ? 0.6 : 0.56), view.width / 2, dive);
    const centerY = lerp(view.height * 0.47, view.height / 2, dive);

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.shadowColor = "transparent";
    context.fillStyle = DEEP;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.shadowColor = "rgb(3 16 26 / 0.55)";
    shapes.forEach((shape, i) => {
      const distance = camera + 0.9 - (i + 1) * spread * 0.92;
      if (distance < 0.11) return; // The camera is already below this layer.
      const scale = (cover * (START_HEIGHT + 0.9)) / distance;
      const drop = (2.2 + spread * 26) * view.density;
      context.setTransform(
        view.density * scale, 0, 0, view.density * scale,
        view.density * (centerX - targetX * scale), view.density * (centerY - targetY * scale),
      );
      context.shadowBlur = softShadows ? drop * 1.5 : 0;
      context.shadowOffsetX = drop * 0.45;
      context.shadowOffsetY = drop * 0.8;
      context.fillStyle = layerFill(context, { width, height, ...rest }, i);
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
      density = 1;
      softShadows = false;
      resize();
    },
    draw: (progress) => {
      if (terrain) drawMap(terrain, progress);
      const shown = 1 - range(progress, 0.05, 0.2);
      reveal(hero, shown, -90 * range(progress, 0.03, 0.22));
      hero.style.visibility = shown ? "" : "hidden"; // Its link can't be used once it has faded.
      shade.style.opacity = String(1 - range(progress, 0.06, 0.28));
      reveal(statement, range(progress, 0.7, 0.84), lerp(36, 0, easeOut(range(progress, 0.7, 0.86))));
    },
  });

  // Tabbing back to the link brings it back into view.
  hero.addEventListener("focusin", () => {
    if (hero.querySelector(":focus-visible")) scrollTo({ top: 0 });
  });

  loadTerrain().then(
    (loaded) => {
      terrain = loaded;
      redraw();
      requestAnimationFrame(() => root.classList.add("drawn"));
    },
    (error: unknown) => console.warn(error), // The still image stays in place.
  );
}
