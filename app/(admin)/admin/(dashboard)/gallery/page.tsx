"use client";

import axios from "axios";
import { ImagePlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import GalleryCard from "@/components/admin/gallery/GalleryCard";
import { CATEGORY_LIST_ID, type ItemValues } from "@/components/admin/gallery/ItemFields";
import PendingUpload, { type Pending } from "@/components/admin/gallery/PendingUpload";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { GalleryItem } from "@/lib/content";
import { oneAtATime } from "@/lib/oneAtATime";
import { uploadErrorMessage, uploadImage } from "@/lib/uploadImage";

// The "Recent work" gallery editor. Photos show in the same order as on
// the website; changes go live on the site within about 5 minutes.
export default function GalleryAdminPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [pending, setPending] = useState<Pending[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  // One queue for the page's whole life. (useState with a function runs
  // it once, on the first render, unlike useRef(oneAtATime()).)
  const [queueUpload] = useState(() => oneAtATime());

  // Load the gallery once when the page opens. If the page closes before
  // the request finishes, `cancelled` stops us updating unmounted state.
  useEffect(() => {
    let cancelled = false;
    async function fetchItems() {
      try {
        const res = await api.get<GalleryItem[]>("/api/admin/gallery");
        if (!cancelled) setItems(res.data);
      } catch (err) {
        if (!cancelled) setMessage(uploadErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchItems();
    return () => {
      cancelled = true;
    };
  }, []);

  async function reload() {
    const res = await api.get<GalleryItem[]>("/api/admin/gallery");
    setItems(res.data);
  }

  // Existing categories, for the category suggestions.
  const categories = [...new Set(items.map((i) => i.category))];

  // Uploads start here, in the event handler (not in a component's
  // effect), so each file is uploaded exactly once.
  function addFiles(files: FileList | null) {
    if (!files) return;
    setMessage("");
    for (const file of Array.from(files)) {
      const key = crypto.randomUUID();
      // Every card appears right away; the photos are shrunk and uploaded
      // one at a time, since each full-size original needs lots of memory.
      setPending((p) => [...p, { key, fileName: file.name }]);
      queueUpload(() => uploadImage(file)).then(
        (image) => updatePending(key, { image }),
        (err) => updatePending(key, { error: uploadErrorMessage(err) }),
      );
    }
    if (fileInput.current) fileInput.current.value = ""; // allow picking the same file again
  }

  function updatePending(key: string, change: Partial<Pending>) {
    setPending((p) => p.map((x) => (x.key === key ? { ...x, ...change } : x)));
  }

  function dismissPending(key: string) {
    setPending((p) => p.filter((x) => x.key !== key));
  }

  // Shows the error and re-throws, so the form that called it stays open.
  function fail(err: unknown): never {
    setMessage(uploadErrorMessage(err));
    throw err;
  }

  async function addToGallery(p: Pending, values: ItemValues) {
    try {
      const res = await api.post<GalleryItem>("/api/admin/gallery", {
        imageId: p.image!.id,
        ...values,
      });
      setItems((list) => [...list, res.data]);
      dismissPending(p.key);
      setMessage("");
    } catch (err) {
      fail(err);
    }
  }

  async function saveItem(id: number, values: ItemValues) {
    try {
      const res = await api.patch<GalleryItem>(`/api/admin/gallery/${id}`, values);
      setItems((list) => list.map((i) => (i.id === id ? res.data : i)));
      setMessage("");
    } catch (err) {
      fail(err);
    }
  }

  async function removeItem(id: number) {
    try {
      await api.delete(`/api/admin/gallery/${id}`);
      setItems((list) => list.filter((i) => i.id !== id));
      setMessage("");
    } catch (err) {
      fail(err);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const next = [...items];
    const target = index + direction;
    [next[index], next[target]] = [next[target], next[index]];
    const previous = items;
    setItems(next); // show the new order right away

    try {
      await api.put("/api/admin/gallery/order", { ids: next.map((i) => i.id) });
      setMessage("");
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 400) {
        // The server's list differs from ours (changed in another tab).
        await reload();
        setMessage("The gallery changed in another tab. The list has been reloaded; try again.");
      } else {
        setItems(previous);
        setMessage(uploadErrorMessage(err));
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Gallery</h1>
          <p className="text-sm text-muted-foreground">
            The &ldquo;Recent work&rdquo; photos, in the order the website shows them.
            Changes appear on the site within about 5 minutes.
          </p>
        </div>

        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
        <Button size="lg" onClick={() => fileInput.current?.click()}>
          <ImagePlus aria-hidden="true" /> Add photos
        </Button>
      </div>

      {message && (
        <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {message}
        </p>
      )}

      <datalist id={CATEGORY_LIST_ID}>
        {categories.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      {pending.length > 0 && (
        <section aria-label="New photos" className="space-y-3">
          <h2 className="text-lg font-semibold">New photos</h2>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pending.map((p) => (
              <PendingUpload
                key={p.key}
                pending={p}
                onSave={(values) => addToGallery(p, values)}
                onDismiss={() => dismissPending(p.key)}
              />
            ))}
          </ul>
        </section>
      )}

      {loading ? (
        <p className="text-muted-foreground">Loading photos…</p>
      ) : items.length === 0 ? (
        <p className="text-muted-foreground">
          No photos in the gallery. The Recent work section is hidden on the website until you add one.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item, i) => (
            <GalleryCard
              key={item.id}
              item={item}
              isFirst={i === 0}
              isLast={i === items.length - 1}
              onMove={(direction) => move(i, direction)}
              onSave={(values) => saveItem(item.id, values)}
              onRemove={() => removeItem(item.id)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
