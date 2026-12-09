"use client";

import Link from "next/link";
import { Check, Eye, Gift, Lock, Mail, Sparkles, Star, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { GiftBoxVisual } from "@/components/GiftBoxVisual";
import { GiftRevealModal } from "@/components/GiftRevealModal";
import { StarsTopUpModal } from "@/components/StarsTopUpModal";
import { trackEvent } from "@/lib/analytics";
import { ALL_THEMES, MAX_MESSAGE_LENGTH, QUICK_NOTE_PROMPTS, STICKERS, WRAPS } from "@/lib/constants";
import { CABINET_THEMES, getDoorGiftImage } from "@/lib/theme-visuals";

interface PublicDoor {
  dayNumber: number;
  unlockDate: string;
  unlocked: boolean;
  filled: boolean;
  opened: boolean;
  senderDisplayName: string | null;
  sticker: string | null;
  wrapType: string | null;
  ownMessage: { id: string; body: string; createdAt: string } | null;
}

interface WallContributor {
  id: string;
  senderDisplayName: string;
  sticker: string;
  createdAt: string;
  ownBody: string | null;
}

interface CalendarData {
  code: string;
  scene: string;
  ownerName: string;
  theme: string;
  mode: number;
  startDate: string;
  timezone: string;
  todayInTz?: string;
  isGolden?: boolean;
  freeStarsBalance?: number;
  canClaimWelcome?: boolean;
  filledCount: number;
  totalDoors: number;
  visitorUsedCount: number;
  visitorLimit: number;
  doors: PublicDoor[];
  wallContributors?: WallContributor[];
}

function getOrCreateVisitorToken(): string {
  const key = "awf_visitor_token_v1";
  try {
    let tok = window.localStorage.getItem(key);
    if (!tok) {
      tok = crypto.randomUUID().replace(/-/g, "");
      window.localStorage.setItem(key, tok);
    }
    return tok;
  } catch {
    return crypto.randomUUID().replace(/-/g, "");
  }
}

export function FriendCalendarClient({ code }: { code: string }) {
  const [data, setData] = useState<CalendarData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visitorToken, setVisitorToken] = useState("");

  // Active selected door (drives the right-hand sidebar composer!)
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [senderName, setSenderName] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [body, setBody] = useState("");
  const [sticker, setSticker] = useState<string>("heart");
  const [selectedWrap, setSelectedWrap] = useState<string>("classic");
  const [handwritingPreview, setHandwritingPreview] = useState(false);
  const [replyEventCode, setReplyEventCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [starsBalance, setStarsBalance] = useState(0);
  const [paidStarsBalance, setPaidStarsBalance] = useState(0);
  const [canClaimWelcome, setCanClaimWelcome] = useState(false);
  const [claimingWelcome, setClaimingWelcome] = useState(false);
  const [payingWrap, setPayingWrap] = useState(false);
  const [justSealedDay, setJustSealedDay] = useState<{ dayNumber: number; wrap: string; sticker: string } | null>(null);
  const [previewRevealOpen, setPreviewRevealOpen] = useState(false);
  const [previewGolden, setPreviewGolden] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);

  const loadCalendar = useCallback(
    async (tok: string, pickOpenDoor = false) => {
      try {
        const res = await fetch(`/api/events/${encodeURIComponent(code)}`, {
          headers: { "x-visitor-token": tok },
          cache: "no-store",
        });
        const json = (await res.json()) as CalendarData & { error?: string };
        if (!res.ok) {
          setError(json.error || "Calendar not found.");
          return;
        }
        setData(json);
        if (pickOpenDoor && json.doors?.length) {
          const today = json.todayInTz || new Date().toISOString().slice(0, 10);
          const firstUpcomingOpen = json.doors.find((d) => !d.filled && d.unlockDate >= today);
          const firstAnyOpen = json.doors.find((d) => !d.filled);
          const targetDoor = firstUpcomingOpen || firstAnyOpen || json.doors[0];
          setSelectedDay(targetDoor.dayNumber);
        }
        if (typeof json.freeStarsBalance === "number") {
          setStarsBalance((prev) => Math.max(prev, json.freeStarsBalance || 0));
        }
        if (typeof json.canClaimWelcome === "boolean") {
          setCanClaimWelcome(json.canClaimWelcome);
        }
      } catch {
        setError("Could not load this calendar. Please refresh.");
      } finally {
        setLoading(false);
      }
    },
    [code]
  );

  useEffect(() => {
    const tok = getOrCreateVisitorToken();
    setVisitorToken(tok);
    loadCalendar(tok, true);
    fetch("/api/buyer/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const bal = (d as { starsBalance?: number }).starsBalance;
        if (typeof bal === "number") {
          setPaidStarsBalance(bal);
          setStarsBalance((prev) => Math.max(prev, bal));
        }
      })
      .catch(() => {});
  }, [loadCalendar]);

  const selectedDoor: PublicDoor | null =
    data?.doors.find((d) => d.dayNumber === selectedDay) || data?.doors[0] || null;

  // Auto-save draft per calendar+door so users never lose text
  useEffect(() => {
    if (!selectedDoor || selectedDoor.filled) return;
    const draftKey = `awf_draft_${code}_${selectedDoor.dayNumber}`;
    try {
      const saved = window.localStorage.getItem(draftKey);
      setBody(saved || "");
    } catch {
      setBody("");
    }
  }, [code, selectedDoor?.dayNumber, selectedDoor?.filled]);

  const handleBodyChange = (val: string) => {
    const clipped = val.slice(0, MAX_MESSAGE_LENGTH);
    setBody(clipped);
    if (selectedDoor && !selectedDoor.filled) {
      try {
        window.localStorage.setItem(`awf_draft_${code}_${selectedDoor.dayNumber}`, clipped);
      } catch {
        // Ignore
      }
    }
  };

  const handleSendNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoor || !data) return;
    setFormError(null);

    if (!isAnonymous && !senderName.trim()) {
      setFormError("Please enter your name or toggle anonymous.");
      return;
    }
    if (!body.trim()) {
      setFormError("Please write a message before sealing.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/events/${encodeURIComponent(code)}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dayNumber: selectedDoor.dayNumber,
          senderName: senderName.trim(),
          isAnonymous,
          body: body.trim(),
          sticker,
          wrapType: selectedWrap,
          visitorToken,
          replyEventCode: isAnonymous ? undefined : replyEventCode.trim() || undefined,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        starsAwarded?: number;
        freeStarsBalance?: number;
      };
      if (!res.ok) {
        setFormError(json.error || "Could not send your note.");
        return;
      }

      try {
        window.localStorage.removeItem(`awf_draft_${code}_${selectedDoor.dayNumber}`);
      } catch {
        // Ignore
      }
      if (typeof json.freeStarsBalance === "number") {
        setStarsBalance(Math.max(paidStarsBalance, json.freeStarsBalance));
      }
      trackEvent("door_note_sent", { day: selectedDoor.dayNumber, sticker });
      setJustSealedDay({ dayNumber: selectedDoor.dayNumber, wrap: selectedWrap, sticker });
      setBody("");
      setToast(
        `Day ${selectedDoor.dayNumber} sealed for ${data.ownerName}!${
          json.starsAwarded ? ` You earned +${json.starsAwarded} ★!` : ""
        }`
      );
      setTimeout(() => setToast(null), 4000);
      await loadCalendar(visitorToken, false);
    } catch {
      setFormError("Couldn't send your note right now. Your draft is safe—please tap retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteOwn = async (messageId: string) => {
    if (!window.confirm("Delete your note from this door?")) return;
    try {
      const res = await fetch(`/api/events/${encodeURIComponent(code)}/messages`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messageId, visitorToken }),
      });
      if (res.ok) {
        setToast("Your note was deleted.");
        setTimeout(() => setToast(null), 3000);
        await loadCalendar(visitorToken, false);
      }
    } catch {
      setFormError("Could not delete note right now.");
    }
  };

  const handleClaimWelcome = async () => {
    if (!visitorToken || claimingWelcome) return;
    setClaimingWelcome(true);
    try {
      const res = await fetch("/api/stars/welcome", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorToken }),
      });
      const json = (await res.json()) as { claimed?: boolean; awarded?: number; balance?: number };
      if (res.ok) {
        setCanClaimWelcome(false);
        if (typeof json.balance === "number") {
          setStarsBalance((prev) => Math.max(prev, json.balance!));
        }
        setToast(
          json.claimed
            ? "Welcome gift! +5 Free ★ added — try Gold Foil wrap free!"
            : "Your 5 Free ★ welcome bonus is already in your balance."
        );
        setTimeout(() => setToast(null), 4000);
      }
    } catch {
      // Non-blocking
    } finally {
      setClaimingWelcome(false);
    }
  };

  const handleDirectWrapCheckout = async (
    productId: "wrap_frosted" | "wrap_aurora" | "wrap_grand_sparkle" | "upgrade_golden_calendar"
  ) => {
    if (!data || payingWrap) return;
    setFormError(null);
    if (productId !== "upgrade_golden_calendar") {
      if (!isAnonymous && !senderName.trim()) {
        setFormError("Please enter your name (or check anonymous) before checkout.");
        return;
      }
      if (!body.trim()) {
        setFormError("Please write your note first — your draft is saved automatically during checkout.");
        return;
      }
    }
    setPayingWrap(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          eventCode: data.code,
          returnPath: `/s/${data.code}`,
        }),
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setFormError(json.error || "Could not start Stripe Checkout right now.");
        return;
      }
      window.location.href = json.url;
    } catch {
      setFormError("Network error starting checkout. Your draft is safe — please retry.");
    } finally {
      setPayingWrap(false);
    }
  };

  const jumpToNextOpenDoor = () => {
    if (!data) return;
    setJustSealedDay(null);
    const today = data.todayInTz || new Date().toISOString().slice(0, 10);
    const nextOpen =
      data.doors.find((d) => !d.filled && d.unlockDate >= today) ||
      data.doors.find((d) => !d.filled);
    if (nextOpen) {
      setFormError(null);
      setSelectedDay(nextOpen.dayNumber);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#17264D] py-20 text-center text-[#FFF9ED]">
        <p className="text-base">Opening calendar...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-[#FFF9ED] py-20">
        <div className="site-container max-w-lg text-center">
          <h1 className="font-display text-3xl font-bold text-[#263044]">Calendar Not Found</h1>
          <p className="mt-2 text-[#4B5563]">
            {error || "This link may have expired or been deleted by its organizer."}
          </p>
          <Link href="/" className="btn-primary mt-6 no-underline">
            Create My Free Calendar
          </Link>
        </div>
      </div>
    );
  }

  const themeObj = ALL_THEMES.find((t) => t.id === data.theme) || ALL_THEMES[0];
  const cabinet = CABINET_THEMES[data.theme] || CABINET_THEMES.snowy;
  const isBirthday = data.scene === "birthday_wall" || data.scene === "birthday_countdown";
  const isBirthdayWall = data.scene === "birthday_wall";
  const textPrimary = isBirthday ? "text-[#75435E]" : "text-[#FFF9ED]";
  const textSub = isBirthday ? "text-[#75435E]/80" : "text-[#FFF9ED]/85";

  const renderNoteComposer = (door: PublicDoor) => {
    if (justSealedDay && justSealedDay.dayNumber === door.dayNumber) {
      const sealedSticker = STICKERS.find((s) => s.id === justSealedDay.sticker) || STICKERS[0];
      return (
        <div className="mt-4 space-y-4 text-center">
          <div className="rounded-2xl border-2 border-[#D8A746]/60 bg-gradient-to-b from-[#FFFDF7] to-[#FFF4D6] p-5">
            <div className="mx-auto flex items-center justify-center gap-2">
              <GiftBoxVisual wrap={justSealedDay.wrap} dayLabel={justSealedDay.dayNumber} size="lg" />
              <img src={sealedSticker.src} alt="" width={36} height={36} className="-ml-3 self-end drop-shadow" />
            </div>
            <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#E8F4ED] px-3 py-1 text-xs font-bold text-[#237A57]">
              <Check className="h-3.5 w-3.5" />
              Wax-Sealed &amp; Delivered!
            </p>
            <h3 className="font-display mt-2 text-xl font-bold text-[#263044]">
              Door {justSealedDay.dayNumber} is tucked away for {data.ownerName}
            </h3>
            <p className="mt-1 text-xs text-[#4B5563]">
              Your secret note stays locked until {door.unlockDate} ({data.timezone}).
            </p>
            {data.filledCount < data.totalDoors && data.visitorUsedCount < data.visitorLimit && (
              <button type="button" onClick={jumpToNextOpenDoor} className="btn-primary mt-4 w-full">
                Fill Another Open Door
              </button>
            )}
          </div>

          {!data.isGolden && (
            <div className="rounded-2xl border border-[#D8A746] bg-white p-4 text-left">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#8A520E]">
                <Sparkles className="h-3.5 w-3.5 text-[#D8A746]" />
                Surprise {data.ownerName} even more?
              </p>
              <p className="mt-1 text-xs text-[#4B5563]">
                Turn all {data.totalDoors} doors on {data.ownerName}&apos;s calendar into 24K Gold Foil for the whole season.
              </p>
              <button
                type="button"
                disabled={payingWrap}
                onClick={() => handleDirectWrapCheckout("upgrade_golden_calendar")}
                className="btn-secondary mt-2.5 !min-h-10 w-full !border-[#D8A746] !bg-[#FFF9E6] !text-xs !font-bold !text-[#7A4A0A]"
              >
                {payingWrap ? "Opening Stripe..." : `Make ${data.ownerName}'s calendar golden · $7.99`}
              </button>
            </div>
          )}
        </div>
      );
    }

    if (door.filled) {
      return door.ownMessage ? (
        <div className="mt-4 space-y-4">
          <div className="rounded-2xl border border-[#E5D6BB] bg-white p-4">
            <p className="text-xs font-semibold text-[#85818A]">
              Sent by {door.senderDisplayName}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-base text-[#263044]">
              {door.ownMessage.body}
            </p>
            <button
              type="button"
              onClick={() => handleDeleteOwn(door.ownMessage!.id)}
              className="btn-danger mt-4 !min-h-10 !px-4 !text-xs"
            >
              <Trash2 className="h-4 w-4" />
              Delete My Note
            </button>
          </div>
          {data.filledCount < data.totalDoors && data.visitorUsedCount < data.visitorLimit && (
            <button
              type="button"
              onClick={jumpToNextOpenDoor}
              className="btn-secondary w-full !text-xs"
            >
              Pick Another Open Door
            </button>
          )}
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="rounded-2xl border border-[#E5D6BB] bg-white p-5 text-center">
            <Lock className="mx-auto h-7 w-7 text-[#B52D50]" />
            <p className="mt-2 font-bold text-[#263044]">
              Sealed by {door.senderDisplayName || "a friend"}
            </p>
            <p className="mt-1 text-sm text-[#4B5563]">
              To keep the surprise secret, other friends&apos; messages are never shown here.
            </p>
          </div>
          {data.filledCount < data.totalDoors && (
            <button type="button" onClick={jumpToNextOpenDoor} className="btn-primary w-full">
              Pick an Open Door
            </button>
          )}
        </div>
      );
    }

    if (data.visitorUsedCount >= data.visitorLimit) {
      return (
        <div className="mt-4 rounded-2xl border border-[#A96B16]/30 bg-[#FFF3D9] p-4 text-sm text-[#443B36]">
          You&apos;ve reached the <strong>{data.visitorLimit} free doors</strong> limit for this
          calendar. Thank you for filling {data.ownerName}&apos;s holiday!
        </div>
      );
    }

    const chosenWrap = WRAPS.find((w) => w.id === selectedWrap);
    const isDirectPayWrap =
      selectedWrap === "frosted" ||
      selectedWrap === "northern_lights" ||
      selectedWrap === "grand_sparkle";
    const canUseStarsForDirect =
      isDirectPayWrap && chosenWrap ? starsBalance >= chosenWrap.stars : false;
    const directPriceLabel =
      selectedWrap === "frosted"
        ? "$4.99"
        : selectedWrap === "northern_lights"
        ? "$9.99"
        : "$19.99";
    const directProductId: "wrap_frosted" | "wrap_aurora" | "wrap_grand_sparkle" =
      selectedWrap === "frosted"
        ? "wrap_frosted"
        : selectedWrap === "northern_lights"
        ? "wrap_aurora"
        : "wrap_grand_sparkle";
    const needsGoldStars = selectedWrap === "gold_foil" && starsBalance < 5;

    return (
      <form
        onSubmit={(e) => {
          if (isDirectPayWrap && !canUseStarsForDirect) {
            e.preventDefault();
            handleDirectWrapCheckout(directProductId);
            return;
          }
          handleSendNote(e);
        }}
        className="mt-4 space-y-3.5"
      >
        {/* 8 Fluent 3D Stickers */}
        <div>
          <span className="mb-1.5 block text-xs font-bold tracking-wide text-[#4B5563] uppercase">
            Sticker
          </span>
          <div className="flex flex-wrap gap-1.5">
            {STICKERS.map((s) => (
              <button
                key={s.id}
                type="button"
                title={s.label}
                onClick={() => setSticker(s.id)}
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white transition ${
                  sticker === s.id
                    ? "border-[#B52D50] bg-[#FCEBED]/50 shadow-sm ring-2 ring-[#B52D50]/20"
                    : "border-[#E5D6BB] hover:border-[#C9B08A]"
                }`}
              >
                <img src={s.src} alt={s.label} width={24} height={24} />
              </button>
            ))}
          </div>
        </div>

        {/* Choose a Door Style: 1 Free + 1 Free w/ 5★ Gift + 3 Direct-Pay Tiers ($4.99 / $9.99 / $19.99) */}
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-wide text-[#4B5563] uppercase">
              Choose a Gift Style
            </span>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {canClaimWelcome && (
                <button
                  type="button"
                  disabled={claimingWelcome}
                  onClick={handleClaimWelcome}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#D8A746] bg-gradient-to-r from-[#FFF5CC] to-[#FCE291] px-2.5 py-0.5 text-[11px] font-extrabold text-[#7A4A0A] shadow-sm transition hover:scale-[1.03]"
                >
                  <Gift className="h-3 w-3 text-[#B52D50]" />
                  {claimingWelcome ? "Claiming..." : "Claim 5 Free ★"}
                </button>
              )}
              <span className="inline-flex items-center gap-1 rounded-full border border-[#CBDDF2] bg-[#EAF1FA] px-2.5 py-0.5 font-bold text-[#315D91]">
                <Star className="h-3 w-3 fill-[#D8A746] text-[#D8A746]" />
                {starsBalance}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {(
              [
                {
                  id: "classic",
                  label: "Classic",
                  badge: "Free",
                  badgeTone: "text-[#237A57]",
                  cardBg: "linear-gradient(180deg, #FFFDF9 0%, #F5ECE0 100%)",
                  accentBorder: "#B52D50",
                  sheen: false,
                },
                {
                  id: "gold_foil",
                  label: "Gold Foil",
                  badge: "★ 5",
                  badgeTone: "text-[#9A5B13]",
                  cardBg: "linear-gradient(180deg, #FFFBEF 0%, #FCE8A6 100%)",
                  accentBorder: "#C58C24",
                  sheen: true,
                },
                {
                  id: "frosted",
                  label: "Snow Globe",
                  badge: "$4.99",
                  badgeTone: "text-[#B52D50]",
                  cardBg: "linear-gradient(180deg, #F3FAFF 0%, #CDE5F8 100%)",
                  accentBorder: "#3A74A8",
                  sheen: true,
                },
                {
                  id: "northern_lights",
                  label: "Aurora Sleigh",
                  badge: "$9.99",
                  badgeTone: "text-[#B52D50]",
                  cardBg: "linear-gradient(180deg, #F6F1FF 0%, #E2F4F0 55%, #E4D7FA 100%)",
                  accentBorder: "#7B4DA8",
                  sheen: true,
                },
                {
                  id: "grand_sparkle",
                  label: "Grand Castle",
                  badge: "$19.99",
                  badgeTone: "text-[#B52D50]",
                  cardBg: "linear-gradient(180deg, #FFF8E6 0%, #FBD9B8 55%, #F7C8D4 100%)",
                  accentBorder: "#C58C24",
                  sheen: true,
                },
              ] as const
            ).map((w) => {
              const active = selectedWrap === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setSelectedWrap(w.id)}
                  style={{
                    background: w.cardBg,
                    borderColor: active ? w.accentBorder : "#E5D6BB",
                  }}
                  className={`relative flex cursor-pointer flex-col items-center overflow-hidden rounded-2xl border-2 px-1 pt-2.5 pb-2 text-center transition-all duration-150 ${
                    w.sheen ? "gift-sheen" : ""
                  } ${
                    active
                      ? "-translate-y-0.5 scale-[1.03] shadow-md ring-2 ring-[#B52D50]/20"
                      : "hover:-translate-y-0.5 hover:shadow-sm"
                  }`}
                >
                  {active && (
                    <span className="absolute -top-1.5 -right-1.5 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-[#B52D50] text-white shadow">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                  <GiftBoxVisual wrap={w.id} dayLabel={door.dayNumber} size="sm" />
                  <div className="mt-1.5 text-[10px] leading-tight font-extrabold text-[#263044]">
                    {w.label}
                  </div>
                  <div className={`mt-0.5 text-[11px] font-extrabold ${w.badgeTone}`}>
                    {w.badge}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5D6BB] bg-white/90 px-3 py-2 text-[11px] leading-relaxed text-[#4B5563]">
            <span className="flex-1">
              {selectedWrap === "grand_sparkle" ? (
                <>
                  ✨ <strong>Grand Rose</strong> opens with a <strong>fireworks &amp; rose petals show</strong>, festive fanfare &amp; downloadable PNG keepsake. <strong>One-time payment.</strong>
                </>
              ) : selectedWrap === "northern_lights" ? (
                <>
                  ✨ <strong>Aurora</strong> opens with an <strong>animated Northern Lights sky</strong>, chime &amp; downloadable PNG keepsake. <strong>One-time payment.</strong>
                </>
              ) : selectedWrap === "frosted" ? (
                <>
                  ✨ <strong>Frosted</strong> opens with <strong>falling crystal snowflakes</strong>, winter bell chime &amp; downloadable PNG keepsake. <strong>One-time payment.</strong>
                </>
              ) : selectedWrap === "gold_foil" ? (
                <>
                  ✨ <strong>Gold Foil</strong> opens with <strong>24K gold confetti</strong>, music-box chime &amp; keepsake card — <strong>free with 5 welcome ★</strong>.
                </>
              ) : (
                <>
                  ✨ <strong>Classic</strong> opens as a warm handwritten holiday letter with your 3D sticker — <strong>always free</strong>.
                </>
              )}
            </span>
            <button
              type="button"
              onClick={() => setPreviewRevealOpen(true)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#B52D50]/35 bg-[#FFF2F5] px-2.5 py-1 text-[11px] font-bold text-[#B52D50] transition hover:bg-[#FCE2E8]"
            >
              <Eye className="h-3 w-3" />
              Preview Reveal
            </button>
          </div>

          {needsGoldStars && (
            <p className="mt-2 rounded-xl bg-[#FFF3D9] px-3 py-2 text-xs text-[#8A520E]">
              {canClaimWelcome ? (
                <>
                  Gold Foil is <strong>free with your 5 welcome Stars</strong>!{" "}
                  <button
                    type="button"
                    onClick={handleClaimWelcome}
                    className="cursor-pointer font-bold text-[#B52D50] underline"
                  >
                    Claim 5 Free ★ now
                  </button>
                </>
              ) : (
                <>
                  Need <strong>{5 - starsBalance} more ★</strong> for Gold Foil (earn +1 ★ per note) or{" "}
                  <button
                    type="button"
                    onClick={() => setTopUpOpen(true)}
                    className="cursor-pointer font-bold text-[#B52D50] underline"
                  >
                    top up Stars
                  </button>
                  .
                </>
              )}
            </p>
          )}
        </div>

        {/* Sender Name */}
        <div>
          <label htmlFor="senderName" className="mb-1 block text-xs font-bold text-[#263044]">
            From
          </label>
          <input
            id="senderName"
            type="text"
            maxLength={40}
            disabled={isAnonymous}
            placeholder="Your name (e.g. Alex)"
            value={isAnonymous ? "Anonymous" : senderName}
            onChange={(e) => setSenderName(e.target.value)}
            className="min-h-[42px] w-full rounded-xl border border-[#E5D6BB] bg-white px-3.5 py-2 text-sm text-[#443B36] disabled:bg-[#F4EBDD]"
          />
          <label className="mt-1.5 flex cursor-pointer items-center gap-2 text-xs text-[#4B5563]">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="h-4 w-4 accent-[#B52D50]"
            />
            Send anonymously
          </label>
        </div>

        {/* Secret Note */}
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="noteBody" className="text-xs font-bold text-[#263044]">
              Note for {data.ownerName}
            </label>
            <span className="text-[11px] text-[#85818A]">
              {body.length} / {MAX_MESSAGE_LENGTH}
            </span>
          </div>
          <div className="mb-1.5 flex flex-wrap gap-1">
            {QUICK_NOTE_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleBodyChange(p)}
                className="rounded-full border border-[#E5D6BB] bg-white px-2 py-0.5 text-[10px] text-[#4B5563] hover:border-[#B52D50] hover:text-[#B52D50]"
              >
                + {p.slice(0, 22)}…
              </button>
            ))}
          </div>
          <textarea
            id="noteBody"
            rows={3}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder="A memory, a thank-you, a holiday wish..."
            value={body}
            onChange={(e) => handleBodyChange(e.target.value)}
            className={`w-full rounded-xl border border-[#E5D6BB] bg-white p-3 text-sm leading-relaxed text-[#443B36] focus:border-[#B58B45] focus:outline-none ${
              handwritingPreview ? "font-hand text-lg" : ""
            }`}
          />
          <button
            type="button"
            onClick={() => setHandwritingPreview((v) => !v)}
            className="mt-1 text-[11px] font-semibold text-[#B52D50] underline"
          >
            {handwritingPreview ? "Standard font" : "Preview handwriting font"}
          </button>
        </div>

        {/* Optional Reply Calendar Code */}
        {!isAnonymous && (
          <div>
            <label htmlFor="replyCode" className="mb-1 block text-xs font-bold text-[#263044]">
              Your Calendar Code{" "}
              <span className="font-normal text-[#85818A]">(Optional — lets {data.ownerName} reply)</span>
            </label>
            <input
              id="replyCode"
              type="text"
              maxLength={16}
              placeholder="e.g. a8k3m9p2"
              value={replyEventCode}
              onChange={(e) => setReplyEventCode(e.target.value)}
              className="min-h-[40px] w-full rounded-xl border border-[#E5D6BB] bg-white px-3 py-1.5 text-sm text-[#443B36]"
            />
          </div>
        )}

        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-[#B4233C]/30 bg-[#FCEBED] px-3 py-2 text-xs font-semibold text-[#B4233C]"
          >
            {formError}
          </div>
        )}

        <button type="submit" disabled={submitting || payingWrap} className="btn-primary w-full">
          <Mail className="h-4 w-4" />
          {submitting
            ? "Sealing gift..."
            : payingWrap
            ? "Opening Stripe Checkout..."
            : isDirectPayWrap && !canUseStarsForDirect
            ? `Wrap & Pay ${directPriceLabel} (${chosenWrap?.label})`
            : selectedWrap === "classic"
            ? `Seal Door ${door.dayNumber} (Free)`
            : `Seal Door ${door.dayNumber} (${chosenWrap?.label} · ★ ${chosenWrap?.stars})`}
        </button>

        <p className="text-center text-[11px] text-[#85818A]">
          {isDirectPayWrap && !canUseStarsForDirect ? (
            <>
              One-time Stripe payment · Nothing renews · By paying you agree to our{" "}
              <Link href="/terms-of-service" className="underline hover:text-[#263044]">
                Terms
              </Link>{" "}
              &amp;{" "}
              <Link href="/refund-policy" className="underline hover:text-[#263044]">
                Refund Policy
              </Link>
            </>
          ) : (
            <>
              Classic is free · Gold Foil is free with 5 welcome ★ · {data.visitorUsedCount} /{" "}
              {data.visitorLimit} free doors used
            </>
          )}
        </p>
      </form>
    );
  };

  return (
    <div style={{ background: themeObj.heroBg }} className={`min-h-[85vh] py-8 ${textPrimary}`}>
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {toast && (
          <div
            role="status"
            className="mb-5 flex items-center gap-2 rounded-2xl border border-[#237A57]/40 bg-[#E8F4ED] px-4 py-3 text-sm font-semibold text-[#237A57] shadow-md"
          >
            <Check className="h-4 w-4 shrink-0" />
            {toast}
          </div>
        )}

        {isBirthdayWall ? (
          <div>
            <div className="border-b border-[#EBD5DF] pb-5">
              <p className="text-xs font-bold tracking-wider text-[#C9547D] uppercase">
                Birthday Wish Wall · Zero Signup
              </p>
              <h1 className="font-display mt-1 text-3xl font-bold text-[#75435E] sm:text-4xl">
                {data.ownerName}&apos;s Birthday Surprise
              </h1>
              <p className="mt-1 text-sm text-[#75435E]/80">
                Leave a secret birthday wish for {data.ownerName}. Wishes stay sealed until{" "}
                {data.startDate} ({data.timezone}).
              </p>
            </div>
            <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-[1.2fr_1fr]">
              <div className="space-y-3">
                <h2 className="font-display text-xl font-bold text-[#75435E]">
                  Sealed Wishes ({data.wallContributors?.length || 0})
                </h2>
                {!data.wallContributors?.length ? (
                  <div className="rounded-2xl border border-[#EBD5DF] bg-white/80 p-6 text-sm text-[#4B5563]">
                    Be the first friend to leave a secret birthday wish for {data.ownerName}!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {data.wallContributors.map((w) => {
                      const st = STICKERS.find((s) => s.id === w.sticker) || STICKERS[0];
                      return (
                        <div
                          key={w.id}
                          className="rounded-2xl border border-[#EBD5DF] bg-white p-4 text-[#443B36]"
                        >
                          <div className="flex items-center gap-2.5">
                            <img src={st.src} alt="" width={28} height={28} />
                            <strong className="text-sm text-[#263044]">
                              {w.senderDisplayName}
                            </strong>
                          </div>
                          {w.ownBody ? (
                            <div className="mt-2">
                              <p className="text-sm text-[#4B5563]">{w.ownBody}</p>
                              <button
                                type="button"
                                onClick={() => handleDeleteOwn(w.id)}
                                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#B4233C] underline"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete my wish
                              </button>
                            </div>
                          ) : (
                            <p className="mt-2 flex items-center gap-1.5 text-xs text-[#85818A]">
                              <Lock className="h-3.5 w-3.5" /> Sealed until {data.startDate}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <aside className="rounded-[22px] border border-[#EBD5DF] bg-[#FFF9ED] p-6 text-[#443B36] shadow-xl">
                <h2 className="font-display text-2xl font-bold text-[#75435E]">
                  Write a Birthday Wish
                </h2>
                <p className="mt-1 text-xs text-[#4B5563]">
                  Sealed until {data.startDate} ({data.timezone}).
                </p>
                {renderNoteComposer(
                  data.doors[0]
                    ? { ...data.doors[0], filled: false, ownMessage: null }
                    : {
                        dayNumber: 1,
                        unlockDate: data.startDate,
                        unlocked: false,
                        filled: false,
                        opened: false,
                        senderDisplayName: null,
                        sticker: null,
                        wrapType: null,
                        ownMessage: null,
                      }
                )}
              </aside>
            </div>
          </div>
        ) : (
          /* Left-Right Split Stage Matching Homepage Hero */
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.65fr_1fr]">
            {/* Left: Calendar Title + Storybook 3D Gift Cabinet */}
            <div>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1
                    className={`font-display m-0 text-3xl leading-[1.12] font-bold sm:text-[38px] ${textPrimary}`}
                    style={!isBirthday ? { textShadow: "0 2px 14px rgba(10,16,34,0.45)" } : undefined}
                  >
                    {isBirthday
                      ? `${data.ownerName}'s Birthday Countdown`
                      : `${data.ownerName}'s Advent Calendar`}
                  </h1>
                  <p className={`mt-1 text-sm font-semibold ${isBirthday ? "text-[#C9547D]" : "text-[#F2D58B]"}`}>
                    {data.filledCount} of {data.totalDoors} doors filled · pick an open door to tuck in a secret note
                  </p>
                </div>
              </div>

              {/* 24/12 Bulb Fairy-Light Progress Garland */}
              <div
                className="mt-3 flex items-center justify-between gap-1 rounded-full border border-[#F2D58B]/20 bg-[#0C1633]/45 px-3 py-1.5"
                aria-label={`${data.filledCount} of ${data.totalDoors} holiday lights lit`}
              >
                {data.doors.map((d) => (
                  <span
                    key={d.dayNumber}
                    title={`Day ${d.dayNumber}: ${d.filled ? "Filled" : "Open"}`}
                    style={
                      d.filled
                        ? {
                            background: "#F2D58B",
                            boxShadow: "0 0 8px 2px rgba(242,213,139,0.75)",
                          }
                        : undefined
                    }
                    className={`h-2 w-2 rounded-full transition-all ${
                      d.filled ? "scale-110" : "bg-[#FFF9ED]/20"
                    }`}
                  />
                ))}
              </div>

              <div
                className={`${previewGolden || data.isGolden ? "royal-frame" : cabinet.frameClass} mt-3 rounded-[22px] p-4 transition-all duration-300 sm:p-5`}
                style={{
                  background:
                    previewGolden || data.isGolden
                      ? "linear-gradient(180deg, #3A2208 0%, #221204 100%)"
                      : cabinet.boardBg,
                }}
                aria-label="Advent calendar doors"
              >
                {previewGolden && !data.isGolden && (
                  <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-[#F3CF72]/60 bg-[#4A2A08]/85 px-3 py-1.5 text-xs font-bold text-[#FFE596]">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-[#F3CF72]" />
                      Previewing 24K Golden Calendar — all {data.totalDoors} doors shine in gold!
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewGolden(false)}
                      className="cursor-pointer underline hover:text-white"
                    >
                      Exit Preview
                    </button>
                  </div>
                )}
                <div
                  className={
                    data.mode === 24
                      ? "grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:gap-3"
                      : "grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-3.5"
                  }
                >
                  {data.doors.map((door) => {
                    const isSelected = selectedDoor?.dayNumber === door.dayNumber;
                    const today = data.todayInTz || "";
                    const isToday = Boolean(today && door.unlockDate === today);
                    const isPastEmpty = Boolean(today && door.unlockDate < today && !door.filled);
                    const showGoldMode = Boolean(data.isGolden || previewGolden);
                    const giftSrc = getDoorGiftImage(
                      data.theme,
                      door.dayNumber,
                      data.mode,
                      door.filled ? door.wrapType : selectedWrap,
                      showGoldMode
                    );

                    return (
                      <button
                        key={door.dayNumber}
                        type="button"
                        onClick={() => {
                          setFormError(null);
                          setSelectedDay(door.dayNumber);
                        }}
                        style={{
                          background: door.filled
                            ? cabinet.slotBg
                            : isSelected
                            ? "rgba(255,249,237,0.14)"
                            : isPastEmpty
                            ? "rgba(10,18,40,0.18)"
                            : "rgba(10,18,40,0.34)",
                          borderColor: isSelected
                            ? "#F2D58B"
                            : isToday
                            ? "#F2D58B"
                            : door.filled
                            ? cabinet.slotBorder
                            : isPastEmpty
                            ? "rgba(255,249,237,0.16)"
                            : "rgba(255,249,237,0.36)",
                        }}
                        className={`group relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 p-1 transition-all duration-150 ${
                          door.filled || isSelected || isToday ? "border-solid" : "border-dashed"
                        } ${
                          isSelected
                            ? "scale-[1.04] shadow-[0_0_24px_rgba(242,213,139,0.5)] ring-2 ring-[#F2D58B]/80"
                            : isPastEmpty
                            ? "opacity-55 hover:-translate-y-0.5 hover:border-[#F2D58B]/70 hover:opacity-95"
                            : "hover:-translate-y-0.5 hover:border-[#F2D58B] hover:bg-white/10"
                        }`}
                      >
                        {door.filled ? (
                          <>
                            <img
                              src={giftSrc}
                              alt={`Day ${door.dayNumber} filled gift`}
                              width={130}
                              height={130}
                              style={
                                door.wrapType === "grand_sparkle"
                                  ? { filter: "drop-shadow(0 0 14px rgba(243,207,114,0.88))" }
                                  : door.wrapType === "northern_lights"
                                  ? { filter: "drop-shadow(0 0 12px rgba(140,232,208,0.8))" }
                                  : door.wrapType === "frosted"
                                  ? { filter: "drop-shadow(0 0 10px rgba(148,201,238,0.8))" }
                                  : undefined
                              }
                              className="h-[82%] w-[82%] -mt-2 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] transition-transform duration-150 group-hover:scale-105"
                            />
                            <span className="font-display pointer-events-none absolute top-1 left-1 z-10 rounded bg-black/55 px-1.5 py-0.5 text-[10px] leading-none font-bold text-[#FFF9ED]">
                              {door.dayNumber}
                            </span>
                            <span className="pointer-events-none absolute right-1 bottom-1 left-1 z-10 truncate rounded-md border border-black/15 bg-[#FFF9ED]/95 px-1.5 py-0.5 text-center text-[10px] leading-tight font-bold text-[#263044] shadow">
                              {door.ownMessage ? "You ★" : door.senderDisplayName || "Friend"}
                            </span>
                            {door.ownMessage && (
                              <span className="pointer-events-none absolute top-1 right-1 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-[#237A57] text-white shadow">
                                <Check className="h-2.5 w-2.5" />
                              </span>
                            )}
                          </>
                        ) : isSelected ? (
                          <>
                            <img
                              src={giftSrc}
                              alt=""
                              width={120}
                              height={120}
                              className="h-full w-full object-contain opacity-80 drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]"
                            />
                            <img
                              src={(STICKERS.find((s) => s.id === sticker) || STICKERS[0]).src}
                              alt=""
                              width={22}
                              height={22}
                              className="pointer-events-none absolute top-1 right-1 z-10 drop-shadow"
                            />
                            <span className="font-display pointer-events-none absolute top-1 left-1.5 z-10 text-sm font-bold text-[#F2D58B] drop-shadow">
                              {door.dayNumber}
                            </span>
                            <span className="pointer-events-none absolute bottom-1 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#F2D58B] px-2 py-0.5 text-[10px] leading-none font-extrabold text-[#3E1E0B] shadow">
                              ✎ Wrapping
                            </span>
                          </>
                        ) : previewGolden && !data.isGolden ? (
                          <>
                            <img
                              src={giftSrc}
                              alt=""
                              width={120}
                              height={120}
                              style={{ filter: "drop-shadow(0 0 12px rgba(243,207,114,0.75))" }}
                              className="h-[82%] w-[82%] object-contain opacity-90"
                            />
                            <span className="font-display pointer-events-none absolute bottom-1 left-1/2 z-10 -translate-x-1/2 rounded-md border border-[#E6B951]/60 bg-[#FFF9ED] px-1.5 py-0.5 text-[11px] leading-none font-bold text-[#5C3408] shadow">
                              {door.dayNumber}
                            </span>
                          </>
                        ) : (
                          <>
                            <span
                              className={`font-display text-lg font-bold transition group-hover:text-[#F2D58B] sm:text-xl ${
                                isToday ? "text-[#F2D58B]" : isPastEmpty ? "text-[#FFF9ED]/55" : "text-[#FFF9ED]/90"
                              }`}
                            >
                              {door.dayNumber}
                            </span>
                            {isToday ? (
                              <span className="mt-0.5 rounded-full bg-[#F2D58B] px-1.5 py-0.5 text-[9px] leading-none font-extrabold text-[#3E1E0B]">
                                Today
                              </span>
                            ) : isPastEmpty ? (
                              <span className="mt-0.5 text-[9px] font-medium text-[#FFF9ED]/45">
                                Passed
                              </span>
                            ) : (
                              <span className="mt-0.5 text-[10px] font-medium text-[#FFF9ED]/55 transition group-hover:text-[#F2D58B]">
                                {door.unlockDate.slice(5)}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Wax-Sealed Postcard Ritual Preview */}
              {selectedDoor && !selectedDoor.filled && (
                <div className="mt-5 rounded-[20px] border-2 border-[#E5D6BB]/80 bg-gradient-to-br from-[#FFFDF7] via-[#FFF9ED] to-[#F7ECDA] p-5 text-[#263044] shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#E5D6BB] pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={(STICKERS.find((s) => s.id === sticker) || STICKERS[0]).src}
                        alt=""
                        width={30}
                        height={30}
                        className="drop-shadow-sm"
                      />
                      <div>
                        <p className="text-[11px] font-extrabold tracking-wider text-[#B52D50] uppercase">
                          Live Letter Preview · Door {selectedDoor.dayNumber}
                        </p>
                        <p className="text-xs text-[#6B7280]">
                          To <strong>{data.ownerName}</strong> · Unlocks {selectedDoor.unlockDate}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-[#D8A746]/60 bg-[#FFF5D6] px-2.5 py-0.5 text-[11px] font-bold text-[#8A520E]">
                      {WRAPS.find((w) => w.id === selectedWrap)?.label || "Classic"}
                    </span>
                  </div>
                  <p className="font-hand mt-3 min-h-[48px] whitespace-pre-wrap text-2xl leading-snug text-[#263044]">
                    {body.trim()
                      ? body
                      : `Dear ${data.ownerName}, your secret wish will appear right here as you write...`}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#6B7280]">
                    <span>
                      From:{" "}
                      <strong className="text-[#263044]">
                        {isAnonymous ? "Secret Friend (Anonymous)" : senderName.trim() || "Your Name"}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B52D50]">
                      <Lock className="h-3 w-3" /> Sealed until reveal day
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[#F2D58B]/25 bg-[#0F1A38]/55 px-5 py-4">
                <div>
                  <p className="font-display text-base font-bold text-[#FFF9ED]">
                    Want friends to fill a calendar for you too?
                  </p>
                  <p className="text-xs text-[#FFF9ED]/75">
                    Create your own 24-door or 12-day calendar free in 30 seconds.
                  </p>
                </div>
                <Link href="/" className="btn-primary !min-h-10 !px-5 !text-xs no-underline">
                  Create My Free Calendar
                </Link>
              </div>
            </div>

            {/* Right: Inline Warm-Paper Note & Gift Sidebar + Golden Calendar Gift Option */}
            <aside
              className="space-y-4 lg:sticky lg:top-20"
              aria-label="Write a note sidebar"
            >
              <div className="rounded-[22px] border border-[#E5D6BB] bg-[#FFF9ED] p-5 text-[#443B36] shadow-2xl sm:p-6">
                {selectedDoor && (
                  <>
                    <div className="border-b border-[#E5D6BB] pb-3">
                      <p className="text-sm font-bold text-[#263044]">
                        Door {selectedDoor.dayNumber} for {data.ownerName}{" "}
                        <span className="font-normal text-[#4B5563]">
                          · unlocks {selectedDoor.unlockDate}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-[#85818A]">
                        {selectedDoor.filled
                          ? selectedDoor.ownMessage
                            ? "You already sealed a note in this door."
                            : "This door is already filled — tap an open door on the left."
                          : "Tap another open door on the left to switch."}
                      </p>
                    </div>

                    {renderNoteComposer(selectedDoor)}
                  </>
                )}
              </div>

              {/* Dedicated Whole-Calendar 24K Golden Upgrade Card (Friend can preview & gift it anytime!) */}
              {!isBirthday && !data.isGolden && (
                <div className="gift-sheen relative overflow-hidden rounded-[22px] border-2 border-[#E6B951] bg-gradient-to-b from-[#FFFDF3] via-[#FFF6D6] to-[#FDEAB0] p-5 text-center text-[#3E2408] shadow-xl">
                  <div className="mx-auto flex max-w-[190px] items-center justify-center gap-2">
                    <GiftBoxVisual wrap="gold_foil" dayLabel="1" size="sm" />
                    <GiftBoxVisual wrap="gold_foil" dayLabel="12" size="md" />
                    <GiftBoxVisual wrap="gold_foil" dayLabel="24" size="sm" />
                  </div>
                  <p className="mt-2.5 text-[10px] font-extrabold tracking-widest text-[#A66A12] uppercase">
                    ✦ Whole-Calendar Skin Upgrade ✦
                  </p>
                  <h2 className="font-display mt-1 text-xl font-bold text-[#263044]">
                    Make {data.ownerName}&apos;s Calendar Golden · $7.99
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C4626]">
                    Turns all {data.totalDoors} doors into shimmering 24K Gold Foil with golden
                    confetti reveals every morning — visible to {data.ownerName} &amp; every friend.
                  </p>
                  <div className="mt-3.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewGolden((v) => !v)}
                      className="btn-secondary !min-h-10 !border-[#D8A746] !bg-white !px-3 !text-xs !font-bold !text-[#7A4A0A]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {previewGolden ? "Exit Preview" : "Preview Gold"}
                    </button>
                    <button
                      type="button"
                      disabled={payingWrap}
                      onClick={() => handleDirectWrapCheckout("upgrade_golden_calendar")}
                      className="btn-primary !min-h-10 !px-3 !text-xs"
                    >
                      {payingWrap ? "Opening..." : "Gift It · $7.99"}
                    </button>
                  </div>
                  <p className="mt-2 text-[10px] text-[#7C5B2B]">
                    One-time Stripe payment · Nothing renews ·{" "}
                    <Link href="/terms-of-service" className="underline hover:text-[#3E2408]">
                      Terms
                    </Link>{" "}
                    &amp;{" "}
                    <Link href="/refund-policy" className="underline hover:text-[#3E2408]">
                      Refund Policy
                    </Link>
                  </p>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>

      <GiftRevealModal
        open={previewRevealOpen}
        onClose={() => setPreviewRevealOpen(false)}
        dayNumber={selectedDoor?.dayNumber || 1}
        unlockDate={selectedDoor?.unlockDate || data.startDate}
        ownerName={data.ownerName}
        senderDisplayName={isAnonymous ? "Anonymous" : senderName.trim() || "Alex"}
        body={body}
        stickerId={sticker}
        wrapType={selectedWrap}
        isPreview
        onUpgradeFromPreview={
          selectedWrap === "frosted"
            ? () => handleDirectWrapCheckout("wrap_frosted")
            : selectedWrap === "northern_lights"
            ? () => handleDirectWrapCheckout("wrap_aurora")
            : selectedWrap === "grand_sparkle"
            ? () => handleDirectWrapCheckout("wrap_grand_sparkle")
            : selectedWrap === "gold_foil" && canClaimWelcome
            ? () => handleClaimWelcome()
            : undefined
        }
        upgradeCtaLabel={
          selectedWrap === "frosted"
            ? "Use Frosted · $4.99"
            : selectedWrap === "northern_lights"
            ? "Use Aurora · $9.99"
            : selectedWrap === "grand_sparkle"
            ? "Use Grand Rose · $19.99"
            : selectedWrap === "gold_foil" && canClaimWelcome
            ? "Claim 5 Free ★ to Unlock"
            : undefined
        }
      />

      <StarsTopUpModal
        open={topUpOpen}
        onClose={() => setTopUpOpen(false)}
        contextTitle={`Wrap your note in ${
          WRAPS.find((w) => w.id === selectedWrap)?.label || "a Special Wrap"
        }`}
        shortfall={Math.max(
          0,
          (WRAPS.find((w) => w.id === selectedWrap)?.stars || 0) - starsBalance
        )}
        eventCode={data.code}
        returnPath={`/s/${data.code}`}
      />
    </div>
  );
}
