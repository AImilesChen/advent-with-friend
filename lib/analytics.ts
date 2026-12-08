"use client";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    plausible?: (event: string, options?: { props?: Record<string, string | number> }) => void;
  }
}

export function trackEvent(
  eventName:
    | "cta_click"
    | "hero_cta_click"
    | "pricing_cta_click"
    | "faq_open"
    | "calendar_created"
    | "door_note_sent"
    | "door_opened"
    | "share_link_copied",
  props: Record<string, string | number> = {}
) {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, props);
    }
    if (typeof window.plausible === "function") {
      window.plausible(eventName, { props });
    }
  } catch {
    // Analytics must never interrupt user flows
  }
}
