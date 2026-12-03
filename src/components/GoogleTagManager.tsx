"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { getCookieConsentPreferences } from "@/lib/cookie-consent";

const GTM_ID = "GTM-TW8QHZRQ";

// Analytics starts only on public pages, never on patient or staff workspaces.
const PUBLIC_PATHS = ["/", "/hospitals", "/faq", "/contact", "/privacy-policy", "/terms-of-service"];

/** Loads Google Tag Manager only after the visitor opts in to analytics cookies. */
export function GoogleTagManager() {
  const pathname = usePathname();
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    const sync = () => setConsented(getCookieConsentPreferences().analytics);
    const onUpdate = () => {
      const allowed = getCookieConsentPreferences().analytics;
      // A loaded script cannot be unloaded, so withdrawal needs a fresh page.
      if (!allowed && document.getElementById("gtm-script")) window.location.reload();
      setConsented(allowed);
    };

    sync();
    window.addEventListener("sos:cookie-consent-updated", onUpdate);
    return () => window.removeEventListener("sos:cookie-consent-updated", onUpdate);
  }, []);

  if (!consented || !PUBLIC_PATHS.includes(pathname)) return null;

  return (
    <Script id="gtm-script" strategy="afterInteractive">
      {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
    </Script>
  );
}
