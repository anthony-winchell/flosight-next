"use client";

import Image from "next/image";

import Section from "@/components/ui/Section";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { gallery } from "@/lib/marketing/gallery";

export default function Gallery() {
  return (
    <Section
      id="gallery"
      title="Gallery"
      intro="Recent aerial work across Central Florida: real estate, construction and mapping projects."
    >
      {/* CSS columns give a masonry layout. Each item needs
          break-inside-avoid so it isn't split across two columns. */}
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {gallery.map((item) => (
          <Dialog key={item.image}>
            {/* A <button> (not a <div>) so keyboard users can tab to each
                photo and open it with Enter. */}
            <DialogTrigger asChild>
              <button
                type="button"
                className="group relative mb-4 block w-full cursor-zoom-in break-inside-avoid overflow-hidden rounded-xl text-left"
              >
                <Image
                  src={item.image}
                  alt={item.alt ?? item.title}
                  width={800}
                  height={600}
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
                src={item.image}
                alt={item.alt ?? item.title}
                width={1400}
                height={1050}
                sizes="(min-width: 1024px) 1024px, 100vw"
                className="h-auto w-full rounded-lg"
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
