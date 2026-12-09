"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

interface SavedCalendar {
  ownerName: string;
  code: string;
  managePath: string;
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [myCal, setMyCal] = useState<SavedCalendar | null>(null);

  useEffect(() => {
    const load = () => {
      try {
        const list = JSON.parse(
          window.localStorage.getItem("awf_my_calendars_v1") || "[]"
        ) as SavedCalendar[];
        setMyCal(list[0] || null);
      } catch {
        setMyCal(null);
      }
    };
    load();
    window.addEventListener("awf-calendars-updated", load);
    return () => window.removeEventListener("awf-calendars-updated", load);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7DCCB]/15 bg-[#17264D]">
      <div className="site-container flex min-h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="font-display inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#FFF9ED] no-underline"
        >
          <img
            src="/assets/logo.png"
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 rounded-lg object-cover"
          />
          <span>Advent With Friend</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          <Link href="/christmas" className="text-sm font-medium text-[#FFF9ED]/85 hover:text-[#F2D58B]">
            Christmas
          </Link>
          <Link href="/birthday" className="text-sm font-medium text-[#FFF9ED]/85 hover:text-[#F2D58B]">
            Birthday
          </Link>
          <Link href="/how-it-works" className="text-sm font-medium text-[#FFF9ED]/85 hover:text-[#F2D58B]">
            How It Works
          </Link>
          <Link href="/pricing" className="text-sm font-medium text-[#FFF9ED]/85 hover:text-[#F2D58B]">
            Pricing
          </Link>
          <Link href="/community" className="text-sm font-medium text-[#FFF9ED]/85 hover:text-[#F2D58B]">
            Community
          </Link>
          <Link href="/help" className="text-sm font-medium text-[#FFF9ED]/85 hover:text-[#F2D58B]">
            Help
          </Link>
          <Link
            href={myCal ? myCal.managePath : "/my-calendars"}
            className="rounded-full border border-[#F2D58B] bg-[#F2D58B]/18 px-3.5 py-1.5 text-sm font-bold text-[#F2D58B] transition hover:bg-[#F2D58B]/28"
          >
            {myCal ? `My Gifts (${myCal.ownerName})` : "My Calendars"}
          </Link>
          <Link
            href="/#create-form"
            className="rounded-full border border-[#F2D58B]/60 px-4 py-2 text-sm font-semibold text-[#FFF9ED] transition hover:bg-[#F2D58B]/15"
          >
            Create Free
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#FFF9ED]/20 text-[#FFF9ED] md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#E7DCCB]/15 bg-[#17264D] px-4 py-4 md:hidden">
          <div className="site-container flex flex-col gap-3">
            <Link href="/christmas" onClick={() => setOpen(false)} className="py-2 text-base font-medium text-[#FFF9ED]">
              Christmas Calendar
            </Link>
            <Link href="/birthday" onClick={() => setOpen(false)} className="py-2 text-base font-medium text-[#FFF9ED]">
              Birthday Surprise
            </Link>
            <Link href="/how-it-works" onClick={() => setOpen(false)} className="py-2 text-base font-medium text-[#FFF9ED]">
              How It Works
            </Link>
            <Link href="/pricing" onClick={() => setOpen(false)} className="py-2 text-base font-medium text-[#FFF9ED]">
              Pricing
            </Link>
            <Link href="/community" onClick={() => setOpen(false)} className="py-2 text-base font-medium text-[#FFF9ED]">
              Questions &amp; Community
            </Link>
            <Link href="/support" onClick={() => setOpen(false)} className="py-2 text-base font-medium text-[#FFF9ED]">
              Private Support
            </Link>
            <Link href="/help" onClick={() => setOpen(false)} className="py-2 text-base font-medium text-[#FFF9ED]">
              Help Center
            </Link>
            <Link
              href={myCal ? myCal.managePath : "/my-calendars"}
              onClick={() => setOpen(false)}
              className="rounded-xl border border-[#F2D58B]/60 bg-[#F2D58B]/15 px-3 py-2 text-center text-sm font-bold text-[#F2D58B]"
            >
              {myCal ? `My Gifts (${myCal.ownerName})` : "My Calendars & Gifts"}
            </Link>
            <Link
              href="/#create-form"
              onClick={() => setOpen(false)}
              className="btn-primary mt-2 w-full text-center no-underline"
            >
              Create My Free Calendar
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
