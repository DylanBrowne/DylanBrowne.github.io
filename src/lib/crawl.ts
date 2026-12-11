/**
 * A TypeScript version of the loop in SpiderThread's CrawlManager:
 * a FIFO queue, a set of discovered URLs and a record of visited ones.
 */
export type CrawlGraph = Record<string, { label: string; links: string[] }>;

export interface CrawlState {
  queue: string[];
  discovered: ReadonlySet<string>;
  visited: string[];
  /** What the most recent step did, for the status line. */
  last: { id: string; added: number; skipped: number } | null;
}

export function createCrawl(seed: string): CrawlState {
  return { queue: [seed], discovered: new Set([seed]), visited: [], last: null };
}

/** Visits the page at the head of the queue and enqueues links not seen before. */
export function stepCrawl(state: CrawlState, graph: CrawlGraph): CrawlState {
  const [current, ...rest] = state.queue;
  if (current === undefined) return state;

  const discovered = new Set(state.discovered);
  const queue = [...rest];
  let added = 0;
  let skipped = 0;

  for (const link of graph[current]?.links ?? []) {
    if (discovered.has(link)) {
      skipped += 1;
      continue;
    }
    discovered.add(link);
    queue.push(link);
    added += 1;
  }

  return { queue, discovered, visited: [...state.visited, current], last: { id: current, added, skipped } };
}

export function runCrawl(seed: string, graph: CrawlGraph): CrawlState {
  let state = createCrawl(seed);
  while (state.queue.length > 0) state = stepCrawl(state, graph);
  return state;
}

export interface PlacedNode {
  id: string;
  parent: string | null;
  depth: number;
  x: number;
  y: number;
  /** Which side of the dot the label sits on. */
  side: "left" | "right";
}

/**
 * Lays the breadth-first tree out as a web: the seed in the middle and one ring per depth.
 * Each branch gets a slice of the circle in proportion to its number of leaves,
 * so new pages find their own space.
 */
export function radialLayout(
  seed: string,
  graph: CrawlGraph,
  { cx, cy, radii, startDegrees }: { cx: number; cy: number; radii: number[]; startDegrees: number },
): PlacedNode[] {
  const children = new Map<string, string[]>();
  const parent = new Map<string, string | null>([[seed, null]]);
  const order = [seed];

  for (let i = 0; i < order.length; i += 1) {
    const id = order[i] as string;
    const found = (graph[id]?.links ?? []).filter((link) => link in graph && !parent.has(link));
    for (const link of found) {
      if (parent.has(link)) continue;
      parent.set(link, id);
      order.push(link);
      children.set(id, [...(children.get(id) ?? []), link]);
    }
  }

  const leaves = (id: string): number =>
    children.get(id)?.reduce((sum, child) => sum + leaves(child), 0) ?? 1;

  const placed = new Map<string, PlacedNode>();
  const place = (id: string, from: number, span: number, depth: number) => {
    const degrees = from + span / 2;
    const angle = (degrees * Math.PI) / 180;
    const radius = depth === 0 ? 0 : (radii[depth - 1] ?? radii[radii.length - 1] ?? 0);
    const x = cx + radius * Math.sin(angle);
    placed.set(id, {
      id,
      parent: parent.get(id) ?? null,
      depth,
      x,
      y: cy - radius * Math.cos(angle),
      side: x < cx - 1 ? "left" : "right",
    });

    let next = from;
    for (const child of children.get(id) ?? []) {
      const slice = (span * leaves(child)) / leaves(id);
      place(child, next, slice, depth + 1);
      next += slice;
    }
  };
  place(seed, startDegrees, 360, 0);

  return order.map((id) => placed.get(id) as PlacedNode);
}
