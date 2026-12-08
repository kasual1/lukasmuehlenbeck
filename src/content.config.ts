import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// One folder per artwork: src/content/artworks/<slug>/index.md plus its image.
// The folder name becomes the URL: lukasmuehlenbeck.com/<slug>
const artworks = defineCollection({
  loader: glob({
    pattern: "*/index.md",
    base: "./src/content/artworks",
    generateId: ({ entry }) => entry.split("/")[0],
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // Newest artwork is shown on the home page; clicking an artwork goes to the next older one.
      date: z.coerce.date(),
      image: image(),
      alt: z.string().optional(),
      size: z.enum(["large", "small"]).default("large"),
      // On phones, show the image this much larger (e.g. 1.2 = 20%), cutting off its outer edges.
      mobileZoom: z.number().min(1).optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { artworks };
