"use client";

import Image from "next/image";
import { useState } from "react";
import { Rotate3d } from "lucide-react";

// Luma's viewer is a full WebGL app (several MB of JavaScript plus the 3D
// data). Embedding it directly made every visitor download it on page load.
// This shows a still preview instead and only creates the <iframe> once the
// visitor clicks, so the cost is paid only by people who want the 3D view.
export function LumaEmbed({
  id,
  title,
  poster,
  posterAlt,
}: {
  id: string;
  title: string;
  poster: string;
  posterAlt: string;
}) {
  const [active, setActive] = useState(false);

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-card">
      {active ? (
        <iframe
          src={`https://lumalabs.ai/embed/${id}?mode=sparkles&showMenu=false`}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="fullscreen"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setActive(true)}
          className="group absolute inset-0 flex items-center justify-center"
        >
          <Image
            src={poster}
            alt={posterAlt}
            fill
            sizes="(min-width: 1152px) 450px, (min-width: 768px) 40vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-black/45 transition-colors group-hover:bg-black/30"
          />
          <span className="relative flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground shadow-lg">
            <Rotate3d className="size-5" aria-hidden="true" />
            View the 3D model
          </span>
        </button>
      )}
    </div>
  );
}
