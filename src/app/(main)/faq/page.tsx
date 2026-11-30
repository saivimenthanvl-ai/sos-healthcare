"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { getFaqBundle } from "@/lib/i18n/faq-content";
import {
  HelpCircleIcon,
  SearchIcon,
  AlertTriangleIcon,
  ShieldCheckIcon,
  HospitalIcon,
  UserCheckIcon,
  SmartphoneIcon,
  ChevronDownIcon,
  PhoneCallIcon,
  ArrowRightIcon,
} from "lucide-react";

export default function FAQPage() {
  const { language } = useLanguage();
  const faq = useMemo(() => getFaqBundle(language), [language]);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({
    "emergency-1": true,
    "hospitals-1": true,
  });

  const toggleItem = (id: string) => {
    setOpenItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const categories = useMemo(() => {
    return [
      { id: "emergency", title: faq.categories.emergency.title, icon: AlertTriangleIcon, color: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50" },
      { id: "hospitals", title: faq.categories.hospitals.title, icon: HospitalIcon, color: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50" },
      { id: "accounts", title: faq.categories.accounts.title, icon: UserCheckIcon, color: "text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/50" },
      { id: "privacy", title: faq.categories.privacy.title, icon: ShieldCheckIcon, color: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50" },
      { id: "devices", title: faq.categories.devices.title, icon: SmartphoneIcon, color: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50" },
    ];
  }, [faq]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const result: Array<{ id: string; title: string; items: Array<{ id: string; question: string; answer: string }> }> = [];

    const keys = ["emergency", "hospitals", "accounts", "privacy", "devices"] as const;
    for (const key of keys) {
      if (activeCategory !== "all" && activeCategory !== key) continue;
      const cat = faq.categories[key];
      if (!cat) continue;

      const matchingItems = cat.items.filter((item) => {
        if (!q) return true;
        return item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
      });

      if (matchingItems.length > 0) {
        result.push({
          id: key,
          title: cat.title,
          items: matchingItems,
        });
      }
    }

    return result;
  }, [faq, searchQuery, activeCategory]);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-16">
      {/* Header Banner */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-3 mb-2">
          <span className="p-2.5 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-900 shrink-0">
            <HelpCircleIcon className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {faq.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
              {faq.subtitle}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 dark:text-slate-500 mt-2">
          <span>{faq.lastReviewed}:</span>
          <span className="font-semibold text-slate-600 dark:text-slate-300">{faq.reviewedDate}</span>
        </div>
      </div>

      {/* Crucial Emergency Disclaimer Notice */}
      <div className="p-4 sm:p-5 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 flex flex-col sm:flex-row items-start gap-3.5 shadow-2xs">
        <PhoneCallIcon className="h-6 w-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-red-800 dark:text-red-300">
            {faq.disclaimerTitle}
          </h2>
          <p className="text-xs text-red-700 dark:text-red-400 leading-relaxed">
            {faq.disclaimerText}
          </p>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={faq.searchPlaceholder}
          className="w-full pl-10 pr-4 py-3 text-xs sm:text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-2xl shadow-xs focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
        />
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
        <button
          onClick={() => setActiveCategory("all")}
          className={`px-3.5 py-1.5 rounded-xl font-semibold shrink-0 transition-colors cursor-pointer ${
            activeCategory === "all"
              ? "bg-teal-600 text-white shadow-xs"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          All Topics
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-xl font-semibold shrink-0 transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeCategory === cat.id
                ? "bg-teal-600 text-white shadow-xs"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            <span>{cat.title}</span>
          </button>
        ))}
      </div>

      {/* Accordion FAQ Sections */}
      {filteredCategories.length > 0 ? (
        <div className="space-y-6">
          {filteredCategories.map((cat) => (
            <div key={cat.id} className="space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 px-1">
                {cat.title}
              </h2>
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden shadow-2xs">
                {cat.items.map((item) => {
                  const isOpen = Boolean(openItems[item.id]);
                  return (
                    <div key={item.id} className="transition-colors">
                      <button
                        onClick={() => toggleItem(item.id)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between p-4 sm:p-4.5 text-left hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                      >
                        <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 pr-3">
                          {item.question}
                        </span>
                        <ChevronDownIcon
                          className={`h-4.5 w-4.5 text-slate-400 shrink-0 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-teal-600 dark:text-teal-400" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 sm:px-4.5 sm:pb-4.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100/60 dark:border-slate-800/60 pt-3 bg-slate-50/30 dark:bg-slate-900/40">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <HelpCircleIcon className="h-8 w-8 text-slate-400 mx-auto" />
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {faq.noResults}
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline"
          >
            Contact Administrator &amp; Support Desk
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Bottom Cross-Navigation Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
        <Link
          href="/privacy-policy"
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 transition-all text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between"
        >
          <span>Privacy Policy</span>
          <ArrowRightIcon className="h-4 w-4 text-slate-400" />
        </Link>
        <Link
          href="/terms-of-service"
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 transition-all text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between"
        >
          <span>Terms of Service</span>
          <ArrowRightIcon className="h-4 w-4 text-slate-400" />
        </Link>
        <Link
          href="/contact"
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 transition-all text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between"
        >
          <span>Contact Administrator</span>
          <ArrowRightIcon className="h-4 w-4 text-slate-400" />
        </Link>
      </div>
    </div>
  );
}
