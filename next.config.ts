import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain static files in out/, so the site can be hosted anywhere.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
