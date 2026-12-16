import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Video thumbnails are sent through a server action (shrunk in the browser first).
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  poweredByHeader: false,
  // Paid national exams are read from content/bac-exams by the /exam-data route.
  outputFileTracingIncludes: { "/exam-data/[id]": ["./content/bac-exams/**/*"] },
  // Teacher pictures (Supabase storage) and Bunny video frames are resized and turned
  // into WebP by Vercel, then cached for a month (their names never change).
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      { protocol: "https", hostname: "*.b-cdn.net" },
    ],
    formats: ["image/webp"],
    minimumCacheTTL: 2678400,
  },
  // Basic protection headers on every page: no framing by other sites (clickjacking),
  // HTTPS only, no MIME sniffing, and no camera/microphone/location access.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; form-action 'self' https://*.supabase.co https://accounts.google.com; object-src 'none'" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
      // The live classroom (/ar/live/<id>) needs the camera, the microphone and screen
      // sharing, for the video call frame (Daily) and the teacher's recording. Same key
      // as above: this one wins on these pages only.
      {
        source: "/:locale/live/:id",
        headers: [{ key: "Permissions-Policy", value: "camera=*, microphone=*, display-capture=*, geolocation=(), payment=()" }],
      },
    ];
  },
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
