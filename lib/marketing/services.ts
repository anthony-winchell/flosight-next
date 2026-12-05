export type Service = {
  title: string;
  description: string;
  features: string[];
  comingSoon?: boolean;
} & (
  | { mediaType: "image"; image: string; imageAlt: string }
  | { mediaType: "luma"; lumaId: string; poster: string; posterAlt: string }
);

export const services: Service[] = [
  {
    title: "Aerial Photography & Videography",
    description:
      "High-quality drone photography and cinematic video capture for real estate, marketing, and commercial projects.",
    features: [
      "Real estate marketing packages (photos, flyovers, lot outlines)",
      "Overhead imagery and timelapse video",
      "Event and promotional content",
    ],
    mediaType: "image",
    // Shows a "lot outline" deliverable, the first feature listed above.
    image: "/images/photos/lakefront-property-boundary.jpg",
    imageAlt: "Aerial photo of a wooded lakefront parcel with its approximate property boundaries outlined in red",
  },
  {
    title: "Structural Inspection & Monitoring",
    description:
      "Aerial inspection services for residential and commercial properties with high-resolution documentation.",
    features: [
      "Roof and building inspections",
      "Construction progress monitoring",
      "Pre/post-event documentation (non-licensed assessment)",
    ],
    mediaType: "image",
    image: "/images/photos/commercial-roof-topdown.jpg",
    imageAlt: "Top-down drone view of a commercial building, its parking lot and neighboring structures with weathered metal roofs",
  },
  {
    title: "3D Site Modeling & Reconstruction",
    description:
      "Photogrammetry-based 3D models created from precision aerial imagery for planning and visualization.",
    features: [
      "3D navigable property models",
      "Site change tracking over time",
      "Planning and visualization tools",
    ],
    mediaType: "luma",
    lumaId: "a702722b-9570-473d-a819-96c8e4381b9d",
    // Luma's own thumbnail of the capture (from its og:image).
    poster:
      "https://cdn-luma.com/1961c4e1642c48f9e722a88ecd8e0e257f7c6082c600b5146dff484cfdefaa09/tree_3_thumb.jpg",
    posterAlt: "Preview of a 3D model of storm damage: tree debris on and around a house roof",
  },
  {
    title: "FPV Scouting & Specialized Capture",
    description:
      "Dynamic FPV drone capture for complex environments and high-detail inspections.",
    features: [
      "Fly-throughs of structures and job sites",
      "GPS-denied or tight-space environments",
      "Pre-incident site overviews",
    ],
    mediaType: "image",
    image: "/images/photos/car-meet-dusk.jpg",
    imageAlt: "Drone photo at dusk of a car meet in a drive-in restaurant parking lot",
  },
  {
    title: "Agricultural & Thermal Imaging",
    description:
      "Specialized imaging services for agricultural analysis and environmental monitoring (non-certified analysis use cases).",
    features: [
      "NDVI / NDRE crop health analysis",
      "Field mapping for irrigation and soil planning",
      "Livestock and water zone observation",
      "Thermal-style environmental monitoring (experimental use)",
    ],
    comingSoon: true,
    mediaType: "image",
    image: "/images/photos/farm-fields.jpg",
    imageAlt: "Aerial view of row-crop farm fields beside a line of hangars",
  },
];
