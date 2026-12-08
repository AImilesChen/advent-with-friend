"use client";

import Link from "next/link";
import { Check, Lock, Mail, Star, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { GiftBoxVisual } from "@/components/GiftBoxVisual";
import { StarsTopUpModal } from "@/components/StarsTopUpModal";
import { trackEvent } from "@/lib/analytics";
import { ALL_THEMES, MAX_MESSAGE_LENGTH, QUICK_NOTE_PROMPTS, STICKERS, WRAPS } from "@/lib/constants";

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

const DOOR_COLORS = [
  "bg-[#B52D50]",
  "bg-[#267456]",
  "bg-[#477CA4]",
  "bg-[#9664A1]",
  "bg-[#B52D50]",
  "bg-[#267456]",
];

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

  // Active modal state
  const [selectedDoor, setSelectedDoor] = useState<PublicDoor | null>(null);
  const [senderName, setSenderName] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [body, setBody] = useState("");
  const [sticker, setSticker] = useState<string>("heart");
  const [selectedWrap, setSelectedWrap] = useState<string>("classic");
  const [handwritingPreview, setHandwritingPreview] = useState(false);
  const [replyEventCode, setReplyEventCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [starsBalance, setStarsBalance] = useState(0);
  const [paidStarsBalance, setPaidStarsBalance] = useState(0);
  const [topUpOpen, setTopUpOpen] = useState(false);

  const loadCalendar = useCallback(
    async (tok: string) => {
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
    loadCalendar(tok);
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

  // Auto-save draft per calendar+door so users never lose text
  useEffect(() => {
    if (!selectedDoor || selectedDoor.filled) return;
    const draftKey = `awf_draft_${code}_${selectedDoor.dayNumber}`;
    try {
      const saved = window.localStorage.getItem(draftKey);
      if (saved) setBody(saved);
    } catch {
      // Ignore
    }
  }, [code, selectedDoor]);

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
    setModalError(null);

    if (!isAnonymous && !senderName.trim()) {
      setModalError("Please enter your name or toggle anonymous.");
      return;
    }
    if (!body.trim()) {
      setModalError("Please write a message before sealing.");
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
      const json = (await res.json()) as { error?: string; starsAwarded?: number; freeStarsBalance?: number };
      if (!res.ok) {
        setModalError(json.error || "Could not send your note.");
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
      setSelectedDoor(null);
      setToast(
        `Day ${selectedDoor.dayNumber} sealed!${
          json.starsAwarded ? ` You earned +${json.starsAwarded} ★!` : ""
        }`
      );
      setTimeout(() => setToast(null), 4000);
      await loadCalendar(visitorToken);
    } catch {
      setModalError("Couldn't send your note right now. Your draft is safe—please tap retry.");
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
        setSelectedDoor(null);
        setToast("Your note was deleted.");
        setTimeout(() => setToast(null), 3000);
        await loadCalendar(visitorToken);
      }
    } catch {
      setModalError("Could not delete note right now.");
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
  const isBirthday = data.scene === "birthday_wall" || data.scene === "birthday_countdown";
  const isBirthdayWall = data.scene === "birthday_wall";
  const textPrimary = isBirthday ? "text-[#75435E]" : "text-[#FFF9ED]";
  const textSub = isBirthday ? "text-[#75435E]/80" : "text-[#FFF9ED]/85";

  return (
    <div style={{ background: themeObj.heroBg }} className={`min-h-[80vh] py-10 ${textPrimary}`}>
      <div className="site-container">
        <div
          className={`flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-end ${
            isBirthday ? "border-[#EBD5DF]" : "border-[#FFF9ED]/15"
          }`}
        >
          <div>
            <p
              className={`text-xs font-bold tracking-wider uppercase ${
                isBirthday ? "text-[#C9547D]" : "text-[#F2D58B]"
              }`}
            >
              {isBirthdayWall
                ? "Birthday Wish Wall · Zero Signup"
                : isBirthday
                ? "Birthday Countdown · Zero Signup"
                : "Friend Contribution Page · Zero Signup"}
            </p>
            <h1 className={`font-display mt-1 text-3xl font-bold sm:text-4xl ${textPrimary}`}>
              {isBirthday
                ? `${data.ownerName}'s Birthday Surprise`
                : `${data.ownerName}'s Advent Calendar`}
            </h1>
            <p className={`mt-1.5 text-sm ${textSub}`}>
              {isBirthdayWall
                ? `Leave a secret birthday wish for ${data.ownerName}. All wishes stay sealed until ${data.startDate} (${data.timezone}).`
                : `Pick an empty door to tuck in a secret note. Doors unlock one morning at a time in ${data.timezone}.`}
            </p>
          </div>
          <div
            className={`rounded-2xl border px-4 py-3 text-xs ${
              isBirthday
                ? "border-[#EBD5DF] bg-white/85 text-[#75435E]"
                : "border-[#F2D58B]/30 bg-[#0F1A38]/55 text-[#FFF9ED]"
            }`}
          >
            <div className={`font-bold ${isBirthday ? "text-[#C9547D]" : "text-[#F2D58B]"}`}>
              {isBirthdayWall
                ? `${data.filledCount} birthday wishes collected`
                : `${data.filledCount} / ${data.totalDoors} doors filled`}
            </div>
            <div className="mt-0.5 opacity-85">
              Your free notes used: {data.visitorUsedCount} / {data.visitorLimit}
            </div>
          </div>
        </div>

        {toast && (
          <div
            role="status"
            className="mt-5 flex items-center gap-2 rounded-2xl border border-[#237A57]/40 bg-[#E8F4ED] px-4 py-3 text-sm font-semibold text-[#237A57]"
          >
            <Check className="h-4 w-4 shrink-0" />
            {toast}
          </div>
        )}

        {isBirthdayWall ? (
          <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.2fr]">
            <div className="rounded-[22px] border border-[#EBD5DF] bg-[#FFF9ED] p-6 text-[#443B36] shadow-lg">
              <h2 className="font-display text-2xl font-bold text-[#75435E]">
                Write a Birthday Wish for {data.ownerName}
              </h2>
              <p className="mt-1 text-sm text-[#4B5563]">
                Your wish stays sealed until {data.startDate}.
              </p>
              {data.visitorUsedCount >= data.visitorLimit ? (
                <p className="mt-4 rounded-xl bg-[#FFF3D9] p-3 text-sm text-[#A96B16]">
                  You&apos;ve reached the {data.visitorLimit} free wishes limit for this page.
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setModalError(null);
                    setSelectedDoor(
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
                    );
                  }}
                  className="mt-5 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#F4B6C8] bg-gradient-to-b from-[#EC91AD] to-[#C9547D] px-6 py-3 text-base font-bold text-white shadow-md"
                >
                  <Mail className="h-4 w-4" />
                  Add My Birthday Wish
                </button>
              )}
            </div>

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
                          <strong className="text-sm text-[#263044]">{w.senderDisplayName}</strong>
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
          </div>
        ) : (
          <div
            className={
              data.mode === 24
                ? "mt-7 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6"
                : "mt-7 grid grid-cols-3 gap-3.5 sm:grid-cols-4"
            }
          >
            {data.doors.map((door, idx) => {
              const isLast = door.dayNumber === data.mode;
              const wrapBg =
                data.isGolden || door.wrapType === "gold_foil"
                  ? "bg-gradient-to-br from-[#F6DF98] via-[#D8A746] to-[#B5822E]"
                  : door.wrapType === "frosted"
                  ? "bg-gradient-to-br from-[#EAF4FF] via-[#B8D4EE] to-[#7CA7CF]"
                  : door.wrapType === "northern_lights"
                  ? "bg-gradient-to-br from-[#17264D] via-[#267456] to-[#9664A1]"
                  : door.filled
                  ? "bg-[#263D70]"
                  : isLast
                  ? "bg-gradient-to-br from-[#D8A746] to-[#B58B45]"
                  : DOOR_COLORS[idx % DOOR_COLORS.length];

              return (
                <button
                  key={door.dayNumber}
                  type="button"
                  onClick={() => {
                    setModalError(null);
                    setSelectedDoor(door);
                  }}
                  className={`gift-door-tile ${wrapBg} flex aspect-square cursor-pointer flex-col items-center justify-center p-2 text-center`}
                >
                  <span className="font-display relative z-10 rounded-full border border-[#F2D58B]/60 bg-[#17264D]/85 px-2.5 py-0.5 text-base font-bold text-[#FFF9ED]">
                    {door.dayNumber}
                  </span>
                  <span className="relative z-10 mt-1.5 rounded bg-[#17264D]/85 px-2 py-0.5 text-[10px] font-bold text-[#FFF9ED]">
                    {door.filled
                      ? door.ownMessage
                        ? "Your Note"
                        : door.senderDisplayName || "Filled"
                      : "Open Slot"}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-10 rounded-[20px] border border-[#F2D58B]/30 bg-[#0F1A38]/55 p-6 text-center">
          <p className="font-display text-xl font-bold text-[#FFF9ED]">
            Want friends to fill a calendar for you too?
          </p>
          <p className="mt-1 text-sm text-[#FFF9ED]/80">
            Create your own 24-door or 12-day calendar free in 30 seconds.
          </p>
          <Link href="/" className="btn-primary mt-4 no-underline">
            Create My Free Calendar
          </Link>
        </div>
      </div>

      {/* Letter Editor / Door Status Modal */}
      {selectedDoor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C1223]/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Day ${selectedDoor.dayNumber} door`}
        >
          <div className="max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-[22px] border border-[#E5D6BB] bg-[#FFF9ED] p-6 text-[#443B36] shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-wide text-[#B52D50] uppercase">
                  Day {selectedDoor.dayNumber} · Unlocks {selectedDoor.unlockDate}
                </p>
                <h2 className="font-display mt-0.5 text-2xl font-bold text-[#263044]">
                  {selectedDoor.filled
                    ? selectedDoor.ownMessage
                      ? "Your Sealed Note"
                      : "This Door Is Filled"
                    : `Secret Note for ${data.ownerName}`}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelectedDoor(null)}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5D6BB] bg-white text-[#263044]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedDoor.filled ? (
              <div className="mt-4">
                {selectedDoor.ownMessage ? (
                  <div className="rounded-2xl border border-[#E5D6BB] bg-white p-4">
                    <p className="text-xs font-semibold text-[#85818A]">
                      Sent by {selectedDoor.senderDisplayName}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-base text-[#263044]">
                      {selectedDoor.ownMessage.body}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDeleteOwn(selectedDoor.ownMessage!.id)}
                      className="btn-danger mt-4 !min-h-10 !px-4 !text-xs"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete My Note
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#E5D6BB] bg-white p-5 text-center">
                    <Lock className="mx-auto h-7 w-7 text-[#B52D50]" />
                    <p className="mt-2 font-bold text-[#263044]">
                      Sealed by {selectedDoor.senderDisplayName || "a friend"}
                    </p>
                    <p className="mt-1 text-sm text-[#4B5563]">
                      To keep the surprise secret, other friends&apos; messages are never shown
                      here. Pick another open door to leave your own note!
                    </p>
                  </div>
                )}
              </div>
            ) : data.visitorUsedCount >= data.visitorLimit ? (
              <div className="mt-4 rounded-2xl border border-[#A96B16]/30 bg-[#FFF3D9] p-4 text-sm text-[#443B36]">
                You&apos;ve reached the <strong>{data.visitorLimit} free doors</strong> limit for
                this calendar. Thank you for filling {data.ownerName}&apos;s holiday!
              </div>
            ) : (
              <form onSubmit={handleSendNote} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="senderName" className="mb-1 block text-xs font-bold text-[#263044]">
                    Your Name
                  </label>
                  <input
                    id="senderName"
                    type="text"
                    maxLength={40}
                    disabled={isAnonymous}
                    placeholder="e.g. Alex"
                    value={isAnonymous ? "Anonymous" : senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-[#E5D6BB] bg-white px-3.5 py-2 text-base text-[#443B36] disabled:bg-[#F4EBDD]"
                  />
                  <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-[#4B5563]">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="h-4 w-4 accent-[#B52D50]"
                    />
                    Send anonymously (hides your name and disables direct replies)
                  </label>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label htmlFor="noteBody" className="text-xs font-bold text-[#263044]">
                      Your Secret Note
                    </label>
                    <span className="text-xs text-[#85818A]">
                      {body.length} / {MAX_MESSAGE_LENGTH}
                    </span>
                  </div>
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {QUICK_NOTE_PROMPTS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handleBodyChange(p)}
                        className="rounded-full border border-[#E5D6BB] bg-white px-2.5 py-1 text-[11px] text-[#4B5563] hover:border-[#B52D50] hover:text-[#B52D50]"
                      >
                        + {p.slice(0, 24)}…
                      </button>
                    ))}
                  </div>
                  <textarea
                    id="noteBody"
                    rows={4}
                    maxLength={MAX_MESSAGE_LENGTH}
                    placeholder="Write a warm wish, inside joke, or favorite memory..."
                    value={body}
                    onChange={(e) => handleBodyChange(e.target.value)}
                    className={`w-full rounded-xl border border-[#E5D6BB] bg-white p-3.5 text-base leading-relaxed text-[#443B36] focus:border-[#B58B45] focus:outline-none ${
                      handwritingPreview ? "font-hand text-xl" : ""
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setHandwritingPreview((v) => !v)}
                    className="mt-1 text-xs font-semibold text-[#B52D50] underline"
                  >
                    {handwritingPreview ? "Switch to standard font" : "Preview in handwriting font"}
                  </button>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-bold text-[#263044]">
                    Pick a Free Sticker (8 Festive Icons)
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {STICKERS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSticker(s.id)}
                        className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl border-2 bg-white p-1.5 text-[11px] font-bold ${
                          sticker === s.id
                            ? "border-[#B52D50] bg-[#FCEBED]/40"
                            : "border-[#E5D6BB]"
                        }`}
                      >
                        <img src={s.src} alt="" width={28} height={28} />
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#263044]">Gift Wrapping</span>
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
                  <div className="grid grid-cols-4 gap-2">
                    {WRAPS.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setSelectedWrap(w.id)}
                        className={`flex flex-col items-center rounded-xl border-2 bg-white px-1.5 pt-3.5 pb-2 text-center transition ${
                          selectedWrap === w.id
                            ? "border-[#B52D50] ring-2 ring-[#B52D50]/15"
                            : "border-[#E5D6BB]"
                        }`}
                      >
                        <GiftBoxVisual wrap={w.id} dayLabel={selectedDoor.dayNumber} size="sm" />
                        <div className="mt-2 text-[11px] leading-tight font-bold text-[#263044]">
                          {w.label}
                        </div>
                        <div className="mt-0.5 text-[10px] font-semibold text-[#237A57]">
                          {w.stars === 0 ? "Free" : `★ ${w.stars}`}
                        </div>
                      </button>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#85818A]">
                    Earn <strong>+1 ★</strong> for every note you leave &amp; <strong>+1 ★</strong>{" "}
                    for each door you open.
                  </p>
                  {(() => {
                    const chosen = WRAPS.find((w) => w.id === selectedWrap);
                    if (!chosen || chosen.stars === 0 || starsBalance >= chosen.stars) return null;
                    const diff = chosen.stars - starsBalance;
                    return (
                      <p className="mt-2 rounded-xl bg-[#FFF3D9] px-3 py-2 text-xs text-[#A96B16]">
                        You need <strong>{diff} more Stars</strong> for {chosen.label}. Your draft
                        is saved—{" "}
                        <button
                          type="button"
                          onClick={() => setTopUpOpen(true)}
                          className="font-bold text-[#B52D50] underline"
                        >
                          Get more Stars
                        </button>{" "}
                        or switch to Classic (Free).
                      </p>
                    );
                  })()}
                </div>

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
                      className="min-h-[44px] w-full rounded-xl border border-[#E5D6BB] bg-white px-3.5 py-2 text-base text-[#443B36]"
                    />
                  </div>
                )}

                {modalError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#B4233C]/30 bg-[#FCEBED] px-3.5 py-2.5 text-xs font-semibold text-[#B4233C]"
                  >
                    {modalError}
                  </div>
                )}

                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  <Mail className="h-4 w-4" />
                  {submitting
                    ? "Sealing envelope..."
                    : selectedWrap === "classic"
                    ? "Seal & Send Note (Classic Free)"
                    : `Seal & Send Note (${WRAPS.find((w) => w.id === selectedWrap)?.label})`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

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
