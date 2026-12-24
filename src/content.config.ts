import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/** Adding a project means adding one Markdown file to src/content/projects. */
const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z
      .strictObject({
        title: z.string(),
        summary: z.string(),
        /** Position on the home page, lowest first. */
        order: z.number().int().positive(),
        status: z.enum(["In development", "Prototype", "Complete"]),
        period: z.string(),
        team: z.string(),
        /** What Dylan did, in the first person. */
        role: z.string(),
        tech: z.array(z.string()).min(1),
        repo: z.url().optional(),
        demo: z.url().optional(),
        /** The project from input to result, in order. */
        layers: z.array(z.object({ title: z.string(), text: z.string() })).min(2).max(5),
        /** Short closing statements shown on the home page. */
        highlights: z.array(z.string()).min(1),
        /**
         * A picture made for this project. "map" and "flight" fill the screen on the home page and
         * play as you scroll. Without a picture, the steps are shown as text.
         */
        picture: z.enum(["map", "flight", "crawl", "road", "blocks"]).optional(),
        image: z.object({ src: image(), alt: z.string().min(1) }).optional(),
      })
      .refine((project) => !project.picture || project.layers.length === 3, {
        message: "A project with a picture needs exactly three layers",
        path: ["layers"],
      }),
});

export const collections = { projects };
