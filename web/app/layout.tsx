import type { Metadata } from "next";
import { Analytics } from "@/components/analytics";
import { metadata as content } from "@/content/home";
import { SEARCH_CONSOLE } from "@/lib/address";
import { isIndexed, siteUrl } from "@/lib/site";
import { firaCode, instrumentSans, syne } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: content.title, template: `%s | ${content.siteName}` },
  // See lib/site.ts.
  robots: { index: isIndexed, follow: isIndexed },
  ...(SEARCH_CONSOLE && { verification: { google: SEARCH_CONSOLE } }),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${syne.variable} ${instrumentSans.variable} ${firaCode.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-surface font-body text-on-surface antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
