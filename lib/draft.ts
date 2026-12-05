import type { ImageRef, Post } from "@/lib/content";

// The editable fields of a post, as the editor form holds them.
export type Draft = {
  title: string;
  slug: string;
  summary: string;
  body: string;
  cover: ImageRef | null;
};

export function toDraft(post?: Post): Draft {
  return {
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    summary: post?.summary ?? "",
    body: post?.body ?? "",
    cover: post?.cover ?? null,
  };
}

export const sameDraft = (a: Draft, b: Draft) => JSON.stringify(a) === JSON.stringify(b);

const FIELDS = ["title", "slug", "summary", "body", "cover"] as const;

// What the form should hold after a save finishes.
//
// `sent` is the draft as it was when Save was clicked, `current` is the
// form now (the owner may have kept typing while the request was in
// flight), and `post` is what the server saved. For each field: if the
// owner hasn't touched it since sending, take the server's value (it may
// have filled in or cleaned it up, like the slug); if they have, keep
// their newer text, so nothing typed during the save is lost.
export function afterSave(current: Draft, sent: Draft, post: Post): Draft {
  const server = toDraft(post);
  const result = { ...current };
  for (const field of FIELDS) {
    if (JSON.stringify(current[field]) === JSON.stringify(sent[field])) {
      // TypeScript can't tell that both sides use the same field here,
      // so we go through a loosely typed view of the object.
      (result as Record<string, unknown>)[field] = server[field];
    }
  }
  return result;
}
