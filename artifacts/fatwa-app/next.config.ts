import type { NextConfig } from "next";

const replitDomain = process.env.REPLIT_DEV_DOMAIN;

const config: NextConfig = {
  transpilePackages: ["@workspace/db"],
  ...(replitDomain
    ? {
        allowedDevOrigins: [replitDomain, `*.${replitDomain}`],
        experimental: {
          serverActions: {
            allowedOrigins: [replitDomain, `*.${replitDomain}`],
          },
        },
      }
    : {}),
};

export default config;
