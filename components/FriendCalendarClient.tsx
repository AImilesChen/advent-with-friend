"use client";

import Link from "next/link";
import { Check, Lock, Mail, Star, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { GiftBoxVisual } from "@/components/GiftBoxVisual";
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
  isGolden?: boolean;
  freeStarsBalance?: number;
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
          const firstOpen = json.doors.find((d) => !d.filled) || json.doors[0];
          setSelectedDay(firstOpen.dayNumber);
        }
        if (typeof json.freeStarsBalance === "number") {
          setStarsBalance((prev) => Math.max(prev, json.freeStarsBalance || 0));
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
      setBody("");
      setToast(
        `Day ${selectedDoor.dayNumber} sealed!${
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

  const jumpToNextOpenDoor = () => {
    if (!data) return;
    const nextOpen = data.doors.find((d) => !d.filled);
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
    const starsShortfall =
      chosenWrap && chosenWrap.stars > 0 && starsBalance < chosenWrap.stars
        ? chosenWrap.stars - starsBalance
        : 0;

    return (
      <form onSubmit={handleSendNote} className="mt-4 space-y-3.5">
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

        {/* Gift Wrapping */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-bold tracking-wide text-[#4B5563] uppercase">
              Gift Wrap
            </span>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1FA] px-2.5 py-0.5 font-bold text-[#315D91]">
                <Star className="h-3 w-3 fill-[#D8A746] text-[#D8A746]" />
                {starsBalance}
              </span>
              <button
                type="button"
                onClick={() => setTopUpOpen(true)}
                className="font-bold text-[#B52D50] underline"
              >
                + Get more
              </button>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {WRAPS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedWrap(w.id)}
                className={`flex flex-col items-center rounded-xl border-2 bg-white px-1 py-2 text-center transition ${
                  selectedWrap === w.id
                    ? "border-[#B52D50] bg-[#FFF4F6] ring-1 ring-[#B52D50]/25"
                    : "border-[#E5D6BB] hover:border-[#C9B08A]"
                }`}
              >
                <GiftBoxVisual wrap={w.id} dayLabel={door.dayNumber} size="sm" />
                <div className="mt-1.5 text-[10px] leading-tight font-bold text-[#263044]">
                  {w.label}
                </div>
                <div className="mt-0.5 text-[10px] font-semibold text-[#237A57]">
                  {w.stars === 0 ? "Free" : `★ ${w.stars}`}
                </div>
              </button>
            ))}
          </div>
          {starsShortfall > 0 && chosenWrap && (
            <p className="mt-2 rounded-xl bg-[#FFF3D9] px-3 py-2 text-xs text-[#A96B16]">
              You need <strong>{starsShortfall} more Stars</strong> for {chosenWrap.label}.{" "}
              <button
                type="button"
                onClick={() => setTopUpOpen(true)}
                className="font-bold text-[#B52D50] underline"
              >
                Get more Stars
              </button>{" "}
              or switch to Classic (Free).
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

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          <Mail className="h-4 w-4" />
          {submitting
            ? "Sealing gift..."
            : selectedWrap === "classic"
            ? `Seal Door ${door.dayNumber} (Free)`
            : `Seal Door ${door.dayNumber} (${chosenWrap?.label})`}
        </button>

        <p className="text-center text-[11px] text-[#85818A]">
          Earn <strong>+1 ★</strong> for every note you leave · {data.visitorUsedCount} /{" "}
          {data.visitorLimit} free doors used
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

              <div
                className={`${cabinet.frameClass} mt-4 rounded-[22px] p-4 sm:p-5`}
                style={{ background: cabinet.boardBg }}
                aria-label="Advent calendar doors"
              >
                <div
                  className={
                    data.mode === 24
                      ? "grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:gap-3"
                      : "grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-3.5"
                  }
                >
                  {data.doors.map((door) => {
                    const isSelected = selectedDoor?.dayNumber === door.dayNumber;
                    const giftSrc = getDoorGiftImage(
                      data.theme,
                      door.dayNumber,
                      data.mode,
                      door.wrapType,
                      data.isGolden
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
                          background: door.filled ? cabinet.slotBg : "rgba(10,18,40,0.28)",
                          borderColor: isSelected
                            ? "#F2D58B"
                            : door.filled
                            ? cabinet.slotBorder
                            : "rgba(255,249,237,0.26)",
                        }}
                        className={`group relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border p-1 transition-all duration-150 ${
                          door.filled ? "border-solid" : "border-dashed"
                        } ${
                          isSelected
                            ? "scale-[1.03] shadow-[0_0_20px_rgba(242,213,139,0.42)] ring-2 ring-[#F2D58B]"
                            : "hover:-translate-y-0.5 hover:border-[#F2D58B]/70"
                        }`}
                      >
                        {door.filled ? (
                          <>
                            <img
                              src={giftSrc}
                              alt={`Day ${door.dayNumber} filled gift`}
                              width={130}
                              height={130}
                              className="h-full w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] transition-transform duration-150 group-hover:scale-105"
                            />
                            <span className="font-display pointer-events-none absolute bottom-1 left-1/2 z-10 -translate-x-1/2 rounded-md border border-black/15 bg-[#FFF9ED] px-1.5 py-0.5 text-[11px] leading-none font-bold text-[#263044] shadow">
                              {door.dayNumber}
                            </span>
                            {door.ownMessage && (
                              <span className="pointer-events-none absolute top-1 right-1 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-[#237A57] text-white shadow">
                                <Check className="h-2.5 w-2.5" />
                              </span>
                            )}
                          </>
                        ) : (
                          <>
                            <span
                              className={`font-display text-lg font-bold sm:text-xl ${
                                isSelected ? "text-[#F2D58B]" : "text-[#FFF9ED]/85"
                              }`}
                            >
                              {door.dayNumber}
                            </span>
                            <span className="mt-0.5 text-[10px] font-semibold text-[#FFF9ED]/55">
                              {isSelected ? "Selected" : "Open"}
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[#F2D58B]/25 bg-[#0F1A38]/55 px-5 py-4">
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

            {/* Right: Inline Warm-Paper Note & Gift Sidebar */}
            <aside
              className="rounded-[22px] border border-[#E5D6BB] bg-[#FFF9ED] p-5 text-[#443B36] shadow-2xl sm:p-6 lg:sticky lg:top-20"
              aria-label="Write a note sidebar"
            >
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
            </aside>
          </div>
        )}
      </div>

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
