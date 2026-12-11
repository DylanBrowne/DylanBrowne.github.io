import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // A sitemap needs absolute addresses, so it stays empty until the site has one.
  return siteUrl ? [{ url: `${siteUrl}/` }] : [];
}
