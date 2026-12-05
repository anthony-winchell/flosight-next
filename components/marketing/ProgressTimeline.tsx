"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

import Section from "@/components/ui/Section";
import { progressVisits as visits } from "@/lib/marketing/progress";
import { cn } from "@/lib/utils";

const STEP_MS = 1100; // time per visit while playing
const DAY_MS = 24 * 60 * 60 * 1000;

// "2025-07-25" -> milliseconds at midnight UTC. Parsing the parts ourselves
// (instead of new Date("2025-07-25")) keeps it exact and time-zone proof.
function toUtc(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

// A fixed locale and time zone, so the server and the browser format the
// same date identically. (toLocaleDateString() with no arguments uses each
// machine's own settings, and a mismatch breaks hydration.)
const longDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

// Precomputed once: each visit's position along the timeline, 0 to 1, by real
// elapsed time, so long gaps between visits show as gaps.
const times = visits.map((v) => toUtc(v.date));
const start = times[0];
const span = times[times.length - 1] - start;
const positions = times.map((t) => (span === 0 ? 0 : (t - start) / span));
const newYears = [...new Set(times.map((t) => new Date(t).getUTCFullYear()))]
  .slice(1)
  .map((year) => ({ year, pos: (Date.UTC(year, 0, 1) - start) / span }));

export default function ProgressTimeline() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const last = visits.length - 1;
  const visit = visits[index];
  const day = Math.round((times[index] - start) / DAY_MS);
  // Playback stops by itself at the last visit.
  const isPlaying = playing && index < last;

  // While playing, step to the next visit after STEP_MS. The effect re-runs
  // each time index changes, scheduling one step at a time; the cleanup
  // cancels a pending step if the visitor pauses or picks a visit.
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => setIndex((i) => Math.min(i + 1, last)), STEP_MS);
    return () => clearTimeout(timer);
  }, [isPlaying, index, last]);

  function pick(i: number) {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(last, i)));
  }

  // The visit closest to where the pointer is along the track.
  function pickAt(clientX: number) {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (clientX - rect.left) / rect.width;
    let nearest = 0;
    positions.forEach((p, i) => {
      if (Math.abs(p - x) < Math.abs(positions[nearest] - x)) nearest = i;
    });
    pick(nearest);
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    // Pointer capture keeps sending move events to this element even when
    // the finger or mouse drifts off it mid-drag.
    e.currentTarget.setPointerCapture(e.pointerId);
    pickAt(e.clientX);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) pickAt(e.clientX);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      Home: 0,
      End: last,
    };
    if (e.key in moves) {
      e.preventDefault(); // stop the arrow keys from scrolling the page
      pick(moves[e.key]);
    }
  }

  function togglePlay() {
    if (isPlaying) {
      setPlaying(false);
    } else {
      if (index === last) setIndex(0); // replay from the start
      setPlaying(true);
    }
  }

  const pct = positions[index] * 100;

  return (
    <Section
      id="progress"
      title="One build, start to finish"
      intro={`We flew this community building site ${visits.length} times over 14 months, from the same spot on every visit. Drag along the timeline or press play to watch it go up.`}
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-12">
        <div>
          {/* All photos are stacked in the same frame; only the current one
              is visible. Switching is then instant, with no layout jump. */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-card">
            {visits.map((v, i) => (
              <Image
                key={v.src}
                src={v.src}
                alt={i === index ? `Aerial view of the site on ${longDate.format(times[i])}: ${v.note.toLowerCase()}` : ""}
                aria-hidden={i !== index}
                fill
                sizes="(min-width: 1152px) 740px, (min-width: 1024px) 64vw, 100vw"
                className={cn(
                  "object-cover transition-opacity duration-300 motion-reduce:transition-none",
                  i === index ? "opacity-100" : "opacity-0",
                )}
              />
            ))}
          </div>

          {/* The timeline. Visits sit at their real dates, so a long gap
              between flights shows as a gap. */}
          <div className="mt-6 px-2.5">
            <div
              ref={trackRef}
              role="slider"
              tabIndex={0}
              aria-label="Visit"
              aria-valuemin={1}
              aria-valuemax={visits.length}
              aria-valuenow={index + 1}
              aria-valuetext={`${longDate.format(times[index])}: ${visit.note}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onKeyDown={onKeyDown}
              // touch-none stops a horizontal drag from scrolling the page
              className="relative h-10 cursor-pointer touch-none select-none"
            >
              <span className="absolute inset-x-0 top-1/2 h-px bg-input" />
              <span
                className="absolute top-1/2 left-0 h-0.5 -translate-y-1/2 bg-primary"
                style={{ width: `${pct}%` }}
              />

              {newYears.map(({ year, pos }) => (
                <span
                  key={year}
                  className="absolute top-0 -translate-x-1/2 text-[0.7rem] text-muted-foreground"
                  style={{ left: `${pos * 100}%` }}
                >
                  {year}
                </span>
              ))}

              {positions.map((p, i) => (
                <span
                  key={visits[i].date}
                  className={cn(
                    "absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full",
                    i <= index ? "bg-primary" : "bg-muted-foreground/60",
                  )}
                  style={{ left: `${p * 100}%` }}
                />
              ))}

              <span
                className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-foreground"
                style={{ left: `${pct}%` }}
              />
            </div>

            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{shortDate.format(times[0])}</span>
              <span>{shortDate.format(times[last])}</span>
            </div>
          </div>
        </div>

        <div className="lg:pt-2">
          {/* Announces the new date to screen readers when the visitor
              changes it, but stays quiet during playback. */}
          <div aria-live={isPlaying ? "off" : "polite"}>
            <p className="text-sm text-muted-foreground">
              Visit {index + 1} of {visits.length}
            </p>
            <p className="mt-1 font-heading text-4xl leading-none font-bold tracking-tight tabular-nums md:text-5xl">
              {longDate.format(times[index])}
            </p>
            <p className="mt-4 text-lg">{visit.note}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {day === 0 ? "First visit" : `Day ${day} of the build`}
            </p>
          </div>

          <div className="mt-8 flex items-center gap-2">
            <button
              type="button"
              onClick={() => pick(index - 1)}
              disabled={index === 0}
              aria-label="Previous visit"
              className="flex size-11 items-center justify-center rounded-full border border-input transition-colors hover:border-foreground/70 disabled:opacity-40"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="flex h-11 items-center gap-2 rounded-full bg-foreground px-5 font-semibold text-background transition-opacity hover:opacity-90"
            >
              {isPlaying ? (
                <Pause className="size-4" aria-hidden="true" />
              ) : (
                <Play className="size-4" aria-hidden="true" />
              )}
              {isPlaying ? "Pause" : index === last ? "Replay" : "Play"}
            </button>
            <button
              type="button"
              onClick={() => pick(index + 1)}
              disabled={index === last}
              aria-label="Next visit"
              className="flex size-11 items-center justify-center rounded-full border border-input transition-colors hover:border-foreground/70 disabled:opacity-40"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>

          <p className="mt-10 border-t border-border pt-6 text-sm leading-relaxed text-muted-foreground">
            Need a record like this for your own project? We can fly it on a
            schedule that fits your build.{" "}
            <Link href="#contact" className="font-medium text-primary-soft underline-offset-4 hover:underline">
              Request a quote
            </Link>
          </p>
        </div>
      </div>
    </Section>
  );
}
