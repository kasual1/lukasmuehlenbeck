import { getCollection, type CollectionEntry } from "astro:content";

export type Artwork = CollectionEntry<"artworks">;

/** Published artworks, newest first. */
export async function getArtworks(): Promise<Artwork[]> {
  const all = await getCollection("artworks", ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** The artwork a click leads to: the next older one, wrapping around to the newest. */
export function nextOf(artworks: Artwork[], index: number): Artwork {
  return artworks[(index + 1) % artworks.length];
}
