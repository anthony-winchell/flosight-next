"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { HeroSlide } from "@/lib/marketing/heroSlides";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

const SLIDE_MS = 6000;
const SWIPE_PX = 40;

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const count = slides.length;
  if (count === 0) return null;

  // Autoplay is driven by the progress bar below: its CSS animation runs for
  // SLIDE_MS, and when it ends (onAnimationEnd) we advance. Pausing is just
  // animation-play-state: paused, so there's no timer to keep in sync.
  const autoplay = count > 1 && !reducedMotion;
  const paused = hovered || focused;

  function goTo(i: number) {
    setIndex((i + count) % count); // wraps around in both directions
  }

  const current = slides[index];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Recent drone work"
      // Pause while a mouse is over it (not on touch, where "hover" sticks
      // after a tap) or while keyboard focus is inside it.
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
    >
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-card"
        // Announce slide changes to screen readers only when the user caused
        // them, not every few seconds during autoplay.
        aria-live={autoplay && !paused ? "off" : "polite"}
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
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${slide.title}`}
            aria-hidden={i !== index}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none",
              i === index ? "opacity-100" : "opacity-0",
            )}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="(min-width: 1024px) 640px, 100vw"
              // Only the first slide is preloaded: it's what visitors see on
              // load. The rest load right after without delaying the page.
              preload={i === 0}
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {/* Thermal progress bar: fills while a slide is shown. */}
      <div
        className="mt-3 h-0.5 overflow-hidden rounded-full bg-border"
        aria-hidden="true"
      >
        {autoplay && (
          <div
            // A new key restarts the animation from zero on every slide,
            // including when the user clicks an arrow or dot.
            key={index}
            className="thermal-gradient h-full"
            style={{
              animation: `carousel-progress ${SLIDE_MS}ms linear forwards`,
              animationPlayState: paused ? "paused" : "running",
            }}
            onAnimationEnd={() => goTo(index + 1)}
          />
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-4">
        <p className="min-w-0 truncate text-sm text-muted-foreground">
          {current.title}
        </p>

        {count > 1 && (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Previous photo"
              className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
            >
              <ChevronLeft className="size-4" />
            </button>

            <div className="flex items-center">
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
                        ? "w-5 bg-primary"
                        : "w-1.5 bg-muted-foreground/40 group-hover:bg-muted-foreground",
                    )}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Next photo"
              className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
