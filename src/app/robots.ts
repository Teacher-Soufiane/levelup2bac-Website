import type { MetadataRoute } from "next";

/** Search engines may list the public pages, never the private areas. */
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://www.levelup2bac.com";
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/*/admin", "/*/dashboard", "/*/courses", "/*/lessons", "/*/progress", "/*/certificates", "/materials", "/auth"] },
    host: base,
  };
}
