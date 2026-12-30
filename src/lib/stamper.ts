import {
  formatCoordinates,
  formatDateTimeIST,
  reinjectExifIntoJpeg,
} from "./exif";
import { renderMapThumbnail } from "./mapTile";
import type {
  AddressResult,
  CoordSource,
  Coordinates,
  StampOptions,
} from "./types";

const MAX_NORMAL_SIDE = 2560;
const MAX_PORTAL_SIDE = 1600;
const MAX_PORTAL_FALLBACK_SIDE = 1280;
const PORTAL_TARGET_BYTES = 490 * 1024;
const PORTAL_QUALITIES = [0.85, 0.72, 0.6, 0.48, 0.38];

export interface StampInput {
  file: File;
  coords: Coordinates;
  coordSource: CoordSource;
  dateTaken: Date | null;
  address: AddressResult | null;
  camera?: { make?: string | null; model?: string | null };
  options: StampOptions;
}

export interface StampOutput {
  blob: Blob;
  dataUrl: string;
  sizeBytes: number;
  exifPreserved: boolean;
}

export function isHeicFile(file: File): boolean {
  const lowerName = file.name.toLowerCase();
  const lowerType = file.type.toLowerCase();
  return (
    lowerType === "image/heic" ||
    lowerType === "image/heif" ||
    lowerName.endsWith(".heic") ||
    lowerName.endsWith(".heif")
  );
}

export async function normalizeImageBlob(file: File): Promise<Blob> {
  if (!isHeicFile(file)) {
    return file;
  }
  const heic2anyModule = await import("heic2any");
  const heic2any = heic2anyModule.default;
  const converted = await heic2any({
    blob: file,
    toType: "image/jpeg",
    quality: 0.92,
  });
  return Array.isArray(converted) ? converted[0] : converted;
}

interface LoadedDrawable {
  source: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
  cleanup: () => void;
}

async function loadImageDrawable(blob: Blob): Promise<LoadedDrawable> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(blob, {
        imageOrientation: "from-image",
      });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall through to HTMLImageElement fallback.
    }
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not decode image file."));
    };
    img.src = objectUrl;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        let rest = words.slice(i).join(" ");
        while (
          rest.length > 3 &&
          ctx.measureText(`${rest}…`).width > maxWidth
        ) {
          rest = rest.slice(0, -1).trimEnd();
        }
        lines.push(
          ctx.measureText(rest).width <= maxWidth ? rest : `${rest}…`
        );
        return lines;
      }
      current = words[i];
    }
  }

  lines.push(current);
  return lines;
}

function drawStampOverlay(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  input: StampInput,
  mapCanvas: HTMLCanvasElement | null
): void {
  const { coords, coordSource, dateTaken, address, options } = input;
  const scale = Math.max(0.55, Math.min(2.2, canvasWidth / 1200));

  const coordText = formatCoordinates(
    coords.latitude,
    coords.longitude,
    options.coordFormat
  );
  const altText =
    options.showAltitude &&
    typeof coords.altitude === "number" &&
    Number.isFinite(coords.altitude)
      ? `  ·  Alt ${coords.altitude.toFixed(1)} m`
      : "";
  const fullCoordLine = `${coordText}${altText}`;
  const dateText =
    options.showDateTime && dateTaken ? formatDateTimeIST(dateTaken) : "";
  const customLabel = options.customLabel.trim();
  const badgeText = coordSource === "exif" ? "EXIF GPS" : "MANUAL COORDS";

  const sansFont = `"Inter", "Segoe UI", system-ui, -apple-system, sans-serif`;
  const monoFont = `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;

  if (options.style === "simple-bar") {
    const padX = Math.round(24 * scale);
    const padY = Math.round(14 * scale);
    const mainFontSize = Math.round(22 * scale);
    const subFontSize = Math.round(17 * scale);
    const lines: Array<{ text: string; font: string; size: number; color: string }> = [];

    if (customLabel) {
      lines.push({
        text: customLabel,
        font: `700 ${Math.round(20 * scale)}px ${sansFont}`,
        size: Math.round(20 * scale),
        color: "#ffffff",
      });
    }

    lines.push({
      text: `${fullCoordLine}   [${badgeText}]`,
      font: `600 ${mainFontSize}px ${monoFont}`,
      size: mainFontSize,
      color: "#f8fafc",
    });

    const metaParts: string[] = [];
    if (options.showAddress && address?.shortPlace) {
      metaParts.push(address.shortPlace);
    }
    if (dateText) {
      metaParts.push(dateText);
    }
    if (metaParts.length > 0) {
      lines.push({
        text: metaParts.join("  •  "),
        font: `400 ${subFontSize}px ${sansFont}`,
        size: subFontSize,
        color: "#cbd5e1",
      });
    }

    const lineGap = Math.round(6 * scale);
    const contentHeight =
      lines.reduce((sum, l) => sum + l.size * 1.25, 0) +
      lineGap * Math.max(0, lines.length - 1);
    const barHeight = Math.round(contentHeight + padY * 2);
    const barY = options.position === "top" ? 0 : canvasHeight - barHeight;

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
    ctx.fillRect(0, barY, canvasWidth, barHeight);

    let cursorY = barY + padY;
    ctx.textBaseline = "top";
    for (const line of lines) {
      ctx.font = line.font;
      ctx.fillStyle = line.color;
      const clamped = wrapTextLines(ctx, line.text, canvasWidth - padX * 2, 1);
      ctx.fillText(clamped[0] || "", padX, cursorY);
      cursorY += line.size * 1.25 + lineGap;
    }
    ctx.restore();
    return;
  }

  // Card styles: "official-dark" and "clean-white"
  const isLight = options.style === "clean-white";
  const margin = Math.round(24 * scale);
  const pad = Math.round(20 * scale);
  const radius = Math.round(16 * scale);
  const cardWidth = canvasWidth - margin * 2;
  const hasMap = options.showMap && mapCanvas !== null;
  const mapDisplaySize = hasMap
    ? Math.round(Math.min(180 * scale, cardWidth * 0.28))
    : 0;
  const mapGap = hasMap ? Math.round(20 * scale) : 0;
  const textMaxWidth = cardWidth - pad * 2 - mapDisplaySize - mapGap;

  const badgeFontSize = Math.round(14 * scale);
  const labelFontSize = Math.round(20 * scale);
  const titleFontSize = Math.round(27 * scale);
  const addrFontSize = Math.round(19 * scale);
  const coordFontSize = Math.round(20 * scale);
  const dateFontSize = Math.round(18 * scale);

  const primaryText = isLight ? "#0f172a" : "#ffffff";
  const secondaryText = isLight ? "#334155" : "#e2e8f0";
  const mutedText = isLight ? "#475569" : "#cbd5e1";

  const lineGap = Math.round(6 * scale);

  // Measure lines first so card height fits snugly without clipping.
  ctx.save();
  ctx.textBaseline = "top";

  ctx.font = `700 ${titleFontSize}px ${sansFont}`;
  const titleStr =
    options.showAddress && address?.shortPlace
      ? address.shortPlace
      : customLabel || "Location Stamp";
  const titleLines = wrapTextLines(ctx, titleStr, textMaxWidth, 2);

  let addressLines: string[] = [];
  if (options.showAddress && address?.fullAddress) {
    ctx.font = `400 ${addrFontSize}px ${sansFont}`;
    addressLines = wrapTextLines(ctx, address.fullAddress, textMaxWidth, 2);
  }

  const labelLines =
    customLabel && options.showAddress && address?.shortPlace
      ? wrapTextLines(ctx, customLabel, textMaxWidth, 1)
      : [];

  let textHeight = 0;
  // Top badge row
  textHeight += Math.round(badgeFontSize * 1.9) + lineGap;
  if (labelLines.length > 0) {
    textHeight += labelFontSize * 1.25 * labelLines.length + lineGap;
  }
  textHeight += titleFontSize * 1.2 * titleLines.length + lineGap;
  if (addressLines.length > 0) {
    textHeight += addrFontSize * 1.28 * addressLines.length + lineGap;
  }
  textHeight += coordFontSize * 1.28;
  if (dateText) {
    textHeight += lineGap + dateFontSize * 1.25;
  }

  const innerHeight = Math.max(textHeight, mapDisplaySize);
  const cardHeight = Math.round(innerHeight + pad * 2);
  const cardX = margin;
  const cardY =
    options.position === "top" ? margin : canvasHeight - cardHeight - margin;

  // Card background
  drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, radius);
  ctx.fillStyle = isLight
    ? "rgba(255, 255, 255, 0.94)"
    : "rgba(15, 23, 42, 0.84)";
  ctx.fill();
  ctx.lineWidth = Math.max(1, Math.round(1.5 * scale));
  ctx.strokeStyle = isLight
    ? "rgba(15, 23, 42, 0.16)"
    : "rgba(255, 255, 255, 0.16)";
  ctx.stroke();

  // Optional map thumbnail on the left
  if (hasMap && mapCanvas) {
    const mapX = cardX + pad;
    const mapY = cardY + Math.round((cardHeight - mapDisplaySize) / 2);
    ctx.save();
    drawRoundedRect(
      ctx,
      mapX,
      mapY,
      mapDisplaySize,
      mapDisplaySize,
      Math.round(10 * scale)
    );
    ctx.clip();
    ctx.drawImage(mapCanvas, mapX, mapY, mapDisplaySize, mapDisplaySize);
    ctx.restore();

    drawRoundedRect(
      ctx,
      mapX,
      mapY,
      mapDisplaySize,
      mapDisplaySize,
      Math.round(10 * scale)
    );
    ctx.lineWidth = Math.max(1, Math.round(1.5 * scale));
    ctx.strokeStyle = isLight
      ? "rgba(15, 23, 42, 0.18)"
      : "rgba(255, 255, 255, 0.25)";
    ctx.stroke();
  }

  // Right text column
  const textX = cardX + pad + mapDisplaySize + mapGap;
  let cursorY = cardY + Math.round((cardHeight - textHeight) / 2);

  // Source pill badge
  ctx.font = `700 ${badgeFontSize}px ${sansFont}`;
  const badgePadX = Math.round(10 * scale);
  const badgeHeight = Math.round(badgeFontSize * 1.7);
  const badgeWidth = ctx.measureText(badgeText).width + badgePadX * 2;
  drawRoundedRect(
    ctx,
    textX,
    cursorY,
    badgeWidth,
    badgeHeight,
    Math.round(6 * scale)
  );
  if (coordSource === "exif") {
    ctx.fillStyle = isLight ? "#dcfce7" : "#15803d";
    ctx.fill();
    ctx.fillStyle = isLight ? "#14532d" : "#ffffff";
  } else {
    ctx.fillStyle = isLight ? "#fef3c7" : "#b45309";
    ctx.fill();
    ctx.fillStyle = isLight ? "#78350f" : "#ffffff";
  }
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, textX + badgePadX, cursorY + badgeHeight / 2 + 0.5);
  ctx.textBaseline = "top";
  cursorY += Math.round(badgeFontSize * 1.9) + lineGap;

  // Optional property/site label
  if (labelLines.length > 0) {
    ctx.font = `600 ${labelFontSize}px ${sansFont}`;
    ctx.fillStyle = isLight ? "#1d4ed8" : "#93c5fd";
    for (const line of labelLines) {
      ctx.fillText(line, textX, cursorY);
      cursorY += labelFontSize * 1.25;
    }
    cursorY += lineGap;
  }

  // Place title
  ctx.font = `700 ${titleFontSize}px ${sansFont}`;
  ctx.fillStyle = primaryText;
  for (const line of titleLines) {
    ctx.fillText(line, textX, cursorY);
    cursorY += titleFontSize * 1.2;
  }
  cursorY += lineGap;

  // Full street address
  if (addressLines.length > 0) {
    ctx.font = `400 ${addrFontSize}px ${sansFont}`;
    ctx.fillStyle = secondaryText;
    for (const line of addressLines) {
      ctx.fillText(line, textX, cursorY);
      cursorY += addrFontSize * 1.28;
    }
    cursorY += lineGap;
  }

  // Coordinates
  ctx.font = `600 ${coordFontSize}px ${monoFont}`;
  ctx.fillStyle = primaryText;
  ctx.fillText(fullCoordLine, textX, cursorY);
  cursorY += coordFontSize * 1.28;

  // Original capture date & time
  if (dateText) {
    cursorY += lineGap;
    ctx.font = `500 ${dateFontSize}px ${sansFont}`;
    ctx.fillStyle = mutedText;
    ctx.fillText(dateText, textX, cursorY);
  }

  ctx.restore();
}

function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(",");
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const binary = atob(parts[1]);
  const length = binary.length;
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function estimateBase64Bytes(dataUrl: string): number {
  const commaIndex = dataUrl.indexOf(",");
  if (commaIndex === -1) return 0;
  const base64Len = dataUrl.length - commaIndex - 1;
  return Math.floor((base64Len * 3) / 4);
}

function renderCanvasAtMaxSide(
  drawable: LoadedDrawable,
  maxSide: number,
  input: StampInput,
  mapCanvas: HTMLCanvasElement | null
): HTMLCanvasElement {
  const ratio = Math.min(1, maxSide / Math.max(drawable.width, drawable.height));
  const width = Math.max(1, Math.round(drawable.width * ratio));
  const height = Math.max(1, Math.round(drawable.height * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas rendering is not supported in this browser.");
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(drawable.source, 0, 0, width, height);
  drawStampOverlay(ctx, width, height, input, mapCanvas);

  return canvas;
}

export async function stampPhoto(input: StampInput): Promise<StampOutput> {
  const normalizedBlob = await normalizeImageBlob(input.file);
  const drawable = await loadImageDrawable(normalizedBlob);

  try {
    const mapCanvas =
      input.options.showMap && input.options.style !== "simple-bar"
        ? await renderMapThumbnail(
            input.coords.latitude,
            input.coords.longitude,
            180
          )
        : null;

    const initialMaxSide = input.options.portalCompactMode
      ? MAX_PORTAL_SIDE
      : MAX_NORMAL_SIDE;

    let canvas = renderCanvasAtMaxSide(
      drawable,
      initialMaxSide,
      input,
      mapCanvas
    );

    let jpegDataUrl = "";
    if (input.options.portalCompactMode) {
      for (const quality of PORTAL_QUALITIES) {
        jpegDataUrl = canvas.toDataURL("image/jpeg", quality);
        if (estimateBase64Bytes(jpegDataUrl) <= PORTAL_TARGET_BYTES) {
          break;
        }
      }
      if (estimateBase64Bytes(jpegDataUrl) > PORTAL_TARGET_BYTES) {
        canvas = renderCanvasAtMaxSide(
          drawable,
          MAX_PORTAL_FALLBACK_SIDE,
          input,
          mapCanvas
        );
        for (const quality of PORTAL_QUALITIES) {
          jpegDataUrl = canvas.toDataURL("image/jpeg", quality);
          if (estimateBase64Bytes(jpegDataUrl) <= PORTAL_TARGET_BYTES) {
            break;
          }
        }
      }
    } else {
      jpegDataUrl = canvas.toDataURL("image/jpeg", 0.92);
    }

    const reinjected = reinjectExifIntoJpeg(
      jpegDataUrl,
      input.coords,
      input.dateTaken,
      input.camera
    );

    const blob = dataUrlToBlob(reinjected.dataUrl);

    return {
      blob,
      dataUrl: reinjected.dataUrl,
      sizeBytes: blob.size,
      exifPreserved: reinjected.exifPreserved,
    };
  } finally {
    drawable.cleanup();
  }
}

export function buildStampedFilename(originalName: string): string {
  const dotIndex = originalName.lastIndexOf(".");
  const base = dotIndex > 0 ? originalName.slice(0, dotIndex) : originalName;
  const safeBase = base.replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^_+|_+$/g, "");
  return `${safeBase || "photo"}_geostamped.jpg`;
}
