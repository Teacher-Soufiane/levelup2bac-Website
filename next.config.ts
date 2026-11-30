import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Video thumbnails are sent through a server action (shrunk in the browser first).
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  // Almost every page depends on who is signed in, so pages render per request.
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
