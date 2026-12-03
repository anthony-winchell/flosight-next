import type { Metadata } from "next";

// A server component wrapping every admin page, so admin pages can stay
// client components and still get metadata. noindex keeps them out of
// search results even if a crawler finds a link.
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
