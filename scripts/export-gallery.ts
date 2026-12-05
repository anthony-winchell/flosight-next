// Prints the hard-coded gallery (lib/marketing/gallery.ts) as JSON, for the
// API's one-time import command (flosight-go/cmd/import-gallery).
//
// Run: node scripts/export-gallery.ts > gallery.json
// (Node 23.6+ runs TypeScript files directly by stripping the types.)
import { gallery } from "../lib/marketing/gallery.ts";

const entries = gallery.map((item) => ({
  title: item.title,
  category: item.category,
  alt: item.alt ?? item.title,
  image: item.image,
}));

console.log(JSON.stringify(entries, null, 2));
