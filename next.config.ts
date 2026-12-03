import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // next/image only optimizes remote images from hosts listed here.
    // cdn-luma.com serves the preview thumbnails of the Luma 3D captures.
    remotePatterns: [new URL("https://cdn-luma.com/**")],
  },
};

export default nextConfig;
