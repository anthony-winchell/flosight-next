import Image from "next/image";
import Link from "next/link";
import {
  FacebookLogoIcon,
  InstagramLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Mail, MapPin, Phone } from "lucide-react";

import { business } from "@/lib/site";

const socials = [
  { href: business.socials.instagram, label: "Instagram", icon: InstagramLogoIcon },
  { href: business.socials.youtube, label: "YouTube", icon: YoutubeLogoIcon },
  { href: business.socials.facebook, label: "Facebook", icon: FacebookLogoIcon },
];

export default function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1.5fr]">
          <div>
            <Image
              src="/images/signature.png"
              alt={business.name}
              width={941}
              height={194}
              className="h-9 w-auto"
            />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Aerial photography, inspections, property lines and 3D site models
              across{" "}
              {business.areaServed}.
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className="text-base font-semibold">Explore</h2>
            {/* "/#services", not "#services": the footer also shows on
                /updates pages, where a bare #link would go nowhere. */}
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li><Link href="/#services" className="hover:text-foreground">Services</Link></li>
              <li><Link href="/#process" className="hover:text-foreground">How it works</Link></li>
              <li><Link href="/#work" className="hover:text-foreground">Recent work</Link></li>
              <li><Link href="/updates" className="hover:text-foreground">Updates</Link></li>
              <li><Link href="/#contact" className="hover:text-foreground">Contact</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="text-base font-semibold">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li>
                <a href={business.phoneHref} className="flex items-center gap-2 hover:text-foreground">
                  <Phone className="size-4 text-primary-soft" aria-hidden="true" />
                  {business.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${business.email}`} className="flex items-center gap-2 hover:text-foreground">
                  <Mail className="size-4 text-primary-soft" aria-hidden="true" />
                  {business.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
                {business.locality}, {business.region}
              </li>
            </ul>

            <ul className="mt-6 flex gap-2">
              {socials.map(({ href, label, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`FloSight Drones on ${label}`}
                    className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-foreground/60 hover:text-foreground"
                  >
                    <Icon size={18} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} {business.legalName}</p>
          <p>FAA Part 107 certified and fully insured</p>
        </div>
      </div>
    </footer>
  );
}
