// One construction site photographed from the same spot on every visit, in
// date order. Shown by the ProgressTimeline component.
//
// To add a visit: put a 2400px-wide copy of the photo, with its location
// data stripped, in public/images/photos/, then add an entry here in date
// order. `note` says what changed, in a few words.
export type ProgressVisit = {
  date: string; // YYYY-MM-DD, the day the photo was taken
  src: string;
  note: string;
};

export const progressVisits: ProgressVisit[] = [
  { date: "2025-07-25", src: "/images/photos/build-2025-07-25.jpg", note: "Empty field, fenced off" },
  { date: "2025-08-03", src: "/images/photos/build-2025-08-03.jpg", note: "Grass stripped, site cleared" },
  { date: "2025-08-15", src: "/images/photos/build-2025-08-15.jpg", note: "Grading underway" },
  { date: "2025-09-06", src: "/images/photos/build-2025-09-06.jpg", note: "First foundation areas laid out" },
  { date: "2025-09-10", src: "/images/photos/build-2025-09-10.jpg", note: "Foundation work spreads" },
  { date: "2025-09-15", src: "/images/photos/build-2025-09-15.jpg", note: "First slabs poured" },
  { date: "2025-10-12", src: "/images/photos/build-2025-10-12.jpg", note: "Slabs across the footprint" },
  { date: "2025-10-30", src: "/images/photos/build-2025-10-30.jpg", note: "Foundations nearly done" },
  { date: "2025-11-11", src: "/images/photos/build-2025-11-11.jpg", note: "Crane on site" },
  { date: "2025-11-19", src: "/images/photos/build-2025-11-19.jpg", note: "Walls going up" },
  { date: "2025-12-28", src: "/images/photos/build-2025-12-28.jpg", note: "Building shell takes shape" },
  { date: "2026-03-03", src: "/images/photos/build-2026-03-03.jpg", note: "Roof on, building enclosed" },
  { date: "2026-05-29", src: "/images/photos/build-2026-05-29.jpg", note: "Exterior finished, lot graded" },
  { date: "2026-06-16", src: "/images/photos/build-2026-06-16.jpg", note: "Parking lot paved" },
  { date: "2026-09-20", src: "/images/photos/build-2026-09-20.jpg", note: "Landscaping in, building open" },
];
