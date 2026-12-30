"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FileText,
  GitBranch,
  Mail,
  ShieldCheck,
} from "lucide-react";
import {
  APP_VERSION,
  BUILD_DATE,
  FEEDBACK_EMAIL,
  GIT_SHA,
  GITHUB_REPO_URL,
  GITHUB_VERSION_URL,
} from "@/lib/siteConfig";
import { FeedbackDialog } from "./FeedbackDialog";

export function Footer() {
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const versionLabel = GIT_SHA ? `v${APP_VERSION} · ${GIT_SHA}` : `v${APP_VERSION}`;
  const versionTitle = [
    `Version v${APP_VERSION}`,
    GIT_SHA ? `Commit ${GIT_SHA}` : null,
    BUILD_DATE ? `Built ${BUILD_DATE}` : null,
    "View on GitHub",
  ]
    .filter(Boolean)
    .join(" — ");

  return (
    <footer className="mt-16 w-full border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            title={`Send feedback to ${FEEDBACK_EMAIL}`}
            className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Feedback</span>
          </button>

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            <svg
              viewBox="0 0 16 16"
              width="16"
              height="16"
              fill="currentColor"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            <span>GitHub</span>
          </a>

          <Link
            href="/privacy"
            className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Privacy</span>
          </Link>

          <Link
            href="/guides/whatsapp-removes-gps-location"
            className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>WhatsApp GPS Guide</span>
          </Link>
        </div>

        <a
          href={GITHUB_VERSION_URL}
          target="_blank"
          rel="noopener noreferrer"
          title={versionTitle}
          className="inline-flex min-h-[36px] w-fit items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
        >
          <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{versionLabel}</span>
        </a>
      </div>

      <FeedbackDialog
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
      />
    </footer>
  );
}
