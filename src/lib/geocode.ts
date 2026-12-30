import type { AddressResult } from "./types";

interface NominatimAddress {
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  village?: string;
  town?: string;
  city_district?: string;
  city?: string;
  county?: string;
  state_district?: string;
  state?: string;
  postcode?: string;
  country?: string;
}

interface NominatimResponse {
  display_name?: string;
  address?: NominatimAddress;
}

const addressCache = new Map<string, AddressResult | null>();
let lastRequestAt = 0;
let queuePromise: Promise<void> = Promise.resolve();

const MIN_INTERVAL_MS = 1100;
const TIMEOUT_MS = 5000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildCacheKey(lat: number, lng: number): string {
  return `${lat.toFixed(4)},${lng.toFixed(4)}`;
}

function formatIndianFriendlyAddress(data: NominatimResponse): AddressResult | null {
  const addr = data.address;
  if (!addr) {
    if (data.display_name) {
      const parts = data.display_name.split(",").map((p) => p.trim());
      return {
        shortPlace: parts.slice(0, 2).join(", "),
        fullAddress: data.display_name,
      };
    }
    return null;
  }

  const city =
    addr.city || addr.town || addr.village || addr.county || addr.state_district;
  const locality = addr.suburb || addr.neighbourhood || addr.city_district;

  const shortParts = [locality || addr.road, city, addr.state].filter(
    (part): part is string => Boolean(part)
  );
  const uniqueShort = Array.from(new Set(shortParts));
  const shortPlace =
    uniqueShort.length > 0
      ? uniqueShort.join(", ")
      : (data.display_name || "").split(",").slice(0, 2).join(", ").trim();

  const fullParts = [
    addr.road,
    addr.neighbourhood,
    addr.suburb,
    addr.city_district,
    city,
    addr.state,
    addr.postcode,
    addr.country,
  ].filter((part): part is string => Boolean(part));

  const uniqueFull = Array.from(new Set(fullParts));
  const fullAddress =
    uniqueFull.length > 0 ? uniqueFull.join(", ") : data.display_name || shortPlace;

  if (!shortPlace && !fullAddress) return null;

  return {
    shortPlace: shortPlace || fullAddress,
    fullAddress,
  };
}

export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<AddressResult | null> {
  const key = buildCacheKey(lat, lng);
  if (addressCache.has(key)) {
    return addressCache.get(key) ?? null;
  }

  let result: AddressResult | null = null;

  const task = async (): Promise<void> => {
    if (addressCache.has(key)) {
      result = addressCache.get(key) ?? null;
      return;
    }

    const elapsed = Date.now() - lastRequestAt;
    if (elapsed < MIN_INTERVAL_MS) {
      await sleep(MIN_INTERVAL_MS - elapsed);
    }

    lastRequestAt = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        lat.toFixed(6)
      )}&lon=${encodeURIComponent(lng.toFixed(6))}&zoom=18&addressdetails=1`;

      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        addressCache.set(key, null);
        return;
      }

      const json = (await response.json()) as NominatimResponse;
      const formatted = formatIndianFriendlyAddress(json);
      addressCache.set(key, formatted);
      result = formatted;
    } catch {
      // Do not cache transient network failures permanently so user can retry later.
      result = null;
    } finally {
      clearTimeout(timer);
    }
  };

  queuePromise = queuePromise.then(task, task);
  await queuePromise;

  return result;
}
