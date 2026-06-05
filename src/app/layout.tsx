import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bottleneck Radar",
  description:
    "Find out where AI would actually pay off in your business — in about five minutes, without a consultant call.",
  robots: { index: false, follow: false }, // private during development
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
