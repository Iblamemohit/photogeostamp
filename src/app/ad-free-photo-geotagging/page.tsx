import type { Metadata } from "next";
import { CheckCircle2, ChevronDown } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GeoStamperTool } from "@/components/GeoStamperTool";
import { JsonLd } from "@/components/JsonLd";
import { WorkflowLinks } from "@/components/WorkflowLinks";
import { SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Ad-Free Photo Geo Tagging Online (No Popups, No App)",
  description:
    "Completely ad-free photo geo tagging in your browser. Add real latitude, longitude, address, map thumbnail, and original date stamps to existing photos with zero ads, zero login, and zero uploads.",
  alternates: {
    canonical: `${SITE_URL}/ad-free-photo-geotagging`,
  },
};

const FAQS = [
  {
    q: "Is Photo Geo Stamp really 100% ad-free?",
    a: "Yes. There are no banner ads, interstitial popups, video ads, watermarks, or paid tiers. You open the page, select your photos, and download the geo-tagged copies immediately.",
  },
  {
    q: "Why don't I have to sign up or install an app?",
    a: "All EXIF reading, map thumbnail drawing, JPEG compression, and ZIP creation run locally in your browser using standard HTML5 Canvas and JavaScript. No account or app download is needed.",
  },
  {
    q: "Can I use this on an office computer without admin rights?",
    a: "Yes. Because it runs completely inside Chrome, Edge, Firefox, or Safari, office staff can geo-tag property, survey, or inspection photos without installing software.",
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

export default function AdFreePhotoGeotaggingPage() {
  return (
    <>
      <JsonLd data={jsonLdFaq} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumbs
          items={[
            {
              label: "Ad-Free Photo Geo Tagging",
              href: "/ad-free-photo-geotagging",
            },
          ]}
        />

        <header className="mb-6 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Ad-Free Photo Geo Tagging Online
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-700 sm:text-lg">
            No popups, no app install, no watermarks. Stamp existing photos with
            their real embedded GPS coordinates, street address, mini-map, and
            original timestamp directly in your browser.
          </p>
        </header>

        <GeoStamperTool />

        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            What We Left Out on Purpose
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              "Zero banner ads, popup modals, or forced countdown timers",
              "No app store install or aggressive phone permissions",
              "No login walls, email harvesting, or daily photo limits",
              "No server uploads — sensitive property photos stay on your device",
              "No fake 'app logo' watermarks printed across your pictures",
              "No browser geolocation prompt asking for your office location",
            ].map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-base text-slate-800"
              >
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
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

        <WorkflowLinks currentPath="/ad-free-photo-geotagging" />
      </div>
    </>
  );
}
