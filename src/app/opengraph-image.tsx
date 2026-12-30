import { ImageResponse } from "next/og";

export const alt = "Photo Geo Stamp — Free Ad-Free Bulk EXIF GPS Photo Stamper";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#ffffff",
          padding: "72px 80px",
          borderTop: "12px solid #1d4ed8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              backgroundColor: "#1d4ed8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            📍
          </div>
          <span
            style={{
              fontSize: "34px",
              fontWeight: 700,
              color: "#0f172a",
              letterSpacing: "-0.02em",
            }}
          >
            Photo Geo Stamp
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <h1
            style={{
              fontSize: "64px",
              fontWeight: 800,
              color: "#0f172a",
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              margin: 0,
            }}
          >
            Ad-Free Bulk EXIF
            <br />
            GPS Photo Stamper
          </h1>
          <p
            style={{
              fontSize: "28px",
              color: "#334155",
              margin: 0,
              lineHeight: 1.4,
            }}
          >
            Stamp existing photos using each photo&apos;s real embedded GPS &amp;
            timestamp. Zero uploads. EXIF preserved.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #e2e8f0",
            paddingTop: "28px",
            fontSize: "22px",
            color: "#475569",
          }}
        >
          <span>photogeostamp.vercel.app</span>
          <span style={{ color: "#1d4ed8", fontWeight: 700 }}>
            100% Free · No Ads · Under 500 KB Mode
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
