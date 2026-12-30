import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Photo Geo Stamp — Ad-Free Bulk EXIF Photo Geo Tagging Tool",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Ad-free photo geo tagging and EXIF GPS stamping tool. Stamp one or multiple existing photos using each photo's real embedded coordinates and original timestamp. Zero uploads, EXIF preserved.",
  keywords: [
    "photo geo stamp",
    "photo geo tagging ad free",
    "photo exif geo tagging ad free",
    "photo geo tagging online free",
    "exif gps photo stamper",
    "bulk geotag photos online",
    "gps map camera alternative no ads",
    "geostamped photo for property registration india",
    "e stamp photo latitude longitude",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } }
    : {}),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Photo Geo Stamp — Free Bulk EXIF GPS Photo Stamper (No Ads)",
    description:
      "Stamp one or multiple existing photos using each photo's own embedded GPS metadata. Zero ads, zero server uploads, EXIF preserved.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Photo Geo Stamp — Free Bulk EXIF GPS Photo Stamper (No Ads)",
    description:
      "Stamp one or multiple existing photos using each photo's real embedded GPS and original timestamp. 100% in-browser and ad-free.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col bg-white text-slate-900">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
