import { describe, expect, it } from "vitest";
import { SEED, siteGraph } from "@/content/siteGraph";
import { createCrawl, radialLayout, runCrawl, stepCrawl, type CrawlGraph } from "@/lib/crawl";

const graph: CrawlGraph = {
  a: { label: "a", links: ["b", "c", "b"] },
  b: { label: "b", links: ["a", "d"] },
  c: { label: "c", links: ["d"] },
  d: { label: "d", links: [] },
};

describe("crawl", () => {
  it("visits breadth-first, each page once", () => {
    expect(runCrawl("a", graph).visited).toEqual(["a", "b", "c", "d"]);
  });

  it("queues a repeated link only once", () => {
    const state = stepCrawl(createCrawl("a"), graph);
    expect(state.queue).toEqual(["b", "c"]);
    expect(state.last).toEqual({ id: "a", added: 2, skipped: 1 });
  });

  it("does not mutate the previous state", () => {
    const first = createCrawl("a");
    stepCrawl(first, graph);
    expect(first.queue).toEqual(["a"]);
    expect([...first.discovered]).toEqual(["a"]);
  });

  it("is a no-op once the queue is empty", () => {
    const done = runCrawl("a", graph);
    expect(stepCrawl(done, graph)).toBe(done);
  });

  it("tolerates a link to a page that is not in the graph", () => {
    expect(runCrawl("x", { x: { label: "x", links: ["gone"] } }).visited).toEqual(["x", "gone"]);
  });
});

describe("site map", () => {
  it("reaches every node from the home page", () => {
    expect(new Set(runCrawl(SEED, siteGraph).visited)).toEqual(new Set(Object.keys(siteGraph)));
  });

  it("places every node inside the drawing, none on top of another", () => {
    const nodes = radialLayout(SEED, siteGraph, { cx: 250, cy: 215, radii: [96, 178], startDegrees: -50 });
    expect(nodes).toHaveLength(Object.keys(siteGraph).length);
    for (const node of nodes) {
      expect(node.x).toBeGreaterThan(0);
      expect(node.x).toBeLessThan(560);
      expect(node.y).toBeGreaterThan(0);
      expect(node.y).toBeLessThan(430);
    }
    for (const [i, a] of nodes.entries()) {
      for (const b of nodes.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(50);
    }
  });
});
