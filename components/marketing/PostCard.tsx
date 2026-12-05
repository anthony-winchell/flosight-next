import Image from "next/image";
import Link from "next/link";

import type { PostSummary } from "@/lib/content";
import { formatPostDate } from "@/lib/formatDate";

// One update in a list: cover, date, title and summary. The whole card is
// a single link to the post.
export default function PostCard({ post }: { post: PostSummary }) {
  return (
    <Link
      href={`/updates/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/30"
    >
      {post.cover && (
        <Image
          src={post.cover.url}
          alt="" // decorative here: the title next to it says what the post is
          width={post.cover.width}
          height={post.cover.height}
          sizes="(min-width: 1024px) 368px, (min-width: 640px) 50vw, 100vw"
          className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
        />
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <time dateTime={post.publishedAt} className="text-sm text-muted-foreground">
          {formatPostDate(post.publishedAt)}
        </time>
        <h3 className="text-xl font-bold leading-tight text-balance">{post.title}</h3>
        {post.summary && <p className="text-muted-foreground text-pretty">{post.summary}</p>}
      </div>
    </Link>
  );
}
