import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Required for Trapiche SSR / standalone Node server
  output: "standalone",
};

export default nextConfig;
