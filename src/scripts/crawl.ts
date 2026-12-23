/** A small made-up website, and the order SpiderThread's crawler would visit it in. */

export type Site = Record<string, string[]>;

export const SITE: Site = {
  home: ["about", "courses", "news"],
  about: ["home", "staff", "map"],
  courses: ["java", "data", "staff"],
  news: ["events", "courses"],
  staff: [],
  map: [],
  java: [],
  data: [],
  events: [],
};

type Link = [from: string, to: string];

/** The same rule as CrawlManager.java: a queue, and a set of every page already discovered. */
export function crawl(site: Site, start: string) {
  const queue = [start];
  const discovered = new Set(queue);
  const order: string[] = [];
  const found: Link[] = [];
  const repeats: Link[] = [];
  while (queue.length) {
    const page = queue.shift()!;
    order.push(page);
    for (const link of site[page] ?? []) {
      if (discovered.has(link)) {
        repeats.push([page, link]);
      } else {
        discovered.add(link);
        queue.push(link);
        found.push([page, link]);
      }
    }
  }
  return { order, found, repeats };
}
