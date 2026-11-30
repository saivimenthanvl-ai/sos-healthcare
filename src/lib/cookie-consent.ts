export interface CookieConsentPreferences {
  essential: boolean; // Always true
  analytics: boolean; // Default false
  personalization: boolean; // Default false
  timestamp: string;
  version: string;
}

export const COOKIE_CONSENT_KEY = "sos-healthcare:cookie-consent";
export const COOKIE_CONSENT_COOKIE = "sos_cookie_consent";
export const CURRENT_CONSENT_VERSION = "1.0";

export const DEFAULT_COOKIE_PREFERENCES: CookieConsentPreferences = {
  essential: true,
  analytics: false,
  personalization: false,
  timestamp: new Date().toISOString(),
  version: CURRENT_CONSENT_VERSION,
};

/**
 * Checks if user has made an explicit cookie choice.
 */
export function hasUserDecidedCookieConsent(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.essential === "boolean") return true;
    }
    const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_CONSENT_COOKIE}=([^;]*)`));
    return Boolean(match && match[1]);
  } catch {
    return false;
  }
}

/**
 * Retrieves stored cookie consent preferences.
 */
export function getCookieConsentPreferences(): CookieConsentPreferences {
  if (typeof window === "undefined") return DEFAULT_COOKIE_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        essential: true,
        analytics: Boolean(parsed.analytics),
        personalization: Boolean(parsed.personalization),
        timestamp: parsed.timestamp || new Date().toISOString(),
        version: parsed.version || CURRENT_CONSENT_VERSION,
      };
    }
  } catch {
    // fallback
  }
  return DEFAULT_COOKIE_PREFERENCES;
}

/**
 * Saves cookie consent preferences to localStorage, document.cookie, and fires custom event.
 */
export function setCookieConsentPreferences(
  prefs: Pick<CookieConsentPreferences, "analytics" | "personalization">
): CookieConsentPreferences {
  const finalPrefs: CookieConsentPreferences = {
    essential: true,
    analytics: Boolean(prefs.analytics),
    personalization: Boolean(prefs.personalization),
    timestamp: new Date().toISOString(),
    version: CURRENT_CONSENT_VERSION,
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(finalPrefs));
      const cookieValue = encodeURIComponent(
        JSON.stringify({ a: finalPrefs.analytics ? 1 : 0, p: finalPrefs.personalization ? 1 : 0, v: finalPrefs.version })
      );
      document.cookie = `${COOKIE_CONSENT_COOKIE}=${cookieValue}; path=/; max-age=31536000; SameSite=Lax`;
      window.dispatchEvent(new CustomEvent("sos:cookie-consent-updated", { detail: finalPrefs }));
    } catch (e) {
      console.warn("[cookie-consent] failed to persist:", e);
    }
  }

  return finalPrefs;
}
