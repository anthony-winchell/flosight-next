import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Analytics } from "@vercel/analytics/next";
import {
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
  business,
} from "@/lib/site";

// Barlow takes its shapes from highway and infrastructure signage, which
// suits inspection and construction work. The condensed cut is for headings.
const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow-condensed",
});

export const metadata: Metadata = {
  // Lets relative URLs below (and the generated Open Graph image) resolve to
  // full https://www.flosightdrones.com/... links.
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    // A page that sets title: "Admin" becomes "Admin | FloSight Droneworks".
    template: `%s | ${business.name}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: business.name,
  openGraph: {
    type: "website",
    siteName: business.name,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#0d1117",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full antialiased",
        barlow.variable,
        barlowCondensed.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
