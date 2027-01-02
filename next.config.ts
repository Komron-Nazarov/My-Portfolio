import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // The iPhone version is gone; old links open the home page.
  async redirects() {
    return ["/v2", "/iphone"].map((source) => ({ source, destination: "/", permanent: false }));
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      ],
    }];
  },
  images: {
    qualities: [75, 90],
    remotePatterns: [{ protocol: "https", hostname: "ylcrmbfuyuvmnupedoks.supabase.co" }],
  },
};

export default nextConfig;
