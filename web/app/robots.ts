import type { MetadataRoute } from "next";
import { isIndexed, siteUrl } from "@/lib/site";

/**
 * Search engines may always read the pages. Before release every page carries "noindex", and
 * they must be able to read a page to see that.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(isIndexed && siteUrl && { sitemap: new URL("/sitemap.xml", siteUrl).href }),
  };
}
