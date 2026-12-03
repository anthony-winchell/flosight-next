// Gallery photos, newest first. `alt` describes the photo for screen readers
// and search engines; when it's missing, the title is used.
//
// Add the Facebook photos at the top of this list (files go in
// public/images/facebook/).
export type GalleryItem = {
  title: string;
  category: string;
  image: string;
  alt?: string;
};

export const gallery: GalleryItem[] = [
  {
    title: "Sunset View",
    category: "Photography",
    image: "/images/gallery/sunset.JPG",
    alt: "Drone photo at sunset over a commercial area and highway, with a lake on the horizon",
  },
  {
    title: "Confined Dock View",
    category: "Photography",
    image: "/images/gallery/dock.JPG",
  },
  {
    title: "Aerial View of Subdivision",
    category: "Inspection",
    image: "/images/gallery/subdivision.JPG",
    alt: "Aerial view of a residential community near a large lake",
  },
  {
    title: "Baseball Field Aerial View",
    category: "Photography",
    image: "/images/gallery/baseball.JPG",
  },
  {
    title: "Baseball Field Flag",
    category: "Photography",
    image: "/images/gallery/flag.JPG",
  },
  {
    title: "Roundabout Construction Progress",
    category: "Inspection",
    image: "/images/gallery/roundabout.JPG",
    alt: "Aerial view of a new roundabout and commercial development under construction near a lake",
  },
];
