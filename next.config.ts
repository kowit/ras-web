import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets the dev server be opened through a public demo tunnel (Cloudflare quick tunnels).
  allowedDevOrigins: ["*.trycloudflare.com"],
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
