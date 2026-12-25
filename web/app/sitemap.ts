import type { MetadataRoute } from "next";
import { isIndexed, paths, siteUrl } from "@/lib/site";

/** Empty until the site has its final address and may be found, see lib/site.ts. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!isIndexed || !siteUrl) return [];
  return paths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
