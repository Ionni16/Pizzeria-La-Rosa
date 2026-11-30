import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  images: {
    // Evita /_next/image: le foto sono già WebP ottimizzati e versionati sull'API
    unoptimized: true,

    remotePatterns: [
      {
        protocol: "https",
        hostname: "api-pizzeria.lariosystems.it",
        pathname: "/media/**",
      },
    ],
  },
};

export default nextConfig;