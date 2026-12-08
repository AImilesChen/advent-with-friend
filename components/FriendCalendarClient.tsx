"use client";

import Link from "next/link";
import { Check, Lock, Mail, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { FREE_THEMES, MAX_MESSAGE_LENGTH, STICKERS, WRAPS } from "@/lib/constants";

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

interface CalendarData {
  code: string;
  ownerName: string;
  theme: string;
  mode: number;
  startDate: string;
  timezone: string;
  filledCount: number;
  totalDoors: number;
  visitorUsedCount: number;
  visitorLimit: number;
  doors: PublicDoor[];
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
          wrapType: "classic",
          visitorToken,
          replyEventCode: isAnonymous ? undefined : replyEventCode.trim() || undefined,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setModalError(json.error || "Could not send your note.");
        return;
      }

      try {
        window.localStorage.removeItem(`awf_draft_${code}_${selectedDoor.dayNumber}`);
      } catch {
        // Ignore
      }
      trackEvent("door_note_sent", { day: selectedDoor.dayNumber, sticker });
      setBody("");
      setSelectedDoor(null);
      setToast(`Day ${selectedDoor.dayNumber} sealed! Your secret note is inside.`);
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

  const themeObj = FREE_THEMES.find((t) => t.id === data.theme) || FREE_THEMES[0];

  return (
    <div style={{ background: themeObj.heroBg }} className="min-h-[80vh] py-10 text-[#FFF9ED]">
      <div className="site-container">
        <div className="flex flex-col justify-between gap-4 border-b border-[#FFF9ED]/15 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#F2D58B] uppercase">
              Friend Contribution Page · Zero Signup
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold text-[#FFF9ED] sm:text-4xl">
              {data.ownerName}&apos;s Advent Calendar
            </h1>
            <p className="mt-1.5 text-sm text-[#FFF9ED]/85">
              Pick an empty door to tuck in a secret note. Doors unlock one morning at a time in{" "}
              <strong>{data.timezone}</strong>.
            </p>
          </div>
          <div className="rounded-2xl border border-[#F2D58B]/30 bg-[#0F1A38]/55 px-4 py-3 text-xs">
            <div className="font-bold text-[#F2D58B]">
              {data.filledCount} / {data.totalDoors} doors filled
            </div>
            <div className="mt-0.5 text-[#FFF9ED]/80">
              Your free doors used: {data.visitorUsedCount} / {data.visitorLimit}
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

        <div
          className={
            data.mode === 24
              ? "mt-7 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6"
              : "mt-7 grid grid-cols-3 gap-3.5 sm:grid-cols-4"
          }
        >
          {data.doors.map((door, idx) => {
            const isLast = door.dayNumber === data.mode;
            const bgClass = door.filled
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
                className={`gift-door-tile ${bgClass} flex aspect-square cursor-pointer flex-col items-center justify-center p-2 text-center`}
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
                    Pick a Free Sticker
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {STICKERS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSticker(s.id)}
                        className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 bg-white px-2 py-2 text-xs font-bold ${
                          sticker === s.id ? "border-[#B52D50]" : "border-[#E5D6BB]"
                        }`}
                      >
                        <img src={s.src} alt="" width={26} height={26} />
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-bold text-[#263044]">
                    Envelope Wrap
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {WRAPS.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setSelectedWrap(w.id)}
                        className={`rounded-xl border-2 bg-white p-2.5 text-left ${
                          selectedWrap === w.id ? "border-[#B52D50]" : "border-[#E5D6BB]"
                        }`}
                      >
                        <div className="text-xs font-bold text-[#263044]">{w.label}</div>
                        <div className="text-[11px] font-semibold text-[#237A57]">{w.badge}</div>
                      </button>
                    ))}
                  </div>
                  {selectedWrap !== "classic" && (
                    <p className="mt-2 rounded-xl bg-[#FFF3D9] px-3 py-2 text-xs text-[#A96B16]">
                      Premium Stars wraps unlock in Phase 2 via Stripe. Your draft is safe—you can
                      send right now with <strong>Classic (Free)</strong>!
                    </p>
                  )}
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
                  {submitting ? "Sealing envelope..." : "Seal & Send Note (Classic Free)"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
