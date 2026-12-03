import { ReactNode } from "react";
import { cn } from "@/lib/utils";

// A page section with an optional heading. tone="band" gives it the slightly
// lighter background, so neighboring sections read as separate.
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
  tone?: "plain" | "band";
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      // scroll-mt keeps the heading from landing under the fixed navbar when
      // a #link jumps here.
      className={cn("scroll-mt-16 py-20 md:py-28", tone === "band" && "bg-band")}
    >
      <div className="mx-auto max-w-6xl px-6">
        {(title || intro) && (
          <div className="mb-12 max-w-2xl md:mb-16">
            {title && (
              <h2 className="text-4xl font-bold tracking-tight md:text-5xl">
                {title}
              </h2>
            )}
            {intro && (
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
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
