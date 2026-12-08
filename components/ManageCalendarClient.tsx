"use client";

import Link from "next/link";
import { CalendarPlus, Check, Copy, Gift, Lock, MailOpen, Share2, Sparkles, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { BirthdayCake2D } from "@/components/BirthdayCake2D";
import { GiftBoxVisual } from "@/components/GiftBoxVisual";
import { trackEvent } from "@/lib/analytics";
import { ALL_THEMES, STICKERS, WRAPS } from "@/lib/constants";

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
  const [unwrapping, setUnwrapping] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [deletedEvent, setDeletedEvent] = useState(false);
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [upgradingGold, setUpgradingGold] = useState(false);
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
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!door.opened && !reduced) {
      setUnwrapping(true);
      setTimeout(() => setUnwrapping(false), 900);
    } else {
      setUnwrapping(false);
    }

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

  const stickerObj =
    STICKERS.find((s) => s.id === selectedDoor?.sticker) || STICKERS[0];

  return (
    <div
      style={{ background: themeObj.heroBg }}
      className={`min-h-[85vh] py-10 ${isBirthday ? "text-[#75435E]" : "text-[#FFF9ED]"}`}
    >
      <div className="site-container">
        {/* Progress Center (PRD 26.14) */}
        <div className="rounded-[22px] border border-[#E5D6BB] bg-[#FFF9ED] p-6 text-[#443B36] shadow-2xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">
                {isBirthday ? "Birthday Reveal & Manager Center · Private" : "Organizer Progress Center · Private"}
              </p>
              <h1 className="font-display mt-1 text-2xl font-bold text-[#263044] sm:text-3xl">
                {isBirthday
                  ? `${data.ownerName}'s Birthday Surprise`
                  : `${data.ownerName}'s Advent Calendar`}
              </h1>
              <p className="mt-1 text-sm text-[#4B5563]">
                {isBirthdayWall ? (
                  <>
                    <strong>{data.progress.filledCount} birthday wishes received</strong> · Reveal
                    date: {data.startDate} ({data.timezone})
                  </>
                ) : (
                  <>
                    <strong>
                      {data.progress.filledCount} / {data.progress.totalDoors} letters received
                    </strong>{" "}
                    · {data.progress.emptyCount} open doors left · Timezone: {data.timezone}
                  </>
                )}
              </p>
            </div>

            {!isBirthdayWall && firstReadyDoor ? (
              <button
                type="button"
                onClick={() => openDoor(firstReadyDoor)}
                className="btn-primary shrink-0"
              >
                <MailOpen className="h-4 w-4" />
                Open Today&apos;s Letter (Day {firstReadyDoor.dayNumber})
              </button>
            ) : (
              <button type="button" onClick={copyShareLink} className="btn-primary shrink-0">
                {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedLink ? "Share Link Copied!" : "Copy Friend Share Link"}
              </button>
            )}
          </div>

          {!isBirthdayWall && (
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#F4EBDD]">
              <div
                className="h-full rounded-full bg-[#237A57] transition-all"
                style={{
                  width: `${Math.round((data.progress.filledCount / data.progress.totalDoors) * 100)}%`,
                }}
              />
            </div>
          )}

          {/* Share Controls */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E5D6BB] pt-4">
            <button type="button" onClick={copyShareLink} className="btn-secondary !min-h-10 !text-xs">
              {copiedLink ? <Check className="h-3.5 w-3.5 text-[#237A57]" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedLink ? "Copied Link" : "Copy Link"}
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
            {typeof navigator !== "undefined" && "share" in navigator && (
              <button type="button" onClick={nativeShare} className="btn-secondary !min-h-10 !text-xs">
                <Share2 className="h-3.5 w-3.5" />
                Share
              </button>
            )}
            <Link href={`/s/${data.code}`} className="btn-secondary !min-h-10 !text-xs no-underline">
              Open Friend View
            </Link>
            <button
              type="button"
              onClick={downloadIcsReminder}
              className="btn-secondary !min-h-10 !text-xs"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              Daily Reminder (.ics)
            </button>
          </div>
        </div>

        {toast && (
          <div
            role="status"
            className="mt-4 rounded-2xl border border-[#D8A746] bg-[#FFF3D9] px-4 py-3 text-sm font-semibold text-[#443B36]"
          >
            {toast}
          </div>
        )}

        {isBirthdayWall ? (
          <div className="mt-7 space-y-6">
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
          <div
            className={
              data.mode === 24
                ? "mt-7 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6"
                : "mt-7 grid grid-cols-3 gap-3.5 sm:grid-cols-4"
            }
          >
            {data.doors.map((door, idx) => {
              const isReady = door.unlocked && door.filled && !door.opened;
              const bgClass = door.opened
                ? "bg-[#237A57]"
                : data.isGolden || door.wrapType === "gold_foil"
                ? "bg-gradient-to-br from-[#F6DF98] via-[#D8A746] to-[#B5822E] ring-2 ring-[#F2D58B]"
                : door.wrapType === "frosted"
                ? "bg-gradient-to-br from-[#EAF4FF] via-[#B8D4EE] to-[#7CA7CF] ring-2 ring-white/70"
                : door.wrapType === "northern_lights"
                ? "bg-gradient-to-br from-[#17264D] via-[#267456] to-[#9664A1] ring-2 ring-[#8CE8D0]"
                : isReady
                ? "bg-gradient-to-br from-[#D8A746] to-[#B58B45] ring-2 ring-[#F2D58B]"
                : DOOR_COLORS[idx % DOOR_COLORS.length];

              return (
                <button
                  key={door.dayNumber}
                  type="button"
                  onClick={() => openDoor(door)}
                  className={`gift-door-tile ${bgClass} flex aspect-square cursor-pointer flex-col items-center justify-center p-2 text-center`}
                >
                  <span className="font-display relative z-10 rounded-full border border-[#F2D58B]/60 bg-[#17264D]/85 px-2.5 py-0.5 text-base font-bold text-[#FFF9ED]">
                    {door.dayNumber}
                  </span>
                  <span className="relative z-10 mt-1.5 inline-flex items-center gap-1 rounded bg-[#17264D]/85 px-2 py-0.5 text-[10px] font-bold text-[#FFF9ED]">
                    {door.opened ? (
                      "Opened"
                    ) : isReady ? (
                      <>
                        <Gift className="h-3 w-3 text-[#F2D58B]" /> Ready!
                      </>
                    ) : door.filled ? (
                      <>
                        <Lock className="h-3 w-3" /> {door.unlockDate.slice(5)}
                      </>
                    ) : (
                      "Empty"
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Make Your Calendar Golden Upgrade Card (Competitor 09-gold-owner.png pattern) */}
        {!isBirthday && !data.isGolden && (
          <div className="mt-8 rounded-[22px] border-2 border-[#D8A746] bg-gradient-to-b from-[#FFFBF0] to-[#FFF2CF] p-6 text-center text-[#443B36] shadow-xl">
            <div className="mx-auto flex max-w-[200px] items-center justify-center gap-3">
              <GiftBoxVisual wrap="gold_foil" dayLabel="1" size="sm" />
              <GiftBoxVisual wrap="gold_foil" dayLabel="2" size="md" />
              <GiftBoxVisual wrap="gold_foil" dayLabel="3" size="sm" />
            </div>
            <h2 className="font-display mt-4 inline-flex items-center gap-1.5 text-2xl font-bold text-[#263044]">
              <Sparkles className="h-5 w-5 text-[#D8A746]" />
              Make your calendar golden
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#4B5563]">
              Every door turns to shimmering gold foil, and every morning opens with a golden reveal.
              All your friends see it too.
            </p>
            <button
              type="button"
              disabled={upgradingGold}
              onClick={startGoldenUpgrade}
              className="btn-primary mt-4 !px-8"
            >
              {upgradingGold ? "Opening Stripe..." : "Make it golden · $7.99"}
            </button>
            <p className="mt-2 text-xs text-[#85818A]">
              One-time Stripe payment · No account or subscription needed
            </p>
          </div>
        )}

        {/* Organizer Danger Zone */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#FFF9ED]/20 bg-[#0F1A38]/55 p-4 text-xs text-[#FFF9ED]/80">
          <span>
            Keep this page URL private. Your calendar and messages auto-expire 180 days after your
            event ends.
          </span>
          <button type="button" onClick={handleDeleteCalendar} className="btn-danger !min-h-10 !text-xs">
            <Trash2 className="h-3.5 w-3.5" />
            Delete Calendar
          </button>
        </div>
      </div>

      {/* Envelope Unwrap & Letter Reveal Modal */}
      {selectedDoor && selectedDoor.message && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C1223]/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Day ${selectedDoor.dayNumber} letter`}
        >
          <div className="w-full max-w-[520px] rounded-[22px] border-2 border-[#D8A746] bg-[#FFF9ED] p-6 text-[#443B36] shadow-2xl">
            {unwrapping ? (
              <div className="py-10 text-center">
                <Gift className="mx-auto h-12 w-12 animate-bounce text-[#B52D50]" />
                <p className="font-display mt-3 text-xl font-bold text-[#263044]">
                  Unwrapping Day {selectedDoor.dayNumber}...
                </p>
                <button
                  type="button"
                  onClick={() => setUnwrapping(false)}
                  className="mt-4 text-xs font-semibold text-[#B52D50] underline"
                >
                  Skip Animation
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img src={stickerObj.src} alt={stickerObj.label} width={44} height={44} />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-bold tracking-wide text-[#B52D50] uppercase">
                          Day {selectedDoor.dayNumber} · {selectedDoor.unlockDate}
                        </p>
                        {lastStarsEarned > 0 && (
                          <span className="rounded-full bg-[#EAF1FA] px-2 py-0.5 text-[11px] font-bold text-[#315D91]">
                            +{lastStarsEarned} ★ earned
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-2xl font-bold text-[#263044]">
                        From {selectedDoor.senderDisplayName}
                      </h2>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close letter"
                    onClick={() => setSelectedDoor(null)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5D6BB] bg-white text-[#263044]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div
                  className={`mt-5 rounded-2xl border-2 p-5 ${
                    selectedDoor.wrapType === "gold_foil"
                      ? "border-[#D8A746] bg-gradient-to-b from-[#FFFDF4] to-[#FFF4D6]"
                      : selectedDoor.wrapType === "frosted"
                      ? "border-[#84AFD4] bg-gradient-to-b from-[#F7FBFF] to-[#EAF3FC]"
                      : selectedDoor.wrapType === "northern_lights"
                      ? "border-[#9664A1] bg-gradient-to-b from-[#F9F5FC] to-[#EDF5F4]"
                      : "border-[#E5D6BB] bg-white"
                  }`}
                >
                  {selectedDoor.wrapType && selectedDoor.wrapType !== "classic" && (
                    <p className="mb-2 text-xs font-bold tracking-wide text-[#A96B16] uppercase">
                      ✨ Wrapped in{" "}
                      {WRAPS.find((w) => w.id === selectedDoor.wrapType)?.label || selectedDoor.wrapType}
                    </p>
                  )}
                  <p className="font-hand whitespace-pre-wrap text-2xl leading-relaxed text-[#263044]">
                    {selectedDoor.message.body}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                  {selectedDoor.message.replyEventCode && !selectedDoor.message.isAnonymous ? (
                    <Link
                      href={`/s/${selectedDoor.message.replyEventCode}`}
                      className="btn-primary !min-h-11 !px-5 !text-sm no-underline"
                    >
                      Reply to {selectedDoor.senderDisplayName}
                    </Link>
                  ) : (
                    <span className="text-xs text-[#85818A]">
                      {selectedDoor.message.isAnonymous
                        ? "Sent anonymously — direct reply disabled."
                        : "Save this moment or share your calendar."}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteMessage(selectedDoor.message!.id)}
                    className="btn-danger !min-h-10 !px-4 !text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Note
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
