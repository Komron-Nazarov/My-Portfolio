import type { NextConfig } from "next";
import { siteHost, siteUrl } from "./lib/site-url";

const ownHosts = [siteHost, "localhost", "127.0.0.1"].map((host) => host.replaceAll(".", "\\.")).join("|");

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  async redirects() {
    return [
      // The live site opens at one address only. The target is fixed, and this runs before proxy.ts,
      // so at any other address all paths get the same answer.
      ...(process.env.VERCEL_ENV === "production" ? [{
        source: "/:path*", missing: [{ type: "host" as const, value: `(?:${ownHosts})` }],
        destination: `${siteUrl}/:path*`, permanent: true,
      }] : []),
      // The iPhone version is gone; old links open the home page.
      ...["/v2", "/iphone"].map((source) => ({ source, destination: "/", permanent: false })),
    ];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      ],
    }];
  },
  images: {
    qualities: [75, 90],
  },
};

export default nextConfig;
