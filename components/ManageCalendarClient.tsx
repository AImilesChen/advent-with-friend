"use client";

import Link from "next/link";
import { CalendarPlus, Check, Copy, Eye, KeyRound, Lock, MailOpen, Share2, Sparkles, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { BirthdayCake2D } from "@/components/BirthdayCake2D";
import { GiftBoxVisual } from "@/components/GiftBoxVisual";
import { GiftRevealModal } from "@/components/GiftRevealModal";
import { trackEvent } from "@/lib/analytics";
import { ALL_THEMES, STICKERS } from "@/lib/constants";
import { CABINET_THEMES, getDoorGiftImage } from "@/lib/theme-visuals";

interface ManagedDoor {
  dayNumber: number;
  unlockDate: string;
  unlocked: boolean;
  filled: boolean;
  opened: boolean;
  openedAt: string | null;
  senderDisplayName: string | null;
  sticker: string | null;
  wrapType: string | null;
  message: {
    id: string;
    body: string;
    isAnonymous: boolean;
    replyEventCode: string | null;
    createdAt: string;
  } | null;
}

interface WallWish {
  id: string;
  senderDisplayName: string;
  sticker: string;
  createdAt: string;
  body: string | null;
  isAnonymous: boolean;
  replyEventCode: string | null;
}

interface ManageData {
  code: string;
  scene: string;
  ownerName: string;
  theme: string;
  mode: number;
  startDate: string;
  timezone: string;
  todayInTz: string;
  hasPin: boolean;
  ownerPasscode?: string;
  isGolden?: boolean;
  wallUnlocked?: boolean;
  wallWishes?: WallWish[];
  progress: {
    totalDoors: number;
    filledCount: number;
    emptyCount: number;
    readyCount: number;
    openedCount: number;
    nextUnlockDate: string | null;
  };
  doors: ManagedDoor[];
}

const DOOR_COLORS = [
  "bg-[#B52D50]",
  "bg-[#267456]",
  "bg-[#477CA4]",
  "bg-[#9664A1]",
  "bg-[#B52D50]",
  "bg-[#267456]",
];

export function ManageCalendarClient({ token }: { token: string }) {
  const [data, setData] = useState<ManageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [requiresPin, setRequiresPin] = useState(false);
  const [pinOwnerName, setPinOwnerName] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [activePin, setActivePin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [selectedDoor, setSelectedDoor] = useState<ManagedDoor | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [deletedEvent, setDeletedEvent] = useState(false);
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [upgradingGold, setUpgradingGold] = useState(false);
  const [previewGolden, setPreviewGolden] = useState(false);
  const [copiedPasscode, setCopiedPasscode] = useState(false);
  const [editingPasscode, setEditingPasscode] = useState(false);
  const [newPasscode, setNewPasscode] = useState("");
  const [savingPasscode, setSavingPasscode] = useState(false);
  const [lastStarsEarned, setLastStarsEarned] = useState(0);

  const downloadIcsReminder = () => {
    if (!data) return;
    const startCompact = data.startDate.replace(/-/g, "");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Advent With Friends//Daily Reminder//EN",
      "BEGIN:VEVENT",
      `DTSTART:${startCompact}T090000`,
      `RRULE:FREQ=DAILY;COUNT=${data.mode}`,
      `SUMMARY:Open today's door on ${data.ownerName}'s Advent Calendar`,
      `DESCRIPTION:Your daily secret note is ready to open at ${window.location.href}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `advent-reminder-${data.code}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const startGoldenUpgrade = async () => {
    if (!data) return;
    setUpgradingGold(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: "upgrade_golden_calendar",
          eventCode: data.code,
          returnPath: `/manage/${token}`,
        }),
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setToast(json.error || "Could not start Stripe Checkout right now.");
        setTimeout(() => setToast(null), 4000);
        return;
      }
      window.location.href = json.url;
    } catch {
      setToast("Network error starting checkout. Please retry.");
      setTimeout(() => setToast(null), 3500);
    } finally {
      setUpgradingGold(false);
    }
  };

  const loadDashboard = useCallback(
    async (pinValue: string) => {
      try {
        const headers: Record<string, string> = {};
        if (pinValue) headers["x-organizer-pin"] = pinValue;

        const res = await fetch(`/api/manage/${encodeURIComponent(token)}`, {
          headers,
          cache: "no-store",
        });
        const json = (await res.json()) as ManageData & {
          requiresPin?: boolean;
          ownerName?: string;
          error?: string;
        };

        if (res.status === 401 && json.requiresPin) {
          setRequiresPin(true);
          setPinOwnerName(json.ownerName || "your");
          if (pinValue) setPinError("Incorrect PIN. Please try again.");
          return;
        }
        if (!res.ok) {
          setError(json.error || "Manager link not found.");
          return;
        }
        setRequiresPin(false);
        setPinError(null);
        setData(json);
        try {
          const key = "awf_my_calendars_v1";
          const existing = JSON.parse(window.localStorage.getItem(key) || "[]") as {
            ownerName: string;
            code: string;
            managePath: string;
            sharePath: string;
          }[];
          const next = [
            {
              ownerName: json.ownerName,
              code: json.code,
              managePath: `/manage/${token}`,
              sharePath: `/s/${json.code}`,
            },
            ...existing.filter((x) => x.code !== json.code),
          ].slice(0, 8);
          window.localStorage.setItem(key, JSON.stringify(next));
          window.dispatchEvent(new Event("awf-calendars-updated"));
        } catch {
          // Ignore storage errors
        }
      } catch {
        setError("Could not load your manager dashboard.");
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    loadDashboard("");
  }, [loadDashboard]);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    setActivePin(pinInput.trim());
    await loadDashboard(pinInput.trim());
  };

  const openDoor = async (door: ManagedDoor) => {
    if (!door.filled) {
      setToast(`Day ${door.dayNumber} is still empty. Share your link so a friend can fill it!`);
      setTimeout(() => setToast(null), 3500);
      return;
    }
    if (!door.unlocked) {
      setToast(
        `Day ${door.dayNumber} unlocks on ${door.unlockDate} at midnight (${data?.timezone}). No peeking!`
      );
      setTimeout(() => setToast(null), 4000);
      return;
    }

    setSelectedDoor(door);

    if (!door.opened) {
      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (activePin) headers["x-organizer-pin"] = activePin;
        try {
          const vt = window.localStorage.getItem("awf_visitor_token_v1");
          if (vt) headers["x-visitor-token"] = vt;
        } catch {
          // Ignore
        }
        const openRes = await fetch(`/api/manage/${encodeURIComponent(token)}`, {
          method: "POST",
          headers,
          body: JSON.stringify({ action: "open", dayNumber: door.dayNumber }),
        });
        const openJson = (await openRes.json()) as { starsAwarded?: number };
        setLastStarsEarned(openJson.starsAwarded || 0);
        trackEvent("door_opened", { day: door.dayNumber });
        await loadDashboard(activePin);
      } catch {
        // Non-blocking
      }
    } else {
      setLastStarsEarned(0);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!window.confirm("Remove this note from your calendar?")) return;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (activePin) headers["x-organizer-pin"] = activePin;
    const res = await fetch(`/api/manage/${encodeURIComponent(token)}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ action: "delete_message", messageId }),
    });
    if (res.ok) {
      setSelectedDoor(null);
      setToast("Note removed.");
      setTimeout(() => setToast(null), 3000);
      await loadDashboard(activePin);
    }
  };

  const handleDeleteCalendar = async () => {
    if (!window.confirm("Permanently delete this entire calendar and all its notes?")) return;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (activePin) headers["x-organizer-pin"] = activePin;
    const res = await fetch(`/api/manage/${encodeURIComponent(token)}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ action: "delete_event" }),
    });
    if (res.ok) {
      setDeletedEvent(true);
    }
  };

  const copyShareLink = async () => {
    if (!data) return;
    const url = `${window.location.origin}/s/${data.code}`;
    await navigator.clipboard.writeText(url);
    setCopiedLink(true);
    trackEvent("share_link_copied", { location: "manage" });
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const copyCode = async () => {
    if (!data) return;
    await navigator.clipboard.writeText(data.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const copyPasscode = async () => {
    if (!data?.ownerPasscode) return;
    await navigator.clipboard.writeText(data.ownerPasscode);
    setCopiedPasscode(true);
    setTimeout(() => setCopiedPasscode(false), 2500);
  };

  const handleSavePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newPasscode.trim();
    if (clean.length < 4) {
      setToast("Owner password must be at least 4 characters.");
      setTimeout(() => setToast(null), 3000);
      return;
    }
    setSavingPasscode(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (activePin) headers["x-organizer-pin"] = activePin;
      const res = await fetch(`/api/manage/${encodeURIComponent(token)}`, {
        method: "POST",
        headers,
        body: JSON.stringify({ action: "set_passcode", passcode: clean }),
      });
      const json = (await res.json()) as { ok?: boolean; ownerPasscode?: string; error?: string };
      if (!res.ok) {
        setToast(json.error || "Could not update owner password.");
      } else {
        setData((prev) => (prev ? { ...prev, ownerPasscode: json.ownerPasscode || clean } : prev));
        setEditingPasscode(false);
        setNewPasscode("");
        setToast("Owner password updated! Use it with your code on any browser.");
      }
      setTimeout(() => setToast(null), 3500);
    } finally {
      setSavingPasscode(false);
    }
  };

  const nativeShare = async () => {
    if (!data || !navigator.share) return;
    try {
      await navigator.share({
        title: `${data.ownerName}'s Advent Calendar`,
        text: `Fill a secret door in my Christmas Advent Calendar!`,
        url: `${window.location.origin}/s/${data.code}`,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  if (loading) {
    return (
      <div className="bg-[#17264D] py-20 text-center text-[#FFF9ED]">
        <p>Loading your calendar dashboard...</p>
      </div>
    );
  }

  if (deletedEvent) {
    return (
      <div className="bg-[#FFF9ED] py-20">
        <div className="site-container max-w-lg text-center">
          <h1 className="font-display text-3xl font-bold text-[#263044]">Calendar Deleted</h1>
          <p className="mt-2 text-[#4B5563]">
            Your calendar and its notes have been removed. You can create a fresh one anytime.
          </p>
          <Link href="/" className="btn-primary mt-6 no-underline">
            Create a New Calendar
          </Link>
        </div>
      </div>
    );
  }

  if (requiresPin) {
    return (
      <div className="bg-[#17264D] py-20">
        <div className="site-container max-w-md rounded-[22px] border border-[#E5D6BB] bg-[#FFF9ED] p-6 text-[#443B36] shadow-2xl">
          <p className="text-xs font-bold tracking-wide text-[#B52D50] uppercase">
            Organizer Access
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold text-[#263044]">
            Enter PIN for {pinOwnerName}&apos;s Calendar
          </h1>
          <form onSubmit={handlePinSubmit} className="mt-4 space-y-3">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              required
              placeholder="Enter 4–6 digit PIN"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="min-h-[48px] w-full rounded-xl border border-[#E5D6BB] bg-white px-4 py-2 text-base"
            />
            {pinError && (
              <p role="alert" className="text-xs font-semibold text-[#B4233C]">
                {pinError}
              </p>
            )}
            <button type="submit" className="btn-primary w-full">
              Unlock Manager Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-[#FFF9ED] py-20">
        <div className="site-container max-w-lg text-center">
          <h1 className="font-display text-3xl font-bold text-[#263044]">Manager Link Invalid</h1>
          <p className="mt-2 text-[#4B5563]">{error || "We couldn't find that calendar."}</p>
          <Link href="/" className="btn-primary mt-6 no-underline">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const themeObj = ALL_THEMES.find((t) => t.id === data.theme) || ALL_THEMES[0];
  const cabinet = CABINET_THEMES[data.theme] || CABINET_THEMES.snowy;
  const isBirthday = data.scene === "birthday_wall" || data.scene === "birthday_countdown";
  const isBirthdayWall = data.scene === "birthday_wall";
  const firstReadyDoor = data.doors.find((d) => d.unlocked && d.filled && !d.opened);
  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/s/${data.code}` : `/s/${data.code}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    isBirthday
      ? `Leave a secret birthday wish for ${data.ownerName}: ${shareUrl}`
      : `Fill a secret door in ${data.ownerName}'s Christmas Advent Calendar: ${shareUrl}`
  )}`;

  return (
    <div
      style={{ background: themeObj.heroBg }}
      className={`min-h-[85vh] py-8 ${isBirthday ? "text-[#75435E]" : "text-[#FFF9ED]"}`}
    >
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {toast && (
          <div
            role="status"
            className="mb-5 rounded-2xl border border-[#D8A746] bg-[#FFF3D9] px-4 py-3 text-sm font-semibold text-[#443B36] shadow-md"
          >
            {toast}
          </div>
        )}

        {isBirthdayWall ? (
          <div className="space-y-6">
            <div className="rounded-[22px] border border-[#E5D6BB] bg-[#FFF9ED] p-6 text-[#443B36] shadow-xl">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">
                    Birthday Reveal &amp; Manager Center · Private
                  </p>
                  <h1 className="font-display mt-1 text-2xl font-bold text-[#263044] sm:text-3xl">
                    {data.ownerName}&apos;s Birthday Surprise
                  </h1>
                  <p className="mt-1 text-sm text-[#4B5563]">
                    <strong>{data.progress.filledCount} birthday wishes received</strong> · Reveal
                    date: {data.startDate} ({data.timezone})
                  </p>
                </div>
                <button type="button" onClick={copyShareLink} className="btn-primary shrink-0">
                  {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copiedLink ? "Share Link Copied!" : "Copy Friend Share Link"}
                </button>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E5D6BB] pt-4">
                <button type="button" onClick={copyCode} className="btn-secondary !min-h-10 !text-xs">
                  {copiedCode ? <Check className="h-3.5 w-3.5 text-[#237A57]" /> : <Copy className="h-3.5 w-3.5" />}
                  Code: {data.code}
                </button>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary !min-h-10 !text-xs no-underline">
                  WhatsApp
                </a>
                <Link href={`/s/${data.code}`} className="btn-secondary !min-h-10 !text-xs no-underline">
                  Open Friend View
                </Link>
              </div>
            </div>

            <BirthdayCake2D
              recipientName={data.ownerName}
              interactive={Boolean(data.wallUnlocked)}
              onAllBlownOut={() => setCandlesBlown(true)}
            />

            {!data.wallUnlocked ? (
              <div className="rounded-[22px] border border-[#EBD5DF] bg-white p-6 text-center text-[#443B36]">
                <Lock className="mx-auto h-7 w-7 text-[#C9547D]" />
                <h2 className="font-display mt-2 text-2xl font-bold text-[#75435E]">
                  Wishes Unlock on {data.startDate}
                </h2>
                <p className="mt-1 text-sm text-[#4B5563]">
                  {data.progress.filledCount} friends have sealed their wishes so far. No peeking
                  before midnight ({data.timezone})!
                </p>
              </div>
            ) : !candlesBlown ? (
              <div className="rounded-[22px] border border-[#EBD5DF] bg-white p-5 text-center text-[#443B36]">
                <p className="text-sm font-semibold text-[#75435E]">
                  Blow out all 5 candles above to reveal {data.progress.filledCount} birthday
                  wishes!
                </p>
                <button
                  type="button"
                  onClick={() => setCandlesBlown(true)}
                  className="mt-2 text-xs font-semibold text-[#C9547D] underline"
                >
                  Skip cake animation &amp; show wishes
                </button>
              </div>
            ) : (
              <div>
                <h2 className="font-display text-2xl font-bold text-[#75435E]">
                  Birthday Wishes for {data.ownerName} ({data.wallWishes?.length || 0})
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {(data.wallWishes || []).map((w) => {
                    const st = STICKERS.find((s) => s.id === w.sticker) || STICKERS[0];
                    return (
                      <article
                        key={w.id}
                        className="flex flex-col justify-between rounded-[20px] border border-[#EBD5DF] bg-white p-5 text-[#443B36] shadow-sm"
                      >
                        <div>
                          <div className="flex items-center gap-2.5">
                            <img src={st.src} alt="" width={32} height={32} />
                            <strong className="font-display text-base text-[#263044]">
                              {w.senderDisplayName}
                            </strong>
                          </div>
                          <p className="font-hand mt-3 whitespace-pre-wrap text-2xl leading-relaxed text-[#263044]">
                            {w.body}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center justify-between border-t border-[#EBD5DF] pt-3">
                          {w.replyEventCode && !w.isAnonymous ? (
                            <Link
                              href={`/s/${w.replyEventCode}`}
                              className="text-xs font-bold text-[#C9547D] underline"
                            >
                              Reply to {w.senderDisplayName}
                            </Link>
                          ) : (
                            <span className="text-[11px] text-[#85818A]">
                              {w.isAnonymous ? "Anonymous" : "Birthday wish"}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(w.id)}
                            className="text-xs font-semibold text-[#B4233C] hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Left-Right Split Stage Matching Homepage Hero & Friend View */
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.65fr_1fr]">
            {/* Left: Calendar Title + 3D Storybook Gift Cabinet */}
            <div>
              <h1
                className="font-display m-0 text-3xl leading-[1.12] font-bold sm:text-[38px]"
                style={!isBirthday ? { textShadow: "0 2px 14px rgba(10,16,34,0.45)" } : undefined}
              >
                {isBirthday
                  ? `${data.ownerName}'s Birthday Countdown`
                  : `${data.ownerName}'s Advent Calendar`}
              </h1>
              <p className={`mt-1 text-sm font-semibold ${isBirthday ? "text-[#C9547D]" : "text-[#F2D58B]"}`}>
                {data.progress.filledCount} of {data.progress.totalDoors} doors filled ·{" "}
                {data.progress.emptyCount} open · {data.timezone}
              </p>

              <div
                className={`${previewGolden || data.isGolden ? "royal-frame" : cabinet.frameClass} mt-4 rounded-[22px] p-4 transition-all duration-300 sm:p-5`}
                style={{
                  background:
                    previewGolden || data.isGolden
                      ? "linear-gradient(180deg, #3A2208 0%, #221204 100%)"
                      : cabinet.boardBg,
                }}
                aria-label="Your advent calendar doors"
              >
                {previewGolden && !data.isGolden && (
                  <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-[#F3CF72]/60 bg-[#4A2A08]/85 px-3 py-1.5 text-xs font-bold text-[#FFE596]">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-[#F3CF72]" />
                      Previewing 24K Golden Calendar — all {data.progress.totalDoors} doors shine in gold!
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
                    const isReady = door.unlocked && door.filled && !door.opened;
                    const isToday = door.unlockDate === data.todayInTz;
                    const isPastEmpty = door.unlockDate < data.todayInTz && !door.filled;
                    const showGoldMode = Boolean(data.isGolden || previewGolden);
                    const giftSrc = getDoorGiftImage(
                      data.theme,
                      door.dayNumber,
                      data.mode,
                      door.wrapType,
                      showGoldMode
                    );

                    return (
                      <button
                        key={door.dayNumber}
                        type="button"
                        onClick={() => openDoor(door)}
                        style={{
                          background: door.filled
                            ? cabinet.slotBg
                            : isPastEmpty
                            ? "rgba(10,18,40,0.18)"
                            : "rgba(10,18,40,0.28)",
                          borderColor: isReady || isToday
                            ? "#F2D58B"
                            : door.filled
                            ? cabinet.slotBorder
                            : isPastEmpty
                            ? "rgba(255,249,237,0.16)"
                            : "rgba(255,249,237,0.26)",
                        }}
                        className={`group relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border p-1 transition-all duration-150 ${
                          door.filled || isToday ? "border-solid" : "border-dashed"
                        } ${
                          isReady
                            ? "shadow-[0_0_20px_rgba(242,213,139,0.42)] ring-2 ring-[#F2D58B] hover:scale-[1.04]"
                            : isPastEmpty
                            ? "opacity-55 hover:border-[#F2D58B]/60 hover:opacity-90"
                            : "hover:-translate-y-0.5 hover:border-[#F2D58B]/70"
                        }`}
                      >
                        {door.filled ? (
                          <>
                            <img
                              src={giftSrc}
                              alt={`Day ${door.dayNumber} gift`}
                              width={130}
                              height={130}
                              className={`h-full w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] transition-transform duration-150 group-hover:scale-105 ${
                                door.opened ? "opacity-65" : ""
                              }`}
                            />
                            <span className="font-display pointer-events-none absolute bottom-1 left-1/2 z-10 -translate-x-1/2 rounded-md border border-black/15 bg-[#FFF9ED] px-1.5 py-0.5 text-[11px] leading-none font-bold text-[#263044] shadow">
                              {door.dayNumber}
                            </span>
                            <span
                              className={`pointer-events-none absolute top-1 right-1 z-10 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold shadow ${
                                door.opened
                                  ? "bg-[#237A57] text-white"
                                  : isReady
                                  ? "bg-[#F2D58B] text-[#4A2312]"
                                  : "bg-[#0F1A38]/85 text-[#FFF9ED]"
                              }`}
                            >
                              {door.opened ? (
                                "Open"
                              ) : isReady ? (
                                "Ready!"
                              ) : (
                                <Lock className="h-2.5 w-2.5" />
                              )}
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
                              className={`font-display text-lg font-bold sm:text-xl ${
                                isToday ? "text-[#F2D58B]" : isPastEmpty ? "text-[#FFF9ED]/50" : "text-[#FFF9ED]/85"
                              }`}
                            >
                              {door.dayNumber}
                            </span>
                            {isToday ? (
                              <span className="mt-0.5 rounded-full bg-[#F2D58B] px-1.5 py-0.5 text-[9px] leading-none font-extrabold text-[#3E1E0B]">
                                Today
                              </span>
                            ) : (
                              <span className="mt-0.5 text-[10px] font-semibold text-[#FFF9ED]/45">
                                {isPastEmpty ? "Passed" : "Empty"}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Owner Share, Progress & Golden Upgrade Sidebar */}
            <aside className="space-y-4 lg:sticky lg:top-20">
              <div className="rounded-[22px] border border-[#E5D6BB] bg-[#FFF9ED] p-5 text-[#443B36] shadow-2xl sm:p-6">
                <div className="rounded-xl border border-[#F4C2CD] bg-[#FFF1F4] p-3.5">
                  <p className="font-display text-base font-bold text-[#263044]">
                    {firstReadyDoor
                      ? `Day ${firstReadyDoor.dayNumber} is ready to open!`
                      : "Your calendar is ready!"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                    Send your link to friends so they can fill the doors. One door opens each day in{" "}
                    {data.timezone}.
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-bold text-[#263044]">
                    <span>
                      {data.progress.filledCount} / {data.progress.totalDoors} doors filled
                    </span>
                    <span className="text-[#85818A]">{data.progress.emptyCount} still empty</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F4EBDD]">
                    <div
                      className="h-full rounded-full bg-[#237A57] transition-all"
                      style={{
                        width: `${Math.round((data.progress.filledCount / data.progress.totalDoors) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Primary CTA */}
                {firstReadyDoor ? (
                  <button
                    type="button"
                    onClick={() => openDoor(firstReadyDoor)}
                    className="btn-primary mt-4 w-full"
                  >
                    <MailOpen className="h-4 w-4" />
                    Open Today&apos;s Letter (Day {firstReadyDoor.dayNumber})
                  </button>
                ) : (
                  <button type="button" onClick={copyShareLink} className="btn-primary mt-4 w-full">
                    {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copiedLink ? "Friend Link Copied!" : "Send my calendar to friends"}
                  </button>
                )}

                {/* Quick Share Actions */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button type="button" onClick={copyShareLink} className="btn-secondary !min-h-10 !text-xs">
                    {copiedLink ? <Check className="h-3.5 w-3.5 text-[#237A57]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedLink ? "Copied!" : "Copy Link"}
                  </button>
                  <button type="button" onClick={copyCode} className="btn-secondary !min-h-10 !text-xs">
                    {copiedCode ? <Check className="h-3.5 w-3.5 text-[#237A57]" /> : <Copy className="h-3.5 w-3.5" />}
                    Code: {data.code}
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary !min-h-10 !text-xs no-underline"
                  >
                    WhatsApp
                  </a>
                  <Link href={`/s/${data.code}`} className="btn-secondary !min-h-10 !text-xs no-underline">
                    Friend View
                  </Link>
                </div>

                {typeof navigator !== "undefined" && "share" in navigator && (
                  <button type="button" onClick={nativeShare} className="btn-secondary mt-2 !min-h-10 w-full !text-xs">
                    <Share2 className="h-3.5 w-3.5" />
                    Share via Device
                  </button>
                )}

                <button
                  type="button"
                  onClick={downloadIcsReminder}
                  className="btn-secondary mt-2 !min-h-10 w-full !text-xs"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Remind me to open a door every day (.ics)
                </button>

                {/* Cross-Browser Owner Password Box */}
                {data.ownerPasscode && (
                  <div className="mt-4 rounded-xl border border-[#E5D6BB] bg-white p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#263044]">
                        <KeyRound className="h-3.5 w-3.5 text-[#B52D50]" />
                        Open on Another Browser
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPasscode((v) => !v);
                          setNewPasscode(data.ownerPasscode || "");
                        }}
                        className="cursor-pointer text-[11px] font-semibold text-[#B52D50] underline"
                      >
                        {editingPasscode ? "Cancel" : "Change"}
                      </button>
                    </div>
                    {editingPasscode ? (
                      <form onSubmit={handleSavePasscode} className="mt-2 flex gap-1.5">
                        <input
                          type="text"
                          minLength={4}
                          maxLength={32}
                          placeholder="Set your own password"
                          value={newPasscode}
                          onChange={(e) => setNewPasscode(e.target.value)}
                          className="min-h-9 flex-1 rounded-lg border border-[#E5D6BB] px-2.5 text-xs text-[#263044]"
                        />
                        <button
                          type="submit"
                          disabled={savingPasscode}
                          className="btn-primary !min-h-9 !px-3 !text-xs"
                        >
                          {savingPasscode ? "..." : "Save"}
                        </button>
                      </form>
                    ) : (
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <div className="text-[11px] text-[#4B5563]">
                          Code: <strong className="font-mono text-[#263044]">{data.code}</strong> ·
                          Pass:{" "}
                          <strong className="font-mono text-[#B52D50]">{data.ownerPasscode}</strong>
                        </div>
                        <button
                          type="button"
                          onClick={copyPasscode}
                          className="cursor-pointer rounded-md border border-[#E5D6BB] bg-[#FFF9ED] px-2 py-0.5 text-[10px] font-bold text-[#263044] hover:border-[#B52D50]"
                        >
                          {copiedPasscode ? "Copied!" : "Copy"}
                        </button>
                      </div>
                    )}
                    <p className="mt-1 text-[10px] text-[#85818A]">
                      Use Code + Password on <strong>My Calendars</strong> from any phone or browser.
                    </p>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-[#E5D6BB] pt-3 text-[11px] text-[#85818A]">
                  <span>Keep this URL private · 180d retention</span>
                  <button
                    type="button"
                    onClick={handleDeleteCalendar}
                    className="inline-flex items-center gap-1 font-semibold text-[#B4233C] hover:underline"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </button>
                </div>
              </div>

              {/* Make Your Calendar Golden Upgrade Card */}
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
                    Make My Calendar Golden · $7.99
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C4626]">
                    Turns all {data.progress.totalDoors} doors into shimmering 24K Gold Foil with
                    golden confetti reveals every morning for you &amp; all your friends.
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
                      disabled={upgradingGold}
                      onClick={startGoldenUpgrade}
                      className="btn-primary !min-h-10 !px-3 !text-xs"
                    >
                      {upgradingGold ? "Opening..." : "Buy · $7.99"}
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

      {/* 5-Tier Luxury Unwrap Show & Keepsake Card Reveal Modal */}
      {selectedDoor && selectedDoor.message && (
        <GiftRevealModal
          open
          onClose={() => setSelectedDoor(null)}
          dayNumber={selectedDoor.dayNumber}
          unlockDate={selectedDoor.unlockDate}
          ownerName={data.ownerName}
          senderDisplayName={selectedDoor.senderDisplayName || "A Friend"}
          body={selectedDoor.message.body}
          stickerId={selectedDoor.sticker || "heart"}
          wrapType={data.isGolden && (!selectedDoor.wrapType || selectedDoor.wrapType === "classic") ? "gold_foil" : selectedDoor.wrapType || "classic"}
          isAnonymous={selectedDoor.message.isAnonymous}
          replyEventCode={selectedDoor.message.replyEventCode}
          lastStarsEarned={lastStarsEarned}
          onDelete={() => handleDeleteMessage(selectedDoor.message!.id)}
        />
      )}
    </div>
  );
}
