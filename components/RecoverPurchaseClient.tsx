"use client";

import Link from "next/link";
import { Mail } from "lucide-react";
import { useState } from "react";

export function RecoverPurchaseClient({ initialError }: { initialError?: string }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    initialError === "expired"
      ? "That recovery link has expired or was already used. Request a fresh link below."
      : initialError
      ? "Invalid recovery link. Request a fresh one below."
      : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const res = await fetch("/api/buyer/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error || "Could not send recovery link.");
        return;
      }
      setMessage(
        json.message ||
          "If we found purchases for that email, we sent a 15-minute one-time link to your inbox."
      );
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="bg-[#FFF9ED] py-16 text-[#443B36]">
      <div className="site-container max-w-md rounded-[22px] border border-[#E5D6BB] bg-white p-6 shadow-sm">
        <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">
          Cross-Device Recovery
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold text-[#263044]">
          Restore Your Stars &amp; Purchases
        </h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          Enter the email you used at Stripe Checkout. We&apos;ll send a 15-minute one-time link to
          restore your Stars balance and order history—no password needed.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label htmlFor="recEmail" className="mb-1 block text-xs font-bold text-[#263044]">
              Checkout Email
            </label>
            <input
              id="recEmail"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] px-3.5 py-2 text-base"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-[#FCEBED] px-3 py-2 text-xs font-semibold text-[#B4233C]">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="rounded-xl bg-[#E8F4ED] px-3 py-2 text-xs font-semibold text-[#237A57]">
              {message}
            </p>
          )}

          <button type="submit" disabled={busy} className="btn-primary w-full">
            <Mail className="h-4 w-4" />
            {busy ? "Sending link..." : "Send One-Time Recovery Link"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#85818A]">
          Need help finding an order?{" "}
          <Link href="/support" className="font-semibold text-[#B52D50] underline">
            Open a Support Ticket
          </Link>
        </p>
      </div>
    </section>
  );
}
