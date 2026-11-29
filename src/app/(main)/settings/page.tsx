"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toaster";
import { supabase } from "@/lib/supabase";
import {
  SettingsIcon,
  BellIcon,
  GlobeIcon,
  ShieldIcon,
  LogOutIcon,
  CheckCircleIcon,
  KeyIcon,
  DownloadIcon,
  Trash2Icon,
  AlertTriangleIcon,
  ExternalLinkIcon,
  FileTextIcon,
  LifeBuoyIcon,
  DatabaseIcon,
  UserIcon,
  ChevronRightIcon,
  SmartphoneIcon,
  HeartIcon,
  LockIcon,
  InfoIcon,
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
  autoShareVitals: false, // Default OFF for privacy
  highContrast: false,
  essentialCookies: true,
  analyticsCookies: false, // Default OFF
  personalizationCookies: false, // Default OFF
};

interface ToggleProps {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}

function Toggle({ label, description, checked, disabled = false, onChange }: ToggleProps) {
  return (
    <label
      className={`flex items-start justify-between gap-4 py-3.5 px-4 sm:px-5 hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors ${
        disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      <div className="flex-1 pr-2">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
          {description}
        </p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => !disabled && onChange(e.target.checked)}
        className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 dark:border-slate-600 dark:bg-slate-800 cursor-pointer"
      />
    </label>
  );
}

export default function SettingsPage() {
  const { user, profile, signOut } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [prefs, setPrefs] = useState<Preferences>(DEFAULTS);
  const [saved, setSaved] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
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
      if (!res.ok) throw new Error(data.error || "Deletion failed");

      toast("Your account and associated profile records have been deleted.", "success");
      setDeleteModalOpen(false);
      await signOut();
      router.push("/");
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
    (user?.email ? user.email.split("@")[0] : "Verified Patient");

  const initials = registeredName
    .split(/\s+/)
    .slice(0, 2)
    .map((w: string) => w.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16 px-4 sm:px-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-5 pt-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-900">
              <SettingsIcon className="h-5 w-5" />
            </span>
            Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your account security, health sharing preferences, notifications, and personal data.
          </p>
        </div>
        {saved && (
          <span className="self-start sm:self-center flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800 animate-in fade-in duration-200">
            <CheckCircleIcon className="h-3.5 w-3.5 text-emerald-600" />
            Preferences Saved
          </span>
        )}
      </div>

      {/* Top Account Identity Summary Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-6 transition-all">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-teal-600 text-white font-bold text-lg flex items-center justify-center shadow-sm shrink-0">
              {initials || "PT"}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">
                  <bdi dir="auto">{registeredName}</bdi>
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                  {profile?.role ?? "PATIENT"}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {user?.email || "Account registered"}
              </p>
              <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500 truncate mt-0.5">
                ID: {user?.id || "N/A"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <UserIcon className="h-3.5 w-3.5" />
              Edit Profile
            </Link>
          </div>
        </div>
      </div>

      {/* 1. Account & Security Card */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <KeyIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                1. Account &amp; Security
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Authentication credentials and active user session identity.
              </p>
            </div>
          </div>
        </div>

        {/* Password Update Sub-row */}
        <div className="p-4 sm:p-5">
          <div className="max-w-xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
              <LockIcon className="h-3.5 w-3.5 text-slate-400" />
              Change or Set Account Password
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">
              Allows password-based authentication alongside email verification and OAuth. Minimum 8 characters.
            </p>
            <form onSubmit={handlePasswordUpdate} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="password"
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new secure password"
                className="flex-1 px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={passwordLoading}
                disabled={!newPassword || newPassword.length < 8}
              >
                Update Password
              </Button>
            </form>
          </div>
        </div>

        {/* Sign Out Row */}
        <div className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Sign Out</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              End your active session securely on this browser.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            <LogOutIcon className="h-3.5 w-3.5 mr-1 text-slate-500" />
            Sign Out
          </Button>
        </div>
      </section>

      {/* 2. Privacy & Health Data Card */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <ShieldIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                2. Privacy &amp; Health Sharing
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Control personal health metric visibility and medical data broadcast options.
              </p>
            </div>
          </div>
        </div>

        <div>
          <Toggle
            label="Share wearable vitals during emergency contact alert"
            description="Default: OFF. When enabled, your latest measured heart rate and steps are included in the SMS broadcast sent to your registered emergency contacts."
            checked={prefs.autoShareVitals}
            onChange={(v) => update("autoShareVitals", v)}
          />

          <Toggle
            label="Strictly Essential Cookies (Always Active)"
            description="Required for authentication, session tokens, and basic security navigation. Cannot be disabled."
            checked={true}
            disabled={true}
            onChange={() => {}}
          />

          <Toggle
            label="Optional Anonymous Performance & Analytics"
            description="Default: OFF. Anonymous telemetry to verify reliability. Never shares clinical vitals or private records."
            checked={prefs.analyticsCookies}
            onChange={(v) => update("analyticsCookies", v)}
          />

          <Toggle
            label="Optional Interface Personalization"
            description="Default: OFF. Saves display units and localized layout choices on this device."
            checked={prefs.personalizationCookies}
            onChange={(v) => update("personalizationCookies", v)}
          />
        </div>

        {/* Connected devices row */}
        <div className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
          <div className="flex items-center gap-3">
            <SmartphoneIcon className="h-4 w-4 text-slate-400" />
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Connected Devices &amp; Wearables
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Google Health Connect, Fitbit, and wearable sensors.
              </p>
            </div>
          </div>
          <Link
            href="/devices"
            className="flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline"
          >
            Manage Devices
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="p-4 bg-teal-50/50 dark:bg-teal-950/20 text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-2.5">
          <InfoIcon className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
          <span>
            Medical information recorded in your{" "}
            <Link href="/profile" className="text-teal-600 dark:text-teal-400 underline font-semibold">
              Health Profile
            </Link>{" "}
            (allergies, blood type, conditions) is encrypted and kept strictly within SOS Healthcare. We do not sell data to advertisers or third-party marketing brokers.
          </span>
        </div>
      </section>

      {/* 3. Emergency & Notifications Card */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-teal-100 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
              <BellIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                3. Notifications &amp; Emergency Alerts
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure real-time alerts and appointment planning notifications.
              </p>
            </div>
          </div>
        </div>

        <div>
          <Toggle
            label="Emergency contact alert confirmation"
            description="Receive an in-app confirmation whenever an SMS alert is transmitted to your registered emergency contacts."
            checked={prefs.notifyOnDispatch}
            onChange={(v) => update("notifyOnDispatch", v)}
          />
          <Toggle
            label="Appointment planning reminders"
            description="Show account reminders for upcoming private appointment plans."
            checked={prefs.notifyOnArrival}
            onChange={(v) => update("notifyOnArrival", v)}
          />
        </div>

        {/* Emergency contacts shortcut row */}
        <div className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
          <div className="flex items-center gap-3">
            <HeartIcon className="h-4 w-4 text-pink-500" />
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Emergency Contacts
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage individuals designated to receive urgent alerts.
              </p>
            </div>
          </div>
          <Link
            href="/emergency"
            className="flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline"
          >
            Open Emergency Desk
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* 4. Display & Regional Preferences Card */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <GlobeIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                4. Display &amp; Regional Preferences
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize language across 25 supported locales, map distance units, and search radius.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Application Language (25 Supported Locales)
            </label>
            <LanguageSelector className="w-full sm:w-80" />
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Distance Units
            </label>
            <select
              value={prefs.units}
              onChange={(e) => update("units", e.target.value as Preferences["units"])}
              className="w-full sm:w-56 px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
            >
              <option value="metric">Kilometres (km)</option>
              <option value="imperial">Miles (mi)</option>
            </select>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-slate-700 dark:text-slate-300">
                Default Hospital Search Radius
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
              className="w-full sm:w-80 accent-teal-600 cursor-pointer"
            />
          </div>
        </div>

        <div>
          <Toggle
            label="High Contrast Mode"
            description="Enhance element borders and contrast for high-glare environments."
            checked={prefs.highContrast}
            onChange={(v) => update("highContrast", v)}
          />
        </div>
      </section>

      {/* 5. Personal Health Data & Export Card */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-teal-100 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
              <DatabaseIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                5. My Personal Data
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Download an authorized copy of all records associated with your account under GDPR / CCPA right of access.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
            Your export archive includes your authenticated profile details, registered emergency contacts, appointment planning submissions, emergency guidance logs, and device sync metadata in standard JSON format.
          </p>

          <Button
            variant="outline"
            size="sm"
            loading={exportLoading}
            onClick={handleExportData}
            className="flex items-center gap-2"
          >
            <DownloadIcon className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            <span>Download My Personal Data</span>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 ml-1">
              (Export My Data Archive)
            </span>
          </Button>
        </div>
      </section>

      {/* 6. Legal, Compliance & Support Card */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              <FileTextIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                6. Legal &amp; Support
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Healthcare compliance documents, platform policies, and contact information.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link
            href="/privacy-policy"
            className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-500 dark:hover:border-teal-500 hover:bg-teal-50/30 dark:hover:bg-teal-950/20 transition-all text-xs font-semibold text-slate-800 dark:text-slate-200 group"
          >
            <span>Privacy Policy</span>
            <ChevronRightIcon className="h-4 w-4 text-slate-400 group-hover:text-teal-600 transition-colors" />
          </Link>

          <Link
            href="/terms-of-service"
            className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-500 dark:hover:border-teal-500 hover:bg-teal-50/30 dark:hover:bg-teal-950/20 transition-all text-xs font-semibold text-slate-800 dark:text-slate-200 group"
          >
            <span>Terms of Service</span>
            <ChevronRightIcon className="h-4 w-4 text-slate-400 group-hover:text-teal-600 transition-colors" />
          </Link>

          <Link
            href="/contact"
            className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-500 dark:hover:border-teal-500 hover:bg-teal-50/30 dark:hover:bg-teal-950/20 transition-all text-xs font-semibold text-slate-800 dark:text-slate-200 group"
          >
            <span className="flex items-center gap-1.5">
              <LifeBuoyIcon className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              Contact &amp; Support
            </span>
            <ChevronRightIcon className="h-4 w-4 text-slate-400 group-hover:text-teal-600 transition-colors" />
          </Link>
        </div>

        <div className="px-5 py-3 text-[11px] text-slate-400 dark:text-slate-500 flex items-center justify-between bg-slate-50/30 dark:bg-slate-900">
          <span>SOS Healthcare Production Infrastructure</span>
          <span className="font-mono">v0.1.0-production</span>
        </div>
      </section>

      {/* 7. Danger Zone (Separated & Highlighted) */}
      <section className="bg-red-50/40 dark:bg-red-950/10 rounded-2xl border border-red-200 dark:border-red-900/60 p-5 sm:p-6 transition-all">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-red-700 dark:text-red-400 flex items-center gap-2">
              <Trash2Icon className="h-4 w-4" />
              7. Account Actions &amp; Deletion
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-xl leading-relaxed">
              Permanently delete your profile and account information. This action clears saved appointment requests, emergency contacts, and personal health metrics.
            </p>
          </div>

          <Button
            variant="danger"
            size="sm"
            onClick={() => setDeleteModalOpen(true)}
            className="shrink-0"
          >
            Request Account Deletion
          </Button>
        </div>
      </section>

      {/* Account Deletion Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
              <AlertTriangleIcon className="h-6 w-6 shrink-0" />
              <h3 className="text-lg font-bold">Permanently Delete Account?</h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              This action permanently clears your profile, saved private appointment planning requests, emergency contacts, and device connections from SOS Healthcare.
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
                Confirm Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
