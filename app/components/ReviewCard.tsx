"use client"; // this component holds its own local state (the draft reply text box), so it must run in the browser

import { useState } from "react";
import { Review } from "../lib/types";
import { RatingStars } from "./RatingStars";
import { PlatformBadge } from "./PlatformBadge";

export function ReviewCard({
  review, // the review to display
  onReply, // callback the parent gives us: call this when the owner submits a reply
}: {
  review: Review;
  onReply: (reviewId: string, replyText: string) => void;
}) {
  // Whether the reply text box is currently open. Starts closed.
  const [isReplying, setIsReplying] = useState(false);
  // The text the owner is currently typing, before they hit "Send".
  const [draft, setDraft] = useState("");

  // Runs when the owner clicks "Send reply".
  function handleSubmit() {
    const trimmed = draft.trim(); // drop leading/trailing whitespace
    if (trimmed.length === 0) return; // don't submit an empty reply
    onReply(review.id, trimmed); // tell the parent component to save this reply
    setIsReplying(false); // close the text box
    setDraft(""); // clear it for next time
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      {/* Top row: who wrote it, which platform, how long ago, star rating */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="font-medium">{review.authorName}</span>
          <PlatformBadge platform={review.platform} />
        </div>
        <span className="text-sm text-ink-muted">{review.createdAt}</span>
      </div>

      <div className="mt-2">
        <RatingStars rating={review.rating} />
      </div>

      {/* The review text itself */}
      <p className="mt-3 text-[15px] leading-relaxed" style={{ color: "var(--ink)" }}>
        {review.text}
      </p>

      {/* If the owner already replied, show that reply in a quoted block. */}
      {review.replied && review.replyText && (
        <div className="mt-4 rounded-xl bg-amber-soft/60 border-l-2 pl-3 py-2" style={{ borderColor: "var(--amber)" }}>
          <p className="text-xs font-medium text-ink-muted">Your reply</p>
          <p className="mt-0.5 text-sm">{review.replyText}</p>
        </div>
      )}

      {/* If not replied yet, either show a "Reply" button or, once clicked, the text box */}
      {!review.replied && !isReplying && (
        <button
          onClick={() => setIsReplying(true)} // open the reply box
          className="mt-4 rounded-full px-4 py-1.5 text-sm font-medium text-white transition-colors"
          style={{ backgroundColor: "var(--forest)" }}
        >
          Reply
        </button>
      )}

      {!review.replied && isReplying && (
        <div className="mt-4">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)} // update the draft as the owner types
            placeholder="Write a reply..."
            rows={3}
            className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-forest"
            autoFocus // put the cursor here as soon as the box opens
          />
          <div className="mt-2 flex gap-2">
            <button
              onClick={handleSubmit}
              className="rounded-full px-4 py-1.5 text-sm font-medium text-white"
              style={{ backgroundColor: "var(--forest)" }}
            >
              Send reply
            </button>
            <button
              onClick={() => {
                setIsReplying(false); // close the box
                setDraft(""); // discard whatever was typed
              }}
              className="rounded-full px-4 py-1.5 text-sm font-medium text-ink-muted"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
