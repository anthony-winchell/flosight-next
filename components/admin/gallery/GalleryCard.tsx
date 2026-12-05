"use client";

import Image from "next/image";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import ConfirmDialog from "@/components/admin/ConfirmDialog";
import ItemFields, { type ItemValues } from "@/components/admin/gallery/ItemFields";
import { Button } from "@/components/ui/button";
import type { GalleryItem } from "@/lib/content";

// One photo in the admin gallery grid: thumbnail, details, and controls.
export default function GalleryCard({
  item,
  isFirst,
  isLast,
  onMove,
  onSave,
  onRemove,
}: {
  item: GalleryItem;
  isFirst: boolean;
  isLast: boolean;
  onMove: (direction: -1 | 1) => void;
  onSave: (values: ItemValues) => Promise<void>;
  onRemove: () => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState<ItemValues>(item);
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(values);
      setEditing(false);
    } catch {
      // The page shows the error; stay in edit mode so nothing is lost.
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className="overflow-hidden rounded-xl border border-border bg-card">
      <Image
        src={item.image.url}
        alt={item.alt || item.title}
        width={item.image.width}
        height={item.image.height}
        sizes="(min-width: 1280px) 320px, (min-width: 768px) 45vw, 100vw"
        className="aspect-[4/3] w-full object-cover"
      />

      <div className="space-y-3 p-4">
        {editing ? (
          <form onSubmit={save} className="space-y-3">
            <ItemFields idPrefix={`item-${item.id}`} values={values} onChange={setValues} />
            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setValues(item);
                  setEditing(false);
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <>
            <div>
              <p className="font-medium">{item.title}</p>
              <p className="text-sm text-muted-foreground">{item.category}</p>
            </div>
            <div className="flex flex-wrap gap-1">
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Pencil aria-hidden="true" /> Edit
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => onMove(-1)}
                disabled={isFirst}
                aria-label={`Move "${item.title}" earlier`}
              >
                <ArrowUp aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => onMove(1)}
                disabled={isLast}
                aria-label={`Move "${item.title}" later`}
              >
                <ArrowDown aria-hidden="true" />
              </Button>
              <ConfirmDialog
                title="Remove this photo from the website?"
                description={`"${item.title}" will no longer appear in Recent work.`}
                confirmLabel="Remove"
                onConfirm={onRemove}
                trigger={
                  <Button variant="destructive" size="sm" className="ml-auto">
                    <Trash2 aria-hidden="true" /> Remove
                  </Button>
                }
              />
            </div>
          </>
        )}
      </div>
    </li>
  );
}
