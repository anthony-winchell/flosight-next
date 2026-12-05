import { ArrowRight } from "lucide-react";
import Link from "next/link";

import PostCard from "@/components/marketing/PostCard";
import Section from "@/components/ui/Section";
import type { PostSummary } from "@/lib/content";

// The home page's strip of the newest updates (the page passes up to 3).
export default function LatestUpdates({ posts }: { posts: PostSummary[] }) {
  return (
    <Section id="updates" title="Latest updates" tone="band">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
      <Link
        href="/updates"
        className="mt-8 inline-flex items-center gap-2 font-medium text-primary-soft hover:underline"
      >
        All updates <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </Section>
  );
}
