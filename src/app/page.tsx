import type { Metadata } from "next";
import Link from "next/link";
import { Check, ChevronDown, Minus, ShieldCheck } from "lucide-react";
import { GeoStamperTool } from "@/components/GeoStamperTool";
import { JsonLd } from "@/components/JsonLd";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Photo Geo Stamp — Free Bulk EXIF GPS Photo Stamper (No Ads)",
  description:
    "Stamp one or multiple existing photos with each photo's real embedded EXIF GPS location, address, and original capture time. Ad-free, private, browser-based, and preserves EXIF headers.",
  alternates: {
    canonical: SITE_URL,
  },
};

const FAQS = [
  {
    q: "Does this use my computer's current location or the photo's real location?",
    a: "It reads each photo's own embedded EXIF GPS coordinates and original capture timestamp. This site never asks for your browser's current location, so photos taken at a property or site keep their real coordinates even when stamped later from your office.",
  },
  {
    q: "Are my property or office photos uploaded to any server?",
    a: "No. Reading EXIF data, drawing the visible stamp, compressing the JPEG, and creating the ZIP file all happen locally inside your browser. Your images never leave your device.",
  },
  {
    q: "Does the downloaded photo still keep its hidden EXIF GPS metadata?",
    a: "Yes. Normal online Canvas tools strip hidden EXIF metadata when saving. Photo Geo Stamp re-injects the GPS coordinates, original date/time, and Orientation=1 back into every stamped JPEG so both the visible overlay and hidden metadata stay intact.",
  },
  {
    q: "Can I stamp multiple photos at once?",
    a: "Yes. Select one photo or an entire batch of 20+ photos at once. Each image is stamped with its own individual EXIF GPS location and timestamp, and you can download them individually or together as one ZIP file.",
  },
  {
    q: "Why does my photo say 'No GPS location found'?",
    a: "Messaging apps like WhatsApp remove hidden GPS data whenever a photo is sent as a normal image. Ask the sender to share the original file as a Document on WhatsApp, or via Google Drive, AirDrop, or Email.",
  },
  {
    q: "What does the 'Under 500 KB' option do?",
    a: "Many Indian government, e-Stamp, and property registration portals reject large smartphone photos. Turning on 'Under 500 KB' automatically adjusts image size and JPEG quality so stamped photos stay crisp and ready for portal upload.",
  },
];

const jsonLdWebApp = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  applicationCategory: "PhotographyApplication",
  operatingSystem: "Any (modern web browser)",
  isAccessibleForFree: true,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "INR",
  },
  description:
    "Free, ad-free, 100% browser-based bulk EXIF GPS photo stamper that reads each photo's embedded location and original timestamp, draws a clean stamp, and preserves EXIF GPS metadata on export.",
  featureList: [
    "Reads embedded EXIF GPS per photo (never uses browser location)",
    "Stamp one or multiple photos at once with ZIP download",
    "Preserves EXIF GPS and DateTimeOriginal on exported JPEGs",
    "Under 500 KB compression toggle for government and e-Stamp portals",
    "Supports JPG, PNG, WebP, and iPhone HEIC",
    "Zero ads and zero photo uploads",
  ],
};

const jsonLdHowTo = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Geo Stamp Existing Photos Using Embedded EXIF GPS",
  description:
    "Stamp one or multiple existing photos with their real embedded latitude, longitude, address, and capture time.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Select one or multiple photos",
      text: "Click 'Select Photos' or drag and drop JPG, PNG, WebP, or HEIC images taken with phone location enabled.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Verify automatic EXIF GPS detection",
      text: "Each photo is checked locally for embedded GPSLatitude, GPSLongitude, and DateTimeOriginal metadata.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Choose stamp style and download",
      text: "Pick Official Dark, Clean White, or Simple Bar, optionally enable Under 500 KB for portals, and download each JPEG or all photos as a ZIP.",
    },
  ],
};

const jsonLdFaq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={jsonLdWebApp} />
      <JsonLd data={jsonLdHowTo} />
      <JsonLd data={jsonLdFaq} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Compact Above-the-Fold Hero */}
        <header className="mb-6 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Ad-Free · 100% Private · Zero Uploads
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Photo Geo Stamp — Stamp Photos with Their Real EXIF GPS
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-700 sm:text-lg">
            Free, ad-free, 100% in-browser. Stamp one or multiple existing photos
            using each photo&apos;s own embedded location and original timestamp.
          </p>
        </header>

        {/* Live Tool */}
        <GeoStamperTool />

        {/* Below-the-Fold Editorial SEO Content */}
        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            How It Works
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <p className="font-mono text-sm font-bold text-blue-700">Step 1</p>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">
                Select Original Photos
              </h3>
              <p className="mt-2 text-base text-slate-700">
                Pick one or multiple original photos from your phone or computer.
                No app installation, sign-up, or camera retake needed.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <p className="font-mono text-sm font-bold text-blue-700">Step 2</p>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">
                Read Embedded EXIF GPS
              </h3>
              <p className="mt-2 text-base text-slate-700">
                Each photo&apos;s saved latitude, longitude, and original capture
                date are read directly from the file — never faked with your
                office computer&apos;s location.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <p className="font-mono text-sm font-bold text-blue-700">Step 3</p>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">
                Download with EXIF Intact
              </h3>
              <p className="mt-2 text-base text-slate-700">
                Save individual stamped JPEGs or one ZIP archive. Hidden GPS
                metadata and correct upright orientation are preserved for
                official portals.
              </p>
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Why Embedded EXIF Matters
          </h2>
          <p className="mt-2 max-w-3xl text-base text-slate-700">
            Most free geo-stamp websites stamp your laptop&apos;s current browser
            location onto every photo and strip hidden EXIF metadata on download.
            Here is how Photo Geo Stamp compares:
          </p>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[600px] border-collapse text-left text-base">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700">
                  <th className="px-5 py-3.5">Feature</th>
                  <th className="px-5 py-3.5 text-blue-800">Photo Geo Stamp</th>
                  <th className="px-5 py-3.5">Typical Online Stampers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {[
                  {
                    label: "Reads each photo's own EXIF GPS in bulk",
                    ours: true,
                    theirs: "Uses browser's current location",
                  },
                  {
                    label: "Keeps hidden EXIF GPS inside downloaded JPG",
                    ours: true,
                    theirs: "Stripped by Canvas export",
                  },
                  {
                    label: "Bulk stamp multiple photos + single ZIP download",
                    ours: true,
                    theirs: "Usually 1 photo at a time",
                  },
                  {
                    label: "Under 500 KB mode for govt / e-Stamp portals",
                    ours: true,
                    theirs: false,
                  },
                  {
                    label: "Zero ads, zero popups, zero server uploads",
                    ours: true,
                    theirs: false,
                  },
                ].map((row) => (
                  <tr key={row.label}>
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {row.label}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                        <Check className="h-5 w-5" aria-hidden="true" />
                        Yes
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {typeof row.theirs === "string" ? (
                        row.theirs
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-slate-500">
                          <Minus className="h-5 w-5" aria-hidden="true" />
                          No
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap gap-4 text-base">
            <Link
              href="/property-registration-india"
              className="font-semibold text-blue-700 underline hover:text-blue-800"
            >
              Indian Property Registration &amp; e-Stamp Guide →
            </Link>
            <Link
              href="/check-photo-gps"
              className="font-semibold text-blue-700 underline hover:text-blue-800"
            >
              Check if Your Photo Still Has GPS Data →
            </Link>
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Frequently Asked Questions
          </h2>
          <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {FAQS.map((item) => (
              <details key={item.q} className="group px-5 py-4 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-slate-900 sm:text-lg">
                  <span>{item.q}</span>
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-base leading-relaxed text-slate-700">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
