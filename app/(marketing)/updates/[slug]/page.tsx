import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import Markdown from "@/components/Markdown";
import { formatPostDate } from "@/lib/formatDate";
import { fetchPost } from "@/lib/publicApi";

// In Next.js 16, a page's URL params arrive as a Promise.
type Props = { params: Promise<{ slug: string }> };

// Each update's page is built the first time someone opens it, then
// cached and rebuilt at most every 5 minutes (ISR). Returning no params
// means nothing is built ahead of time; any slug is tried on request.
//
// Without these two lines the page would be rendered on every request
// from cached API data, and Next.js only replaces cached data with a
// successful (200) answer: after a post was unpublished or deleted, its
// old copy would keep being served forever. A rebuild instead asks the
// API directly, so a 404 turns the page into "not found". (If the API is
// down during a rebuild, the last good page is kept.)
export const revalidate = 300; // must be a plain number for Next.js to read it
export async function generateStaticParams() {
  return [];
}

// Runs before the page renders, for the <title>, description and the
// preview card when the link is shared. fetchPost is cached, so the page
// below reuses this response instead of asking the API twice.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary || undefined,
    alternates: { canonical: `/updates/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary || undefined,
      url: `/updates/${post.slug}`,
      publishedTime: post.publishedAt ?? undefined,
      ...(post.cover && { images: [{ url: post.cover.url, width: post.cover.width, height: post.cover.height }] }),
    },
  };
}

export default async function UpdatePage({ params }: Props) {
  const { slug } = await params;
  const post = await fetchPost(slug);
  if (!post) notFound(); // shows the 404 page

  return (
    <article className="mx-auto max-w-3xl px-6 pt-28 pb-20 md:pt-36">
      <Link
        href="/updates"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> All updates
      </Link>

      <header className="mt-6 mb-8">
        <h1 className="text-4xl leading-tight font-bold tracking-tight text-balance md:text-5xl">
          {post.title}
        </h1>
        {post.publishedAt && (
          <time dateTime={post.publishedAt} className="mt-3 block text-muted-foreground">
            {formatPostDate(post.publishedAt)}
          </time>
        )}
      </header>

      {post.cover && (
        <Image
          src={post.cover.url}
          alt=""
          width={post.cover.width}
          height={post.cover.height}
          sizes="(min-width: 768px) 720px, 100vw"
          priority // the first thing on screen: load it right away
          className="mb-10 w-full rounded-xl"
        />
      )}

      <Markdown source={post.body} />
    </article>
  );
}
