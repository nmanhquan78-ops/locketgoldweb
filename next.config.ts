import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "qr.sepay.vn",
      },
      {
        protocol: "https",
        hostname: "img.vietqr.io",
      },
      {
        protocol: "https",
        hostname: "uplocket.io.vn",
      },
      {
        protocol: "https",
        hostname: "cdn.roflix.top",
      },
    ],
  },
};

export default nextConfig;
