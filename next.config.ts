import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // The iPhone version used to live at /v2; query parameters (?tv=1, ?at=50) are passed on.
  async redirects() {
    return [{ source: "/v2", destination: "/iphone", permanent: true }];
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
