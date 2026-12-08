"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STORAGE_KEY = "awf_cookie_consent_v1";
type ConsentValue = "accepted" | "rejected" | null;

function injectAnalyticsScripts() {
  if (typeof document === "undefined") return;

  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  if (gaId && !document.getElementById("awf-ga4-script")) {
    const s = document.createElement("script");
    s.id = "awf-ga4-script";
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(s);

    const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = (...args: unknown[]) => {
      w.dataLayer?.push(args);
    };
    w.gtag("js", new Date());
    w.gtag("config", gaId, { anonymize_ip: true });
  }

  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID;
  if (clarityId && !document.getElementById("awf-clarity-script")) {
    const w = window as unknown as {
      clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    };
    if (!w.clarity) {
      const fn = (...args: unknown[]) => {
        (fn.q = fn.q || []).push(args);
      };
      fn.q = [] as unknown[];
      w.clarity = fn;
    }
    const c = document.createElement("script");
    c.id = "awf-clarity-script";
    c.async = true;
    c.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`;
    document.head.appendChild(c);
  }
}

export function CookieAnalytics() {
  const hasAnalyticsConfigured = Boolean(
    process.env.NEXT_PUBLIC_GA_ID || process.env.NEXT_PUBLIC_CLARITY_ID
  );
  const [consent, setConsent] = useState<ConsentValue>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!hasAnalyticsConfigured) return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as ConsentValue;
      if (saved === "accepted") {
        setConsent("accepted");
        setVisible(false);
        injectAnalyticsScripts();
      } else if (saved === "rejected") {
        setConsent("rejected");
        setVisible(false);
      } else {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }

    const onOpen = () => setVisible(true);
    window.addEventListener("awf:open-cookie-settings", onOpen);
    return () => window.removeEventListener("awf:open-cookie-settings", onOpen);
  }, [hasAnalyticsConfigured]);

  const choose = (choice: "accepted" | "rejected") => {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // Ignore storage failures
    }
    setConsent(choice);
    setVisible(false);
    if (choice === "accepted") {
      injectAnalyticsScripts();
    }
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      data-consent={consent || "unset"}
      className="fixed bottom-4 left-4 right-4 z-50 rounded-2xl border-2 border-[#D8A746] bg-[#FFF9ED] p-4 text-[#443B36] shadow-2xl sm:left-auto sm:right-5 sm:w-[400px]"
    >
      <div className="flex flex-col gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#263044]">Optional analytics cookies</p>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
            Essential storage keeps your calendar working. With permission, we load Google Analytics
            &amp; Microsoft Clarity. No ads, ever.{" "}
            <Link href="/cookie-policy" className="font-semibold text-[#B52D50] underline">
              Cookie Policy
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => choose("rejected")}
            className="btn-secondary !min-h-10 !px-3.5 !text-xs"
          >
            Reject Non-Essential
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="btn-primary !min-h-10 !px-3.5 !text-xs"
          >
            Accept Analytics
          </button>
        </div>
      </div>
    </div>
  );
}
