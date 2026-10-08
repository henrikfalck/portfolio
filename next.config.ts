import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    // Vises som «Sist oppdatert» i footeren
    BUILD_TIME: new Date().toISOString(),
  },
  // WIP-branchen: bare forsiden er åpen, resten sendes dit
  async redirects() {
    return ["/om-meg", "/prosjekter/:path*", "/test/:path*"].map((source) => ({
      source,
      destination: "/",
      permanent: false,
    }));
  },
  images: {
    qualities: [75, 90],
    // Store mediefiler (video) kan ligge i Vercel Blob i stedet for i repoet
    remotePatterns: [new URL("https://*.public.blob.vercel-storage.com/**")],
  },
};

export default nextConfig;
