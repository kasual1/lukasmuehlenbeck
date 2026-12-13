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
      // Describes the image for search engines and screen readers, e.g. "Gelbe Banane mit rotem Kreuz".
      alt: z.string().optional(),
      // Optional details for search engines (not shown on the page).
      medium: z.string().optional(), // e.g. "Acryl auf Leinwand"
      widthCm: z.number().positive().optional(),
      heightCm: z.number().positive().optional(),
      description: z.string().optional(), // one or two sentences about the work
      size: z.enum(["large", "small"]).default("large"),
      // On phones, show the image this much larger (e.g. 1.2 = 20%), cutting off its outer edges.
      mobileZoom: z.number().min(1).optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { artworks };
