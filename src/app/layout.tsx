import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Self-hosted through next/font: preloaded, with a size-adjusted fallback so the
// swap does not shift the layout. The PDF renderer reads the same files.
const sourceSerif = localFont({
  src: [
    { path: "../../public/fonts/SourceSerif4-Regular.ttf", weight: "400", style: "normal" },
    { path: "../../public/fonts/SourceSerif4-Italic.ttf", weight: "400", style: "italic" },
    { path: "../../public/fonts/SourceSerif4-SemiBold.ttf", weight: "600", style: "normal" },
  ],
  variable: "--font-source-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bottleneck Radar",
  description:
    "Find out where AI would actually pay off in your business — in about five minutes, without a consultant call.",
  robots: { index: false, follow: false }, // a demo tool: kept out of search results
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={sourceSerif.variable}>
      <body>{children}</body>
    </html>
  );
}
