import Section from "@/components/ui/Section";
import { cn } from "@/lib/utils";

// How a job goes, start to finish. Drawn as waypoints joined by a dashed
// flight path: left to right on desktop, top to bottom on phones.
const steps = [
  {
    title: "Send a request",
    text: "Tell us where the property is, what you need captured and roughly when.",
  },
  {
    title: "Talk it through",
    text: "We review the location, call to confirm the shot list, and send pricing and scheduling options.",
  },
  {
    title: "We fly",
    text: "A Part 107 certified pilot flies the site on the agreed day, with airspace and weather checked first.",
  },
  {
    title: "Get your files",
    text: "Edited photos, video, property lines or a 3D model, ready for listings, reports or marketing.",
  },
];

export default function Process() {
  return (
    <Section
      id="process"
      tone="paper"
      title="How a job works"
      intro="From your first message to finished files. We reply to every request within 24–48 hours."
    >
      <ol className="grid gap-y-10 md:grid-cols-4 md:gap-x-8">
        {steps.map((step, i) => {
          const last = i === steps.length - 1;
          return (
            <li key={step.title} className="relative pl-14 md:pt-16 md:pl-0">
              {/* The dashed path to the next waypoint. Its far end reaches
                  into the gap (2.5rem down on phones, 2rem across on
                  desktop) so it meets the next marker. */}
              {!last && (
                <span
                  aria-hidden="true"
                  className="absolute top-11 -bottom-10 left-[1.125rem] border-l-2 border-dashed border-paper-accent/45 md:top-[1.125rem] md:-right-8 md:bottom-auto md:left-12 md:border-t-2 md:border-l-0"
                />
              )}

              {/* The waypoint. The last one is filled: the job is done. */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-0 left-0 flex size-9 items-center justify-center rounded-full border-2 border-paper-accent font-heading text-lg font-bold",
                  last
                    ? "bg-paper-accent text-white"
                    : "bg-paper text-paper-accent",
                )}
              >
                {i + 1}
              </span>

              <h3 className="text-2xl leading-tight font-bold tracking-tight">
                {step.title}
              </h3>
              <p className="mt-2 leading-relaxed text-pretty text-paper-muted">
                {step.text}
              </p>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
