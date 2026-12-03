// Slides for the hero carousel, in display order. The first slide is the one
// visitors see on page load, so put the strongest landscape shot first.
//
// To add the Facebook photos: drop the files in public/images/facebook/ and
// add an entry per photo here. Landscape photos work best; the frame is 4:3.
export type HeroSlide = {
  src: string;
  alt: string; // describes the photo for screen readers and search engines
  title: string; // short caption shown under the slide
};

export const heroSlides: HeroSlide[] = [
  {
    src: "/images/gallery/construction.JPG",
    alt: "Aerial view of a new home community under construction, with framed houses and poured slabs",
    title: "Construction progress monitoring",
  },
  {
    src: "/images/services/residential_lake.JPG",
    alt: "Aerial photo of a Central Florida neighborhood surrounding a lake",
    title: "Lakeside neighborhood overview",
  },
  {
    src: "/images/gallery/roundabout.JPG",
    alt: "Aerial view of a new roundabout and commercial development under construction near a lake",
    title: "Roundabout and commercial development",
  },
  {
    src: "/images/gallery/subdivision.JPG",
    alt: "Aerial view of a residential community near a large lake",
    title: "Lakeside community overview",
  },
  {
    src: "/images/gallery/sunset.JPG",
    alt: "Drone photo at sunset over a commercial area and highway, with a lake on the horizon",
    title: "Commercial property at sunset",
  },
];
