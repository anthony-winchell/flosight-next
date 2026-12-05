"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import PostEditor from "@/components/admin/updates/PostEditor";
import { api } from "@/lib/api";
import type { Post } from "@/lib/content";
import { uploadErrorMessage } from "@/lib/uploadImage";

export default function EditUpdatePage() {
  const params = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function fetchPost() {
      try {
        const res = await api.get<Post>(`/api/admin/posts/${params.id}`);
        if (!cancelled) setPost(res.data);
      } catch (err) {
        if (!cancelled) setMessage(uploadErrorMessage(err));
      }
    }
    fetchPost();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  if (message) {
    return <p role="alert" className="text-red-300">{message}</p>;
  }
  if (!post) {
    return <p className="text-muted-foreground">Loading update…</p>;
  }
  // key: if the id changes, start a fresh editor instead of reusing state.
  return <PostEditor key={post.id} initial={post} />;
}
