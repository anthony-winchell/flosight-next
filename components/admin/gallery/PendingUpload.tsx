"use client";

import Image from "next/image";
import { useState } from "react";

import ItemFields, { type ItemValues } from "@/components/admin/gallery/ItemFields";
import { Button } from "@/components/ui/button";
import type { ImageRef } from "@/lib/content";

// A photo the owner picked with "Add photos". The page does the upload;
// this shows its progress, then a form for the details.
export type Pending = {
  key: string; // stable React key
  fileName: string;
  image?: ImageRef; // set once the upload finishes
  error?: string; // set if the upload failed
};

export default function PendingUpload({
  pending,
  onSave,
  onDismiss,
}: {
  pending: Pending;
  onSave: (values: ItemValues) => Promise<void>;
  onDismiss: () => void;
}) {
  const [values, setValues] = useState<ItemValues>({
    title: pending.fileName.replace(/\.[^.]+$/, ""), // name without extension
    category: "",
    alt: "",
  });
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(values);
    } catch {
      setSaving(false); // the page shows the error; keep the form
    }
  }

  return (
    <li className="overflow-hidden rounded-xl border border-dashed border-primary/60 bg-card">
      {pending.image ? (
        <Image
          src={pending.image.url}
          alt=""
          width={pending.image.width}
          height={pending.image.height}
          sizes="320px"
          className="aspect-[4/3] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[4/3] items-center justify-center bg-muted/30 p-4 text-center text-sm text-muted-foreground">
          {pending.error ?? `Shrinking and uploading ${pending.fileName}…`}
        </div>
      )}

      <div className="p-4">
        {pending.error ? (
          <Button variant="outline" onClick={onDismiss}>
            Dismiss
          </Button>
        ) : pending.image ? (
          <form onSubmit={save} className="space-y-3">
            <ItemFields idPrefix={`pending-${pending.key}`} values={values} onChange={setValues} />
            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Adding…" : "Add to gallery"}
              </Button>
              <Button type="button" variant="outline" onClick={onDismiss}>
                Cancel
              </Button>
            </div>
          </form>
        ) : null}
      </div>
    </li>
  );
}
