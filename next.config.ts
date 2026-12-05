import type { NextConfig } from "next";

// Uploaded photos (gallery and updates) are served from the API's storage
// bucket, e.g. https://flosight-images.t3.tigrisfiles.io/.
const imageBase = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

const nextConfig: NextConfig = {
  images: {
    // next/image only optimizes remote images from hosts listed here.
    // cdn-luma.com serves the preview thumbnails of the Luma 3D captures.
    remotePatterns: [
      new URL("https://cdn-luma.com/**"),
      ...(imageBase ? [new URL(imageBase.replace(/\/?$/, "/") + "**")] : []),
    ],
    // Local development stores photos in a bucket on localhost, which
    // next/image refuses to fetch from by default.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
  },
};

export default nextConfig;
