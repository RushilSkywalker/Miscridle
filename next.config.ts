import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.worldofmiscrits.com",
        port: "",
        pathname: "/avatars/**",
        search: "",
      },
      {
        protocol: "https",
        hostname: "cdn.worldofmiscrits.com",
        port: "",
        pathname: "/miscrits/**",
        search: "",
      },
    ],
  },
};

export default nextConfig;
