"use client";

import Link from "next/link";
import { Lock, Star, X } from "lucide-react";
import { useState } from "react";
import { CATALOG } from "@/lib/catalog";

interface StarsTopUpModalProps {
  open: boolean;
  onClose: () => void;
  contextTitle?: string;
  shortfall?: number;
  eventCode?: string;
  returnPath: string;
}

export function StarsTopUpModal({
  open,
  onClose,
  contextTitle = "Get Stars for Special Wraps",
  shortfall,
  eventCode,
  returnPath,
}: StarsTopUpModalProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const starPacks = CATALOG.filter((p) => p.kind === "stars_pack");

  const startCheckout = async (productId: string) => {
    setError(null);
    setBusyId(productId);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, eventCode, returnPath }),
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setError(json.error || "Could not start Stripe Checkout right now.");
        return;
      }
      window.location.href = json.url;
    } catch {
      setError("Network error. Your draft is safe—please retry.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0C1223]/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Top up Stars"
    >
      <div className="w-full max-w-[460px] rounded-[24px] border-2 border-[#D8A746] bg-[#FFF9ED] p-6 text-[#443B36] shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-[#263044]">{contextTitle}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
              {shortfall && shortfall > 0
                ? `You need ${shortfall} more Stars for this wrap. Your note draft stays saved while you top up.`
                : "Stars never expire and unlock Gold Foil, Frosted, and Northern Lights wraps."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5D6BB] bg-white text-[#263044]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {starPacks.map((pack) => {
            const isPopular = pack.badge === "Most Popular";
            const goldDoors = Math.floor(pack.starsGranted / 5);
            return (
              <button
                key={pack.id}
                type="button"
                disabled={busyId !== null}
                onClick={() => startCheckout(pack.id)}
                className={`relative flex flex-col items-center rounded-2xl border-2 bg-white px-2 py-3.5 text-center transition hover:-translate-y-0.5 ${
                  isPopular
                    ? "border-[#D8A746] bg-[#FFFDF5] shadow-md"
                    : "border-[#E5D6BB]"
                }`}
              >
                {isPopular && (
                  <span className="absolute -top-2.5 rounded-full bg-[#B52D50] px-2 py-0.5 text-[10px] font-bold text-white">
                    Popular
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-sm font-bold text-[#263044]">
                  <Star className="h-3.5 w-3.5 fill-[#D8A746] text-[#D8A746]" />
                  {pack.starsGranted}
                </span>
                <span className="font-display mt-1 text-lg font-bold text-[#263044]">
                  {busyId === pack.id ? "..." : pack.priceDisplay}
                </span>
                <span className="mt-1 text-[10px] text-[#85818A]">{goldDoors} Gold wraps</span>
              </button>
            );
          })}
        </div>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl bg-[#FCEBED] px-3 py-2 text-xs font-semibold text-[#B4233C]"
          >
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5D6BB] pt-3 text-[11px] text-[#85818A]">
          <span className="inline-flex items-center gap-1">
            <Lock className="h-3 w-3 text-[#237A57]" />
            One-time Stripe payment · No account needed
          </span>
          <Link href="/recover-purchase" className="font-semibold text-[#B52D50] underline">
            Restore by Email
          </Link>
        </div>
      </div>
    </div>
  );
}
