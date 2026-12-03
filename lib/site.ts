// Business details used across the site, SEO metadata and structured data.
// Change them here and every page picks it up.
export const SITE_URL = "https://www.flosightdrones.com";

export const business = {
  name: "FloSight Droneworks",
  legalName: "FloSight Droneworks LLC",
  phoneDisplay: "(352) 729-1059",
  phoneE164: "+13527291059", // international format, for structured data
  phoneHref: "tel:+13527291059",
  email: "info@flosightdrones.com",
  locality: "Mount Dora",
  region: "FL",
  areaServed: "Central Florida",
  socials: {
    instagram: "https://www.instagram.com/flosightdrones/",
    youtube: "https://www.youtube.com/@FloSightDrones",
    facebook: "https://www.facebook.com/FLoSightDrones",
  },
} as const;

export const SITE_TITLE =
  "FloSight Droneworks | Drone Inspections & Aerial Photography in Central Florida";

export const SITE_DESCRIPTION =
  "FAA Part 107 certified, veteran-owned drone services in Mount Dora and Central Florida: aerial photography, inspections, 3D site models and FPV video.";
