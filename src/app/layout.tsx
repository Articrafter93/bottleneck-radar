import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Self-hosted through next/font, with a size-adjusted fallback so the swap does
// not shift the layout. Not preloaded: the three TTF files weigh ~570 KB and,
// preloaded, they delayed the largest paint (the hero heading) on mobile; the
// page renders with the fallback and swaps when the serif arrives. The PDF
// renderer reads the same files.
const sourceSerif = localFont({
  src: [
    { path: "../../public/fonts/SourceSerif4-Regular.ttf", weight: "400", style: "normal" },
    { path: "../../public/fonts/SourceSerif4-Italic.ttf", weight: "400", style: "italic" },
    { path: "../../public/fonts/SourceSerif4-SemiBold.ttf", weight: "600", style: "normal" },
  ],
  variable: "--font-source-serif",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Bottleneck Radar",
  description:
    "Find out where your week actually gets stuck and what to fix first — a one-page plan in about five minutes, without a consultant call.",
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
