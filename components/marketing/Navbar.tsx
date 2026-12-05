"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, Phone, X } from "lucide-react";

import { business } from "@/lib/site";

// "/#services" rather than "#services", so the links also work from other
// pages like /updates (they go back to the home page section).
const links = [
  { href: "/#services", label: "Services" },
  { href: "/#process", label: "How it works" },
  { href: "/#work", label: "Recent work" },
  { href: "/updates", label: "Updates" },
  { href: "/#contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md"
      onKeyDown={(e) => e.key === "Escape" && close()}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
        <Link href="/" onClick={close} className="shrink-0">
          {/* width/height are the file's real size (941x194); CSS scales it
              to 32px tall. */}
          <Image
            src="/images/signature.png"
            alt="FloSight Drones home"
            width={941}
            height={194}
            loading="eager"
            className="h-8 w-auto"
          />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <a
            href={business.phoneHref}
            className="hidden items-center gap-2 text-sm font-medium transition-colors hover:text-primary-soft lg:flex"
          >
            <Phone className="size-4 text-primary-soft" aria-hidden="true" />
            {business.phoneDisplay}
          </a>
          <Link
            href="/#contact"
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Request a quote
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 flex size-10 items-center justify-center rounded-md md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="border-t border-border px-6 pt-2 pb-6 md:hidden"
        >
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={close}
                  className="block py-3 text-lg font-medium"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-3">
            <Link
              href="/#contact"
              onClick={close}
              className="rounded-md bg-primary px-4 py-3 text-center font-semibold text-primary-foreground"
            >
              Request a quote
            </Link>
            <a
              href={business.phoneHref}
              className="flex items-center justify-center gap-2 rounded-md border border-input px-4 py-3 font-medium"
            >
              <Phone className="size-4 text-primary-soft" aria-hidden="true" />
              Call {business.phoneDisplay}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
