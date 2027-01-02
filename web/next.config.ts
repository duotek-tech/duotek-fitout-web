import type { NextConfig } from "next";
import { ADDRESS } from "./lib/address";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { qualities: [85] },
  redirects: async () => [
    // One address for search engines.
    { source: "/:path*", has: [{ type: "host", value: `www.${new URL(ADDRESS).hostname}` }], destination: `${ADDRESS}/:path*`, permanent: true },
    // The four service pages from before 2 January 2027.
    ...Object.entries({
      "site-survey-preparation": "interior-design",
      "office-systems-technology": "mep-services",
      "interior-finishes-materials": "joinery-custom-furniture",
      "coordination-handover": "turnkey-fit-out",
    }).map(([from, to]) => ({ source: `/services/${from}`, destination: `/services/${to}`, permanent: true })),
  ],
  // The films never change under the same name, so a second visit does not load them again.
  headers: async () => [{ source: "/:folder/:film.bin", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }],
  // Hostinger blocks connections inside its build server, which Turbopack needs by default. This works
  // on Node 22, not on 24.13.1 or newer: there Next.js goes back to the default by itself.
  experimental: { turbopackPluginRuntimeStrategy: "workerThreads" },
};

export default nextConfig;
