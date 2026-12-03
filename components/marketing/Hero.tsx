import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";

import HeroCarousel from "@/components/marketing/HeroCarousel";
import { heroSlides } from "@/lib/marketing/heroSlides";
import { business } from "@/lib/site";

export default function Hero() {
  return (
    <section id="home" className="pt-24 pb-16 md:pt-32 md:pb-20">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14">
        <div>
          <Image
            src="/images/updated-hero.png"
            alt="FloSight Drones logo"
            width={144}
            height={144}
            loading="eager"
            className="h-auto w-24 md:w-32"
          />

          <h1 className="mt-6 text-5xl leading-[0.95] font-bold tracking-tight text-balance md:text-6xl lg:text-[3.5rem]">
            Aerial drone capture and inspections in Central Florida
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            High-resolution drone photography, property inspections and 3D site
            models for real estate, construction, infrastructure and commercial
            projects.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="#contact"
              className="rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Request a consultation
            </Link>
            <a
              href={business.phoneHref}
              className="flex items-center gap-2 rounded-md border border-border px-6 py-3 font-medium transition-colors hover:border-primary"
            >
              <Phone className="size-4 text-primary" aria-hidden="true" />
              Call {business.phoneDisplay}
            </a>
          </div>
        </div>

        <HeroCarousel slides={heroSlides} />
      </div>
    </section>
  );
}
