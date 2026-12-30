"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import {
  extractPhotoExif,
  formatCoordinates,
  formatDateTimeIST,
  formatFileSize,
} from "@/lib/exif";
import type { ExtractedExif } from "@/lib/types";

interface CheckedRow {
  id: string;
  name: string;
  size: number;
  exif: ExtractedExif;
}

export function ExifCheckerTool() {
  const [rows, setRows] = useState<CheckedRow[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(fileList: FileList | null): Promise<void> {
    if (!fileList || fileList.length === 0) return;
    setIsChecking(true);
    try {
      const nextRows: CheckedRow[] = [];
      for (let i = 0; i < fileList.length; i += 1) {
        const file = fileList[i];
        const exif = await extractPhotoExif(file);
        nextRows.push({
          id: `${file.name}-${file.size}-${Date.now()}-${i}`,
          name: file.name,
          size: file.size,
          exif,
        });
      }
      setRows((prev) => [...nextRows, ...prev]);
    } finally {
      setIsChecking(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <section aria-label="Check Photo GPS Tool" className="w-full space-y-6">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
        onChange={(event) => handleFiles(event.target.files)}
        className="sr-only"
        aria-label="Choose photos to inspect GPS metadata"
      />

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center"
      >
        <div className="mx-auto flex max-w-lg flex-col items-center gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-blue-200 bg-white text-blue-700">
            {isChecking ? (
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-6 w-6" aria-hidden="true" />
            )}
          </span>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-blue-700 px-6 text-base font-semibold text-white hover:bg-blue-800"
          >
            Select Photos to Check GPS
          </button>
          <p className="text-sm text-slate-600">
            Checks hidden EXIF location, original date, and camera info right in
            your browser. Nothing is uploaded.
          </p>
        </div>
      </div>

      {rows.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-base font-semibold text-slate-900">
              {rows.length} photo{rows.length === 1 ? "" : "s"} checked
            </p>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Stamp These Photos
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => setRows([])}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3">GPS Status</th>
                  <th className="px-4 py-3">Coordinates</th>
                  <th className="px-4 py-3">Date Taken</th>
                  <th className="px-4 py-3">Camera</th>
                  <th className="px-4 py-3">Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rows.map((row) => (
                  <tr key={row.id} className="align-top">
                    <td className="max-w-[200px] truncate px-4 py-3.5 font-medium text-slate-900">
                      {row.name}
                    </td>
                    <td className="px-4 py-3.5">
                      {row.exif.hasGps ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          GPS Found
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          Missing GPS
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-800">
                      {row.exif.hasGps &&
                      row.exif.latitude !== null &&
                      row.exif.longitude !== null
                        ? formatCoordinates(
                            row.exif.latitude,
                            row.exif.longitude,
                            "decimal"
                          )
                        : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {row.exif.dateTaken
                        ? formatDateTimeIST(row.exif.dateTaken)
                        : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {[row.exif.cameraMake, row.exif.cameraModel]
                        .filter(Boolean)
                        .join(" ") || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {formatFileSize(row.size)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
