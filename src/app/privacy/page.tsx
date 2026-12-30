import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { FEEDBACK_EMAIL, GITHUB_REPO_URL, SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Privacy Policy — Zero Photo Uploads",
  description:
    "Photo Geo Stamp processes all photos locally inside your browser. No photos are uploaded, stored, or shared with any server.",
  alternates: {
    canonical: `${SITE_URL}/privacy`,
  },
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        100% Client-Side Processing
      </div>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-lg leading-relaxed text-slate-700">
        {SITE_NAME} is built for sensitive property, office, and site
        documentation. Your photos never leave your computer or phone.
      </p>

      <div className="mt-10 space-y-8 text-base leading-relaxed text-slate-700">
        <section>
          <h2 className="text-xl font-bold text-slate-900">
            1. Photos Stay on Your Device
          </h2>
          <p className="mt-2">
            EXIF reading, image resizing, stamp rendering, EXIF re-injection,
            and ZIP creation all execute directly inside your web browser using
            local JavaScript and HTML5 Canvas. There is no backend upload server
            and no database storing your images.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">
            2. Optional Network Requests (Only When Enabled)
          </h2>
          <p className="mt-2">
            Two optional features make direct requests from your browser using
            only the numeric coordinates (never the image file):
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>Show Address:</strong> Sends rounded latitude and
              longitude coordinates to OpenStreetMap&apos;s Nominatim service to
              look up the street address.
            </li>
            <li>
              <strong>Show Mini-Map:</strong> Downloads public map tile images
              from OpenStreetMap (with Esri World Street Map fallback) to draw
              the square map thumbnail on the stamp card.
            </li>
          </ul>
          <p className="mt-3">
            Uncheck both <strong>Show Address</strong> and{" "}
            <strong>Show Mini-Map</strong> to stamp photos with zero external
            network requests.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">
            3. No Ads, No Accounts, No Tracking Popups
          </h2>
          <p className="mt-2">
            {SITE_NAME} does not run third-party advertising networks, does not
            require login or sign-up, and never requests your browser&apos;s
            current geolocation.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">
            4. Source Code &amp; Contact
          </h2>
          <p className="mt-2">
            The source code is public on{" "}
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-blue-700 underline hover:text-blue-800"
            >
              GitHub
            </a>
            . For privacy questions or feedback, email{" "}
            <a
              href={`mailto:${FEEDBACK_EMAIL}`}
              className="font-semibold text-blue-700 underline hover:text-blue-800"
            >
              {FEEDBACK_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>

      <div className="mt-10 border-t border-slate-200 pt-6">
        <Link
          href="/"
          className="font-semibold text-blue-700 underline hover:text-blue-800"
        >
          ← Back to Photo Geo Stamp
        </Link>
      </div>
    </article>
  );
}
