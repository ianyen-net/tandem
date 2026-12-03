"use client";

import { useRef, useState, useTransition } from "react";
import {
  ArrowLeft,
  AtSign,
  Award,
  Calendar,
  Check,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  Music,
  Send,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { MemberAvatar } from "@/components/member-avatar";
import { StudioLogo } from "@/components/studio-logo";
import {
  sendBuddyMessageAction,
  toggleFriendAction,
} from "@/app/actions/social";
import { EXPERIENCE_LABELS, VIBE_LABELS } from "@/lib/utils/format";
import type { AvatarColor } from "@/lib/types/database";
import type { BuddyMessageView } from "@/lib/data";
import type { PersonProfile } from "@/lib/member-profiles";

const QUICK_ICEBREAKERS = [
  "Hey! Want to meet by reception 5 mins before class?",
  "Loved your post—saving a spot nearby!",
  "Down for a quick matcha or coffee after class?",
];

export function PersonProfileSheet({
  profile,
  viewer,
  activeDropId,
  isConnected,
  onConnectionChange,
  initialMessages = [],
  onClose,
}: {
  profile: PersonProfile;
  viewer: {
    id: string;
    first_name: string;
    avatar_color: AvatarColor;
  };
  activeDropId: string;
  isConnected: boolean;
  onConnectionChange?: (memberId: string, connected: boolean) => void;
  initialMessages?: BuddyMessageView[];
  onClose: () => void;
}) {
  const [connected, setConnected] = useState(isConnected);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<BuddyMessageView[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const tempCounterRef = useRef(0);

  const isSelf = profile.memberId === viewer.id;
  const isInstructor = profile.role === "instructor";

  function handleConnect() {
    if (connected || isSelf) return;
    setConnected(true);
    onConnectionChange?.(profile.memberId, true);

    startTransition(async () => {
      await toggleFriendAction({
        memberId: viewer.id,
        friendId: profile.memberId,
        firstName: profile.firstName,
        avatarColor: profile.avatarColor,
        experienceLevel: profile.experienceLevel,
        vibeTag: profile.vibeTag,
        studioName: profile.defaultStudioName,
        neighborhood: profile.defaultNeighborhood,
        className: profile.defaultClassName,
        classTimeLabel: profile.defaultClassTimeLabel,
        dropId: activeDropId,
      });
    });
  }

  function handleSendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isPending) return;
    setError(null);

    tempCounterRef.current += 1;
    const tempId = `profile-msg-${tempCounterRef.current}`;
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
        dropId: activeDropId,
        senderMemberId: viewer.id,
        buddyMemberId: profile.memberId,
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
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${profile.firstName} profile`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-t-[32px] sm:rounded-[32px] bg-surface-bright overflow-hidden shadow-2xl flex flex-col max-h-[88vh]">
        {!chatOpen ? (
          <>
            {/* Top Hero Banner */}
            <div
              className={`relative px-5 pt-5 pb-5 ${
                isInstructor
                  ? "bg-midnight text-white"
                  : "bg-[#EFF4FF] text-on-surface"
              }`}
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Close profile"
                className={`absolute top-4 right-4 h-9 w-9 rounded-full inline-flex items-center justify-center transition cursor-pointer ${
                  isInstructor
                    ? "bg-midnight-surface text-white/80 hover:bg-white/15"
                    : "bg-surface-bright text-on-surface-variant hover:bg-surface-container"
                }`}
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-4 pr-10">
                <MemberAvatar
                  firstName={profile.firstName}
                  color={profile.avatarColor}
                  size="lg"
                  isInstructor={isInstructor}
                  showStatusDot={!isInstructor}
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2
                      className={`font-display text-xl font-extrabold truncate ${
                        isInstructor ? "text-white" : "text-on-surface"
                      }`}
                    >
                      {profile.firstName}
                    </h2>
                    {isInstructor && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-orchid px-2.5 py-0.5 text-[10px] font-bold text-on-orchid">
                        <Award className="h-3 w-3" />
                        <span>Coach</span>
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs font-medium ${
                      isInstructor ? "text-periwinkle" : "text-on-surface-variant"
                    }`}
                  >
                    {profile.headline}
                  </p>
                  {!isInstructor && (
                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                      <span className="rounded-full bg-surface-bright px-2.5 py-0.5 text-[11px] font-semibold text-on-surface">
                        {EXPERIENCE_LABELS[profile.experienceLevel]}
                      </span>
                      <span className="rounded-full bg-orchid-container px-2.5 py-0.5 text-[11px] font-semibold text-on-orchid">
                        {VIBE_LABELS[profile.vibeTag]}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Scrollable Profile Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Bio */}
              <section className="space-y-1.5">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                  About
                </h3>
                <p className="text-sm text-on-surface leading-relaxed">
                  {profile.bio}
                </p>
              </section>

              {/* Social Links */}
              {profile.socials.length > 0 && (
                <section className="space-y-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                    Socials
                  </h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    {profile.socials.map((s) => {
                      const cleanHandle = s.handle.replace(/^@/, "").trim();
                      const href =
                        s.platform === "instagram"
                          ? `https://www.instagram.com/${encodeURIComponent(cleanHandle)}/`
                          : s.url;
                      return (
                        <a
                          key={`${s.platform}-${s.handle}`}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-9 inline-flex items-center gap-1.5 rounded-full bg-surface-low px-3.5 py-1.5 text-xs font-semibold text-on-surface hover:bg-primary-container hover:text-on-primary-container transition"
                        >
                          {s.platform === "instagram" ? (
                            <AtSign className="h-3.5 w-3.5 text-primary" />
                          ) : s.platform === "spotify" ? (
                            <Music className="h-3.5 w-3.5 text-[#146C2E]" />
                          ) : (
                            <Sparkles className="h-3.5 w-3.5 text-primary" />
                          )}
                          <span>{s.handle}</span>
                          <ExternalLink className="h-3 w-3 opacity-60" />
                        </a>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Instructors: Last Taught Classes */}
              {isInstructor &&
                profile.lastTaughtClasses &&
                profile.lastTaughtClasses.length > 0 && (
                  <section className="space-y-2">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                      Last Taught Classes
                    </h3>
                    <div className="space-y-2">
                      {profile.lastTaughtClasses.map((cls, idx) => (
                        <div
                          key={`${cls.className}-${idx}`}
                          className="rounded-2xl bg-surface-low px-3.5 py-2.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <StudioLogo studioName={cls.studioName} size="sm" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-on-surface truncate">
                                {cls.className}
                              </p>
                              <p className="text-[11px] text-on-surface-variant truncate">
                                {cls.studioName} · {cls.neighborhood}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-primary-container px-2.5 py-1 text-[11px] font-semibold text-on-primary-container">
                            <Calendar className="h-3 w-3" />
                            <span>{cls.timeLabel}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

              {/* Last Visited Studios */}
              {profile.lastVisitedStudios.length > 0 && (
                <section className="space-y-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                    Last Visited Studios
                  </h3>
                  <div className="space-y-2">
                    {profile.lastVisitedStudios.map((st, idx) => (
                      <div
                        key={`${st.studioName}-${idx}`}
                        className="rounded-2xl bg-surface-low px-3.5 py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <StudioLogo studioName={st.studioName} size="sm" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-on-surface truncate">
                              {st.studioName}
                            </p>
                            <p className="text-[11px] text-on-surface-variant truncate">
                              {st.className}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[11px] font-semibold text-on-surface">
                            {st.visitedLabel}
                          </p>
                          <p className="text-[10px] text-on-surface-variant inline-flex items-center gap-0.5">
                            <MapPin className="h-2.5 w-2.5" />
                            <span>{st.neighborhood}</span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Bottom Action Bar: Connect + Chat */}
            {!isSelf && (
              <div className="border-t border-outline-variant/80 px-5 py-4 flex items-center gap-2.5 bg-surface-bright">
                {!connected ? (
                  <button
                    type="button"
                    onClick={handleConnect}
                    className="min-h-12 flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-surface-low px-4 py-2.5 text-sm font-semibold text-on-surface hover:bg-primary-container hover:text-on-primary-container transition cursor-pointer"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Connect</span>
                  </button>
                ) : (
                  <span className="min-h-12 flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-green-container px-4 py-2.5 text-sm font-semibold text-on-green-container">
                    <Check className="h-4 w-4" />
                    <span>Connected</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  className={`min-h-12 flex-1 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                    isInstructor
                      ? "bg-midnight text-orchid hover:opacity-95"
                      : "bg-primary text-on-primary hover:bg-primary-hover"
                  }`}
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat</span>
                </button>
              </div>
            )}
          </>
        ) : (
          /* Inline Private Chat View inside Profile Sheet */
          <>
            <div className="flex items-center justify-between gap-3 border-b border-outline-variant px-4 py-3.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setChatOpen(false)}
                  aria-label="Back to profile"
                  className="h-9 w-9 shrink-0 rounded-full bg-surface-low text-on-surface inline-flex items-center justify-center hover:bg-surface-container transition cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <MemberAvatar
                  firstName={profile.firstName}
                  color={profile.avatarColor}
                  size="sm"
                  isInstructor={isInstructor}
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-on-surface truncate">
                    Chat with {profile.firstName}
                  </p>
                  <p className="text-[11px] text-on-surface-variant truncate">
                    {profile.defaultStudioName} · {profile.defaultClassName}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="h-9 w-9 shrink-0 rounded-full bg-surface-low text-on-surface-variant inline-flex items-center justify-center hover:bg-surface-container cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-surface-low/50 min-h-[260px]">
              {messages.length === 0 ? (
                <div className="text-center space-y-3 py-5">
                  <Sparkles className="mx-auto h-5 w-5 text-primary" />
                  <p className="text-xs text-on-surface-variant max-w-xs mx-auto">
                    Send {profile.firstName} a quick note about class or meeting
                    up nearby.
                  </p>
                  <div className="flex flex-col gap-2 pt-1">
                    {QUICK_ICEBREAKERS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => handleSendMessage(prompt)}
                        className="rounded-2xl bg-surface-bright px-3.5 py-2.5 text-left text-xs font-medium text-on-surface hover:bg-primary-container hover:text-on-primary-container transition cursor-pointer"
                      >
                        “{prompt}”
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
                      className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                          isMine
                            ? "bg-primary text-on-primary rounded-br-sm"
                            : "bg-surface-bright text-on-surface rounded-bl-sm"
                        }`}
                      >
                        {msg.body}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {error && (
              <p className="px-4 py-1.5 text-xs text-error bg-error-container">
                {error}
              </p>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(draft);
              }}
              className="border-t border-outline-variant px-4 py-3 flex items-center gap-2 bg-surface-bright"
            >
              <input
                type="text"
                maxLength={280}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${profile.firstName}...`}
                className="min-h-11 flex-1 rounded-full bg-surface-low px-4 py-2 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
              <button
                type="submit"
                disabled={isPending || !draft.trim()}
                aria-label="Send message"
                className="h-11 w-11 shrink-0 inline-flex items-center justify-center rounded-full bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-40 transition cursor-pointer"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
