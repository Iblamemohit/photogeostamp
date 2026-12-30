import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GeoStamperTool } from "@/components/GeoStamperTool";
import { JsonLd } from "@/components/JsonLd";
import { WorkflowLinks } from "@/components/WorkflowLinks";
import { SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Bulk Geotag Photos Online Free — Stamp Multiple Photos & ZIP",
  description:
    "Stamp multiple photos at once with each photo's own embedded EXIF GPS location and timestamp. Ad-free bulk geo-tagging directly in your browser with one-click ZIP download.",
  alternates: {
    canonical: `${SITE_URL}/bulk-geotag-photos-online`,
  },
};

const FAQS = [
  {
    q: "Does bulk stamping put the same coordinates on every photo?",
    a: "No. Unlike bulk tools that copy your laptop's current location onto the entire batch, Photo Geo Stamp reads each photo's own individual EXIF GPS location and original capture time.",
  },
  {
    q: "How does it stay fast with 20+ high-resolution photos?",
    a: "Photos are processed sequentially to keep memory usage low on office laptops and phones, and repeated coordinates at the same building are cached so only one address lookup is made.",
  },
  {
    q: "Can I download all stamped photos together?",
    a: "Yes. Once two or more photos are ready, click 'Download All as ZIP' to save every stamped JPEG (with EXIF GPS preserved) in a single archive.",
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

export default function BulkGeotagPhotosOnlinePage() {
  return (
    <>
      <JsonLd data={jsonLdFaq} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs
          items={[
            {
              label: "Bulk Geotag Photos Online",
              href: "/bulk-geotag-photos-online",
            },
          ]}
        />

        <header className="mb-6 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Bulk Geotag Photos Online — Free &amp; Ad-Free
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-700 sm:text-lg">
            Select a full batch of site, survey, or property photos. Every image
            is stamped with its own real embedded GPS location and original
            capture date, then packaged into one ZIP download.
          </p>
        </header>

        <GeoStamperTool />

        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Built for Office &amp; Field Teams
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
              <h3 className="text-lg font-semibold text-slate-900">
                Per-Photo Accuracy
              </h3>
              <p className="mt-2 text-base text-slate-700">
                Mixed photos from multiple sites? Each file keeps its exact
                coordinates, street address, map pin, and capture time.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
              <h3 className="text-lg font-semibold text-slate-900">
                Portal-Ready File Sizes
              </h3>
              <p className="mt-2 text-base text-slate-700">
                Turn on <strong>Under 500 KB</strong> once to automatically
                compress the entire batch for government and e-Stamp uploads.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
              <h3 className="text-lg font-semibold text-slate-900">
                One-Click ZIP Export
              </h3>
              <p className="mt-2 text-base text-slate-700">
                Clean filenames (<code className="font-mono text-sm">_geostamped.jpg</code>)
                packaged locally inside your browser — zero waiting on servers.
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

        <WorkflowLinks currentPath="/bulk-geotag-photos-online" />
      </div>
    </>
  );
}
