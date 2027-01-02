import type { Metadata } from "next";
import { about, contact, metadata, questions } from "@/content/home";
import { type Service, services } from "@/content/services";
import { ADDRESS } from "./address";
import { isComplete } from "./parts";

// Everything that search engines read apart from the text itself.
//
// Two settings can change what they may do. Both are read when the site is built, and neither is needed:
//   SITE_URL       another address than the one in lib/address.ts
//   SITE_INDEXING  "off" asks search engines to stay away
// A copy on Vercel and the short version are always hidden.

const url = (process.env.SITE_URL ?? ADDRESS).replace(/\/+$/, "");

export const siteUrl = new URL(url);
export const isIndexed = isComplete && process.env.SITE_INDEXING !== "off" && !process.env.VERCEL;

/** Pages for the sitemap. */
export const paths = ["/", ...(isComplete ? services.map((item) => `/services/${item.slug}`) : [])];

const absolute = (path: string) => url + path;

/** The pictures that shared links show. Each service has its own. New pictures need a new number, because other websites keep a copy. */
const VERSION = "?v=2";
const PREVIEW = `/preview.jpg${VERSION}`;
const previewOf = (service: Service) => `/preview/${service.slug}.jpg${VERSION}`;

/** Title, description, address and preview of a page. */
export function describe(path: string, title: string, description: string, service?: Service): Metadata {
  const preview = { url: service ? previewOf(service) : PREVIEW, width: 1200, height: 630, alt: service ? `${service.title}, ${metadata.siteName}` : metadata.previewAlt };
  const shared = service ? service.summary : metadata.shared;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "en_AE", siteName: metadata.siteName, url: path, title, description: shared, images: [preview] },
    twitter: { card: "summary_large_image", title, description: shared, images: [preview] },
  };
}

// Structured data (schema.org). It says only what the pages say. The address and the telephone number
// are the public ones of Duotek Group. There is no rating, price or project, because there is none yet.

/** The Group uses the same "@id" on its own website, so that search engines connect the two. */
const group = {
  "@type": "Organization",
  "@id": "https://duotek.ae/#organization",
  name: about.group.name,
  legalName: contact.company,
  url: about.group.link.href,
  foundingDate: "2015",
};
const division = {
  "@type": "LocalBusiness",
  "@id": absolute("/#organization"),
  name: metadata.siteName,
  url: absolute("/"),
  image: absolute(PREVIEW),
  description: metadata.description,
  parentOrganization: group,
  telephone: contact.phone.value,
  email: contact.email,
  address: { "@type": "PostalAddress", streetAddress: contact.street, addressLocality: contact.city, addressCountry: "AE" },
  hasMap: contact.map,
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:30", closes: "17:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "08:30", closes: "13:00" },
  ],
  areaServed: { "@type": "Country", name: "United Arab Emirates" },
  knowsAbout: ["Interior fit-out", ...(isComplete ? services.flatMap((item) => [item.title, ...item.parts.map((part) => part.title)]) : [])],
};

const faq = (items: readonly { question: string; answer: string }[]) => ({
  "@type": "FAQPage",
  mainEntity: items.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

const catalog = {
  "@type": "OfferCatalog",
  name: "Services of Duotek Interiors",
  itemListElement: services.map((item) => ({
    "@type": "Service",
    name: item.title,
    description: item.summary,
    url: absolute(`/services/${item.slug}`),
    provider: { "@id": division["@id"] },
  })),
};

export const homeData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": absolute("/#website"), name: metadata.siteName, url: absolute("/"), inLanguage: "en", publisher: { "@id": division["@id"] } },
    division,
    ...(isComplete ? [catalog, faq(questions.items)] : []),
  ],
};

export const serviceData = (service: Service) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      name: service.title,
      description: service.metaDescription,
      url: absolute(`/services/${service.slug}`),
      serviceType: service.title,
      image: absolute(previewOf(service)),
      areaServed: division.areaServed,
      provider: division,
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: service.title,
        itemListElement: service.parts.map((part) => ({
          "@type": "Service",
          name: part.title,
          description: part.points.join(", "),
          url: absolute(`/services/${service.slug}#${part.id}`),
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: metadata.siteName, item: absolute("/") },
        { "@type": "ListItem", position: 2, name: service.title, item: absolute(`/services/${service.slug}`) },
      ],
    },
    faq(service.questions),
  ],
});
