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
    default: "Photo Geo Stamp — Free Bulk EXIF GPS Photo Stamper (No Ads)",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Stamp one or multiple existing photos with each photo's real embedded EXIF GPS coordinates, address, and original timestamp. 100% private, ad-free, and keeps EXIF metadata intact.",
  keywords: [
    "photo geo stamp",
    "geo stamp photo online",
    "add gps stamp to existing photo from exif",
    "bulk gps photo stamper",
    "geostamped photo for property registration india",
    "e stamp photo latitude longitude",
    "gps stamp photo no ads",
  ],
  alternates: {
    canonical: SITE_URL,
  },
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
