import type { MetadataRoute } from "next";
import { publicSiteUrl } from "@/lib/site-url";

/** Search engines may list the public pages, never the private areas. */
export default function robots(): MetadataRoute.Robots {
  const base = publicSiteUrl();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/*/admin", "/*/dashboard", "/*/courses", "/*/lessons", "/*/progress", "/*/certificates", "/materials", "/auth"] },
    host: base,
    sitemap: `${base}/sitemap.xml`,
  };
}
