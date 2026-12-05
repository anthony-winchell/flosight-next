import type { Metadata } from "next";

import PostCard from "@/components/marketing/PostCard";
import Section from "@/components/ui/Section";
import { fetchPosts } from "@/lib/publicApi";

export const metadata: Metadata = {
  title: "Updates",
  description: "News, recent jobs, lessons learned and new services from FloSight Droneworks.",
  alternates: { canonical: "/updates" },
};

export default async function UpdatesPage() {
  const posts = await fetchPosts();

  return (
    // The navbar is fixed and 4rem tall; pt-16 keeps the heading below it.
    <div className="pt-16">
      <Section
        title="Updates"
        intro="News, recent jobs, lessons learned and new services."
      >
        {posts === null ? (
          <p className="text-muted-foreground">
            Updates are unavailable right now. Please check back soon.
          </p>
        ) : posts.length === 0 ? (
          <p className="text-muted-foreground">No updates yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
