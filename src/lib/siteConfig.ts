export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://photogeostamp.vercel.app"
).replace(/\/+$/, "");

export const SITE_NAME = "Photo Geo Stamp";
export const FEEDBACK_EMAIL = "mohit.singh.iitdelhi@gmail.com";
export const GITHUB_REPO_URL = "https://github.com/iblamemohit/photogeostamp";
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0";
export const GIT_SHA = (process.env.NEXT_PUBLIC_GIT_SHA || "").slice(0, 7);
export const BUILD_DATE = process.env.NEXT_PUBLIC_BUILD_DATE || "";

export const GITHUB_VERSION_URL = GIT_SHA
  ? `${GITHUB_REPO_URL}/commit/${GIT_SHA}`
  : `${GITHUB_REPO_URL}/releases`;
