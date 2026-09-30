import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    // Vises som «Sist oppdatert» i footeren
    BUILD_TIME: new Date().toISOString(),
  },
  images: {
    qualities: [75, 90],
  },
};

export default nextConfig;
