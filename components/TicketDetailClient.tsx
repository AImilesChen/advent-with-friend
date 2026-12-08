"use client";

import Link from "next/link";
import { Lock, Send } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface TicketData {
  ticketNumber: string;
  name: string;
  category: string;
  subject: string;
  orderId: string | null;
  eventCode: string | null;
  status: string;
  createdAt: string;
  messages: Array<{
    id: string;
    senderRole: string;
    body: string;
    createdAt: string;
  }>;
}

export function TicketDetailClient({
  ticketNumber,
  token,
}: {
  ticketNumber: string;
  token: string;
}) {
  const [data, setData] = useState<TicketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);

  const loadTicket = useCallback(async () => {
    if (!token) {
      setError("Private access token missing from URL.");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`/api/support/tickets/${encodeURIComponent(ticketNumber)}`, {
        headers: { "x-ticket-token": token },
        cache: "no-store",
      });
      const json = (await res.json()) as TicketData & { error?: string };
      if (!res.ok) {
        setError(json.error || "Ticket not found or access denied.");
        return;
      }
      setData(json);
    } catch {
      setError("Could not load ticket.");
    } finally {
      setLoading(false);
    }
  }, [ticketNumber, token]);

  useEffect(() => {
    loadTicket();
  }, [loadTicket]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reply.trim().length < 2) return;
    setSending(true);
    try {
      const res = await fetch(`/api/support/tickets/${encodeURIComponent(ticketNumber)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-ticket-token": token },
        body: JSON.stringify({ body: reply.trim() }),
      });
      if (res.ok) {
        setReply("");
        await loadTicket();
      }
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#FFF9ED] py-20 text-center text-sm text-[#4B5563]">
        Loading private ticket...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-[#FFF9ED] py-20">
        <div className="site-container max-w-lg text-center">
          <Lock className="mx-auto h-8 w-8 text-[#B52D50]" />
          <h1 className="font-display mt-2 text-2xl font-bold text-[#263044]">
            Private Ticket Unavailable
          </h1>
          <p className="mt-2 text-sm text-[#4B5563]">{error}</p>
          <Link href="/support" className="btn-primary mt-5 no-underline">
            Back to Support
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="bg-[#FFF9ED] py-12 text-[#443B36]">
      <div className="site-container max-w-3xl">
        <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5D6BB] pb-4">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#B52D50] uppercase">
                {data.ticketNumber} · {data.category}
              </p>
              <h1 className="font-display mt-1 text-2xl font-bold text-[#263044]">
                {data.subject}
              </h1>
            </div>
            <span className="rounded-full bg-[#EAF1FA] px-3 py-1 text-xs font-bold text-[#315D91]">
              {data.status}
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {data.messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl p-4 text-sm ${
                  m.senderRole === "admin"
                    ? "border border-[#315D91]/25 bg-[#EAF1FA]"
                    : "border border-[#E5D6BB] bg-[#FFF9ED]"
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <strong className="text-[#263044]">
                    {m.senderRole === "admin" ? "Official Support" : data.name}
                  </strong>
                  <span className="text-[#85818A]">{m.createdAt.slice(0, 16)}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-[#263044]">{m.body}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="mt-6 space-y-3 border-t border-[#E5D6BB] pt-5">
            <label htmlFor="ticketReply" className="block text-xs font-bold text-[#263044]">
              Add a Follow-Up Message
            </label>
            <textarea
              id="ticketReply"
              rows={3}
              maxLength={2000}
              placeholder="Share extra details or follow up..."
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              className="w-full rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] p-3 text-base"
            />
            <button type="submit" disabled={sending} className="btn-primary">
              <Send className="h-4 w-4" />
              {sending ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
