import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GeoStamperTool } from "@/components/GeoStamperTool";
import { JsonLd } from "@/components/JsonLd";
import { WorkflowLinks } from "@/components/WorkflowLinks";
import { SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "EXIF Photo Geo Tagging Ad-Free — Read & Preserve GPS Metadata",
  description:
    "Stamp photos using their genuine embedded EXIF GPS coordinates and DateTimeOriginal — and preserve EXIF GPS headers inside the downloaded JPEG. Free, private, and ad-free.",
  alternates: {
    canonical: `${SITE_URL}/exif-photo-geotagging`,
  },
};

const FAQS = [
  {
    q: "Which EXIF tags does Photo Geo Stamp read?",
    a: "It extracts GPSLatitude, GPSLongitude, GPSAltitude, DateTimeOriginal (falling back to CreateDate or ModifyDate), camera Make/Model, and Orientation directly from the image header.",
  },
  {
    q: "Why do other online tools lose EXIF GPS when saving?",
    a: "Standard HTML5 Canvas export creates a fresh JPEG without metadata headers, wiping all GPS and date tags. Photo Geo Stamp uses piexifjs to write the original GPS coordinates, timestamp, and Orientation=1 back into the final JPEG.",
  },
  {
    q: "What if my photo has no EXIF GPS data?",
    a: "Instead of silently stamping your laptop's current location, the tool flags the photo clearly with 'No GPS location found in this photo' and lets you either transfer the original file or opt in to manual coordinates (explicitly labeled Manual Coordinates).",
  },
];

const jsonLdFaq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function ExifPhotoGeotaggingPage() {
  return (
    <>
      <JsonLd data={jsonLdFaq} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs
          items={[
            {
              label: "EXIF Photo Geo Tagging",
              href: "/exif-photo-geotagging",
            },
          ]}
        />

        <header className="mb-6 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            EXIF Photo Geo Tagging — Ad-Free &amp; Lossless Metadata
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-700 sm:text-lg">
            Automatically reads each photo&apos;s real embedded EXIF GPS and
            original capture time, draws a crisp readable overlay, and writes
            the EXIF GPS headers right back into the exported JPEG.
          </p>
        </header>

        <GeoStamperTool />

        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            How EXIF Preservation Works
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
              <h3 className="text-lg font-semibold text-slate-900">
                1. Local EXIF Extraction
              </h3>
              <p className="mt-2 text-base text-slate-700">
                Uses <code className="font-mono text-sm">exifr</code> to parse
                GPS tags and <code className="font-mono text-sm">DateTimeOriginal</code>{" "}
                from JPG, PNG, WebP, and iPhone HEIC files.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
              <h3 className="text-lg font-semibold text-slate-900">
                2. Visible Stamp Rendering
              </h3>
              <p className="mt-2 text-base text-slate-700">
                Draws the latitude, longitude (Decimal or DMS), address,
                mini-map, and IST timestamp directly onto the image canvas.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
              <h3 className="text-lg font-semibold text-slate-900">
                3. EXIF Re-Injection
              </h3>
              <p className="mt-2 text-base text-slate-700">
                Re-inserts GPS coordinates, date/time, and{" "}
                <code className="font-mono text-sm">Orientation=1</code> so
                verification portals still read valid metadata and photos never
                open sideways.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-14 border-t border-slate-200 pt-10">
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

        <WorkflowLinks currentPath="/exif-photo-geotagging" />
      </div>
    </>
  );
}
