import type { Metadata } from "next";
import { metadata as content } from "@/content/home";
import { isIndexed, siteUrl } from "@/lib/site";
import { firaCode, instrumentSans, syne } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: content.title, template: `%s | ${content.siteName}` },
  // Unapproved concept: it stays out of search engines until release sign-off, see lib/site.ts.
  robots: { index: isIndexed, follow: isIndexed },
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
      </body>
    </html>
  );
}
