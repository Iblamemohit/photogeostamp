"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, ExternalLink, Mail, X } from "lucide-react";
import { FEEDBACK_EMAIL } from "@/lib/siteConfig";

interface FeedbackDialogProps {
  open: boolean;
  onClose: () => void;
}

const MAIL_SUBJECT = encodeURIComponent("Photo Geo Stamp Feedback");
const MAILTO_URL = `mailto:${FEEDBACK_EMAIL}?subject=${MAIL_SUBJECT}`;
const GMAIL_URL = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(
  FEEDBACK_EMAIL
)}&su=${MAIL_SUBJECT}`;

export function FeedbackDialog({ open, onClose }: FeedbackDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  async function handleCopy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(FEEDBACK_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      aria-labelledby="feedback-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-900/50"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="feedback-dialog-title"
              className="text-xl font-bold text-slate-900"
            >
              Send Feedback
            </h2>
            <p className="mt-1 text-base text-slate-600">
              Found a bug or want a feature for your office workflow? Send an
              email directly.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback dialog"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Email Address
          </p>
          <p className="mt-1 break-all font-mono text-base font-medium text-slate-900">
            {FEEDBACK_EMAIL}
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-3">
          <a
            href={MAILTO_URL}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 text-base font-semibold text-white hover:bg-blue-800"
          >
            <Mail className="h-5 w-5" aria-hidden="true" />
            Open Mail App
          </a>

          <a
            href={GMAIL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-base font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ExternalLink className="h-5 w-5" aria-hidden="true" />
            Compose in Gmail
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-base font-semibold text-slate-800 hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                <span className="text-emerald-800">Email Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-5 w-5" aria-hidden="true" />
                Copy Email Address
              </>
            )}
          </button>
        </div>
      </div>
    </dialog>
  );
}
