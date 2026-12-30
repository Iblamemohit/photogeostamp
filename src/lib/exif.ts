import exifr from "exifr";
import piexif from "piexifjs";
import type { CoordFormat, Coordinates, ExtractedExif } from "./types";

function toFiniteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function toValidDate(value: unknown): Date | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  if (typeof value === "string" && value.trim().length > 0) {
    // Handle EXIF format "YYYY:MM:DD HH:MM:SS"
    const normalized = value
      .trim()
      .replace(/^(\d{4}):(\d{2}):(\d{2})/, "$1-$2-$3");
    const parsed = new Date(normalized);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return null;
}

function toCleanString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.replace(/\0/g, "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isValidLatLng(lat: number | null, lng: number | null): boolean {
  if (lat === null || lng === null) return false;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return false;
  if (lat === 0 && lng === 0) return false;
  return true;
}

export async function extractPhotoExif(file: File): Promise<ExtractedExif> {
  let latitude: number | null = null;
  let longitude: number | null = null;
  let altitude: number | null = null;
  let dateTaken: Date | null = null;
  let cameraMake: string | null = null;
  let cameraModel: string | null = null;
  let rawOrientation: number | null = null;

  try {
    const parsed = (await exifr.parse(file, {
      gps: true,
      tiff: true,
      exif: true,
    })) as Record<string, unknown> | undefined;

    if (parsed) {
      latitude = toFiniteNumber(parsed.latitude);
      longitude = toFiniteNumber(parsed.longitude);
      altitude = toFiniteNumber(parsed.GPSAltitude);
      dateTaken =
        toValidDate(parsed.DateTimeOriginal) ||
        toValidDate(parsed.CreateDate) ||
        toValidDate(parsed.ModifyDate);
      cameraMake = toCleanString(parsed.Make);
      cameraModel = toCleanString(parsed.Model);
      rawOrientation = toFiniteNumber(parsed.Orientation);
    }
  } catch {
    // Fallback below attempts GPS-only read before giving up.
  }

  if (!isValidLatLng(latitude, longitude)) {
    try {
      const gpsOnly = await exifr.gps(file);
      if (gpsOnly) {
        latitude = toFiniteNumber(gpsOnly.latitude);
        longitude = toFiniteNumber(gpsOnly.longitude);
      }
    } catch {
      latitude = null;
      longitude = null;
    }
  }

  const hasGps = isValidLatLng(latitude, longitude);

  return {
    hasGps,
    latitude: hasGps ? latitude : null,
    longitude: hasGps ? longitude : null,
    altitude,
    dateTaken,
    cameraMake,
    cameraModel,
    rawOrientation,
  };
}

function decimalToDmsParts(decimal: number): {
  deg: number;
  min: number;
  sec: number;
} {
  const abs = Math.abs(decimal);
  const deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = (minFloat - min) * 60;
  return { deg, min, sec };
}

export function formatCoordinates(
  lat: number,
  lng: number,
  format: CoordFormat
): string {
  if (format === "dms") {
    const latParts = decimalToDmsParts(lat);
    const lngParts = decimalToDmsParts(lng);
    const latRef = lat >= 0 ? "N" : "S";
    const lngRef = lng >= 0 ? "E" : "W";
    return `${latParts.deg}°${latParts.min}'${latParts.sec.toFixed(1)}"${latRef}, ${lngParts.deg}°${lngParts.min}'${lngParts.sec.toFixed(1)}"${lngRef}`;
  }
  return `Lat ${lat.toFixed(6)}°, Long ${lng.toFixed(6)}°`;
}

export function formatDateTimeIST(date: Date): string {
  const formatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const formatted = formatter.format(date).replace(/\b(am|pm)\b/i, (m) =>
    m.toUpperCase()
  );
  return `${formatted} GMT+05:30`;
}

export function formatExifDateTime(date: Date): string {
  const pad = (n: number): string => String(n).padStart(2, "0");
  return `${date.getFullYear()}:${pad(date.getMonth() + 1)}:${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function decimalToExifRationals(
  decimal: number
): [[number, number], [number, number], [number, number]] {
  const abs = Math.abs(decimal);
  let deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  let min = Math.floor(minFloat);
  let secScaled = Math.round((minFloat - min) * 60 * 10000);

  if (secScaled >= 600000) {
    secScaled = 0;
    min += 1;
  }
  if (min >= 60) {
    min = 0;
    deg += 1;
  }

  return [
    [deg, 1],
    [min, 1],
    [secScaled, 10000],
  ];
}

export interface ReinjectExifResult {
  dataUrl: string;
  exifPreserved: boolean;
}

export function reinjectExifIntoJpeg(
  jpegDataUrl: string,
  coords: Coordinates,
  dateTaken: Date | null,
  camera?: { make?: string | null; model?: string | null }
): ReinjectExifResult {
  try {
    const zeroth: Record<number, string | number | number[]> = {
      // Canvas already applies EXIF orientation into the pixel buffer.
      [piexif.ImageIFD.Orientation]: 1,
      [piexif.ImageIFD.Software]: "Photo Geo Stamp",
    };

    if (camera?.make) {
      zeroth[piexif.ImageIFD.Make] = camera.make;
    }
    if (camera?.model) {
      zeroth[piexif.ImageIFD.Model] = camera.model;
    }

    const exif: Record<number, string> = {};
    if (dateTaken && !Number.isNaN(dateTaken.getTime())) {
      const exifDate = formatExifDateTime(dateTaken);
      zeroth[piexif.ImageIFD.DateTime] = exifDate;
      exif[piexif.ExifIFD.DateTimeOriginal] = exifDate;
      exif[piexif.ExifIFD.DateTimeDigitized] = exifDate;
    }

    const gps: Record<
      number,
      string | number | number[] | [number, number] | [number, number][]
    > = {
      [piexif.GPSIFD.GPSVersionID]: [2, 3, 0, 0],
      [piexif.GPSIFD.GPSLatitudeRef]: coords.latitude >= 0 ? "N" : "S",
      [piexif.GPSIFD.GPSLatitude]: decimalToExifRationals(coords.latitude),
      [piexif.GPSIFD.GPSLongitudeRef]: coords.longitude >= 0 ? "E" : "W",
      [piexif.GPSIFD.GPSLongitude]: decimalToExifRationals(coords.longitude),
    };

    if (
      typeof coords.altitude === "number" &&
      Number.isFinite(coords.altitude)
    ) {
      gps[piexif.GPSIFD.GPSAltitudeRef] = coords.altitude < 0 ? 1 : 0;
      gps[piexif.GPSIFD.GPSAltitude] = [
        Math.round(Math.abs(coords.altitude) * 100),
        100,
      ];
    }

    const exifBytes = piexif.dump({
      "0th": zeroth,
      Exif: exif,
      GPS: gps,
    });

    const output = piexif.insert(exifBytes, jpegDataUrl);
    return { dataUrl: output, exifPreserved: true };
  } catch {
    return { dataUrl: jpegDataUrl, exifPreserved: false };
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
