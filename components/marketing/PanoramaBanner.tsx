import Image from "next/image";
import type { CSSProperties } from "react";

// A full-width strip for a very wide photo (a stitched panorama).
//
// On desktop the strip takes the photo's own shape, so the whole panorama
// shows edge to edge. A 4:1 photo on a phone would be only ~90px tall, so
// below the md breakpoint the strip gets a fixed height instead and
// object-cover crops the sides, keeping the middle of the photo.
export default function PanoramaBanner({
  src,
  alt,
  width,
  height,
  title,
  caption,
}: {
  src: string;
  alt: string;
  width: number; // the photo's real pixel size; sets the desktop shape
  height: number;
  title: string;
  caption?: string;
}) {
  // Tailwind only generates classes it can find written out in the source,
  // so a class built at runtime like `aspect-[${width}/${height}]` would
  // silently do nothing. Instead the ratio goes in a CSS variable, and the
  // static class md:aspect-(--banner-ratio) reads it.
  const style = { "--banner-ratio": `${width} / ${height}` } as CSSProperties;

  return (
    <section aria-label={title}>
      <div aria-hidden="true" className="thermal-gradient h-px opacity-70" />

      <div
        style={style}
        className="relative h-72 overflow-hidden sm:h-96 md:aspect-(--banner-ratio) md:h-auto md:max-h-[75vh]"
      >
        <Image
          src={src}
          alt={alt}
          fill
          // The image always spans the full window width.
          sizes="100vw"
          className="object-cover"
        />

        {/* Darkens the bottom so the white text stays readable on any photo,
            and fades into the page background below. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-6xl px-6 pb-8 md:pb-12">
            <h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">
              {title}
            </h2>
            {caption && (
              <p className="mt-2 max-w-xl text-white/80 md:text-lg">{caption}</p>
            )}
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="thermal-gradient h-px opacity-70" />
    </section>
  );
}
