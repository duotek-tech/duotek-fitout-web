import type { MetadataRoute } from "next";
import { isIndexed, paths, siteUrl } from "@/lib/site";

/** Empty while search engines are asked to stay away, see lib/site.ts. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!isIndexed) return [];
  return paths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
