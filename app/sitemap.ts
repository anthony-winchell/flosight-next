import type { MetadataRoute } from "next";

import { fetchPosts } from "@/lib/publicApi";
import { SITE_URL } from "@/lib/site";

// Served at /sitemap.xml: the home page, the Updates list, and each
// published update. If the API is unavailable, the update pages are left
// out until the next refresh rather than failing the whole sitemap.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = (await fetchPosts(50)) ?? [];

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/updates`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...posts.map((post) => ({
      url: `${SITE_URL}/updates/${post.slug}`,
      lastModified: new Date(post.publishedAt),
      priority: 0.5,
    })),
  ];
}
