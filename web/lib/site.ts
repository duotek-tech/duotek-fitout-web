import type { Metadata } from "next";
import { about, contact, metadata, questions, services } from "@/content/home";
import type { Service } from "@/content/services";
import { isComplete } from "./parts";

// Everything that search engines read apart from the text itself.
//
// Two settings decide what they may do. Both are read when the site is built:
//   SITE_URL       the final address, for example https://example.com
//   SITE_INDEXING  "on" only after the owner has approved the release
// Without both, every page asks search engines to stay away. Never switch indexing on for a
// test address.

const url = process.env.SITE_URL?.replace(/\/+$/, "");

export const siteUrl = url ? new URL(url) : undefined;
export const isIndexed = Boolean(url) && process.env.SITE_INDEXING === "on";

/** Pages for the sitemap. */
export const paths = ["/", ...(isComplete ? services.items.map((item) => `/services/${item.slug}`) : [])];

const absolute = (path: string) => (url ? url + path : path);

/** The picture that shared links show. */
const preview = { url: "/preview.jpg", width: 1200, height: 630, alt: metadata.previewAlt };

/** Title, description, address and preview of a page. */
export function describe(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    ...(url && { alternates: { canonical: path } }),
    openGraph: { type: "website", locale: "en_AE", siteName: metadata.siteName, title, description, images: [preview], ...(url && { url: path }) },
    twitter: { card: "summary_large_image", title, description, images: [preview] },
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
  "@type": "HomeAndConstructionBusiness",
  "@id": absolute("/#organization"),
  name: metadata.siteName,
  url: absolute("/"),
  image: absolute(preview.url),
  description: metadata.description,
  parentOrganization: group,
  telephone: contact.phone.value,
  email: contact.email,
  address: { "@type": "PostalAddress", streetAddress: contact.street, addressLocality: contact.city, addressCountry: "AE" },
  hasMap: contact.map,
  openingHours: ["Mo-Fr 08:30-17:30", "Sa 08:30-13:00"],
  areaServed: { "@type": "Country", name: "United Arab Emirates" },
  knowsAbout: ["Office fit-out", ...(isComplete ? services.items.map((item) => item.title) : []), "ELV systems", "Structured cabling", "Access control"],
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
  name: services.title,
  itemListElement: services.items.map((item) => ({
    "@type": "Service",
    name: item.title,
    description: item.description,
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

export const serviceData = (service: Service, name: string) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      name,
      description: service.metaDescription,
      url: absolute(`/services/${service.slug}`),
      serviceType: name,
      areaServed: division.areaServed,
      provider: division,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: metadata.siteName, item: absolute("/") },
        { "@type": "ListItem", position: 2, name, item: absolute(`/services/${service.slug}`) },
      ],
    },
    faq(service.questions),
  ],
});
