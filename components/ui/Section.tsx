import { ReactNode } from "react";
import { cn } from "@/lib/utils";

// A page section with an optional heading.
//
// tone sets the background:
// - "plain": the page background
// - "band":  slightly lighter, so neighboring sections read as separate
// - "paper": the one light section on the page, like a printed flight chart.
//   It also swaps the text and focus-ring colors so they stay readable.
export default function Section({
  id,
  title,
  intro,
  tone = "plain",
  children,
}: {
  id?: string;
  title?: string;
  intro?: string;
  tone?: "plain" | "band" | "paper";
  children: ReactNode;
}) {
  const paper = tone === "paper";

  return (
    <section
      id={id}
      // scroll-mt keeps the heading from landing under the fixed navbar when
      // a #link jumps here.
      className={cn(
        "scroll-mt-16 py-20 md:py-28",
        tone === "band" && "bg-band",
        paper && "bg-paper text-paper-foreground [--ring:var(--paper-accent)]",
      )}
    >
      <div className="mx-auto max-w-6xl px-6">
        {(title || intro) && (
          <div className="mb-12 max-w-2xl md:mb-16">
            {title && (
              <h2 className="text-4xl leading-none font-bold tracking-tight text-balance md:text-6xl">
                {title}
              </h2>
            )}
            {intro && (
              <p
                className={cn(
                  "mt-5 text-lg leading-relaxed text-pretty",
                  paper ? "text-paper-muted" : "text-muted-foreground",
                )}
              >
                {intro}
              </p>
            )}
          </div>
        )}

        {children}
      </div>
    </section>
  );
}
