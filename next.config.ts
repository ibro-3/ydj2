import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.dirname(fileURLToPath(import.meta.url)),
  // All imagery is served from local /public/assets (harvested from
  // yellowdjibouti.com) — no remote patterns needed, no hotlinking.
  images: {
    formats: ["image/webp"],
  },
};

export default nextConfig;
