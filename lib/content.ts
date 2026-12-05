// Shapes of the gallery and updates data the Go API returns. Shared by the
// admin pages and the public site.

// A stored photo. width/height are its real pixel size, which next/image
// uses to reserve space before it loads.
export type ImageRef = {
  id: number;
  url: string;
  width: number;
  height: number;
};

export type GalleryItem = {
  id: number;
  title: string;
  category: string;
  alt: string;
  image: ImageRef;
};

export type PostStatus = "DRAFT" | "PUBLISHED";

// One entry of the public list (GET /api/posts): no body.
export type PostSummary = {
  slug: string;
  title: string;
  summary: string;
  cover: ImageRef | null;
  publishedAt: string;
};

// A full post (admin API, and GET /api/posts/:slug).
export type Post = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  body: string; // Markdown
  cover: ImageRef | null;
  status: PostStatus;
  publishedAt: string | null; // null until first published
  createdAt: string;
  updatedAt: string;
};
