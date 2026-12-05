"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Post } from "@/lib/content";
import { formatPostDate } from "@/lib/formatDate";
import { uploadErrorMessage } from "@/lib/uploadImage";

// All updates, drafts included, most recently edited first.
export default function UpdatesAdminPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function fetchPosts() {
      try {
        const res = await api.get<Post[]>("/api/admin/posts");
        if (!cancelled) setPosts(res.data);
      } catch (err) {
        if (!cancelled) setMessage(uploadErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchPosts();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Updates</h1>
          <p className="text-sm text-muted-foreground">
            News, lessons learned and new offerings, shown on the website&apos;s Updates page.
          </p>
        </div>
        <Button size="lg" asChild>
          <Link href="/admin/updates/new">
            <Plus aria-hidden="true" /> New update
          </Link>
        </Button>
      </div>

      {message && (
        <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {message}
        </p>
      )}

      {loading ? (
        <p className="text-muted-foreground">Loading updates…</p>
      ) : posts.length === 0 ? (
        <p className="text-muted-foreground">No updates yet. Write the first one.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-card text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Title</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="border-t border-border hover:bg-muted/30">
                  <td className="p-3">
                    {/* A real link (not a clickable row) so it works with
                        the keyboard and can open in a new tab. */}
                    <Link href={`/admin/updates/${post.id}`} className="font-medium hover:underline">
                      {post.title}
                    </Link>
                  </td>
                  <td className="p-3">
                    {post.status === "PUBLISHED" ? (
                      <Badge>Published</Badge>
                    ) : (
                      <Badge variant="outline">Draft</Badge>
                    )}
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {post.status === "PUBLISHED" && post.publishedAt
                      ? `Published ${formatPostDate(post.publishedAt)}`
                      : `Edited ${formatPostDate(post.updatedAt)}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
