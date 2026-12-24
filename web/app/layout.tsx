import type { Metadata } from "next";
import { metadata as content } from "@/content/home";
import { firaCode, instrumentSans, syne } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: content.title,
  // Unapproved concept: keep it out of search engines until release sign-off.
  robots: { index: false, follow: false },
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
