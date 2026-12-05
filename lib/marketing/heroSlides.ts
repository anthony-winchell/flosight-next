// Slides for the hero carousel, in display order. The first slide is the one
// visitors see on page load, so put the strongest landscape shot first.
//
// Photos live in public/images/photos/. The frame is 4:3, the same shape as
// the drone's photos, so they show uncropped.
export type HeroSlide = {
  src: string;
  alt: string; // describes the photo for screen readers and search engines
  title: string; // short caption shown under the slide
};

export const heroSlides: HeroSlide[] = [
  {
    src: "/images/photos/fall-mountainside.jpg",
    alt: "A mountain side view of the eastern US during fall",
    title: "Mountain view during fall",
  },
  {
    src: "/images/photos/lakefront-dock.jpg",
    alt: "Low aerial view of a lakeside dock and boathouse framed by cypress trees with Spanish moss",
    title: "Lakefront dock and shoreline",
  },
  {
    src: "/images/photos/downtown-waterfront.jpg",
    alt: "Aerial view of a lakefront park with a boardwalk and gazebos beside a small downtown",
    title: "Downtown waterfront park",
  },
  {
    src: "/images/photos/roundabout-construction.jpg",
    alt: "Aerial view of a new roundabout and commercial development under construction near a lake",
    title: "Roundabout and commercial development",
  },
  {
    src: "/images/photos/lakeside-community.jpg",
    alt: "Aerial view of a residential community near a large lake",
    title: "Lakeside community overview",
  },
  {
    src: "/images/photos/commercial-sunset.jpg",
    alt: "Drone photo at sunset over a commercial area and highway, with a lake on the horizon",
    title: "Commercial property at sunset",
  },
];
