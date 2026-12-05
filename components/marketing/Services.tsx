import Image from "next/image";
import { Check } from "lucide-react";

import Section from "@/components/ui/Section";
import { LumaEmbed } from "@/components/marketing/LumaEmbed";
import { services } from "@/lib/marketing/services";

export function Services() {
  return (
    <Section
      id="services"
      tone="band"
      title="Services"
      intro="Every flight is planned and flown by an FAA-certified pilot. Pick the kind of work below, or describe the job in the form and we'll suggest one."
    >
      {/* An index: photo on the left, details on the right, every row the
          same way round so the eye can run down the list. */}
      <div className="divide-y divide-border border-y border-border">
        {services.map((service) => (
          <article
            key={service.title}
            className="grid grid-cols-1 gap-8 py-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 md:py-14"
          >
            <div>
              {service.mediaType === "image" ? (
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
                  <Image
                    src={service.image}
                    alt={service.imageAlt}
                    fill
                    sizes="(min-width: 1152px) 450px, (min-width: 768px) 40vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ) : (
                <LumaEmbed
                  id={service.lumaId}
                  title={service.title}
                  poster={service.poster}
                  posterAlt={service.posterAlt}
                />
              )}
            </div>

            <div className="md:pt-1">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <h3 className="text-3xl leading-tight font-bold tracking-tight md:text-4xl">
                  {service.title}
                </h3>
                {service.comingSoon && (
                  <span className="rounded-full border border-input px-3 py-0.5 text-xs font-medium text-muted-foreground">
                    Coming soon
                  </span>
                )}
              </div>

              <p className="mt-4 max-w-prose leading-relaxed text-pretty text-muted-foreground">
                {service.description}
              </p>

              <p className="mt-4 font-medium">Good for {service.goodFor}.</p>

              <ul className="mt-6 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
                {service.features.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
