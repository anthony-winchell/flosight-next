import { cn } from "@/lib/utils";

// A vertical altitude scale from the ground to 400 ft, the FAA's ceiling for
// Part 107 (commercial) drone flights. On page load a red marker climbs from
// 0 to 400 ft, level with the hero headline.
//
// It's decoration for sighted visitors; the headline already says "400 feet",
// so it's hidden from screen readers.

// Every 50 ft, top to bottom. Multiples of 100 get a longer tick and a label.
const MARKS = [400, 350, 300, 250, 200, 150, 100, 50, 0];

export default function Altimeter({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("relative w-12 md:w-16", className)}>
      {/* The spine of the scale */}
      <div className="absolute inset-y-0 left-0 w-px bg-foreground/30" />

      {/* Each row is 0px tall, so justify-between puts the first mark exactly
          at the top edge and the last exactly at the bottom. */}
      <div className="flex h-full flex-col justify-between">
        {MARKS.map((ft) => {
          const major = ft % 100 === 0;
          return (
            <div key={ft} className="flex h-0 items-center gap-2">
              <span
                className={cn(
                  "block h-px",
                  major ? "w-4 bg-foreground/60" : "w-2 bg-foreground/30",
                )}
              />
              {major && (
                <span
                  className={cn(
                    "text-[0.7rem] leading-none whitespace-nowrap tabular-nums md:text-xs",
                    ft === 400
                      ? "font-semibold text-primary-soft"
                      : "text-muted-foreground",
                  )}
                >
                  {ft} ft
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* The marker. Without motion it simply sits at 400 ft (top: 0); with
          motion allowed it climbs there from the bottom. */}
      <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 motion-safe:animate-[altimeter-climb_1.8s_cubic-bezier(0.2,0.7,0.2,1)_both]">
        <svg width="14" height="14" viewBox="0 0 14 14" className="block">
          {/* A small triangle pointing at the scale */}
          <path d="M1 1 L13 7 L1 13 Z" className="fill-primary" />
        </svg>
      </div>
    </div>
  );
}
