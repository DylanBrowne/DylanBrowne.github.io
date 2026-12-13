# Dylan Browne's portfolio

A single-page portfolio built with Next.js, React, TypeScript and Tailwind CSS. It is exported as
static files and published to GitHub Pages.

## Go live (one-time setup)

1. On GitHub open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Open the **Actions** tab, choose **Deploy to GitHub Pages**, and **Run workflow**
   (or push any commit to `main`).

The site is then at <https://dylanbrowne.github.io>. After this, every push to `main` redeploys it.

## Run it locally

Needs Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run check      # lint, type check, unit tests, production build
npm run preview    # serves the built site from out/ at http://localhost:4173
```

## Change the content

Text lives in `src/content/`, separate from the components.

| File | Holds |
| --- | --- |
| `profile.ts` | Name, intro, about, links, education and coursework (grouped, with the current quarter marked in progress) |
| `projects.ts` | Project write-ups, SpiderThread's built / in progress / planned lists |
| `skills.ts` | Skill groups and where each skill was used |
| `experience.ts` | Jobs |
| `siteGraph.ts` | The page map drawn in the hero, and the header links |

### Missing information

Unknown details are `null` or empty and show as dashed "to be added" labels. Fill them in, or set
`showPlaceholders = false` in `profile.ts` to hide them. Currently missing:

- Drone monitor: dates, repository link, your contribution
- Tetris: repository link

### Add a project

1. Add its id to `ProjectId` in `src/content/types.ts`.
2. Add the entry to `projects`, and the id to `projectOrder`, in `src/content/projects.ts`.
   The type check fails until the entry is complete.
3. Optional: add a diagram or demo to `visuals` in `src/components/projects/Projects.tsx`.
4. Optional: set `devpost` on the project for a hackathon submission link (plain `devpost.com/software/...` address only).

The project list and skills evidence pick it up automatically. The hero map does not scale as well:
its spacing was tuned by hand for the current five projects. In a test with a sixth project its
labels overlapped on phone-width screens (they stayed clear from 1024px up), and the links still
worked. After adding a project, check the map at 320px and 390px wide and retune the constants at the
top of `src/components/hero/CrawlMap.tsx`, or drop the project nodes from `siteGraph.ts`.

Keep finished and planned work apart: planned features belong only in the planned lists.

## About the visuals

- `public/images/spiderthread-dashboard.webp` is a screenshot of the SpiderThread JavaFX dashboard
  crawling a small local test site.
- The crawl map, request flow, strategy diagram, threshold slider and stacking board are
  illustrations written for this page. They are not the projects' own code running.
- `public/og.png` is the preview image shown when the link is shared. It is a plain image; replace it
  if your name or school changes.
