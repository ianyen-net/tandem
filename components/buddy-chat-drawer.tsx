"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { sendBuddyMessageAction } from "@/app/actions/social";
import { MemberAvatar } from "@/components/member-avatar";
import type { AvatarColor } from "@/lib/types/database";
import type { BuddyMessageView } from "@/lib/data";

const QUICK_ICEBREAKERS = [
  "Hey! Want to meet by reception 5 mins before class?",
  "Saving a spot next to me—see you soon!",
  "Down for a quick coffee or matcha after class?",
];

export function BuddyChatDrawer({
  dropId,
  claimId,
  classNameTitle,
  viewer,
  buddy,
  initialMessages,
  variant = "primary",
}: {
  dropId: string;
  claimId?: string | null;
  classNameTitle: string;
  viewer: {
    id: string;
    first_name: string;
    avatar_color: AvatarColor;
  };
  buddy: {
    memberId: string;
    first_name: string;
    avatar_color: AvatarColor;
  };
  initialMessages: BuddyMessageView[];
  variant?: "primary" | "secondary" | "icon";
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<BuddyMessageView[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const tempCounterRef = useRef(0);

  function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isPending) return;
    setError(null);

    tempCounterRef.current += 1;
    const tempId = `temp-msg-${tempCounterRef.current}`;
    const optimistic: BuddyMessageView = {
      id: tempId,
      senderMemberId: viewer.id,
      body: trimmed,
      created_at: "",
    };

    setMessages((prev) => [...prev, optimistic]);
    setDraft("");

    startTransition(async () => {
      const res = await sendBuddyMessageAction({
        dropId,
        claimId,
        senderMemberId: viewer.id,
        buddyMemberId: buddy.memberId,
        body: trimmed,
      });

      if (!res.ok || !res.message) {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setDraft(trimmed);
        setError(res.error ?? "Could not send message.");
        return;
      }

      setMessages((prev) =>
        prev.map((m) => (m.id === tempId ? res.message! : m))
      );
    });
  }

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Message ${buddy.first_name}`}
          title={`Message ${buddy.first_name}`}
          className="relative h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-full bg-surface-low text-primary hover:bg-primary hover:text-on-primary transition cursor-pointer"
        >
          <MessageCircle className="h-4 w-4" />
          {messages.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 rounded-full bg-primary px-1 text-[10px] font-bold text-on-primary inline-flex items-center justify-center">
              {messages.length}
            </span>
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`min-h-12 w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition cursor-pointer ${
            variant === "primary"
              ? "bg-primary text-on-primary shadow-xs hover:bg-primary-hover"
              : "bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary"
          }`}
        >
          <MessageCircle className="h-4 w-4" />
          <span>Start Chat with {buddy.first_name}</span>
          {messages.length > 0 && (
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold">
              {messages.length}
            </span>
          )}
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="buddy-chat-title"
        >
          <div className="w-full max-w-md h-[84dvh] sm:h-[620px] rounded-t-4xl sm:rounded-4xl bg-surface border border-outline-variant flex flex-col overflow-hidden shadow-2xl">
            {/* Chat Header */}
            <header className="px-5 py-4 bg-surface-low border-b border-outline-variant flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center -space-x-2 shrink-0">
                  <MemberAvatar
                    firstName={viewer.first_name}
                    color={viewer.avatar_color}
                    size="sm"
                  />
                  <MemberAvatar
                    firstName={buddy.first_name}
                    color={buddy.avatar_color}
                    size="sm"
                    showStatusDot
                  />
                </div>
                <div className="min-w-0">
                  <h2
                    id="buddy-chat-title"
                    className="font-display text-lg font-semibold text-on-surface truncate"
                  >
                    Chat with {buddy.first_name}
                  </h2>
                  <p className="text-xs text-on-surface-variant truncate">
                    {classNameTitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close buddy chat"
                className="h-12 w-12 shrink-0 inline-flex items-center justify-center rounded-full bg-surface-container text-on-surface hover:bg-surface-high cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
              {messages.length === 0 ? (
                <div className="rounded-3xl bg-surface-low border border-outline-variant/80 p-5 text-center space-y-3">
                  <div className="mx-auto h-10 w-10 rounded-2xl bg-primary-container text-on-primary-container flex items-center justify-center">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-on-surface">
                      Say hi to {buddy.first_name} before class!
                    </p>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      Coordinate where to meet at reception or grab spots next
                      to each other. Phone numbers stay private.
                    </p>
                  </div>
                  <div className="space-y-2 pt-1">
                    {QUICK_ICEBREAKERS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => handleSend(prompt)}
                        className="min-h-11 w-full rounded-2xl border border-outline-variant bg-surface-bright px-3.5 py-2.5 text-left text-xs font-medium text-on-surface hover:border-primary hover:bg-primary-container/30 transition cursor-pointer"
                      >
                        &ldquo;{prompt}&rdquo;
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.senderMemberId === viewer.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-end gap-2 ${
                        isMine ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!isMine && (
                        <MemberAvatar
                          firstName={buddy.first_name}
                          color={buddy.avatar_color}
                          size="xs"
                        />
                      )}
                      <div
                        className={`max-w-[78%] rounded-3xl px-4 py-2.5 text-sm leading-relaxed ${
                          isMine
                            ? "bg-primary text-on-primary rounded-br-md"
                            : "bg-surface-low border border-outline-variant text-on-surface rounded-bl-md"
                        }`}
                      >
                        {msg.body}
                      </div>
                    </div>
                  );
                })
              )}

              {error && (
                <p className="text-xs font-medium text-error text-center">
                  {error}
                </p>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(draft);
              }}
              className="p-3.5 bg-surface-low border-t border-outline-variant flex items-center gap-2"
            >
              <input
                type="text"
                maxLength={500}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${buddy.first_name}...`}
                className="min-h-12 flex-1 rounded-full border border-outline bg-surface-bright px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="submit"
                disabled={isPending || !draft.trim()}
                aria-label="Send message"
                className="h-12 w-12 shrink-0 inline-flex items-center justify-center rounded-full bg-primary text-on-primary shadow-xs transition hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
