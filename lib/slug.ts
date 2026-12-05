// Turns a title into the address part of an update's URL:
// "New Offering: 3D Models!" → "new-offering-3d-models".
//
// Same rules as Slugify in the Go API (internal/post/slug.go), so the
// address the editor previews is the one the server will use. Returns ""
// for a title with no letters or digits; the server then uses "update".
const MAX_SLUG_LENGTH = 120;

export function slugify(title: string): string {
  let slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // each run of other characters → one hyphen
    .replace(/^-+|-+$/g, ""); // no hyphens at either end
  if (slug.length > MAX_SLUG_LENGTH) {
    slug = slug.slice(0, MAX_SLUG_LENGTH).replace(/-+$/, "");
  }
  return slug;
}
