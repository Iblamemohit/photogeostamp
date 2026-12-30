import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { WorkflowLinks } from "@/components/WorkflowLinks";
import { SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Why WhatsApp Removes GPS Location from Photos (And How to Keep It)",
  description:
    "WhatsApp strips EXIF GPS data when you send photos normally. Follow these simple Android and iPhone steps to send original photos with location metadata intact.",
  alternates: {
    canonical: `${SITE_URL}/guides/whatsapp-removes-gps-location`,
  },
};

const jsonLdHowTo = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Send Photos on WhatsApp Without Losing GPS Location",
  description:
    "Send original photos as documents so EXIF GPS coordinates and timestamps are preserved.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Open the WhatsApp chat",
      text: "Open the conversation where you want to send or receive the property/site photo.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Choose Document instead of Gallery/Photos",
      text: "Tap the paperclip (Android) or + icon (iPhone), then select Document instead of Gallery or Photos.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Pick the original image file",
      text: "Select the original photo from your files or gallery inside the Document picker and tap Send.",
    },
  ],
};

export default function WhatsappGpsGuidePage() {
  return (
    <>
      <JsonLd data={jsonLdHowTo} />

      <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <Breadcrumbs
          items={[
            {
              label: "WhatsApp GPS Guide",
              href: "/guides/whatsapp-removes-gps-location",
            },
          ]}
        />
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
          Quick Guide
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Why WhatsApp Removes GPS Location from Photos (And How to Keep It)
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-slate-700">
          When someone sends a photo in WhatsApp using the normal{" "}
          <strong>Gallery / Photos</strong> button, WhatsApp compresses the
          image and permanently deletes its hidden GPS coordinates and camera
          timestamp.
        </p>

        <section className="mt-10 space-y-6">
          <h2 className="text-2xl font-bold text-slate-900">
            Fix 1: Send as a &ldquo;Document&rdquo; on WhatsApp
          </h2>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <ol className="list-decimal space-y-3 pl-5 text-base leading-relaxed text-slate-800">
              <li>Open the WhatsApp chat with your office or family member.</li>
              <li>
                Tap the <strong>paperclip icon</strong> (Android) or{" "}
                <strong>+ icon</strong> (iPhone).
              </li>
              <li>
                Choose <strong>Document</strong> (not Gallery or Photos).
              </li>
              <li>
                Tap <strong>Choose from gallery / Browse</strong>, select the
                original site photos, and press <strong>Send</strong>.
              </li>
            </ol>
          </div>
          <p className="text-base text-slate-700">
            Photos sent as Documents arrive byte-for-byte intact, keeping the
            exact latitude, longitude, and original capture time.
          </p>
        </section>

        <section className="mt-10 space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">
            Fix 2: Other Safe Ways to Transfer Original Photos
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-700">
            <li>
              <strong>Google Drive / OneDrive:</strong> Upload directly from the
              phone that captured the photo and download on your office PC.
            </li>
            <li>
              <strong>AirDrop (iPhone to Mac):</strong> Always preserves original
              GPS and timestamp metadata.
            </li>
            <li>
              <strong>Email attachment:</strong> Attach the original file from
              your phone&apos;s Files app (avoid resizing if asked).
            </li>
            <li>
              <strong>USB cable:</strong> Copy directly from the phone&apos;s{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm">
                DCIM/Camera
              </code>{" "}
              folder.
            </li>
          </ul>
        </section>

        <section className="mt-10 space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">
            Fix 3: Make Sure Camera Location Is Turned On Next Time
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-700">
            <li>
              <strong>Android:</strong> Open Camera → Settings → turn on{" "}
              <strong>Location tags / Save location</strong>.
            </li>
            <li>
              <strong>iPhone:</strong> Settings → Privacy &amp; Security →
              Location Services → Camera → select{" "}
              <strong>While Using the App</strong> and enable{" "}
              <strong>Precise Location</strong>.
            </li>
          </ul>
        </section>

        <div className="mt-12 flex flex-wrap gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-6">
          <div className="flex-1">
            <h2 className="text-lg font-bold text-slate-900">
              Got the original file ready?
            </h2>
            <p className="mt-1 text-base text-slate-700">
              Check if its GPS is intact or stamp it directly in your browser
              with zero ads.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/check-photo-gps"
              className="inline-flex min-h-[46px] items-center rounded-lg border border-blue-300 bg-white px-4 text-base font-semibold text-blue-800 hover:bg-blue-100"
            >
              Check GPS
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-lg bg-blue-700 px-5 text-base font-semibold text-white hover:bg-blue-800"
            >
              Open Geo Stamper
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <WorkflowLinks currentPath="/guides/whatsapp-removes-gps-location" />
      </article>
    </>
  );
}
