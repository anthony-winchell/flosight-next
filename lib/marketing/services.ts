// The services, in display order. Titles and descriptions also feed the
// structured data (JSON-LD) in app/(marketing)/page.tsx.
export type Service = {
  title: string;
  description: string;
  goodFor: string; // who usually hires this, shown as "Good for ..."
  features: string[];
  comingSoon?: boolean;
} & (
  | { mediaType: "image"; image: string; imageAlt: string }
  | { mediaType: "luma"; lumaId: string; poster: string; posterAlt: string }
);

export const services: Service[] = [
  {
    title: "Aerial photography and video",
    description:
      "Photos and video from above for listings, marketing and events, including property lines drawn on the photo so buyers can see exactly what's for sale.",
    goodFor: "real estate agents, landowners and local businesses",
    features: [
      "Listing photos and flyover video",
      "Property and lot lines drawn on the photo",
      "Overhead shots and timelapse video",
      "Event and promotional footage",
    ],
    mediaType: "image",
    // Shows a lot-line deliverable, the second feature listed above.
    image: "/images/photos/lakefront-property-boundary.jpg",
    imageAlt: "Aerial photo of a wooded lakefront parcel with its approximate property boundaries outlined in red",
  },
  {
    title: "Roof and construction inspections",
    description:
      "Detailed photos of roofs, buildings and job sites, taken from the air instead of from a ladder or lift.",
    goodFor: "builders, contractors and property managers",
    features: [
      "Roof and building condition photos",
      "Construction progress photos over time",
      "Before-and-after storm documentation (photos only, not a licensed assessment)",
    ],
    mediaType: "image",
    image: "/images/photos/commercial-roof-topdown.jpg",
    imageAlt: "Top-down drone view of a commercial building, its parking lot and neighboring structures with weathered metal roofs",
  },
  {
    title: "3D site models",
    description:
      "A 3D model of the property built from overlapping aerial photos. Turn it and zoom in from any angle, right in your browser.",
    goodFor: "planners, builders and property owners",
    features: [
      "3D models you can explore online",
      "Compare a site as it changes over time",
      "Planning and visualization",
    ],
    mediaType: "luma",
    lumaId: "a702722b-9570-473d-a819-96c8e4381b9d",
    // Luma's own thumbnail of the capture (from its og:image).
    poster:
      "https://cdn-luma.com/1961c4e1642c48f9e722a88ecd8e0e257f7c6082c600b5146dff484cfdefaa09/tree_3_thumb.jpg",
    posterAlt: "Preview of a 3D model of storm damage: tree debris on and around a house roof",
  },
  {
    title: "FPV fly-throughs",
    description:
      "A small, agile FPV drone flies through buildings and tight spaces for footage a standard camera drone can't get.",
    goodFor: "venues, builders and businesses that want a walkthrough video",
    features: [
      "Fly-throughs of buildings and job sites",
      "Tight spaces and areas without GPS signal",
      "Site overviews for pre-incident planning",
    ],
    mediaType: "image",
    image: "/images/photos/car-meet-dusk.jpg",
    imageAlt: "Drone photo at dusk of a car meet in a drive-in restaurant parking lot",
  },
  {
    title: "Crop and field imaging",
    description:
      "Crop health maps and field imaging for farms and land managers. This is imaging, not certified agronomic analysis.",
    goodFor: "farms and land managers",
    features: [
      "NDVI and NDRE crop health maps",
      "Field maps for irrigation and soil planning",
      "Livestock and water area checks",
      "Thermal-style environmental monitoring (experimental)",
    ],
    comingSoon: true,
    mediaType: "image",
    image: "/images/photos/farm-fields.jpg",
    imageAlt: "Aerial view of row-crop farm fields beside a line of hangars",
  },
];
