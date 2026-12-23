# Next steps

**Last updated:** 2026-12-23

What's left to do, most useful first. When something is finished, remove it here and add a line to the log in [STATUS.md](STATUS.md).

## Now

- [ ] **Add the Tetris recording.** Waiting for Dylan's video. The site can't show video yet, so this also needs an optional video field and a small player. The video shouldn't play by itself, and needs a text description.
- [ ] **Check the `https://` redirect again** on 2026-12-24 or later. If `http://dylanbrowne.github.io` still doesn't redirect, add a small redirect to the site.
- [ ] **Clear the old website link.** The `old-portfolio` repository page still links to the address that was taken down. (About > gear > Website)

## Content

- [ ] **Add lessons learned** to Curiosity Engine, Drone Monitor, SpiderThread and Tetris. Only Pothole Detector has them. A few honest sentences each are enough, and they have to come from Dylan.
- [ ] **Update the Curiosity Engine page.** It says OpenStreetMap details come next, but the project already has them, which also makes it four jobs instead of three. Its README now lists books and music as next. Check the page's numbers against that README at the same time.
- [ ] **Improve the GitHub descriptions** that visitors see when they click through. Curiosity Engine has none, and SpiderThread's still says "Writes HTML content of a URL to the console".
- [ ] **Keep the resume current.** Replace `public/dylan-browne-resume.pdf`, keeping the same file name.
- [ ] **Put the new address** on the resume, LinkedIn and GitHub profile, if it isn't there yet.

## Quality

- [ ] **Test in Safari on a computer, and with a screen reader.** Neither has been tried.
- [ ] **Watch the home page's speed score.** It's at 95–96, and the goal is 95 or higher, so there's little room for heavier pages. Measure it again now that the animations are shorter.
- [ ] **Watch for the pause** in the opening listed in [STATUS.md](STATUS.md). Look into it only if it comes back.

## Decide

- [ ] **Screenshots.** A project's page shows an image if its content file has one, but no project does yet. Either add screenshots or remove the field.
- [ ] **Cursor lighting.** The design planned a subtle light that follows the cursor. It was never built, and the site works well without it. Build it or drop it from the design.
- [ ] **A custom address**, such as `dylanbrowne.dev`. Optional, and it costs a yearly fee.

## Adding a project

1. Copy a file in `src/content/projects/` and give it a new name, which becomes the page's address.
2. Fill in every field. `order` sets its place on the home page.
3. Leave out `picture` to show the steps as text. A new picture needs its own drawing code.
4. Run `npm run check`, then look at it with `npm run preview`.
5. Merge into `main` to publish.
