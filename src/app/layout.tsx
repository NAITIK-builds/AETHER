import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "Naitik Vishwakarma — Developer & Creative Technologist",
  description:
    "Personal portfolio of Naitik Vishwakarma. Building interactive digital experiences, practical web products, and creative software through code and WebGL.",
  keywords: [
    "Naitik Vishwakarma",
    "Creative Developer",
    "Interactive Portfolio",
    "Three.js",
    "Next.js",
    "WebGL",
  ],
  authors: [{ name: "Naitik Vishwakarma" }],
  openGraph: {
    title: "Naitik Vishwakarma — Developer & Creative Technologist",
    description:
      "Building interactive digital experiences through code and creativity.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} dark`}>
      <body className="bg-[#050505] text-white antialiased selection:bg-white selection:text-[#050505]">
        {children}
      </body>
    </html>
  );
}
