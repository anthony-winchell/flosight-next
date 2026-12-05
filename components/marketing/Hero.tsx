import Link from "next/link";
import { Flag, MapPin, Phone, Plane, ShieldCheck } from "lucide-react";

import Altimeter from "@/components/marketing/Altimeter";
import HeroCarousel from "@/components/marketing/HeroCarousel";
import { heroSlides } from "@/lib/marketing/heroSlides";
import { business } from "@/lib/site";

const credentials = [
  { icon: Plane, text: "FAA Part 107 certified" },
  { icon: ShieldCheck, text: "Fully insured" },
  { icon: Flag, text: "Veteran-owned" },
  { icon: MapPin, text: `Based in ${business.locality}` },
];

export default function Hero() {
  return (
    // isolate starts a new stacking context, so the carousel's -z-10 photos
    // sit behind this section's text but not behind the page itself.
    <section
      id="home"
      // Fills the screen, but no taller than 60rem on very tall windows.
      className="relative isolate flex min-h-[min(100svh,60rem)] flex-col pt-16"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-1 items-center px-6 py-16 md:py-24">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 md:gap-x-12">
          <Altimeter />

          <div className="relative max-w-3xl">
            {/* The 400 ft "ceiling": a dashed survey-style line level with the
                altimeter's top mark. It appears once the marker arrives. */}
            <div
              aria-hidden="true"
              className="absolute -top-px right-0 -left-6 border-t border-dashed border-primary-soft/70 md:-left-12 motion-safe:animate-[altimeter-arrive_0.6s_ease-out_1.5s_both]"
            />

            <h1 className="pt-6 text-[clamp(3rem,9vw,6.5rem)] leading-[0.88] font-bold tracking-tight text-balance md:pt-8">
              Your property, from 400&nbsp;feet up.
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-foreground/85 md:text-xl">
              Aerial photos, inspections, lot outlines and 3D site models for
              homes, land, job sites and businesses across{" "}
              {business.areaServed}.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="#contact"
                className="rounded-md bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Request a quote
              </Link>
              <a
                href={business.phoneHref}
                className="flex items-center gap-2 rounded-md border border-foreground/30 bg-background/30 px-6 py-3.5 font-medium backdrop-blur-sm transition-colors hover:border-foreground/70"
              >
                <Phone className="size-4 text-primary-soft" aria-hidden="true" />
                Call {business.phoneDisplay}
              </a>
            </div>

            <ul
              aria-label="Credentials"
              className="mt-10 flex flex-wrap gap-x-6 gap-y-2 pb-1 text-sm text-foreground/80"
            >
              {credentials.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2">
                  <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <HeroCarousel slides={heroSlides} />
    </section>
  );
}
