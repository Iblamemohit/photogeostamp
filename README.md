# Photo Geo Stamp

**Free, ad-free, 100% browser-based bulk EXIF GPS photo stamper.**

Live app: **[https://photogeostamp.vercel.app](https://photogeostamp.vercel.app)**

Built for property registration, e-Stamp verification, site inspections, and office documentation — stamp one or multiple existing photos using **each photo's real embedded EXIF GPS coordinates and original capture timestamp** without installing bloated mobile apps or uploading images to any server.

## Features

- **Genuine EXIF GPS per photo:** Reads `GPSLatitude`, `GPSLongitude`, `GPSAltitude`, and `DateTimeOriginal` directly from each photo (never uses your computer's current location).
- **EXIF preserved on export:** Re-injects GPS coordinates, original timestamp, and `Orientation = 1` back into stamped JPEGs via `piexifjs` so both the visible overlay and hidden metadata stay intact.
- **Bulk stamping + ZIP export:** Select 1 or 20+ photos at once and download individually or as a single ZIP archive.
- **Under 500 KB portal mode:** Automatically optimizes file size for Indian government, e-Stamp, and Sub-Registrar upload limits.
- **3 clean stamp styles:** Official Dark, Clean White (best for printing/PDFs), and Simple Bar — with Decimal or DMS coordinates.
- **Real map thumbnails:** Uses OpenStreetMap raster tiles (with Esri World Street Map fallback) and cached Nominatim reverse geocoding.
- **Zero ads, zero uploads:** All image processing runs locally inside your browser using HTML5 Canvas. Supports JPG, PNG, WebP, and iPhone HEIC.

## Tech Stack

- Next.js (App Router, static prerendering) + Strict TypeScript + Tailwind CSS
- `exifr` (EXIF parser), `piexifjs` (EXIF writer), `jszip`, `heic2any` (lazy-loaded)

## Local Development

```bash
npm install
npm run dev
```

Build and type-check:

```bash
npx tsc --noEmit && npm run lint && npm run build
```

## Optional Environment Variables

- `NEXT_PUBLIC_SITE_URL` — defaults to `https://photogeostamp.vercel.app`
- `NEXT_PUBLIC_GSC_VERIFICATION` — Google Search Console meta tag token

## Feedback

Open an issue or email [mohit.singh.iitdelhi@gmail.com](mailto:mohit.singh.iitdelhi@gmail.com).
