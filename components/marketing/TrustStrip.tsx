import { Flag, MapPin, Plane, ShieldCheck } from "lucide-react";

import { business } from "@/lib/site";

const credentials = [
  { icon: Plane, text: "FAA Part 107 certified" },
  { icon: ShieldCheck, text: "Fully insured operations" },
  { icon: Flag, text: "Veteran-owned business" },
  {
    icon: MapPin,
    text: `Based in ${business.locality}, serving ${business.areaServed}`,
  },
];

export default function TrustStrip() {
  return (
    <section aria-label="Credentials" className="border-y border-border bg-card/50">
      <ul className="mx-auto grid max-w-6xl grid-cols-1 gap-x-8 gap-y-4 px-6 py-6 sm:grid-cols-2 lg:grid-cols-4">
        {credentials.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-sm font-medium">
            <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>
    </section>
  );
}
