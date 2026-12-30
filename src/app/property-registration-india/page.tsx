import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ChevronDown } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GeoStamperTool } from "@/components/GeoStamperTool";
import { JsonLd } from "@/components/JsonLd";
import { WorkflowLinks } from "@/components/WorkflowLinks";
import { SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Geo Stamped Photo for Property Registration & e-Stamp India",
  description:
    "Create clean, portal-ready geo-stamped property photos under 500 KB for Indian e-Stamp, Sub-Registrar, and e-Khata uploads using original embedded EXIF GPS data.",
  alternates: {
    canonical: `${SITE_URL}/property-registration-india`,
  },
};

const FAQS = [
  {
    q: "Can I use an already-taken property photo for e-Stamp or registration?",
    a: "If the original photo was taken on-site with phone Location enabled, its GPS coordinates and timestamp are stored in its EXIF metadata. Photo Geo Stamp prints those real details visibly on the photo while keeping the hidden EXIF metadata intact. Always confirm whether your specific state Sub-Registrar accepts stamped uploads or requires live capture in their app.",
  },
  {
    q: "Why did the portal reject my stamped photo for file size?",
    a: "Many state portals enforce strict upload caps (often 200 KB to 500 KB). On this page, 'Under 500 KB' mode is turned on by default so every downloaded JPEG stays compact and clear.",
  },
  {
    q: "Should I transfer site photos over WhatsApp before stamping?",
    a: "Do not send them as normal WhatsApp photos, because WhatsApp strips GPS metadata. Use WhatsApp 'Document' mode, Google Drive, Email, or AirDrop to keep the original EXIF GPS intact.",
  },
];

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

export default function PropertyRegistrationIndiaPage() {
  return (
    <>
      <JsonLd data={jsonLdFaq} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs
          items={[
            {
              label: "Property Registration India",
              href: "/property-registration-india",
            },
          ]}
        />
        <header className="mb-6 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
            India Property &amp; e-Stamp Utility
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Geo Stamped Photo for Property Registration &amp; e-Stamp India
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-700 sm:text-lg">
            Upload your original site or building photos to add visible latitude,
            longitude, address, and IST timestamp — pre-set to{" "}
            <strong>Under 500 KB</strong> with EXIF GPS preserved.
          </p>
        </header>

        <GeoStamperTool defaultPortalCompact={true} />

        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Checklist Before Visiting the Sub-Registrar
          </h2>
          <ul className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-base text-slate-800">
            {[
              "Take the photo outdoors with phone Location / GPS turned ON so accurate coordinates are saved inside the photo file.",
              "Transfer photos using WhatsApp 'Document' mode, Google Drive, Email, or AirDrop — never normal WhatsApp image chat.",
              "Add your plot or property reference in the 'Property / Site Label' box (for example, 'Plot 42, Sector 14').",
              "Keep 'Under 500 KB' checked so state portals (e-Stamp, e-Khata, Kaveri, TNREGINET, IGR) accept the upload without resizing errors.",
              "Verify both the visible latitude/longitude stamp and the original capture date match your site visit before printing or uploading.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <p className="mt-5 text-sm text-slate-600">
            Note: Rules vary by state revenue and registration department.
            Confirm whether your state portal requires live on-site capture in a
            department app before finalizing your filing.
          </p>

          <div className="mt-6 flex flex-wrap gap-4 text-base">
            <Link
              href="/check-photo-gps"
              className="font-semibold text-blue-700 underline hover:text-blue-800"
            >
              Inspect your photo&apos;s EXIF GPS first →
            </Link>
            <Link
              href="/guides/whatsapp-removes-gps-location"
              className="font-semibold text-blue-700 underline hover:text-blue-800"
            >
              How to send photos without losing GPS on WhatsApp →
            </Link>
          </div>
        </section>

        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Common Questions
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

        <WorkflowLinks currentPath="/property-registration-india" />
      </div>
    </>
  );
}
