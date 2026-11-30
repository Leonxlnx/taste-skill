import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Carteles y fondos de TMDB (solo se usan si hay TMDB_API_KEY).
    remotePatterns: [{ protocol: "https", hostname: "image.tmdb.org", pathname: "/t/p/**" }],
  },
};

export default nextConfig;
