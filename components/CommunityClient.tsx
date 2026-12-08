"use client";

import Link from "next/link";
import { Flag, MessageSquare, Send, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface ReplyItem {
  id: string;
  authorName: string;
  body: string;
  isOfficial: boolean;
  createdAt: string;
}

interface CommentItem {
  id: string;
  authorName: string;
  category: string;
  body: string;
  status: string;
  isOfficial: boolean;
  createdAt: string;
  replyCount: number;
  replies: ReplyItem[];
}

const CATEGORIES = ["All", "Questions", "Ideas", "Bugs", "General Feedback"] as const;
const REPORT_REASONS = [
  "Spam",
  "Harassment",
  "Inappropriate Content",
  "Misleading Information",
  "Other",
] as const;

function getVisitorToken(): string {
  try {
    let tok = window.localStorage.getItem("awf_visitor_token_v1");
    if (!tok) {
      tok = crypto.randomUUID().replace(/-/g, "");
      window.localStorage.setItem("awf_visitor_token_v1", tok);
    }
    return tok;
  } catch {
    return crypto.randomUUID().replace(/-/g, "");
  }
}

export function CommunityClient() {
  const [items, setItems] = useState<CommentItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [sort, setSort] = useState<"latest" | "unanswered">("latest");

  // New post form
  const [authorName, setAuthorName] = useState("");
  const [category, setCategory] = useState<string>("Questions");
  const [body, setBody] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Reply state
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyName, setReplyName] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});

  // Report state
  const [reportId, setReportId] = useState<string | null>(null);

  const loadComments = useCallback(
    async (offset = 0, append = false) => {
      try {
        const qs = new URLSearchParams({
          sort,
          limit: "20",
          offset: String(offset),
        });
        if (categoryFilter !== "All") qs.set("category", categoryFilter);

        const res = await fetch(`/api/community?${qs.toString()}`, { cache: "no-store" });
        const json = (await res.json()) as { items?: CommentItem[]; hasMore?: boolean };
        if (res.ok && json.items) {
          setItems((prev) => (append ? [...prev, ...json.items!] : json.items!));
          setHasMore(Boolean(json.hasMore));
        }
      } finally {
        setLoading(false);
      }
    },
    [categoryFilter, sort]
  );

  useEffect(() => {
    setLoading(true);
    loadComments(0, false);
  }, [loadComments]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (body.trim().length < 3) {
      setFormError("Please write at least 3 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim(),
          category,
          body: body.trim(),
          visitorToken: getVisitorToken(),
          honeypot,
        }),
      });
      const json = (await res.json()) as CommentItem & { error?: string };
      if (!res.ok) {
        setFormError(json.error || "Could not post right now.");
        return;
      }
      setBody("");
      setToast("Posted to the community!");
      setTimeout(() => setToast(null), 3000);
      setItems((prev) => [json, ...prev]);
    } catch {
      setFormError("Network error. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (commentId: string) => {
    if (replyBody.trim().length < 2) return;
    setReplyBusy(true);
    try {
      const res = await fetch(`/api/community/${encodeURIComponent(commentId)}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: replyName.trim(),
          body: replyBody.trim(),
          visitorToken: getVisitorToken(),
        }),
      });
      const json = (await res.json()) as ReplyItem & { error?: string };
      if (!res.ok) {
        setToast(json.error || "Could not post reply.");
        setTimeout(() => setToast(null), 3500);
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.id === commentId
            ? { ...item, replyCount: item.replyCount + 1, replies: [...item.replies, json] }
            : item
        )
      );
      setReplyBody("");
      setReplyOpenId(null);
      setExpandedReplies((prev) => ({ ...prev, [commentId]: true }));
    } finally {
      setReplyBusy(false);
    }
  };

  const handleReport = async (commentId: string, reason: string) => {
    await fetch(`/api/community/${encodeURIComponent(commentId)}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason, visitorToken: getVisitorToken() }),
    });
    setReportId(null);
    setToast("Report submitted. Thank you for keeping the community helpful.");
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <>
      <section className="bg-[#17264D] py-12 text-[#FFF9ED]">
        <div className="site-container flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#F2D58B] uppercase">
              Help &amp; Community · Public
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">
              Questions and Ideas
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#FFF9ED]/85 sm:text-base">
              Have a question, suggestion or feedback? Share it with our community. Need private
              help with an order, refund, or calendar recovery?{" "}
              <Link href="/support" className="font-semibold text-[#F2D58B] underline">
                Open a Private Support Ticket
              </Link>
              .
            </p>
          </div>
          <Link href="/support" className="btn-secondary shrink-0 no-underline">
            Private Support Ticket
          </Link>
        </div>
      </section>

      <section className="border-t border-[#E5D6BB] bg-[#FFF9ED] py-12 text-[#443B36]">
        <div className="site-container grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_1.6fr]">
          {/* Left: New Discussion Form */}
          <aside className="rounded-[20px] border border-[#E5D6BB] bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-[#263044]">Start a Discussion</h2>
            <p className="mt-1 text-xs text-[#4B5563]">
              No account needed. Plain text only—external links are blocked to stop spam.
            </p>

            <form onSubmit={handlePost} className="mt-4 space-y-3.5">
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
              <div>
                <label htmlFor="commName" className="mb-1 block text-xs font-bold text-[#263044]">
                  Name <span className="font-normal text-[#85818A]">(Optional)</span>
                </label>
                <input
                  id="commName"
                  type="text"
                  maxLength={32}
                  placeholder="Anonymous"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] px-3.5 py-2 text-base"
                />
              </div>

              <div>
                <label htmlFor="commCat" className="mb-1 block text-xs font-bold text-[#263044]">
                  Category
                </label>
                <select
                  id="commCat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] px-3.5 py-2 text-base"
                >
                  {CATEGORIES.filter((c) => c !== "All").map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <label htmlFor="commBody" className="font-bold text-[#263044]">
                    Comment
                  </label>
                  <span className="text-[#85818A]">{body.length} / 1000</span>
                </div>
                <textarea
                  id="commBody"
                  rows={4}
                  maxLength={1000}
                  required
                  placeholder="Ask a question, suggest a theme or feature, or report a bug..."
                  value={body}
                  onChange={(e) => setBody(e.target.value.slice(0, 1000))}
                  className="w-full rounded-xl border border-[#E5D6BB] bg-[#FFF9ED] p-3 text-base"
                />
              </div>

              {formError && (
                <p role="alert" className="rounded-xl bg-[#FCEBED] px-3 py-2 text-xs font-semibold text-[#B4233C]">
                  {formError}
                </p>
              )}

              <button type="submit" disabled={submitting} className="btn-primary w-full">
                <Send className="h-4 w-4" />
                {submitting ? "Posting..." : "Post to Community"}
              </button>
            </form>
          </aside>

          {/* Right: Discussion Feed */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategoryFilter(c)}
                    className={`min-h-9 rounded-full border px-3.5 text-xs font-semibold transition ${
                      categoryFilter === c
                        ? "border-[#B52D50] bg-[#B52D50] text-white"
                        : "border-[#E5D6BB] bg-white text-[#443B36]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSort("latest")}
                  className={`text-xs font-bold ${sort === "latest" ? "text-[#B52D50] underline" : "text-[#85818A]"}`}
                >
                  Latest
                </button>
                <button
                  type="button"
                  onClick={() => setSort("unanswered")}
                  className={`text-xs font-bold ${sort === "unanswered" ? "text-[#B52D50] underline" : "text-[#85818A]"}`}
                >
                  Unanswered
                </button>
              </div>
            </div>

            {toast && (
              <div role="status" className="mt-4 rounded-xl bg-[#E8F4ED] px-4 py-2.5 text-xs font-semibold text-[#237A57]">
                {toast}
              </div>
            )}

            <div className="mt-5 space-y-4">
              {loading ? (
                <p className="text-sm text-[#85818A]">Loading discussions...</p>
              ) : items.length === 0 ? (
                <div className="rounded-[20px] border border-[#E5D6BB] bg-white p-8 text-center">
                  <p className="font-display text-lg font-bold text-[#263044]">
                    No posts in this category yet
                  </p>
                  <p className="mt-1 text-sm text-[#4B5563]">
                    Share the first question or feature idea on the left!
                  </p>
                </div>
              ) : (
                items.map((item) => {
                  const showAll = Boolean(expandedReplies[item.id]);
                  const visibleReplies = showAll ? item.replies : item.replies.slice(0, 3);
                  return (
                    <article
                      key={item.id}
                      className="rounded-[20px] border border-[#E5D6BB] bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <strong className="text-sm text-[#263044]">{item.authorName}</strong>
                          {item.isOfficial && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF1FA] px-2 py-0.5 text-[11px] font-bold text-[#315D91]">
                              <ShieldCheck className="h-3 w-3" /> Official Team
                            </span>
                          )}
                          <span className="rounded-full bg-[#F4EBDD] px-2.5 py-0.5 font-semibold text-[#443B36]">
                            {item.category}
                          </span>
                        </div>
                        <span className="text-[#85818A]">{item.createdAt.slice(0, 10)}</span>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-[#263044]">
                        {item.body}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#F4EBDD] pt-3 text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setReplyOpenId((prev) => (prev === item.id ? null : item.id))
                          }
                          className="inline-flex items-center gap-1 font-bold text-[#B52D50] hover:underline"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          Reply ({item.replyCount})
                        </button>
                        <button
                          type="button"
                          onClick={() => setReportId((prev) => (prev === item.id ? null : item.id))}
                          className="inline-flex items-center gap-1 text-[#85818A] hover:text-[#B4233C]"
                        >
                          <Flag className="h-3.5 w-3.5" />
                          Report
                        </button>
                      </div>

                      {reportId === item.id && (
                        <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#FCEBED] p-3 text-xs">
                          <span className="font-bold text-[#B4233C]">Report reason:</span>
                          {REPORT_REASONS.map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => handleReport(item.id, r)}
                              className="rounded-full border border-[#B4233C]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#B4233C]"
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      )}

                      {replyOpenId === item.id && (
                        <div className="mt-3 space-y-2 rounded-xl bg-[#FFF9ED] p-3.5">
                          <input
                            type="text"
                            maxLength={32}
                            placeholder="Your name (optional)"
                            value={replyName}
                            onChange={(e) => setReplyName(e.target.value)}
                            className="min-h-10 w-full rounded-lg border border-[#E5D6BB] bg-white px-3 text-sm"
                          />
                          <textarea
                            rows={2}
                            maxLength={500}
                            placeholder="Write a helpful reply..."
                            value={replyBody}
                            onChange={(e) => setReplyBody(e.target.value)}
                            className="w-full rounded-lg border border-[#E5D6BB] bg-white p-2.5 text-sm"
                          />
                          <button
                            type="button"
                            disabled={replyBusy}
                            onClick={() => handleReply(item.id)}
                            className="btn-primary !min-h-10 !px-4 !text-xs"
                          >
                            {replyBusy ? "Sending..." : "Post Reply"}
                          </button>
                        </div>
                      )}

                      {visibleReplies.length > 0 && (
                        <div className="mt-3 space-y-2 border-l-2 border-[#E5D6BB] pl-4">
                          {visibleReplies.map((r) => (
                            <div key={r.id} className="rounded-xl bg-[#FFF9ED] p-3 text-sm">
                              <div className="flex items-center gap-2 text-xs">
                                <strong className="text-[#263044]">{r.authorName}</strong>
                                {r.isOfficial && (
                                  <span className="rounded-full bg-[#EAF1FA] px-2 py-0.5 text-[10px] font-bold text-[#315D91]">
                                    Official Team
                                  </span>
                                )}
                                <span className="text-[#85818A]">{r.createdAt.slice(0, 10)}</span>
                              </div>
                              <p className="mt-1 whitespace-pre-wrap text-[#4B5563]">{r.body}</p>
                            </div>
                          ))}
                          {!showAll && item.replies.length > 3 && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedReplies((prev) => ({ ...prev, [item.id]: true }))
                              }
                              className="text-xs font-bold text-[#B52D50] underline"
                            >
                              Show all {item.replies.length} replies
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })
              )}

              {hasMore && (
                <button
                  type="button"
                  onClick={() => loadComments(items.length, true)}
                  className="btn-secondary w-full"
                >
                  Load More Discussions
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
