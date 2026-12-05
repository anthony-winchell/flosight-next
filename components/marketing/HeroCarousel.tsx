"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { HeroSlide } from "@/lib/marketing/heroSlides";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

const SLIDE_MS = 7000;
const SWIPE_PX = 40;

// The hero's full-bleed photo carousel. It returns two pieces in a fragment:
//  1. the photos, absolutely positioned to fill the hero behind its text
//  2. a control bar (caption, arrows, dots, progress line), which sits in the
//     normal flow at the bottom of the hero
// The parent <section> must be `relative` and `isolate` for (1) to work.
export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const count = slides.length;
  if (count === 0) return null;

  // Autoplay is driven by the progress line: its CSS animation runs for
  // SLIDE_MS, and when it ends (onAnimationEnd) we advance. Pausing is just
  // animation-play-state: paused, so there's no timer to keep in sync.
  const autoplay = count > 1 && !reducedMotion;
  const paused = hovered || focused;

  function goTo(i: number) {
    setIndex((i + count) % count); // wraps around in both directions
  }

  const current = slides[index];

  return (
    <>
      {/* 1. Photos */}
      <div
        className="absolute inset-0 -z-10"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(dx) > SWIPE_PX) goTo(dx < 0 ? index + 1 : index - 1);
        }}
      >
        {slides.map((slide, i) => (
          <div
            key={slide.src}
            aria-hidden={i !== index}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000 ease-out motion-reduce:transition-none",
              i === index ? "opacity-100" : "opacity-0",
            )}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="100vw"
              // Only the first slide is preloaded: it's what visitors see on
              // load. The rest load right after without delaying the page.
              preload={i === 0}
              className="object-cover"
            />
          </div>
        ))}

        {/* Scrims keep the white text readable on any photo: a wash from the
            left behind the headline, and one from the bottom behind the
            controls. On phones the text covers the photo, so it's darker
            overall. */}
        <div className="absolute inset-0 bg-background/60 md:bg-gradient-to-r md:from-background/95 md:via-background/60 md:to-background/0" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-background/90 to-transparent" />
      </div>

      {/* 2. Controls */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Recent drone work"
        className="relative"
        // Pause while a mouse is over the controls (not on touch, where
        // "hover" sticks after a tap) or while keyboard focus is in them.
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setFocused(false);
          }
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-4 px-6 pb-5">
          <p
            className="min-w-0 truncate text-sm text-foreground/80"
            // Announce slide changes to screen readers only when the user
            // caused them, not every few seconds during autoplay.
            aria-live={autoplay && !paused ? "off" : "polite"}
          >
            {current.title}
          </p>

          {count > 1 && (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                aria-label="Previous photo"
                className="flex size-9 items-center justify-center rounded-full border border-foreground/25 bg-background/40 text-foreground/80 backdrop-blur-sm transition-colors hover:border-foreground/60 hover:text-foreground"
              >
                <ChevronLeft className="size-4" />
              </button>

              <div className="hidden items-center sm:flex">
                {slides.map((slide, i) => (
                  <button
                    key={slide.src}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Show photo ${i + 1}: ${slide.title}`}
                    aria-current={i === index}
                    className="group flex h-9 items-center px-1"
                  >
                    <span
                      className={cn(
                        "block h-1.5 rounded-full transition-all motion-reduce:transition-none",
                        i === index
                          ? "w-5 bg-foreground"
                          : "w-1.5 bg-foreground/35 group-hover:bg-foreground/70",
                      )}
                    />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => goTo(index + 1)}
                aria-label="Next photo"
                className="flex size-9 items-center justify-center rounded-full border border-foreground/25 bg-background/40 text-foreground/80 backdrop-blur-sm transition-colors hover:border-foreground/60 hover:text-foreground"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </div>

        {/* Progress line along the bottom edge of the hero */}
        <div className="h-0.5 bg-foreground/10" aria-hidden="true">
          {autoplay && (
            <div
              // A new key restarts the animation from zero on every slide,
              // including when the user clicks an arrow or dot.
              key={index}
              className="h-full origin-left bg-primary"
              style={{
                animation: `carousel-progress ${SLIDE_MS}ms linear forwards`,
                animationPlayState: paused ? "paused" : "running",
              }}
              onAnimationEnd={() => goTo(index + 1)}
            />
          )}
        </div>
      </div>
    </>
  );
}
