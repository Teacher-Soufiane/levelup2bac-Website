import type { MetadataRoute } from "next";
import { publicSiteUrl } from "@/lib/site-url";
import { locales } from "@/i18n/config";

/** Public pages only: everything else needs an account. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = publicSiteUrl();
  const languages = (path: string) => Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`]));
  return ["", "/signup", "/login", "/privacy", "/terms"].flatMap((path) =>
    locales.map((l) => ({
      url: `${base}/${l}${path}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.5,
      alternates: { languages: languages(path) },
    })),
  );
}
