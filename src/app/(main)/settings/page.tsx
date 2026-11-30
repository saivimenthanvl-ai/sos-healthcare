"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toaster";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeftIcon,
  ChevronRightIcon,
  UserIcon,
  LockIcon,
  MoonIcon,
  SunIcon,
  GlobeIcon,
  EyeIcon,
  ShieldIcon,
  SmartphoneIcon,
  CookieIcon,
  FileTextIcon,
  BellIcon,
  HeartIcon,
  MapPinIcon,
  DownloadIcon,
  LifeBuoyIcon,
  InfoIcon,
  LogOutIcon,
  Trash2Icon,
  AlertTriangleIcon,
  CheckIcon,
  XIcon,
} from "lucide-react";

interface Preferences {
  units: "metric" | "imperial";
  defaultRadiusKm: number;
  notifyOnDispatch: boolean;
  notifyOnArrival: boolean;
  autoShareVitals: boolean;
  highContrast: boolean;
  // Storage & Analytics Preferences
  essentialCookies: boolean;
  analyticsCookies: boolean;
  personalizationCookies: boolean;
}

const STORAGE_KEY = "sos-healthcare:preferences";

const DEFAULTS: Preferences = {
  units: "metric",
  defaultRadiusKm: 20,
  notifyOnDispatch: false,
  notifyOnArrival: false,
  autoShareVitals: false,
  highContrast: false,
  essentialCookies: true,
  analyticsCookies: false,
  personalizationCookies: false,
};

export default function SettingsPage() {
  const { user, profile, signOut } = useAuth();
  const { t, language } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  const [prefs, setPrefs] = useState<Preferences>(DEFAULTS);
  const [saved, setSaved] = useState(false);

  // Dialog and expansion states
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [languageModalOpen, setLanguageModalOpen] = useState(false);
  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  const [exportLoading, setExportLoading] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPrefs({ ...DEFAULTS, ...JSON.parse(raw) });
      }
    } catch {
      // Fall back to defaults
    }
  }, []);

  const update = <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Local persistence
      }
      return next;
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 8) return;
    setPasswordLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        toast(error.message, "error");
      } else {
        toast("Password updated successfully! You can now sign in with this password.", "success");
        setNewPassword("");
        setPasswordModalOpen(false);
      }
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Failed to update password", "error");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/auth/login");
  };

  const handleExportData = async () => {
    setExportLoading(true);
    try {
      const res = await fetch("/api/auth/export-data", { method: "POST" });
      if (!res.ok) throw new Error("Export request failed");
      const json = await res.json();
      const blob = new Blob([JSON.stringify(json.data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sos-healthcare-personal-data-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast("Personal data archive downloaded successfully.", "success");
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Failed to export data", "error");
    } finally {
      setExportLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirmText !== "DELETE_MY_ACCOUNT") {
      toast("Please type DELETE_MY_ACCOUNT exactly to confirm deletion.", "error");
      return;
    }

    setDeleteLoading(true);
    try {
      const res = await fetch("/api/auth/delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "DELETE_MY_ACCOUNT" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to request deletion");

      if (res.status === 202 && data.requestAccepted) {
        toast("Deletion request recorded. Your account and health records remain available until the verified deletion process is completed.", "success");
        setDeleteModalOpen(false);
        setDeleteConfirmText("");
        return;
      }

      throw new Error("Unexpected deletion response. No deletion has been verified.");
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Failed to delete account", "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const registeredName =
    profile?.full_name?.trim() ||
    user?.user_metadata?.full_name?.trim() ||
    user?.user_metadata?.name?.trim() ||
    (user?.email ? user.email.split("@")[0] : "Patient");

  const initials = registeredName
    .split(/\s+/)
    .slice(0, 2)
    .map((w: string) => w.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="w-full pb-16">
      {/* Settings Top Bar with Back Button */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-base font-semibold text-slate-800 dark:text-slate-100 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
        >
          <ArrowLeftIcon className="h-5 w-5" />
          <span>Settings</span>
        </button>

        {saved && (
          <span className="text-xs font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-3 py-1 rounded-full border border-teal-200 dark:border-teal-800 animate-in fade-in">
            Preferences Saved
          </span>
        )}
      </div>

      <div className="space-y-6">
        {/* Account Profile Summary Card (Matches IMAGE 04 Profile Block) */}
        <div className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-teal-700 text-white font-bold text-base sm:text-lg flex items-center justify-center shrink-0 shadow-xs">
              {initials || "S"}
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                <bdi dir="auto">{registeredName}</bdi>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {profile?.role ? `${profile.role.charAt(0).toUpperCase() + profile.role.slice(1)} account` : "Patient account"}
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                Registered healthcare profile
              </p>
            </div>
          </div>

          <Link
            href="/profile"
            className="p-2 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors shrink-0"
            aria-label="Edit Profile"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </Link>
        </div>

        {/* SECTION 1: ACCOUNT & SECURITY */}
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 px-1 mb-2">
            Account &amp; Security
          </h2>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden shadow-2xs">
            <Link
              href="/profile"
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <UserIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Edit Profile
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Manage your personal and account information
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </Link>

            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <LockIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Password &amp; Security
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Manage your authentication credentials
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </button>
          </div>
        </div>

        {/* SECTION 2: APPEARANCE */}
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 px-1 mb-2">
            Appearance
          </h2>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden shadow-2xs">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  {theme === "dark" ? <MoonIcon className="h-4.5 w-4.5" /> : <SunIcon className="h-4.5 w-4.5" />}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Appearance
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Manage your application theme ({theme === "dark" ? "Dark Mode" : "Light Mode"})
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </button>

            <button
              type="button"
              onClick={() => setLanguageModalOpen(true)}
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <GlobeIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Application Language
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Choose your preferred interface language (Active: {language.toUpperCase()})
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </button>

            <div className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <EyeIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    High Contrast Mode
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Improve interface readability
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={prefs.highContrast}
                onChange={(e) => update("highContrast", e.target.checked)}
                className="h-4.5 w-4.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 dark:border-slate-600 dark:bg-slate-800 cursor-pointer ml-3 shrink-0"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: PRIVACY & HEALTH DATA */}
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 px-1 mb-2">
            Privacy &amp; Health Data
          </h2>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden shadow-2xs">
            <div className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <ShieldIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Health Data Sharing
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Manage medical information sharing preferences
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={prefs.autoShareVitals}
                onChange={(e) => update("autoShareVitals", e.target.checked)}
                className="h-4.5 w-4.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 dark:border-slate-600 dark:bg-slate-800 cursor-pointer ml-3 shrink-0"
              />
            </div>

            <Link
              href="/devices"
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <SmartphoneIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Connected Devices &amp; Wearables
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Manage your connected health devices
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </Link>

            <button
              type="button"
              onClick={() => setCookieModalOpen(true)}
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <CookieIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Cookie &amp; Storage Preferences
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Manage optional data collection
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </button>

            <Link
              href="/privacy-policy"
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <ShieldIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Privacy Policy
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    How your personal information is handled
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </Link>

            <Link
              href="/terms-of-service"
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <FileTextIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Terms of Service
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Healthcare platform terms
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </Link>
          </div>
        </div>

        {/* SECTION 4: NOTIFICATIONS & EMERGENCY */}
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 px-1 mb-2">
            Notifications &amp; Emergency
          </h2>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden shadow-2xs">
            <div className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <BellIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Notifications
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Manage reminders and emergency confirmations
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={prefs.notifyOnDispatch}
                onChange={(e) => update("notifyOnDispatch", e.target.checked)}
                className="h-4.5 w-4.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 dark:border-slate-600 dark:bg-slate-800 cursor-pointer ml-3 shrink-0"
              />
            </div>

            <Link
              href="/emergency"
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <HeartIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Emergency Contacts
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Manage your registered emergency contacts
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </Link>

            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <MapPinIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Location Preferences
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Distance units ({prefs.units === "metric" ? "km" : "mi"}) and search radius ({prefs.defaultRadiusKm} km)
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </button>
          </div>
        </div>

        {/* SECTION 5: YOUR PERSONAL DATA */}
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 px-1 mb-2">
            Your Personal Data
          </h2>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-2xs">
            <button
              type="button"
              onClick={handleExportData}
              disabled={exportLoading}
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <DownloadIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Download My Personal Data
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Request a copy of your account information (Export My Data Archive)
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </button>
          </div>
        </div>

        {/* SECTION 6: SUPPORT */}
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 px-1 mb-2">
            Support
          </h2>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden shadow-2xs">
            <Link
              href="/contact"
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <LifeBuoyIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Contact &amp; Support
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Get assistance with SOS Healthcare
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </Link>

            <div className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <InfoIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    App Version
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Application version information
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-400 dark:text-slate-500 mr-1">
                v0.1.0-production
              </span>
            </div>
          </div>
        </div>

        {/* SECTION 7: ACCOUNT ACTIONS */}
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 px-1 mb-2">
            Account Actions
          </h2>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden shadow-2xs">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                  <LogOutIcon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Sign Out
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    End your current session
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </button>

            <button
              type="button"
              onClick={() => setDeleteModalOpen(true)}
              className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-red-50/50 dark:hover:bg-red-950/20 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                  <Trash2Icon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-red-600 dark:text-red-400">
                    Delete My Account
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Request permanent account deletion
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4.5 w-4.5 text-slate-400 shrink-0 ml-3" />
            </button>
          </div>
        </div>

        {/* Footer brand indicator */}
        <div className="pt-4 text-center">
          <p className="text-xs text-slate-400 dark:text-slate-500">SOS Healthcare</p>
        </div>
      </div>

      {/* MODAL 1: Password & Security */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <LockIcon className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Change Account Password</h3>
              </div>
              <button
                onClick={() => setPasswordModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Allows password-based authentication alongside email verification and OAuth. Minimum 8 characters.
            </p>
            <form onSubmit={handlePasswordUpdate} className="space-y-4">
              <input
                type="password"
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new secure password"
                className="w-full px-3.5 py-2.5 text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPasswordModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={passwordLoading}
                  disabled={!newPassword || newPassword.length < 8}
                >
                  Update Password
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Application Language */}
      {languageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <GlobeIcon className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Choose Language</h3>
              </div>
              <button
                onClick={() => setLanguageModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Select your interface language across all 25 supported locales. Canonical registered patient names remain preserved verbatim.
            </p>
            <div className="pt-2">
              <LanguageSelector className="w-full" />
            </div>
            <div className="flex justify-end pt-3">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setLanguageModalOpen(false)}
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Cookie & Storage Preferences */}
      {cookieModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <CookieIcon className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Cookie &amp; Storage Preferences</h3>
              </div>
              <button
                onClick={() => setCookieModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3.5 divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              <div className="pt-2">
                <label className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">Strictly Essential Cookies</p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">Required for authentication, session tokens, and security navigation. Always active.</p>
                  </div>
                  <input type="checkbox" checked disabled className="h-4.5 w-4.5 rounded border-slate-300 text-teal-600" />
                </label>
              </div>
              <div className="pt-3">
                <label className="flex items-start justify-between gap-3 cursor-pointer">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">Optional Anonymous Performance & Analytics</p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">Anonymous metrics to verify reliability. Never shares clinical vitals or private records.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.analyticsCookies}
                    onChange={(e) => update("analyticsCookies", e.target.checked)}
                    className="h-4.5 w-4.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 dark:border-slate-600 dark:bg-slate-800 cursor-pointer"
                  />
                </label>
              </div>
              <div className="pt-3">
                <label className="flex items-start justify-between gap-3 cursor-pointer">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">Interface Personalization</p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">Saves display units and localized layout choices on this device.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.personalizationCookies}
                    onChange={(e) => update("personalizationCookies", e.target.checked)}
                    className="h-4.5 w-4.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 dark:border-slate-600 dark:bg-slate-800 cursor-pointer"
                  />
                </label>
              </div>
            </div>
            <div className="flex justify-end pt-3">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setCookieModalOpen(false)}
              >
                Save Preferences
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Location Preferences */}
      {locationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <MapPinIcon className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Location Preferences</h3>
              </div>
              <button
                onClick={() => setLocationModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Distance Units
                </label>
                <select
                  value={prefs.units}
                  onChange={(e) => update("units", e.target.value as Preferences["units"])}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="metric">Kilometres (km)</option>
                  <option value="imperial">Miles (mi)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    Default Search Radius
                  </span>
                  <span className="font-mono text-teal-600 dark:text-teal-400 font-bold px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900">
                    {prefs.defaultRadiusKm} km
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={50}
                  step={5}
                  value={prefs.defaultRadiusKm}
                  onChange={(e) => update("defaultRadiusKm", Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>
            </div>
            <div className="flex justify-end pt-3">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setLocationModalOpen(false)}
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: Account Deletion */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
              <AlertTriangleIcon className="h-6 w-6 shrink-0" />
              <h3 className="text-lg font-bold">Request Account Deletion?</h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              This submits a deletion request for review. Your account, medical records, appointments and connected devices will remain unchanged until a verified deletion process is completed.
              Past immutable security and administrative inquiry logs are retained for fraud prevention in accordance with our data retention policy.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Type <span className="font-mono text-red-600 dark:text-red-400">DELETE_MY_ACCOUNT</span> to confirm:
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE_MY_ACCOUNT"
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDeleteModalOpen(false);
                  setDeleteConfirmText("");
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                loading={deleteLoading}
                disabled={deleteConfirmText !== "DELETE_MY_ACCOUNT"}
                onClick={handleConfirmDelete}
              >
                Submit Deletion Request
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
