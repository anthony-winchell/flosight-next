import Image from "next/image";
import { Check } from "lucide-react";

import Section from "@/components/ui/Section";
import { LumaEmbed } from "@/components/marketing/LumaEmbed";
import { services } from "@/lib/marketing/services";
import { cn } from "@/lib/utils";

export function Services() {
  return (
    <Section
      id="services"
      tone="band"
      title="Services"
      intro="Aerial capture, inspection and mapping for real estate, construction and commercial clients."
    >
      <div className="space-y-20 md:space-y-28">
        {services.map((service, i) => (
          <article
            key={service.title}
            className="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-14"
          >
            {/* Every other service puts its photo on the right (desktop). */}
            <div className={cn(i % 2 === 1 && "md:order-2")}>
              {service.mediaType === "image" ? (
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border">
                  <Image
                    src={service.image}
                    alt={service.imageAlt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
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

            <div>
              <h3 className="text-3xl font-bold tracking-tight md:text-4xl">
                {service.title}
              </h3>

              {service.comingSoon && (
                <span className="mt-3 inline-block rounded-full border border-primary/50 px-3 py-1 text-xs font-medium text-primary">
                  Coming soon
                </span>
              )}

              <p className="mt-4 leading-relaxed text-muted-foreground">
                {service.description}
              </p>

              <ul className="mt-6 space-y-3">
                {service.features.map((feature) => (
                  <li key={feature} className="flex gap-3 text-sm">
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-primary"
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
