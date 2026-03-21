import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@workspace/db"],
  allowedDevOrigins: ["*"],
  experimental: {
    serverActions: {
      allowedOrigins: ["*"],
    },
  },
};

export default config;
