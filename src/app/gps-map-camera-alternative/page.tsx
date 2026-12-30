import type { Metadata } from "next";
import { Check, ChevronDown, Minus } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GeoStamperTool } from "@/components/GeoStamperTool";
import { JsonLd } from "@/components/JsonLd";
import { WorkflowLinks } from "@/components/WorkflowLinks";
import { SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "GPS Map Camera Alternative Online (No Ads, No Retake)",
  description:
    "Looking for a clean, ad-free alternative to GPS Map Camera? Stamp photos you already took using their embedded EXIF GPS location — right in your browser with no app install.",
  alternates: {
    canonical: `${SITE_URL}/gps-map-camera-alternative`,
  },
};

const FAQS = [
  {
    q: "Do I have to retake the photo like in GPS Map Camera apps?",
    a: "No. If you already clicked photos on your regular phone camera with Location enabled, just select them here. Photo Geo Stamp reads each photo's saved GPS location and timestamp automatically.",
  },
  {
    q: "Is there any watermark or subscription required?",
    a: "None. No app logo watermark, no pro upgrade screen, and no video ads before downloading your photo.",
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

export default function GpsMapCameraAlternativePage() {
  return (
    <>
      <JsonLd data={jsonLdFaq} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs
          items={[
            {
              label: "GPS Map Camera Alternative",
              href: "/gps-map-camera-alternative",
            },
          ]}
        />

        <header className="mb-6 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            GPS Map Camera Alternative — Online, Ad-Free &amp; No Retakes
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-700 sm:text-lg">
            Skip bloated mobile camera apps full of video ads. Upload photos you
            already took and stamp them with their real EXIF latitude,
            longitude, address, and map thumbnail in seconds.
          </p>
        </header>

        <GeoStamperTool />

        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Photo Geo Stamp vs. Ad-Supported Mobile Apps
          </h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[580px] border-collapse text-left text-base">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700">
                  <th className="px-5 py-3.5">Feature</th>
                  <th className="px-5 py-3.5 text-blue-800">Photo Geo Stamp</th>
                  <th className="px-5 py-3.5">Typical Mobile Apps</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {[
                  {
                    label: "Stamp photos already in your gallery",
                    ours: true,
                    theirs: "Often forces camera retake",
                  },
                  {
                    label: "Zero ads or paid unlock screens",
                    ours: true,
                    theirs: false,
                  },
                  {
                    label: "Works on office laptops (Windows/Mac)",
                    ours: true,
                    theirs: false,
                  },
                  {
                    label: "Batch stamp + single ZIP export",
                    ours: true,
                    theirs: "Usually paid / pro feature",
                  },
                  {
                    label: "Preserves original EXIF GPS headers",
                    ours: true,
                    theirs: "Inconsistent",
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

        <WorkflowLinks currentPath="/gps-map-camera-alternative" />
      </div>
    </>
  );
}
