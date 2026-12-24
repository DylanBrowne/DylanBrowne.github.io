# Portfolio: Design

**Status:** direction approved 2026-12-22. Dylan chose the Relief mockup as the visual identity the same day.

## Context

This is Dylan Browne's personal portfolio. It should make people want to explore the projects, understand the problems they solve, and see how Dylan approaches software engineering.

**Audience:** recruiters and hiring teams for internships. Many will have only a minute, so the essentials come first and the technical depth is one click away.

## Goals / Non-goals / Anti-goals

- **Goals**
  - A visitor can tell who Dylan is, what they focus on, and what the lead project does from the first screen.
  - Resume and contact are always easy to reach.
  - Each project has its own page with a shareable link.
  - The site has its own visual identity, and it comes from what the projects do.
  - Adding, editing or removing a project means changing one content file.
- **Non-goals**
  - A blog, a CMS, accounts, or any server-side features.
  - A navigable 3D environment. This is a scrolling web page with a sense of depth.
- **Anti-goals (a failure even if it works)**
  - Effects that delay or hide the content.
  - A design that could belong to any developer.
  - Project descriptions that claim more than the code does.

## Approaches considered

**Visual direction (Dylan picked Strata)**

| | Idea | Trade-off |
|---|---|---|
| **Strata ✅** | Lit, stacked layers. Scrolling moves from raw material to clean structure, and each project opens into its own layers. | Original, and gives depth a meaning. Each project needs a layer diagram. |
| Atlas | A map of connected points linking the projects. | Suits two projects well, but dot-and-line backgrounds are common on portfolios. |
| Gallery | Each project as a spotlit object on a dark stage. | Simplest to build, but depends on strong screenshots, and most of the projects are backend work. |

**Stack (Dylan picked Astro)**

| | Trade-off |
|---|---|
| **Astro + TypeScript, plain CSS ✅** | Typed content files, and no client JavaScript unless we add it. Less React practice. |
| Next.js + React | Useful React practice, but more JavaScript than a mostly static site needs. |
| Plain HTML, CSS, JS | No framework to maintain, but we'd have to build our own way to separate content from templates. |

## Design

### Strata

The page is a stack of physical layers lit from above. Scrolling moves from raw, noisy material down to clean structure, which is also what most of the projects do.

```
┌───────────────────────────────────────────┐
│ Name · focus             Resume  Contact  │  Opening: who, what, lead project,
│ One-line statement                        │  all on the first screen
│ ▒░▒▒░ raw, noisy surface ░▒░▒▒            │
├───────────────────────────────────────────┤
│ CURIOSITY ENGINE        ╱ curated ╱       │  Largest section: its real layers
│ problem, result, tech  ╱ staging ╱        │  separate as you scroll
│ → Read more           ╱ raw     ╱         │
├───────────────────────────────────────────┤
│ SpiderThread  ·  Pothole app  ·  Tetris   │  Same system, smaller
├───────────────────────────────────────────┤
│ About · skills · contact                  │  Clean, settled base layer
└───────────────────────────────────────────┘
```

- Depth comes from CSS perspective, light, shadow and texture. No WebGL.
- Each project's picture comes from its own subject: Curiosity Engine uses the map, Drone Monitor a flight, SpiderThread linked pages, the pothole app a road, and Tetris its board. Terrain appears only where the project is about places. Paper, light and scrolling style tie them together.
- Curiosity Engine and Drone Monitor fill the screen and share one `Story` component. The other three are smaller: `PictureSteps` puts the picture beside the steps, and it draws itself as it scrolls into view. A project without a picture shows its steps as text, so adding a project still takes only a content file.
- Effects are CSS first. GSAP is added only if a specific sequence needs it.
- With reduced motion, without scripts, or on screens too short for a picture and its caption together (including high zoom), visitors get the finished static composition with all content visible.

### Relief, the visual identity

Dylan picked Relief from three mockups. The others were Plates (stacked colored acrylic) and Ground (a flat poster of color bands).

- **Material:** the real terrain of Puget Sound, cut into layers like stacked paper. It is where Dylan is based and the first region Curiosity Engine loaded.
- **Light:** evening. Water stays dark, and high ground catches the last of the sun.
- **Opening:** the map from above. Scrolling sinks through the layers into the deepest water.
- **Curiosity Engine:** real places go from scattered, to sorted, to connected on the map.
- **Motion:** tied to the scroll position, so nothing plays by itself. One idea per screen, with plenty of space.
- **Type:** Ysabeau, a light humanist sans.
- **First paint and fallback:** a still image of the map. The live version takes over once it has loaded, and the still stays for reduced motion or no JavaScript.

### Projects

| Project | Layers | Facts the copy is built on |
|---|---|---|
| **Curiosity Engine** (lead) | raw → staging → curated graph | In development. Java and Spring Boot pipeline over open data, with incremental ingest, quality gates, and promotion in one transaction. The first live run loaded 8,279 Puget Sound places. |
| **SpiderThread** | page → parsed links → normalized URLs → crawl queue | In development. The HTTP fetch was first written by hand on sockets to learn how it works, then moved to Java's `HttpClient`. |
| **Pothole app** | motion → vertical acceleration → saved event → sync | Team prototype. Captures sensor bursts, corrects them for the phone's position, and stores them offline until they sync. |
| **Tetris** | game model → events → panels | Four-person course project on a supplied game model. Dylan's work includes the next-piece panel and the stack-height warnings in Panic mode. |
| **Drone monitor** | telemetry → checks → anomalies → SQLite | Four-person course project that watches simulated drones for unsafe readings. Dylan built the detection system (seven checks behind one interface), the SQLite storage and the tests for both. |

Dylan confirms every claim before it is published.

### Structure

```
src/
  content.config.ts        project schema; a missing or invalid field fails the build
  content/projects/*.md    one file per project
  data/profile.ts          name, focus, links, about text
  layouts/Base.astro
  pages/index.astro
  pages/projects/[id].astro
  pages/404.astro
  components/              Opening, Story (MapStory, FlightStory), ProjectSection, About, Footer;
                           pictures/ holds the smaller project pictures
  scripts/                 scroll scenes, and the rules behind each picture
  styles/global.css        color, type and spacing tokens, shared styles
public/                    resume PDF, icon, link preview image
```

**Project fields:** title, summary, status, period, order, role, team, tech, layers, highlights, optional picture (which one to use), optional repo and demo links, optional image with required alt text.
**Project body (Markdown):** the problem, what I built, decisions, challenges, lessons.

### Links

- GitHub: https://github.com/DylanBrowne
- LinkedIn: https://www.linkedin.com/in/dbrowne31/
- Curiosity Engine, SpiderThread, the pothole app and the drone monitor (https://github.com/connereliuk-arch/tcss360_project_drone) link to their public repositories. Tetris isn't linked, because its course repository isn't public. A recording will be added.

## Build order

1. Foundation documents and repository setup.
2. Visual identity, chosen from throwaway mockups.
3. One complete slice: the opening plus Curiosity Engine, with real content.
4. The remaining projects, about, contact and resume.
5. Scroll transitions, layer separation and subtle cursor lighting. Each must be removable without breaking the layout.
6. Accessibility, responsive and performance pass, then hosting and deployment.

## Quality bar

- Type check and production build pass with no errors, and the browser console is clean.
- Layouts hold at 390, 768 and 1440 px.
- Everything works by keyboard, with visible focus.
- Text over textured layers meets WCAG AA contrast.
- Lighthouse mobile scores of 95 or higher for performance and accessibility.

## Hosting

GitHub Pages, at https://dylanbrowne.github.io. Every push to `main` is checked, built and published by `.github/workflows/deploy.yml`. Links start at the site's root, so it has to be served from a root address and not a subfolder.
