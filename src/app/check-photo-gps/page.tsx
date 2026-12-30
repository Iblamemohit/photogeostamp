import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ExifCheckerTool } from "@/components/ExifCheckerTool";
import { JsonLd } from "@/components/JsonLd";
import { WorkflowLinks } from "@/components/WorkflowLinks";
import { SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Check Photo GPS Location (Free EXIF Viewer)",
  description:
    "Check whether your JPG, PNG, WebP, or HEIC photos still contain hidden EXIF GPS latitude, longitude, original date, and camera info. 100% private and browser-based.",
  alternates: {
    canonical: `${SITE_URL}/check-photo-gps`,
  },
};

const jsonLdWebApp = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Check Photo GPS — EXIF Location Viewer",
  url: `${SITE_URL}/check-photo-gps`,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any (modern web browser)",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  description:
    "Verify whether existing photos contain embedded EXIF GPS coordinates and original capture timestamps without uploading files.",
};

const jsonLdFaq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is the difference between EXIF GPS metadata and a visible geo stamp?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "EXIF GPS metadata is hidden location data stored inside the photo file header. A visible geo stamp prints the coordinates, address, and timestamp directly onto the photo image so anyone reading a printed document or portal preview can see it.",
      },
    },
    {
      "@type": "Question",
      name: "Why is GPS missing from a photo taken on my phone?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Either Location permission was turned off for the Camera app when the photo was taken, or the file was forwarded through WhatsApp, Telegram, or a screenshot which strips EXIF metadata.",
      },
    },
  ],
};

export default function CheckPhotoGpsPage() {
  return (
    <>
      <JsonLd data={jsonLdWebApp} />
      <JsonLd data={jsonLdFaq} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs
          items={[{ label: "Check Photo GPS", href: "/check-photo-gps" }]}
        />
        <header className="mb-6 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Check Photo GPS Location (EXIF Viewer)
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-700 sm:text-lg">
            Quickly check one or multiple photos to see if hidden GPS latitude,
            longitude, and original capture dates are still inside the file
            before submitting them to an office or registration portal.
          </p>
        </header>

        <ExifCheckerTool />

        <section className="mt-14 max-w-3xl space-y-4 border-t border-slate-200 pt-10 text-base leading-relaxed text-slate-700">
          <h2 className="text-2xl font-bold text-slate-900">
            Hidden EXIF Metadata vs. Visible Geo Stamp
          </h2>
          <p>
            When your phone takes a picture with Location enabled, it saves
            latitude, longitude, and date inside the file&apos;s hidden{" "}
            <strong>EXIF header</strong>. Government clerks and PDF printouts
            cannot see hidden metadata — they need a{" "}
            <strong>visible stamp</strong> printed on the photo itself.
          </p>
          <p>
            If your photos show <strong>GPS Found</strong> above, head to the{" "}
            <Link
              href="/"
              className="font-semibold text-blue-700 underline hover:text-blue-800"
            >
              Photo Geo Stamp tool
            </Link>{" "}
            to add a clean visual stamp while preserving the hidden EXIF tags.
            If they show <strong>Missing GPS</strong>, read our quick guide on{" "}
            <Link
              href="/guides/whatsapp-removes-gps-location"
              className="font-semibold text-blue-700 underline hover:text-blue-800"
            >
              why WhatsApp removes GPS location
            </Link>
            .
          </p>
        </section>

        <WorkflowLinks currentPath="/check-photo-gps" />
      </div>
    </>
  );
}
