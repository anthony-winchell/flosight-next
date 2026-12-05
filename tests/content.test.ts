// Tests for small pure functions. No test framework needed: Node's
// built-in runner runs TypeScript directly.
//
// Run: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";

import { slugify } from "../lib/slug.ts";
import { formatPostDate } from "../lib/formatDate.ts";
import { fitWithin } from "../lib/imageSize.ts";

// Must match Slugify in flosight-go/internal/post/slug.go.
test("slugify matches the API's rules", () => {
  assert.equal(slugify("New Offering: 3D Models!"), "new-offering-3d-models");
  assert.equal(slugify("  Hello   World "), "hello-world");
  assert.equal(slugify("Café días"), "caf-d-as");
  assert.equal(slugify("!!!"), "");

  const long = slugify("word ".repeat(40));
  assert.ok(long.length <= 120, `length ${long.length}`);
  assert.ok(!long.endsWith("-"));
});

test("formatPostDate uses Florida time, not the server's", () => {
  // 02:00 UTC on Dec 5 is still Dec 4 in Florida.
  assert.equal(formatPostDate("2026-12-05T02:00:00Z"), "December 4, 2026");
  assert.equal(formatPostDate("2026-12-05T14:11:01.471673-05:00"), "December 5, 2026");
});

test("fitWithin shrinks the long edge to the limit", () => {
  assert.deepEqual(fitWithin(15520, 7760, 2400), { width: 2400, height: 1200 });
  assert.deepEqual(fitWithin(3000, 4000, 2400), { width: 1800, height: 2400 });
});

test("fitWithin never enlarges", () => {
  assert.deepEqual(fitWithin(800, 600, 2400), { width: 800, height: 600 });
});

import { gallery, staticGallery } from "../lib/marketing/gallery.ts";

test("staticGallery maps the hard-coded photos to the API's shape", () => {
  const items = staticGallery();
  assert.equal(items.length, gallery.length);
  assert.deepEqual(items[0], {
    id: 1,
    title: gallery[0].title,
    category: gallery[0].category,
    alt: gallery[0].alt ?? gallery[0].title,
    image: { id: 0, url: gallery[0].image, width: 800, height: 600 },
  });
  assert.equal(new Set(items.map((i) => i.id)).size, items.length, "ids are unique");
});

import { insertPhoto } from "../lib/markdownEdit.ts";

test("insertPhoto puts a Markdown image at the cursor on its own line", () => {
  const r = insertPhoto("Before after", 6, 6, "https://cdn.test/a.jpg");
  assert.equal(r.text, "Before\n\n![Describe the photo](https://cdn.test/a.jpg)\n\n after");
  // The placeholder description is selected, ready to type over.
  assert.equal(r.text.slice(r.selectStart, r.selectEnd), "Describe the photo");
});

test("insertPhoto replaces a selection and works in an empty body", () => {
  const r = insertPhoto("", 0, 0, "u.jpg");
  assert.equal(r.text, "![Describe the photo](u.jpg)\n\n");
  const s = insertPhoto("keep DROP keep", 5, 9, "u.jpg");
  assert.ok(!s.text.includes("DROP"));
});

test("insertPhoto doesn't stack extra blank lines", () => {
  const r = insertPhoto("Intro.\n\nEnd.", 6, 6, "u.jpg");
  assert.equal(r.text, "Intro.\n\n![Describe the photo](u.jpg)\n\nEnd.");
});

import { afterSave } from "../lib/draft.ts";

const post = {
  id: 1, slug: "hello", title: "Hello", summary: "s", body: "b", cover: null,
  status: "DRAFT" as const, publishedAt: null, createdAt: "", updatedAt: "",
};

test("afterSave keeps text typed while the save was in flight", () => {
  const sent = { title: "Hello", slug: "hello", summary: "s", body: "b", cover: null };
  const current = { ...sent, body: "b plus more typing" };
  assert.equal(afterSave(current, sent, post).body, "b plus more typing");
});

test("afterSave takes the server's value for fields not edited since sending", () => {
  const sent = { title: "Hello", slug: "", summary: "s", body: "b", cover: null };
  // The server filled in the slug.
  assert.equal(afterSave(sent, sent, post).slug, "hello");
});

import { leavesPage } from "../lib/leaveGuard.ts";

test("leavesPage: in-app links to another page leave it", () => {
  const here = "http://localhost:3000/admin/updates/7";
  assert.equal(leavesPage("http://localhost:3000/admin/gallery", null, here), true);
  assert.equal(leavesPage("http://localhost:3000/admin/updates/7#top", null, here), false); // same page
  assert.equal(leavesPage("http://localhost:3000/updates/x", "_blank", here), false); // new tab
  // Another site unloads the page, so the browser's beforeunload prompt covers it.
  assert.equal(leavesPage("https://example.com/", null, here), false);
  assert.equal(leavesPage("mailto:a@b.c", null, here), false);
});

import { oneAtATime } from "../lib/oneAtATime.ts";

test("oneAtATime runs tasks one after another, and a failure doesn't stop the rest", async () => {
  const run = oneAtATime();
  let running = 0;
  let most = 0;
  const task = (fail: boolean) => async () => {
    running++;
    most = Math.max(most, running);
    await new Promise((r) => setTimeout(r, 5));
    running--;
    if (fail) throw new Error("bad photo");
    return "ok";
  };
  const results = await Promise.allSettled([run(task(false)), run(task(true)), run(task(false))]);
  assert.equal(most, 1);
  assert.deepEqual(results.map((r) => r.status), ["fulfilled", "rejected", "fulfilled"]);
});
