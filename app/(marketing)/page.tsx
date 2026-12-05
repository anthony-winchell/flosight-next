import type { Metadata } from "next";

import Contact from "@/components/marketing/Contact";
import Gallery from "@/components/marketing/Gallery";
import Hero from "@/components/marketing/Hero";
import LatestUpdates from "@/components/marketing/LatestUpdates";
import PanoramaBanner from "@/components/marketing/PanoramaBanner";
import Process from "@/components/marketing/Process";
import ProgressTimeline from "@/components/marketing/ProgressTimeline";
import { Services } from "@/components/marketing/Services";
import { staticGallery } from "@/lib/marketing/gallery";
import { services } from "@/lib/marketing/services";
import { fetchGallery, fetchPosts } from "@/lib/publicApi";
import { SITE_DESCRIPTION, SITE_URL, business } from "@/lib/site";

export const metadata: Metadata = {
  // Tells search engines this URL is the one to index (not, e.g., the
  // non-www version or a URL with tracking parameters).
  alternates: { canonical: "/" },
};

// Structured data (JSON-LD): a machine-readable description of the business
// that Google can use for local results and its knowledge panel.
// https://developers.google.com/search/docs/appearance/structured-data/local-business
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${SITE_URL}/#business`,
  name: business.name,
  legalName: business.legalName,
  url: SITE_URL,
  logo: `${SITE_URL}/images/updated-hero.png`,
  image: `${SITE_URL}/images/photos/home-construction.jpg`,
  description: SITE_DESCRIPTION,
  telephone: business.phoneE164,
  email: business.email,
  address: {
    "@type": "PostalAddress",
    addressLocality: business.locality,
    addressRegion: business.region,
    addressCountry: "US",
  },
  areaServed: { "@type": "AdministrativeArea", name: business.areaServed },
  sameAs: Object.values(business.socials),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Drone services",
    itemListElement: services.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.title,
        description: service.description,
      },
    })),
  },
};

// An async server component: it runs on the server, so it can await the
// API before rendering. fetchGallery caches for 5 minutes (see publicApi).
export default async function Home() {
  // null means the API couldn't be reached: show the built-in photos rather
  // than an empty section. An empty list means the owner removed every
  // photo, so the section is hidden.
  // Both requests start at once instead of one after the other.
  const [gallery, posts] = await Promise.all([fetchGallery(), fetchPosts(3)]);
  const galleryItems = gallery ?? staticGallery();

  return (
    <>
      <script
        type="application/ld+json"
        // Escaping "<" keeps any text in the data from closing the script tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {/* Page order: what you get (hero, services) with proof right after
          (the build timeline), how it happens (process), more proof
          (panorama, recent work), then the ask (contact). */}
      <Hero />
      <Services />
      <ProgressTimeline />
      <Process />
      <PanoramaBanner
        src="/images/photos/fall-valley-panorama.jpg"
        alt="Wide panorama of a valley in autumn color, with forested ridges, farm fields and a small town"
        width={11792}
        height={2692}
        title="Wide-area panoramas"
        caption="Many frames stitched into one high-resolution view, from the treetops to the horizon."
      />
      {galleryItems.length > 0 && <Gallery items={galleryItems} />}
      {/* Hidden when there are no updates or the API is unavailable. */}
      {posts && posts.length > 0 && <LatestUpdates posts={posts} />}
      <Contact />
    </>
  );
}
