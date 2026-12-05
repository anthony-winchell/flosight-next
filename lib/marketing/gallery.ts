// Gallery photos, in display order. `alt` describes the photo for screen
// readers and search engines; when it's missing, the title is used.
//
// Photos live in public/images/photos/. Each photo appears once on the page,
// so leave out the ones already used in heroSlides.ts and services.ts.
export type GalleryItem = {
  title: string;
  category: string;
  image: string;
  alt?: string;
};

export const gallery: GalleryItem[] = [
  {
    title: "Wooded Lot Property Lines",
    category: "Real Estate",
    image: "/images/photos/wooded-lot-property-lines.jpg",
    alt: "Aerial photo of a wooded lot along a dirt road, with its approximate property lines outlined in red",
  },
  {
    title: "Corner Lot, Top Down",
    category: "Real Estate",
    image: "/images/photos/corner-lot-topdown-bw.jpg",
    alt: "Black-and-white top-down drone photo of a corner lot at a road junction, with the lot itself outlined and left in color",
  },
  {
    title: "Corner Lot, Angled View",
    category: "Real Estate",
    image: "/images/photos/corner-lot-angled-bw.jpg",
    alt: "Black-and-white angled drone photo of the same corner lot, outlined and left in color, with the surrounding roads",
  },
  {
    title: "Approximate Lot Line",
    category: "Real Estate",
    image: "/images/photos/wooded-lot-topdown.jpg",
    alt: "Top-down drone photo of a wooded lot beside a road, with an approximate lot line drawn in red",
  },
  {
    title: "Home Construction Progress",
    category: "Inspection",
    image: "/images/photos/home-construction.jpg",
    alt: "Aerial view of a new home community under construction, with framed houses and poured slabs",
  },
  {
    title: "Lakeside Neighborhood",
    category: "Photography",
    image: "/images/photos/lakeside-neighborhood.jpg",
    alt: "Aerial photo of a Central Florida neighborhood surrounding a lake",
  },
  {
    title: "Baseball Field Aerial View",
    category: "Photography",
    image: "/images/photos/baseball-fields-sunset.jpg",
    alt: "Drone photo at sunset over a ballfield complex, with town and lake beyond",
  },
  {
    title: "Baseball Field Flag",
    category: "Photography",
    image: "/images/photos/ballfield-flag.jpg",
    alt: "American flag flying over a baseball field, seen from drone height",
  },
  {
    title: "Autumn Forest Canopy",
    category: "Photography",
    image: "/images/photos/fall-field.jpg",
    alt: "Aerial view over an autumn forest of orange, yellow and green treetops, with farm fields and distant ridges",
  },
];
