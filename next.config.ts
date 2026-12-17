import type { NextConfig } from "next";

// Completely static site: `next build` emits plain HTML/CSS/JS into out/.
// No server, no API routes, no database — interactivity is 100% client-side.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};
export default nextConfig;
