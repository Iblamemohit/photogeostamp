"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import JSZip from "jszip";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Download,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  Upload,
  X,
  ZoomIn,
} from "lucide-react";
import {
  extractPhotoExif,
  formatCoordinates,
  formatDateTimeIST,
  formatFileSize,
} from "@/lib/exif";
import { reverseGeocode } from "@/lib/geocode";
import { buildStampedFilename, stampPhoto } from "@/lib/stamper";
import {
  DEFAULT_STAMP_OPTIONS,
  type CoordFormat,
  type PhotoItem,
  type StampOptions,
  type StampPosition,
  type StampStyle,
} from "@/lib/types";

interface GeoStamperToolProps {
  defaultPortalCompact?: boolean;
}

const STYLE_CHOICES: Array<{
  id: StampStyle;
  label: string;
  desc: string;
}> = [
  { id: "official-dark", label: "Official Dark", desc: "High-contrast slate card" },
  { id: "clean-white", label: "Clean White", desc: "Best for printing & PDFs" },
  { id: "simple-bar", label: "Simple Bar", desc: "Compact bottom/top strip" },
];

function createPhotoId(file: File, index: number): string {
  return `${file.name}-${file.size}-${Date.now()}-${index}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function isAcceptedImage(file: File): boolean {
  const lower = file.name.toLowerCase();
  return (
    file.type.startsWith("image/") ||
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg") ||
    lower.endsWith(".png") ||
    lower.endsWith(".webp") ||
    lower.endsWith(".heic") ||
    lower.endsWith(".heif")
  );
}

export function GeoStamperTool({
  defaultPortalCompact = false,
}: GeoStamperToolProps) {
  const [options, setOptions] = useState<StampOptions>(() => ({
    ...DEFAULT_STAMP_OPTIONS,
    portalCompactMode: defaultPortalCompact,
  }));
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [manualOpenIds, setManualOpenIds] = useState<Record<string, boolean>>({});
  const [manualInputs, setManualInputs] = useState<
    Record<string, { lat: string; lng: string; error: string | null }>
  >({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const photosRef = useRef<PhotoItem[]>([]);
  const optionsRef = useRef<StampOptions>(options);
  const restampRunRef = useRef(0);
  const mountedRef = useRef(true);
  const removedIdsRef = useRef<Set<string>>(new Set());
  const optionsInitializedRef = useRef(false);

  photosRef.current = photos;
  optionsRef.current = options;

  const lightboxPhoto = photos.find((p) => p.id === lightboxId) ?? null;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      for (const item of photosRef.current) {
        if (item.originalPreviewUrl) URL.revokeObjectURL(item.originalPreviewUrl);
        if (item.stampedPreviewUrl) URL.revokeObjectURL(item.stampedPreviewUrl);
      }
    };
  }, []);

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    if (lightboxPhoto && !dialog.open) {
      dialog.showModal();
    } else if (!lightboxPhoto && dialog.open) {
      dialog.close();
    }
  }, [lightboxPhoto]);

  function updatePhoto(
    id: string,
    updater: (current: PhotoItem) => PhotoItem
  ): void {
    if (!mountedRef.current) return;
    setPhotos((prev) =>
      prev.map((item) => (item.id === id ? updater(item) : item))
    );
  }

  async function processSinglePhoto(
    item: PhotoItem,
    activeOptions: StampOptions
  ): Promise<void> {
    updatePhoto(item.id, (cur) => ({ ...cur, status: "reading", errorMessage: null }));

    const exif = await extractPhotoExif(item.file);
    if (!mountedRef.current) return;

    if (!exif.hasGps || exif.latitude === null || exif.longitude === null) {
      updatePhoto(item.id, (cur) => ({
        ...cur,
        exif,
        status: "no-gps",
        dateUsed: exif.dateTaken,
        coordSource: null,
        coords: null,
      }));
      return;
    }

    const coords = {
      latitude: exif.latitude,
      longitude: exif.longitude,
      altitude: exif.altitude,
    };

    let address = null;
    if (activeOptions.showAddress) {
      updatePhoto(item.id, (cur) => ({
        ...cur,
        exif,
        coords,
        coordSource: "exif",
        dateUsed: exif.dateTaken,
        status: "geocoding",
      }));
      address = await reverseGeocode(coords.latitude, coords.longitude);
      if (!mountedRef.current) return;
    }

    updatePhoto(item.id, (cur) => ({
      ...cur,
      exif,
      coords,
      coordSource: "exif",
      dateUsed: exif.dateTaken,
      address,
      status: "stamping",
    }));

    try {
      const result = await stampPhoto({
        file: item.file,
        coords,
        coordSource: "exif",
        dateTaken: exif.dateTaken,
        address,
        camera: { make: exif.cameraMake, model: exif.cameraModel },
        options: activeOptions,
      });

      const nextUrl = URL.createObjectURL(result.blob);
      if (!mountedRef.current) {
        URL.revokeObjectURL(nextUrl);
        return;
      }

      updatePhoto(item.id, (cur) => {
        if (cur.stampedPreviewUrl) {
          URL.revokeObjectURL(cur.stampedPreviewUrl);
        }
        return {
          ...cur,
          status: "ready",
          stampedPreviewUrl: nextUrl,
          stampedBlob: result.blob,
          stampedSize: result.sizeBytes,
          exifPreserved: result.exifPreserved,
        };
      });
    } catch (error) {
      updatePhoto(item.id, (cur) => ({
        ...cur,
        status: "error",
        errorMessage:
          error instanceof Error
            ? error.message
            : "Could not stamp this image.",
      }));
    }
  }

  async function handleFilesAdded(fileList: FileList | null): Promise<void> {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);

    const accepted: File[] = [];
    let skipped = 0;

    for (let i = 0; i < fileList.length; i += 1) {
      const file = fileList[i];
      if (isAcceptedImage(file)) {
        accepted.push(file);
      } else {
        skipped += 1;
      }
    }

    if (skipped > 0) {
      setUploadError(
        `Skipped ${skipped} unsupported file${skipped > 1 ? "s" : ""}. Please choose JPG, PNG, WebP, or HEIC images.`
      );
    }

    if (accepted.length === 0) return;

    const newItems: PhotoItem[] = accepted.map((file, idx) => ({
      id: createPhotoId(file, idx),
      file,
      name: file.name,
      originalSize: file.size,
      status: "reading",
      errorMessage: null,
      exif: null,
      coordSource: null,
      coords: null,
      dateUsed: null,
      address: null,
      originalPreviewUrl: URL.createObjectURL(file),
      stampedPreviewUrl: null,
      stampedBlob: null,
      stampedSize: null,
      exifPreserved: false,
    }));

    setPhotos((prev) => [...prev, ...newItems]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    // Process sequentially to protect memory on older office laptops & phones.
    for (const item of newItems) {
      if (!mountedRef.current) return;
      if (removedIdsRef.current.has(item.id)) continue;
      await processSinglePhoto(item, optionsRef.current);
    }
  }

  // Re-stamp ready photos sequentially when stamp options change.
  useEffect(() => {
    if (!optionsInitializedRef.current) {
      optionsInitializedRef.current = true;
      return;
    }

    const targets = photosRef.current.filter(
      (item) => item.coords !== null && item.coordSource !== null
    );
    if (targets.length === 0) return;

    const runId = restampRunRef.current + 1;
    restampRunRef.current = runId;

    const timer = setTimeout(async () => {
      for (const snapshot of targets) {
        if (!mountedRef.current || restampRunRef.current !== runId) return;
        const current = photosRef.current.find((p) => p.id === snapshot.id);
        if (!current || !current.coords || !current.coordSource) continue;

        let address = current.address;
        if (options.showAddress && !address) {
          updatePhoto(current.id, (cur) => ({ ...cur, status: "geocoding" }));
          address = await reverseGeocode(
            current.coords.latitude,
            current.coords.longitude
          );
          if (!mountedRef.current || restampRunRef.current !== runId) return;
        }

        updatePhoto(current.id, (cur) => ({
          ...cur,
          address,
          status: "stamping",
          errorMessage: null,
        }));

        try {
          const result = await stampPhoto({
            file: current.file,
            coords: current.coords,
            coordSource: current.coordSource,
            dateTaken: current.dateUsed,
            address,
            camera: {
              make: current.exif?.cameraMake,
              model: current.exif?.cameraModel,
            },
            options,
          });

          if (!mountedRef.current || restampRunRef.current !== runId) return;

          const nextUrl = URL.createObjectURL(result.blob);
          updatePhoto(current.id, (cur) => {
            if (cur.stampedPreviewUrl) {
              URL.revokeObjectURL(cur.stampedPreviewUrl);
            }
            return {
              ...cur,
              address,
              status: "ready",
              stampedPreviewUrl: nextUrl,
              stampedBlob: result.blob,
              stampedSize: result.sizeBytes,
              exifPreserved: result.exifPreserved,
            };
          });
        } catch (error) {
          if (!mountedRef.current || restampRunRef.current !== runId) return;
          updatePhoto(current.id, (cur) => ({
            ...cur,
            status: "error",
            errorMessage:
              error instanceof Error
                ? error.message
                : "Could not re-stamp this image.",
          }));
        }
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [options]);

  async function handleApplyManualCoords(id: string): Promise<void> {
    const draft = manualInputs[id] || { lat: "", lng: "", error: null };
    const lat = Number.parseFloat(draft.lat.trim());
    const lng = Number.parseFloat(draft.lng.trim());

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      setManualInputs((prev) => ({
        ...prev,
        [id]: {
          ...draft,
          error: "Enter valid latitude (-90 to 90) and longitude (-180 to 180).",
        },
      }));
      return;
    }

    setManualInputs((prev) => ({
      ...prev,
      [id]: { ...draft, error: null },
    }));

    const target = photosRef.current.find((p) => p.id === id);
    if (!target) return;

    const coords = {
      latitude: lat,
      longitude: lng,
      altitude: target.exif?.altitude ?? null,
    };

    let address = null;
    if (optionsRef.current.showAddress) {
      updatePhoto(id, (cur) => ({
        ...cur,
        coords,
        coordSource: "manual",
        status: "geocoding",
        errorMessage: null,
      }));
      address = await reverseGeocode(lat, lng);
    }

    updatePhoto(id, (cur) => ({
      ...cur,
      coords,
      coordSource: "manual",
      address,
      status: "stamping",
      errorMessage: null,
    }));

    try {
      const result = await stampPhoto({
        file: target.file,
        coords,
        coordSource: "manual",
        dateTaken: target.dateUsed,
        address,
        camera: {
          make: target.exif?.cameraMake,
          model: target.exif?.cameraModel,
        },
        options: optionsRef.current,
      });
      const nextUrl = URL.createObjectURL(result.blob);
      updatePhoto(id, (cur) => {
        if (cur.stampedPreviewUrl) {
          URL.revokeObjectURL(cur.stampedPreviewUrl);
        }
        return {
          ...cur,
          status: "ready",
          stampedPreviewUrl: nextUrl,
          stampedBlob: result.blob,
          stampedSize: result.sizeBytes,
          exifPreserved: result.exifPreserved,
        };
      });
      setManualOpenIds((prev) => ({ ...prev, [id]: false }));
    } catch (error) {
      updatePhoto(id, (cur) => ({
        ...cur,
        status: "error",
        errorMessage:
          error instanceof Error
            ? error.message
            : "Could not stamp this image.",
      }));
    }
  }

  function handleRemovePhoto(id: string): void {
    removedIdsRef.current.add(id);
    const target = photosRef.current.find((p) => p.id === id);
    if (target) {
      if (target.originalPreviewUrl) URL.revokeObjectURL(target.originalPreviewUrl);
      if (target.stampedPreviewUrl) URL.revokeObjectURL(target.stampedPreviewUrl);
    }
    if (lightboxId === id) setLightboxId(null);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }

  function handleClearAll(): void {
    for (const item of photosRef.current) {
      removedIdsRef.current.add(item.id);
      if (item.originalPreviewUrl) URL.revokeObjectURL(item.originalPreviewUrl);
      if (item.stampedPreviewUrl) URL.revokeObjectURL(item.stampedPreviewUrl);
    }
    setLightboxId(null);
    setUploadError(null);
    setPhotos([]);
  }

  function triggerBlobDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function handleDownloadOne(item: PhotoItem): void {
    if (!item.stampedBlob) return;
    triggerBlobDownload(item.stampedBlob, buildStampedFilename(item.name));
  }

  async function handleDownloadAllZip(): Promise<void> {
    const readyItems = photos.filter((p) => p.status === "ready" && p.stampedBlob);
    if (readyItems.length === 0) return;

    setIsZipping(true);
    try {
      const zip = new JSZip();
      const usedNames = new Map<string, number>();

      for (const item of readyItems) {
        if (!item.stampedBlob) continue;
        const baseName = buildStampedFilename(item.name);
        const count = usedNames.get(baseName) || 0;
        usedNames.set(baseName, count + 1);
        const finalName =
          count === 0
            ? baseName
            : baseName.replace(/\.jpg$/, `_${count + 1}.jpg`);
        zip.file(finalName, item.stampedBlob);
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const dateStr = new Date().toISOString().slice(0, 10);
      triggerBlobDownload(zipBlob, `photogeostamp-${dateStr}.zip`);
    } finally {
      setIsZipping(false);
    }
  }

  const readyCount = photos.filter((p) => p.status === "ready").length;
  const noGpsCount = photos.filter((p) => p.status === "no-gps").length;
  const processingCount = photos.filter(
    (p) =>
      p.status === "reading" ||
      p.status === "geocoding" ||
      p.status === "stamping"
  ).length;
  const settledCount = photos.length - processingCount;

  return (
    <section aria-label="Photo Geo Stamp Tool" className="w-full space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
        onChange={(event) => handleFilesAdded(event.target.files)}
        className="sr-only"
        aria-label="Choose photos to geo stamp"
      />

      {/* Upload Dropzone */}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          handleFilesAdded(event.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors sm:p-10 ${
          isDragging
            ? "border-blue-700 bg-blue-50"
            : "border-slate-300 bg-slate-50/70 hover:border-blue-600 hover:bg-blue-50/30"
        }`}
      >
        <div className="mx-auto flex max-w-xl flex-col items-center gap-3">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-blue-200 bg-white text-blue-700 shadow-xs">
            <Upload className="h-7 w-7" aria-hidden="true" />
          </span>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-7 text-lg font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
            Select Photos (1 or Multiple)
          </button>

          <p className="text-base text-slate-700">
            or drag and drop photos right into this box
          </p>
          <p className="text-sm text-slate-600">
            JPG, PNG, WebP, or iPhone HEIC · Uses each photo&apos;s own saved GPS
            · Photos never leave your device
          </p>
        </div>
      </div>

      {uploadError && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-base text-amber-900"
        >
          {uploadError}
        </div>
      )}

      {/* Clean Settings Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Stamp Style */}
          <fieldset className="lg:col-span-5">
            <legend className="text-sm font-semibold text-slate-900">
              Stamp Style
            </legend>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {STYLE_CHOICES.map((choice) => {
                const selected = options.style === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setOptions((prev) => ({ ...prev, style: choice.id }))
                    }
                    className={`min-h-[48px] rounded-lg border px-3 py-2 text-left transition-colors ${
                      selected
                        ? "border-blue-700 bg-blue-50 text-blue-900"
                        : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <span className="block text-sm font-semibold">
                      {choice.label}
                    </span>
                    <span className="block text-xs text-slate-600">
                      {choice.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Position & Format */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-3">
            <fieldset>
              <legend className="text-sm font-semibold text-slate-900">
                Position
              </legend>
              <div className="mt-2 flex gap-2">
                {(["bottom", "top"] as StampPosition[]).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    aria-pressed={options.position === pos}
                    onClick={() =>
                      setOptions((prev) => ({ ...prev, position: pos }))
                    }
                    className={`min-h-[44px] flex-1 rounded-lg border px-2 text-sm font-medium capitalize transition-colors ${
                      options.position === pos
                        ? "border-blue-700 bg-blue-50 text-blue-900"
                        : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-slate-900">
                Coordinates
              </legend>
              <div className="mt-2 flex gap-2">
                {(
                  [
                    { id: "decimal", label: "Dec" },
                    { id: "dms", label: "DMS" },
                  ] as Array<{ id: CoordFormat; label: string }>
                ).map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    aria-pressed={options.coordFormat === fmt.id}
                    onClick={() =>
                      setOptions((prev) => ({ ...prev, coordFormat: fmt.id }))
                    }
                    className={`min-h-[44px] flex-1 rounded-lg border px-2 text-sm font-medium transition-colors ${
                      options.coordFormat === fmt.id
                        ? "border-blue-700 bg-blue-50 text-blue-900"
                        : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          {/* Optional Property / Site Label */}
          <div className="lg:col-span-4">
            <label
              htmlFor="custom-site-label"
              className="block text-sm font-semibold text-slate-900"
            >
              Property / Site Label (Optional)
            </label>
            <input
              id="custom-site-label"
              type="text"
              maxLength={80}
              value={options.customLabel}
              onChange={(event) =>
                setOptions((prev) => ({
                  ...prev,
                  customLabel: event.target.value,
                }))
              }
              placeholder="e.g., Plot 42, Sector 14"
              className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
            />
          </div>
        </div>

        {/* Toggle Checkboxes */}
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-200 pt-4">
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2.5 text-base text-slate-800">
            <input
              type="checkbox"
              checked={options.showAddress}
              onChange={(event) =>
                setOptions((prev) => ({
                  ...prev,
                  showAddress: event.target.checked,
                }))
              }
              className="h-5 w-5 rounded border-slate-300 accent-blue-700"
            />
            Show Address
          </label>

          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2.5 text-base text-slate-800">
            <input
              type="checkbox"
              checked={options.showMap}
              onChange={(event) =>
                setOptions((prev) => ({
                  ...prev,
                  showMap: event.target.checked,
                }))
              }
              className="h-5 w-5 rounded border-slate-300 accent-blue-700"
            />
            Show Mini-Map
          </label>

          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2.5 text-base text-slate-800">
            <input
              type="checkbox"
              checked={options.showDateTime}
              onChange={(event) =>
                setOptions((prev) => ({
                  ...prev,
                  showDateTime: event.target.checked,
                }))
              }
              className="h-5 w-5 rounded border-slate-300 accent-blue-700"
            />
            Show Date &amp; Time
          </label>

          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2.5 text-base font-medium text-slate-900">
            <input
              type="checkbox"
              checked={options.portalCompactMode}
              onChange={(event) =>
                setOptions((prev) => ({
                  ...prev,
                  portalCompactMode: event.target.checked,
                }))
              }
              className="h-5 w-5 rounded border-slate-300 accent-blue-700"
            />
            Under 500 KB (For Govt / e-Stamp Portals)
          </label>
        </div>
      </div>

      {/* Batch Action & Summary Bar */}
      {photos.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-base font-semibold text-slate-900">
                {photos.length} photo{photos.length === 1 ? "" : "s"} loaded
                {" · "}
                <span className="text-emerald-800">{readyCount} ready</span>
                {noGpsCount > 0 && (
                  <>
                    {" · "}
                    <span className="text-amber-800">
                      {noGpsCount} missing GPS
                    </span>
                  </>
                )}
              </p>
              {processingCount > 0 && (
                <div className="flex items-center gap-3">
                  <progress
                    value={settledCount}
                    max={photos.length}
                    aria-label="Photo stamping progress"
                    className="h-2.5 w-48 overflow-hidden rounded-full accent-blue-700"
                  />
                  <span className="text-sm text-slate-600">
                    Processing {settledCount + 1} of {photos.length}…
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {readyCount >= 2 && (
                <button
                  type="button"
                  disabled={isZipping}
                  onClick={handleDownloadAllZip}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 text-base font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {isZipping ? (
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Archive className="h-5 w-5" aria-hidden="true" />
                  )}
                  Download All as ZIP ({readyCount})
                </button>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-base font-medium text-slate-800 hover:bg-slate-100"
              >
                <Plus className="h-5 w-5" aria-hidden="true" />
                Add More
              </button>

              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-base font-medium text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-800"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {photos.map((item) => {
            const previewSrc = item.stampedPreviewUrl || item.originalPreviewUrl;
            const manualOpen = Boolean(manualOpenIds[item.id]);
            const draft = manualInputs[item.id] || {
              lat: "",
              lng: "",
              error: null,
            };

            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="relative aspect-[4/3] w-full bg-slate-100">
                  {previewSrc && (
                    <button
                      type="button"
                      onClick={() => setLightboxId(item.id)}
                      aria-label={`Preview ${item.name} fullscreen`}
                      className="group relative block h-full w-full cursor-zoom-in"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewSrc}
                        alt={
                          item.status === "ready"
                            ? `Geo-stamped preview of ${item.name}`
                            : `Original preview of ${item.name}`
                        }
                        className="h-full w-full object-contain"
                      />
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-slate-900/75 px-2.5 py-1.5 text-xs font-medium text-white opacity-90 transition-opacity group-hover:opacity-100">
                        <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                        Zoom
                      </span>
                    </button>
                  )}

                  {(item.status === "reading" ||
                    item.status === "geocoding" ||
                    item.status === "stamping") && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/80 text-slate-900">
                      <Loader2
                        className="h-7 w-7 animate-spin text-blue-700"
                        aria-hidden="true"
                      />
                      <p className="text-base font-medium">
                        {item.status === "reading" && "Reading photo GPS…"}
                        {item.status === "geocoding" && "Finding address…"}
                        {item.status === "stamping" && "Drawing geo stamp…"}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="truncate text-base font-semibold text-slate-900">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Status Badges */}
                  {item.status === "ready" && item.coords && (
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 ${
                          item.coordSource === "exif"
                            ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                            : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.coordSource === "exif"
                          ? "GPS from Photo EXIF"
                          : "Manual Coordinates"}
                      </span>

                      {item.exifPreserved && (
                        <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-blue-800 ring-1 ring-blue-200">
                          EXIF Preserved
                        </span>
                      )}

                      {item.stampedSize !== null && (
                        <span
                          className={`inline-flex items-center rounded-md px-2.5 py-1 ring-1 ${
                            options.portalCompactMode &&
                            item.stampedSize > 500 * 1024
                              ? "bg-amber-50 text-amber-800 ring-amber-200"
                              : "bg-slate-100 text-slate-700 ring-slate-200"
                          }`}
                        >
                          {formatFileSize(item.stampedSize)}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Details when coordinates exist */}
                  {item.coords && (
                    <div className="space-y-1 text-sm text-slate-700">
                      <p className="flex items-start gap-1.5 font-mono text-slate-900">
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-blue-700"
                          aria-hidden="true"
                        />
                        <span>
                          {formatCoordinates(
                            item.coords.latitude,
                            item.coords.longitude,
                            options.coordFormat
                          )}
                        </span>
                      </p>
                      {item.address?.shortPlace && (
                        <p className="text-slate-600">{item.address.shortPlace}</p>
                      )}
                      {item.dateUsed && (
                        <p className="text-slate-600">
                          Taken: {formatDateTimeIST(item.dateUsed)}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Missing GPS State */}
                  {item.status === "no-gps" && (
                    <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-950">
                      <div className="flex items-start gap-2">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-semibold">
                            No GPS location found in this photo
                          </p>
                          <p className="mt-1 text-amber-900">
                            WhatsApp removes GPS when sent as a normal image.
                            Ask for the original file via Document mode or
                            Google Drive.{" "}
                            <Link
                              href="/guides/whatsapp-removes-gps-location"
                              className="font-semibold underline hover:text-amber-700"
                            >
                              Read quick guide
                            </Link>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setManualOpenIds((prev) => ({
                            ...prev,
                            [item.id]: !prev[item.id],
                          }))
                        }
                        className="inline-flex min-h-[40px] items-center rounded-lg border border-amber-300 bg-white px-3 text-sm font-semibold text-amber-900 hover:bg-amber-100"
                      >
                        {manualOpen
                          ? "Hide manual coordinates"
                          : "Enter coordinates manually"}
                      </button>

                      {manualOpen && (
                        <div className="space-y-2.5 border-t border-amber-200 pt-3">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label
                                htmlFor={`lat-${item.id}`}
                                className="block text-xs font-semibold text-slate-800"
                              >
                                Latitude
                              </label>
                              <input
                                id={`lat-${item.id}`}
                                type="text"
                                inputMode="decimal"
                                value={draft.lat}
                                onChange={(e) =>
                                  setManualInputs((prev) => ({
                                    ...prev,
                                    [item.id]: {
                                      ...draft,
                                      lat: e.target.value,
                                      error: null,
                                    },
                                  }))
                                }
                                placeholder="28.613939"
                                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`lng-${item.id}`}
                                className="block text-xs font-semibold text-slate-800"
                              >
                                Longitude
                              </label>
                              <input
                                id={`lng-${item.id}`}
                                type="text"
                                inputMode="decimal"
                                value={draft.lng}
                                onChange={(e) =>
                                  setManualInputs((prev) => ({
                                    ...prev,
                                    [item.id]: {
                                      ...draft,
                                      lng: e.target.value,
                                      error: null,
                                    },
                                  }))
                                }
                                placeholder="77.209021"
                                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900"
                              />
                            </div>
                          </div>
                          {draft.error && (
                            <p className="text-xs font-medium text-red-700">
                              {draft.error}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={() => handleApplyManualCoords(item.id)}
                            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
                          >
                            Apply &amp; Stamp (Labeled Manual)
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {item.status === "error" && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-900"
                    >
                      {item.errorMessage || "Failed to process this photo."}
                    </div>
                  )}

                  {item.status === "ready" && (
                    <div className="mt-auto pt-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadOne(item)}
                        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 text-base font-semibold text-white hover:bg-blue-800"
                      >
                        <Download className="h-5 w-5" aria-hidden="true" />
                        Download Stamped JPG
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Fullscreen Preview Lightbox (Native <dialog>) */}
      <dialog
        ref={lightboxRef}
        onClose={() => setLightboxId(null)}
        onClick={(event) => {
          if (event.target === lightboxRef.current) {
            setLightboxId(null);
          }
        }}
        aria-label={lightboxPhoto ? `Preview of ${lightboxPhoto.name}` : "Preview"}
        className="m-auto max-h-[92vh] w-[calc(100%-2rem)] max-w-5xl rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/70"
      >
        {lightboxPhoto && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3">
              <p className="truncate text-base font-semibold text-slate-900">
                {lightboxPhoto.name}
              </p>
              <div className="flex items-center gap-2">
                {lightboxPhoto.status === "ready" && (
                  <button
                    type="button"
                    onClick={() => handleDownloadOne(lightboxPhoto)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxId(null)}
                  aria-label="Close fullscreen preview"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="flex max-h-[80vh] items-center justify-center overflow-auto bg-slate-100 p-4">
              {(lightboxPhoto.stampedPreviewUrl ||
                lightboxPhoto.originalPreviewUrl) && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={
                    lightboxPhoto.stampedPreviewUrl ||
                    lightboxPhoto.originalPreviewUrl ||
                    ""
                  }
                  alt={lightboxPhoto.name}
                  className="max-h-[75vh] w-auto rounded-lg object-contain"
                />
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
