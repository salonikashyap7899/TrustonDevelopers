export interface UtmAttribution {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  landingPage?: string;
  referrer?: string;
  capturedAt?: string;
}

const STORAGE_KEY = "truston_utm_attribution_v1";

export function captureUtmFromWindow(): UtmAttribution {
  if (typeof window === "undefined") return {};

  const existing = getStoredUtm();
  const params = new URLSearchParams(window.location.search);

  const incoming: UtmAttribution = {
    utmSource: params.get("utm_source") || undefined,
    utmMedium: params.get("utm_medium") || undefined,
    utmCampaign: params.get("utm_campaign") || undefined,
    utmTerm: params.get("utm_term") || undefined,
    utmContent: params.get("utm_content") || undefined,
  };

  const hasNewUtm = Boolean(
    incoming.utmSource || incoming.utmMedium || incoming.utmCampaign || incoming.utmTerm || incoming.utmContent,
  );

  const merged: UtmAttribution = hasNewUtm
    ? {
        ...incoming,
        landingPage: window.location.pathname + window.location.search,
        referrer: document.referrer || undefined,
        capturedAt: new Date().toISOString(),
      }
    : existing.capturedAt
      ? existing
      : {
          landingPage: window.location.pathname + window.location.search,
          referrer: document.referrer || undefined,
          capturedAt: new Date().toISOString(),
        };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors in restricted modes
  }

  return merged;
}

export function getStoredUtm(): UtmAttribution {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UtmAttribution) : {};
  } catch {
    return {};
  }
}

export function inferSourceFromUtm(utm: UtmAttribution, fallback = "website"): string {
  const src = (utm.utmSource || "").toLowerCase();
  if (src.includes("facebook") || src.includes("instagram") || src.includes("meta")) return "meta_ads";
  if (src.includes("google") && (utm.utmMedium || "").toLowerCase().includes("cpc")) return "google_ads";
  if (src.includes("youtube")) return "youtube";
  if (src.includes("whatsapp")) return "whatsapp";
  if (src.includes("google")) return "organic";
  if (utm.referrer?.includes("google.")) return "organic";
  return fallback;
}
