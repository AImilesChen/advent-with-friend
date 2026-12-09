"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, Check, Copy, ExternalLink, Gift, KeyRound, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

interface SavedCalendar {
  ownerName: string;
  code: string;
  managePath: string;
  sharePath: string;
}

export default function MyCalendarsPage() {
  const router = useRouter();
  const [calendars, setCalendars] = useState<SavedCalendar[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [recoverCode, setRecoverCode] = useState("");
  const [recoverPasscode, setRecoverPasscode] = useState("");
  const [recoverLoading, setRecoverLoading] = useState(false);
  const [recoverError, setRecoverError] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState("");

  useEffect(() => {
    try {
      const list = JSON.parse(
        window.localStorage.getItem("awf_my_calendars_v1") || "[]"
      ) as SavedCalendar[];
      setCalendars(Array.isArray(list) ? list : []);
    } catch {
      setCalendars([]);
    } finally {
      setLoaded(true);
    }
  }, []);

  const copyFriendLink = async (cal: SavedCalendar) => {
    const url = `${window.location.origin}${cal.sharePath || `/s/${cal.code}`}`;
    await navigator.clipboard.writeText(url);
    setCopiedCode(cal.code);
    setTimeout(() => setCopiedCode(null), 2200);
  };

  const removeFromList = (code: string) => {
    const next = calendars.filter((c) => c.code !== code);
    setCalendars(next);
    try {
      window.localStorage.setItem("awf_my_calendars_v1", JSON.stringify(next));
      window.dispatchEvent(new Event("awf-calendars-updated"));
    } catch {
      // Ignore
    }
  };

  const handleRecoverOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoverError(null);
    if (!recoverCode.trim() || !recoverPasscode.trim()) {
      setRecoverError("Please enter both your calendar code and owner password.");
      return;
    }
    setRecoverLoading(true);
    try {
      const res = await fetch("/api/events/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: recoverCode.trim(),
          passcode: recoverPasscode.trim(),
        }),
      });
      const json = (await res.json()) as {
        code?: string;
        ownerName?: string;
        managePath?: string;
        sharePath?: string;
        error?: string;
      };
      if (!res.ok || !json.managePath) {
        setRecoverError(json.error || "Calendar code or owner password did not match.");
        return;
      }
      const saved: SavedCalendar = {
        ownerName: json.ownerName || "My",
        code: json.code || recoverCode.trim(),
        managePath: json.managePath,
        sharePath: json.sharePath || `/s/${json.code}`,
      };
      const next = [saved, ...calendars.filter((c) => c.code !== saved.code)].slice(0, 8);
      setCalendars(next);
      try {
        window.localStorage.setItem("awf_my_calendars_v1", JSON.stringify(next));
        window.dispatchEvent(new Event("awf-calendars-updated"));
      } catch {
        // Ignore
      }
      router.push(json.managePath);
    } catch {
      setRecoverError("Network error. Please try again.");
    } finally {
      setRecoverLoading(false);
    }
  };

  const handleOpenCode = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = codeInput.trim();
    if (!raw) return;
    if (raw.includes("/manage/")) {
      const idx = raw.indexOf("/manage/");
      router.push(raw.slice(idx));
      return;
    }
    if (raw.includes("/s/")) {
      const idx = raw.indexOf("/s/");
      router.push(raw.slice(idx));
      return;
    }
    router.push(`/s/${encodeURIComponent(raw)}`);
  };

  return (
    <div className="min-h-[78vh] bg-[#17264D] py-12 text-[#FFF9ED]">
      <div className="site-container max-w-3xl">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#FFF9ED]/15 pb-6">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#F2D58B] uppercase">
              Your Saved Calendars &amp; Gifts
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold text-[#FFF9ED] sm:text-4xl">
              My Calendars
            </h1>
            <p className="mt-1.5 text-sm text-[#FFF9ED]/80">
              Open your private manager dashboard to unwrap daily gifts from friends, or grab your
              share link anytime.
            </p>
          </div>
          <Link href="/#create-form" className="btn-primary !min-h-11 !px-5 !text-sm no-underline">
            <Plus className="h-4 w-4" />
            New Calendar
          </Link>
        </div>

        {!loaded ? (
          <p className="mt-8 text-sm text-[#FFF9ED]/75">Loading your calendars...</p>
        ) : calendars.length > 0 ? (
          <div className="mt-7 space-y-4">
            {calendars.map((cal) => (
              <div
                key={cal.code}
                className="flex flex-col justify-between gap-4 rounded-[20px] border border-[#E5D6BB] bg-[#FFF9ED] p-5 text-[#263044] shadow-xl sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FCEBED] text-[#B52D50]">
                    <Gift className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#263044]">
                      {cal.ownerName}&apos;s Advent Calendar
                    </h2>
                    <p className="mt-0.5 text-xs text-[#6B7280]">
                      Friend code: <span className="font-mono font-bold">{cal.code}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={cal.managePath}
                    className="btn-primary !min-h-10 !px-4 !text-xs no-underline"
                  >
                    Open &amp; Unwrap Gifts
                  </Link>
                  <button
                    type="button"
                    onClick={() => copyFriendLink(cal)}
                    className="btn-secondary !min-h-10 !px-3.5 !text-xs"
                  >
                    {copiedCode === cal.code ? (
                      <Check className="h-3.5 w-3.5 text-[#237A57]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedCode === cal.code ? "Copied!" : "Copy Share Link"}
                  </button>
                  <Link
                    href={cal.sharePath || `/s/${cal.code}`}
                    className="btn-secondary !min-h-10 !px-3 !text-xs no-underline"
                    title="Preview Friend View"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFromList(cal.code)}
                    title="Remove from this browser list"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E5D6BB] bg-white text-[#85818A] hover:border-[#B4233C] hover:text-[#B4233C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-7 rounded-[22px] border border-[#E5D6BB] bg-[#FFF9ED] p-7 text-center text-[#263044] shadow-xl">
            <Calendar className="mx-auto h-10 w-10 text-[#B52D50]" />
            <h2 className="font-display mt-3 text-2xl font-bold">
              No Saved Calendars in This Browser Yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#4B5563]">
              Every calendar you create from now on is saved right here automatically so you can
              return and open your daily gifts with one click.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link href="/#create-form" className="btn-primary no-underline">
                Create My Free Calendar
              </Link>
              <Link href="/account/purchases" className="btn-secondary no-underline">
                View My Orders &amp; Stars
              </Link>
            </div>
          </div>
        )}

        {/* Cross-Browser Owner Recovery via Code + Owner Password */}
        <div className="mt-8 rounded-[22px] border border-[#D8A746]/60 bg-[#FFF9ED] p-6 text-[#263044] shadow-xl">
          <h3 className="font-display inline-flex items-center gap-2 text-xl font-bold">
            <KeyRound className="h-5 w-5 text-[#B52D50]" />
            Open Your Calendar on Another Browser
          </h3>
          <p className="mt-1 text-xs text-[#4B5563]">
            Switched phones or browsers? Enter your 8-character calendar code and owner password to
            unlock your private gift dashboard right here.
          </p>
          <form onSubmit={handleRecoverOwner} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              placeholder="Calendar code (e.g. a8k3m9p2)"
              value={recoverCode}
              onChange={(e) => setRecoverCode(e.target.value)}
              className="min-h-11 rounded-xl border border-[#E5D6BB] bg-white px-3.5 text-sm text-[#263044]"
            />
            <input
              type="text"
              placeholder="Owner password (e.g. snowy-star-42)"
              value={recoverPasscode}
              onChange={(e) => setRecoverPasscode(e.target.value)}
              className="min-h-11 rounded-xl border border-[#E5D6BB] bg-white px-3.5 text-sm text-[#263044]"
            />
            <button type="submit" disabled={recoverLoading} className="btn-primary !min-h-11 !text-sm">
              {recoverLoading ? "Unlocking..." : "Unlock My Calendar"}
            </button>
          </form>
          {recoverError && (
            <p role="alert" className="mt-2.5 text-xs font-semibold text-[#B4233C]">
              {recoverError}
            </p>
          )}
        </div>

        {/* Quick Jump by Link or Code */}
        <div className="mt-8 rounded-[20px] border border-[#FFF9ED]/20 bg-[#0F1A38]/65 p-5">
          <h3 className="font-display text-lg font-bold text-[#FFF9ED]">
            Have a Manager Link or Friend Code?
          </h3>
          <p className="mt-1 text-xs text-[#FFF9ED]/75">
            Paste your private manager link (<code>/manage/...</code>) to open your own gifts, or a
            friend&apos;s 8-character code to leave them a note.
          </p>
          <form onSubmit={handleOpenCode} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              placeholder="Paste /manage/... link or 8-char calendar code"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              className="min-h-11 flex-1 rounded-xl border border-[#FFF9ED]/20 bg-white px-3.5 text-sm text-[#263044]"
            />
            <button type="submit" className="btn-primary !min-h-11 !px-6 !text-sm">
              Open
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
