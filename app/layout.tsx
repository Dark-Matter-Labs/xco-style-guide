import type { Metadata } from "next";
import "./globals.css";
import { SkipLink } from "@/components/doc/SkipLink";

// Fonts are self-hosted with @font-face in globals.css (Untitled, DM Mono,
// Crimson Pro), not next/font: see the note there on why.

// Absolute base for the link preview image. Prefers an explicit site URL, then
// Vercel's production domain, then the live address, so a preview shared from
// WhatsApp or Signal always gets a full URL. Same approach as eco.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://xco-style-guide.vercel.app");

const TITLE = "xCO — Expanding Civilizational Optionality";
const DESCRIPTION =
  "Living style guide and asset-generation system for Expanding Civilizational Optionality, a Dark Matter Labs project.";

// 1200×630 JPEG (~28 KB), drawn by scripts/generate-og-image.ts (npm run og).
// WhatsApp drops preview images over about 300 KB, so keep it small.
const OG_IMAGE = {
  url: "/og.jpg",
  width: 1200,
  height: 630,
  alt: "xCO living style guide. An initiative of Dark Matter Labs.",
  type: "image/jpeg",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "xCO style guide",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: the theme script below adds .dark before React hydrates.
    <html lang="en" suppressHydrationWarning>
      {/* FOUC prevention — reads localStorage before first paint */}
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('xco-theme');if(t==='dark'){document.documentElement.classList.add('dark');document.documentElement.dataset.theme='dark'}}catch(e){}})()`,
          }}
        />
      </head>
      <body className="antialiased">
        <SkipLink />
        {children}
      </body>
    </html>
  );
}
