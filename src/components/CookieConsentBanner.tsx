"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  hasUserDecidedCookieConsent,
  getCookieConsentPreferences,
  setCookieConsentPreferences,
} from "@/lib/cookie-consent";
import { ShieldCheckIcon, SettingsIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [personalization, setPersonalization] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      // Only show if user hasn't made an explicit decision
      if (!hasUserDecidedCookieConsent()) {
        setVisible(true);
      }
      const current = getCookieConsentPreferences();
      setAnalytics(current.analytics);
      setPersonalization(current.personalization);
    }, 0);

    const handleOpenPreferences = () => {
      setVisible(true);
      setPreferencesOpen(true);
    };

    window.addEventListener("sos:open-cookie-preferences", handleOpenPreferences);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("sos:open-cookie-preferences", handleOpenPreferences);
    };
  }, []);

  const handleAcceptAll = () => {
    setCookieConsentPreferences({ analytics: true, personalization: true });
    setVisible(false);
    setPreferencesOpen(false);
  };

  const handleRejectOptional = () => {
    setCookieConsentPreferences({ analytics: false, personalization: false });
    setVisible(false);
    setPreferencesOpen(false);
  };

  const handleSavePreferences = () => {
    setCookieConsentPreferences({ analytics, personalization });
    setVisible(false);
    setPreferencesOpen(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie and Privacy Consent"
      className="fixed bottom-0 inset-x-0 z-50 p-3 sm:p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-2xl transition-all animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div className="max-w-6xl mx-auto">
        {!preferencesOpen ? (
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3.5 sm:gap-4">
            <div className="flex items-start gap-3 max-w-3xl">
              <span className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-900 shrink-0 mt-0.5">
                <ShieldCheckIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                  Privacy &amp; Cookie Notice
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  SOS Healthcare uses strictly essential cookies to maintain secure sessions, emergency coordinates, and medical authorization. Optional performance analytics are disabled by default. Read our{" "}
                  <Link href="/privacy-policy" className="text-teal-600 dark:text-teal-400 underline font-medium hover:text-teal-700">
                    Privacy Policy
                  </Link>{" "}
                  and{" "}
                  <Link href="/faq" className="text-teal-600 dark:text-teal-400 underline font-medium hover:text-teal-700">
                    Patient FAQ
                  </Link>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto shrink-0 pt-1 md:pt-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPreferencesOpen(true)}
                className="text-xs flex-1 sm:flex-initial"
              >
                Preferences
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRejectOptional}
                className="text-xs flex-1 sm:flex-initial"
              >
                Reject Optional
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleAcceptAll}
                className="text-xs flex-1 sm:flex-initial"
              >
                Accept All
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <SettingsIcon className="h-4.5 w-4.5 text-teal-600 dark:text-teal-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Cookie Consent Preferences</h3>
              </div>
              <button
                onClick={() => setPreferencesOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Close preferences"
              >
                <XIcon className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900 dark:text-white">Strictly Essential</span>
                  <span className="text-[10px] uppercase font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md">
                    Always Active
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Required for authentication, session tokens, and route security. Cannot be switched off.
                </p>
              </div>

              <div className="p-3 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900 dark:text-white">Optional Analytics</span>
                  <input
                    type="checkbox"
                    checked={analytics}
                    onChange={(e) => setAnalytics(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 dark:border-slate-600 dark:bg-slate-800 cursor-pointer"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Anonymous performance metrics to measure availability without tracking clinical records. Default: OFF.
                </p>
              </div>

              <div className="p-3 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900 dark:text-white">Personalization</span>
                  <input
                    type="checkbox"
                    checked={personalization}
                    onChange={(e) => setPersonalization(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 dark:border-slate-600 dark:bg-slate-800 cursor-pointer"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Saves display units and localized layout choices across browser refreshes. Default: OFF.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRejectOptional}
                className="text-xs"
              >
                Reject Optional
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSavePreferences}
                className="text-xs"
              >
                Save Preferences
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
