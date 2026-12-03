import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The preview image shown when the site is shared on Facebook, iMessage,
// LinkedIn, etc. Next.js renders this to a PNG at build time and adds the
// og:image tags automatically.
export const alt =
  "FloSight Droneworks: drone inspections and aerial photography in Central Florida";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const HEADLINE = "Drone inspections and aerial photography";
// \u00a0 below is a non-breaking space: keeps "Part 107" on one line.
const SUBLINE = "Mount Dora and Central Florida. FAA Part\u00a0107 certified.";

// The image renderer only reads .ttf/.otf/.woff fonts, not the .woff2 files
// next/font uses. Google Fonts serves a .ttf when the request doesn't look
// like a modern browser, so fetch one at build time, subset to just the
// letters we draw. If a fetch fails, that text uses the default font.
async function loadGoogleFont(
  family: string,
  weight: number,
  text: string,
): Promise<ArrayBuffer | null> {
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(cssUrl)).text();
    const fontUrl = css.match(
      /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/,
    )?.[1];
    if (!fontUrl) return null;
    return await (await fetch(fontUrl)).arrayBuffer();
  } catch {
    return null;
  }
}

export default async function Image() {
  const [logo, headlineFont, sublineFont] = await Promise.all([
    readFile(join(process.cwd(), "public/images/updated-hero.png"), "base64"),
    loadGoogleFont("Barlow Condensed", 700, HEADLINE),
    loadGoogleFont("Barlow", 500, SUBLINE),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        gap: 56,
        padding: "0 72px",
        background: "#0d1117",
        color: "#f5f5f5",
        position: "relative",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain <img> */}
      <img
        src={`data:image/png;base64,${logo}`}
        width={380}
        height={380}
        alt=""
      />
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div
          style={{
            fontFamily: headlineFont ? "Barlow Condensed" : undefined,
            fontSize: headlineFont ? 92 : 68,
            fontWeight: 700,
            lineHeight: 0.98,
          }}
        >
          {HEADLINE}
        </div>
        <div
          style={{
            fontFamily: sublineFont ? "Barlow" : undefined,
            marginTop: 28,
            fontSize: 34,
            color: "#9aa4b2",
          }}
        >
          {SUBLINE}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 12,
          background:
            "linear-gradient(90deg, #8b5cf6, #ff6a00, #ffcc00, #22d3ee)",
        }}
      />
    </div>,
    {
      ...size,
      fonts: [
        ...(headlineFont
          ? [
              {
                name: "Barlow Condensed",
                data: headlineFont,
                weight: 700 as const,
                style: "normal" as const,
              },
            ]
          : []),
        ...(sublineFont
          ? [
              {
                name: "Barlow",
                data: sublineFont,
                weight: 500 as const,
                style: "normal" as const,
              },
            ]
          : []),
      ],
    },
  );
}
