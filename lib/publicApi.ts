// Data fetching for the public pages. These run on the server (in server
// components), never in the browser.
//
// `next: { revalidate: 300 }` tells Next.js to cache each response and
// refresh it in the background at most every 5 minutes, so the owner's
// changes show up without a redeploy while visitors still get fast,
// pre-rendered pages.
//
// The API runs on a Fly machine that sleeps when idle and can be slow to
// wake, so every request gives up after 8 seconds.
//
// What happens when the API can't be reached depends on when:
// - While the site is being built (or in `next dev`), there's no earlier
//   page to keep, so fetchGallery/fetchPosts return null and the pages
//   show a fallback (the built-in gallery, "Updates are unavailable").
// - In production, pages are rebuilt in the background every 5 minutes.
//   There the helpers throw instead: Next.js then keeps serving the last
//   good page, rather than replacing the owner's gallery with the old
//   built-in one until the next refresh.
import "server-only";

import { API_URL } from "@/lib/api";
import type { GalleryItem, Post, PostSummary } from "@/lib/content";

const REVALIDATE_SECONDS = 300;
const TIMEOUT_MS = 8000;

async function get(path: string): Promise<Response> {
  return fetch(API_URL + path, {
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

// True while `next build` runs (Next.js sets NEXT_PHASE) or in `next dev`.
function canFallBack(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build" || process.env.NODE_ENV === "development";
}

// If the API can't be reached or answers with an error: returns null when
// a fallback is allowed (see above), otherwise throws.
async function getJSONOrNull<T>(path: string): Promise<T | null> {
  let problem: unknown;
  try {
    const res = await get(path);
    if (res.ok) return (await res.json()) as T;
    problem = new Error(`GET ${path}: ${res.status}`);
  } catch (err) {
    problem = err;
  }
  if (!canFallBack()) throw problem;
  console.error(`GET ${path}:`, problem);
  return null;
}

// The "Recent work" gallery, in the owner's order. null = API unavailable
// (only during the build or in dev; otherwise that throws).
export function fetchGallery(): Promise<GalleryItem[] | null> {
  return getJSONOrNull<GalleryItem[]>("/api/gallery");
}

// Published updates, newest first. null = API unavailable (as above).
export function fetchPosts(limit?: number): Promise<PostSummary[] | null> {
  const query = limit ? `?limit=${limit}` : "";
  return getJSONOrNull<PostSummary[]>(`/api/posts${query}`);
}

// One published update. null = no such post (or it's a draft). Other
// failures throw, so Next.js shows its error page rather than a false 404.
export async function fetchPost(slug: string): Promise<Post | null> {
  const res = await get(`/api/posts/${encodeURIComponent(slug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GET /api/posts/${slug}: ${res.status}`);
  return (await res.json()) as Post;
}
