// Who the site is about, for search engines. Every page carries this as structured data
// (schema.org "Person"), so Google can connect the artworks, the about page and the profiles
// elsewhere to one artist.

export const SITE_URL = "https://lukasmuehlenbeck.com";
export const ARTIST_ID = `${SITE_URL}/#artist`;

export const artist = {
  name: "Lukas Mühlenbeck",
  jobTitle: "Künstler",
  city: "Köln",
  /**
   * Profiles of the artist on other sites: Instagram, Saatchi Art, Artsy, a gallery page,
   * Wikidata. Use the full address, e.g. "https://www.instagram.com/<name>/".
   * These tell Google that those profiles and this site are the same person.
   */
  sameAs: [] as string[],
};

/** schema.org Person, the artist. */
export function personJsonLd() {
  return {
    "@type": "Person",
    "@id": ARTIST_ID,
    name: artist.name,
    url: `${SITE_URL}/`,
    jobTitle: artist.jobTitle,
    hasOccupation: { "@type": "Occupation", name: artist.jobTitle },
    address: { "@type": "PostalAddress", addressLocality: artist.city, addressCountry: "DE" },
    ...(artist.sameAs.length ? { sameAs: artist.sameAs } : {}),
  };
}
