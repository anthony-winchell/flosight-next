"use client";

import Image from "next/image";
import { useState } from "react";

import Section from "@/components/ui/Section";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { GalleryItem } from "@/lib/content";
import { cn } from "@/lib/utils";

const ALL = "All";

// The photos come from the page (the API's gallery, or the static fallback
// in lib/marketing/gallery.ts). The filter buttons come from the data: a
// photo with a new category adds a button for it.
export default function Gallery({ items: gallery }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState(ALL);
  const categories = [ALL, ...new Set(gallery.map((item) => item.category))];

  const shown =
    filter === ALL ? gallery : gallery.filter((item) => item.category === filter);

  return (
    <Section
      id="work"
      title="Recent work"
      intro="Photos from recent jobs. Select one to see it full size."
    >
      {/* aria-pressed tells screen readers each button is an on/off toggle
          and which one is on. */}
      <div role="group" aria-label="Filter photos" className="mb-8 flex flex-wrap gap-2">
        {categories.map((category) => {
          const count =
            category === ALL
              ? gallery.length
              : gallery.filter((item) => item.category === category).length;
          const active = filter === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(category)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm transition-colors",
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-input text-muted-foreground hover:border-foreground/60 hover:text-foreground",
              )}
            >
              {category}
              <span className={cn("ml-2 tabular-nums", active ? "text-background/60" : "text-muted-foreground/70")}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* CSS columns give a masonry layout. Each item needs
          break-inside-avoid so it isn't split across two columns. */}
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {shown.map((item) => (
          <Dialog key={item.id}>
            {/* A <button> (not a <div>) so keyboard users can tab to each
                photo and open it with Enter. */}
            <DialogTrigger asChild>
              <button
                type="button"
                className="group relative mb-4 block w-full cursor-zoom-in break-inside-avoid overflow-hidden rounded-lg text-left"
              >
                <Image
                  src={item.image.url}
                  alt={item.alt || item.title}
                  width={item.image.width}
                  height={item.image.height}
                  sizes="(min-width: 1024px) 368px, (min-width: 640px) 50vw, 100vw"
                  className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 pt-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="block text-sm font-medium text-white">
                    {item.title}
                  </span>
                  <span className="block text-xs text-white/70">
                    {item.category}
                  </span>
                </span>
              </button>
            </DialogTrigger>

            {/* The dialog's default sm:max-w-sm capped the lightbox at
                384px on desktop; sm:max-w-5xl overrides it. */}
            <DialogContent
              aria-describedby={undefined}
              className="max-w-[calc(100%-2rem)] border-border bg-black p-2 sm:max-w-5xl"
            >
              <Image
                src={item.image.url}
                alt={item.alt || item.title}
                width={item.image.width}
                height={item.image.height}
                sizes="(min-width: 1024px) 1024px, 100vw"
                className="h-auto w-full rounded-md"
              />
              <DialogTitle className="px-2 pb-1 font-sans text-sm font-normal text-muted-foreground">
                {item.title}
              </DialogTitle>
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </Section>
  );
}
