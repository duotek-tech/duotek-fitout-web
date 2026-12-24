import localFont from "next/font/local";

export const syne = localFont({
  src: "./fonts/syne-latin-600-normal.woff2",
  weight: "600",
  variable: "--font-syne",
});

export const instrumentSans = localFont({
  src: [
    { path: "./fonts/instrument-sans-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/instrument-sans-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-instrument-sans",
});

export const firaCode = localFont({
  src: "./fonts/fira-code-latin-500-normal.woff2",
  weight: "500",
  variable: "--font-fira-code",
  adjustFontFallback: false,
});
