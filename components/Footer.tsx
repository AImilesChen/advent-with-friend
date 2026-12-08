"use client";

import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/constants";

export function Footer() {
  const openCookieSettings = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("awf:open-cookie-settings"));
    }
  };

  return (
    <footer className="border-t border-[#D8A746]/30 bg-[#17264D] py-10 text-sm text-[#FFF9ED]/85">
      <div className="site-container">
        <div className="flex flex-col justify-between gap-6 border-b border-[#FFF9ED]/15 pb-6 md:flex-row md:items-start">
          <div>
            <div className="font-display flex items-center gap-2.5 text-lg font-bold text-[#FFF9ED]">
              <img
                src="/assets/logo.png"
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg object-cover"
              />
              <span>Advent With Friend</span>
            </div>
            <p className="mt-2 max-w-sm text-sm text-[#FFF9ED]/75">
              Create a Surprise. Share the Love. Make Memories.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2.5">
            <Link href="/christmas" className="hover:text-[#F2D58B] hover:underline">
              Christmas
            </Link>
            <Link href="/birthday" className="hover:text-[#F2D58B] hover:underline">
              Birthday
            </Link>
            <Link href="/how-it-works" className="hover:text-[#F2D58B] hover:underline">
              How It Works
            </Link>
            <Link href="/shop" className="hover:text-[#F2D58B] hover:underline">
              Shop
            </Link>
            <Link href="/recover-purchase" className="hover:text-[#F2D58B] hover:underline">
              Recover Purchase
            </Link>
            <Link href="/pricing" className="hover:text-[#F2D58B] hover:underline">
              Pricing
            </Link>
            <Link href="/community" className="hover:text-[#F2D58B] hover:underline">
              Community
            </Link>
            <Link href="/support" className="hover:text-[#F2D58B] hover:underline">
              Support
            </Link>
            <Link href="/help" className="hover:text-[#F2D58B] hover:underline">
              Help Center
            </Link>
            <Link href="/privacy-policy" className="hover:text-[#F2D58B] hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms-of-service" className="hover:text-[#F2D58B] hover:underline">
              Terms of Service
            </Link>
            <Link href="/refund-policy" className="hover:text-[#F2D58B] hover:underline">
              Refund Policy
            </Link>
            <Link href="/cookie-policy" className="hover:text-[#F2D58B] hover:underline">
              Cookie Policy
            </Link>
            <button
              type="button"
              onClick={openCookieSettings}
              className="cursor-pointer bg-transparent p-0 text-sm text-[#FFF9ED]/85 hover:text-[#F2D58B] hover:underline"
            >
              Cookie Settings
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-2 text-xs text-[#FFF9ED]/70 sm:flex-row">
          <span>
            © 2026 Advent With Friend. Operated by an independent developer. Not affiliated with or
            endorsed by any third-party brand.
          </span>
          <span>
            Contact:{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#F2D58B] hover:underline">
              {SUPPORT_EMAIL}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
