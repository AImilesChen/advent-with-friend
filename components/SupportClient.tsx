"use client";

import Link from "next/link";
import { Check, Lock, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { SUPPORT_EMAIL } from "@/lib/constants";

const TICKET_CATEGORIES = [
  "General Support",
  "Calendar Recovery",
  "Account & Access",
  "Payment Issues",
  "Refund Requests",
  "Privacy & Data Deletion",
  "Technical Problems",
  "Purchase Recovery",
  "Other",
] as const;

interface SavedTicket {
  ticketNumber: string;
  subject: string;
  ticketPath: string;
  createdAt: string;
}

export function SupportClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<string>("General Support");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");
  const [eventCode, setEventCode] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ ticketNumber: string; ticketPath: string } | null>(null);
  const [savedTickets, setSavedTickets] = useState<SavedTicket[]>([]);

  useEffect(() => {
    try {
      const list = JSON.parse(window.localStorage.getItem("awf_my_tickets") || "[]");
      if (Array.isArray(list)) setSavedTickets(list);
    } catch {
      // Ignore
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          category,
          subject,
          message,
          orderId: orderId.trim() || undefined,
          eventCode: eventCode.trim() || undefined,
          honeypot,
        }),
      });
      const json = (await res.json()) as {
        ticketNumber?: string;
        ticketPath?: string;
        error?: string;
      };
      if (!res.ok || !json.ticketNumber || !json.ticketPath) {
        setError(json.error || "Could not submit your ticket.");
        return;
      }

      const nextEntry: SavedTicket = {
        ticketNumber: json.ticketNumber,
        subject: subject.trim(),
        ticketPath: json.ticketPath,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      const updated = [nextEntry, ...savedTickets].slice(0, 10);
      setSavedTickets(updated);
      try {
        window.localStorage.setItem("awf_my_tickets", JSON.stringify(updated));
      } catch {
        // Ignore
      }
      setCreated({ ticketNumber: json.ticketNumber, ticketPath: json.ticketPath });
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="bg-[#17264D] py-12 text-[#FFF9ED]">
        <div className="site-container">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#F2D58B] uppercase">
            <Lock className="h-3.5 w-3.5" />
            Help &amp; Support · Private Tickets
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">
            Private Customer Support
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#FFF9ED]/85 sm:text-base">
            Submit private requests for refunds, calendar recovery, purchase recovery, or data
            deletion. Tickets are never shown in the public community. You can also email{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#F2D58B] underline">
              {SUPPORT_EMAIL}
            </a>
            .
          </p>
        </div>
      </section>

      <section className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-12 text-[#443B36]">
        <div className="site-container grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6 shadow-sm">
            {created ? (
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4ED] px-3 py-1 text-xs font-bold text-[#237A57]">
                  <Check className="h-3.5 w-3.5" /> Ticket Created
                </span>
                <h2 className="font-display mt-2 text-2xl font-bold text-[#263044]">
                  Ticket {created.ticketNumber} Received
                </h2>
                <p className="mt-2 text-sm text-[#4B5563]">
                  Bookmark your private ticket link below to check status or send follow-up
                  messages—no account required.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href={created.ticketPath} className="btn-primary no-underline">
                    View My Private Ticket
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setCreated(null);
                      setSubject("");
                      setMessage("");
                    }}
                    className="btn-secondary"
                  >
                    Submit Another Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#263044]">
                  Open a Private Ticket
                </h2>
                <p className="text-xs text-[#4B5563]">
                  Never share full card numbers or passwords here.
                </p>

                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="supName" className="mb-1 block text-xs font-bold text-[#263044]">
                      Your Name
                    </label>
                    <input
                      id="supName"
                      type="text"
                      required
                      maxLength={60}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] px-3.5 py-2 text-base"
                    />
                  </div>
                  <div>
                    <label htmlFor="supEmail" className="mb-1 block text-xs font-bold text-[#263044]">
                      Email Address
                    </label>
                    <input
                      id="supEmail"
                      type="email"
                      required
                      maxLength={120}
                      placeholder="Checkout or contact email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] px-3.5 py-2 text-base"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="supCat" className="mb-1 block text-xs font-bold text-[#263044]">
                    Category
                  </label>
                  <select
                    id="supCat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] px-3.5 py-2 text-base"
                  >
                    {TICKET_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="supSubj" className="mb-1 block text-xs font-bold text-[#263044]">
                    Subject
                  </label>
                  <input
                    id="supSubj"
                    type="text"
                    required
                    maxLength={120}
                    placeholder="Short summary of your request"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] px-3.5 py-2 text-base"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="supOrder" className="mb-1 block text-xs font-bold text-[#263044]">
                      Order ID <span className="font-normal text-[#85818A]">(Optional)</span>
                    </label>
                    <input
                      id="supOrder"
                      type="text"
                      maxLength={64}
                      value={orderId}
                      onChange={(e) => setOrderId(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] px-3.5 py-2 text-base"
                    />
                  </div>
                  <div>
                    <label htmlFor="supCode" className="mb-1 block text-xs font-bold text-[#263044]">
                      Calendar Code <span className="font-normal text-[#85818A]">(Optional)</span>
                    </label>
                    <input
                      id="supCode"
                      type="text"
                      maxLength={32}
                      value={eventCode}
                      onChange={(e) => setEventCode(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] px-3.5 py-2 text-base"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="supMsg" className="mb-1 block text-xs font-bold text-[#263044]">
                    Message
                  </label>
                  <textarea
                    id="supMsg"
                    rows={5}
                    required
                    maxLength={2000}
                    placeholder="Tell us how we can help..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] p-3 text-base"
                  />
                </div>

                {error && (
                  <p role="alert" className="rounded-xl bg-[#FCEBED] px-3 py-2 text-xs font-semibold text-[#B4233C]">
                    {error}
                  </p>
                )}

                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  <Send className="h-4 w-4" />
                  {submitting ? "Sending ticket..." : "Submit Private Ticket"}
                </button>
              </form>
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-5">
              <h2 className="font-display text-lg font-bold text-[#263044]">
                Your Recent Tickets (This Browser)
              </h2>
              {savedTickets.length === 0 ? (
                <p className="mt-2 text-xs text-[#4B5563]">
                  No tickets submitted from this browser yet.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {savedTickets.map((t) => (
                    <li
                      key={t.ticketNumber}
                      className="rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] p-3 text-xs"
                    >
                      <Link
                        href={t.ticketPath}
                        className="font-bold text-[#B52D50] hover:underline"
                      >
                        {t.ticketNumber} — {t.subject}
                      </Link>
                      <div className="mt-0.5 text-[#85818A]">{t.createdAt}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-[20px] border border-[#E5D6BB] bg-[#F4EBDD] p-5 text-xs text-[#4B5563]">
              <strong className="text-sm text-[#263044]">Public Feature Ideas?</strong>
              <p className="mt-1">
                Want to suggest a new theme or ask a general how-to question? Visit our{" "}
                <Link href="/community" className="font-bold text-[#B52D50] underline">
                  Questions &amp; Ideas Community
                </Link>
                .
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
