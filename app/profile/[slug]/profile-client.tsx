"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  AtSign,
  Calendar,
  Check,
  ExternalLink,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  Star,
  UserPlus,
} from "lucide-react";
import { MemberAvatar } from "@/components/member-avatar";
import { StudioLogo } from "@/components/studio-logo";
import { FloatingBottomNav } from "@/components/floating-bottom-nav";
import { toggleFriendAction } from "@/app/actions/social";
import { submitInstructorReviewAction } from "@/app/actions/reviews";
import type { PersonProfile } from "@/lib/member-profiles";
import type { InstructorReview } from "@/lib/instructor-reviews";
import { EXPERIENCE_LABELS, VIBE_LABELS } from "@/lib/utils/format";

const STAR_LABELS = ["", "Needs work", "Okay", "Good", "Great", "Unreal!"];

interface ChatMsg {
  id: string;
  sender: "viewer" | "person";
  text: string;
  time: string;
}

export function ProfileClient({
  profile,
  profileSlug,
  viewerId,
  viewerFirstName,
  initialIsConnected,
  isSelf,
  initialReviews,
  initialAverageRating,
}: {
  profile: PersonProfile;
  profileSlug: string;
  viewerId: string;
  viewerFirstName: string;
  initialIsConnected: boolean;
  isSelf: boolean;
  initialReviews: InstructorReview[];
  initialAverageRating: number;
}) {
  const router = useRouter();
  const [isConnected, setIsConnected] = useState(initialIsConnected);
  const [isConnecting, startConnect] = useTransition();

  // Inline Chat
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome-1",
      sender: "person",
      text:
        profile.role === "instructor"
          ? `Hey ${viewerFirstName}! Let me know if you're coming to ${profile.defaultClassName} at ${profile.defaultStudioName} — happy to save you a spot.`
          : `Hey ${viewerFirstName}! Down to catch a class at ${profile.defaultStudioName} this week?`,
      time: "Today",
    },
  ]);

  // Instructor 5-Star Reviews
  const [reviews, setReviews] = useState<InstructorReview[]>(initialReviews);
  const [averageRating, setAverageRating] = useState<number>(
    initialAverageRating
  );
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [selectedClassName, setSelectedClassName] = useState<string>(
    profile.lastTaughtClasses?.[0]?.className || profile.defaultClassName
  );
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [isSubmittingReview, startReviewTransition] = useTransition();

  const isInstructor = profile.role === "instructor";

  function handleToggleConnect() {
    const next = !isConnected;
    setIsConnected(next);
    startConnect(async () => {
      await toggleFriendAction({
        memberId: viewerId,
        friendId: profile.memberId,
        firstName: profile.firstName,
        avatarColor: profile.avatarColor,
        experienceLevel: profile.experienceLevel,
        vibeTag: profile.vibeTag,
        studioName: profile.defaultStudioName,
        neighborhood: profile.defaultNeighborhood,
        className: profile.defaultClassName,
        classTimeLabel: profile.defaultClassTimeLabel,
        dropId: null,
      });
    });
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "viewer",
        text,
        time: "Just now",
      },
    ]);
    setChatInput("");
  }

  function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(false);
    if (selectedRating < 1) {
      setReviewError("Tap a star from 1 to 5 to rate this instructor.");
      return;
    }

    startReviewTransition(async () => {
      const res = await submitInstructorReviewAction({
        instructorSlug: profileSlug,
        instructorName: profile.firstName,
        studioName: profile.defaultStudioName,
        className: selectedClassName,
        rating: selectedRating,
        comment: reviewComment,
      });
      if (!res.ok || !res.review) {
        setReviewError(res.error ?? "Could not save review.");
        return;
      }
      const nextReviews = [res.review, ...reviews];
      setReviews(nextReviews);
      const nextAvg = Number(
        (
          nextReviews.reduce((sum, r) => sum + r.rating, 0) / nextReviews.length
        ).toFixed(1)
      );
      setAverageRating(nextAvg);
      setSelectedRating(0);
      setReviewComment("");
      setReviewSuccess(true);
    });
  }

  const displayRating = hoverRating || selectedRating;

  return (
    <div className="min-h-screen bg-surface pb-28">
      <main className="mx-auto w-full max-w-md sm:max-w-lg px-4 pt-5 space-y-5">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="h-10 w-10 rounded-full bg-surface-low text-on-surface inline-flex items-center justify-center hover:bg-surface-container transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
              isInstructor
                ? "bg-midnight text-orchid"
                : "bg-primary-container text-on-primary-container"
            }`}
          >
            {isInstructor && <Sparkles className="h-3 w-3" />}
            <span>{isInstructor ? "Instructor Profile" : "Member Profile"}</span>
          </span>

          <div className="w-10" />
        </header>

        {/* Hero Profile Card */}
        <section
          className={`rounded-[32px] p-6 space-y-5 ${
            isInstructor
              ? "bg-midnight text-white"
              : "bg-surface-low text-on-surface"
          }`}
        >
          <div className="flex items-start gap-4">
            <MemberAvatar
              firstName={profile.firstName}
              color={profile.avatarColor}
              size="lg"
              showStatusDot={false}
            />
            <div className="min-w-0 flex-1 space-y-1">
              <h1 className="font-display text-2xl font-extrabold tracking-tight truncate">
                {profile.firstName}
              </h1>
              <p
                className={`text-xs font-medium ${
                  isInstructor ? "text-periwinkle" : "text-on-surface-variant"
                }`}
              >
                {profile.headline}
              </p>

              {isInstructor && (
                <div className="pt-1 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-orchid px-2.5 py-0.5 text-xs font-extrabold text-on-orchid">
                    <Star className="h-3 w-3 fill-current" />
                    <span>{averageRating > 0 ? averageRating.toFixed(1) : "New"}</span>
                  </span>
                  <span className="text-xs text-periwinkle">
                    {reviews.length}{" "}
                    {reviews.length === 1 ? "review" : "reviews"}
                  </span>
                </div>
              )}
            </div>
          </div>

          <p
            className={`text-sm leading-relaxed ${
              isInstructor ? "text-white/90" : "text-on-surface-variant"
            }`}
          >
            {profile.bio}
          </p>

          {/* Tags & Socials */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                isInstructor
                  ? "bg-midnight-surface text-periwinkle"
                  : "bg-surface-bright text-on-surface-variant"
              }`}
            >
              {EXPERIENCE_LABELS[profile.experienceLevel]}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                isInstructor
                  ? "bg-midnight-surface text-periwinkle"
                  : "bg-surface-bright text-on-surface-variant"
              }`}
            >
              {VIBE_LABELS[profile.vibeTag]}
            </span>
            {profile.socials.map((soc) => {
              const igHandle = soc.handle.replace(/^@+/, "");
              const href =
                soc.platform === "instagram"
                  ? `https://www.instagram.com/${encodeURIComponent(igHandle)}/`
                  : soc.url;
              return (
                <a
                  key={`${soc.platform}-${soc.handle}`}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    isInstructor
                      ? "bg-white/15 text-white hover:bg-white/25"
                      : "bg-primary-container text-on-primary-container hover:opacity-90"
                  }`}
                >
                  <AtSign className="h-3 w-3" />
                  <span>{igHandle}</span>
                  <ExternalLink className="h-2.5 w-2.5 opacity-75" />
                </a>
              );
            })}
          </div>

          {/* Connect & Chat Actions */}
          {!isSelf && (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={isConnecting}
                onClick={handleToggleConnect}
                className={`min-h-11 rounded-full px-4 py-2 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  isConnected
                    ? "bg-green-container text-on-green-container"
                    : isInstructor
                    ? "bg-orchid text-on-orchid hover:opacity-95"
                    : "bg-primary text-on-primary hover:bg-primary-hover"
                }`}
              >
                {isConnected ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Connected</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>Connect</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setChatOpen((v) => !v)}
                className={`min-h-11 rounded-full px-4 py-2 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  isInstructor
                    ? "bg-midnight-surface text-white hover:bg-white/15"
                    : "bg-surface-bright text-on-surface hover:bg-surface-container"
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{chatOpen ? "Hide Chat" : "Message"}</span>
              </button>
            </div>
          )}
        </section>

        {/* Inline Direct Chat */}
        {chatOpen && !isSelf && (
          <section className="rounded-[28px] bg-surface-low p-4 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Chat with {profile.firstName}
            </h2>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${
                    m.sender === "viewer" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                      m.sender === "viewer"
                        ? "bg-primary text-on-primary"
                        : "bg-surface-bright text-on-surface"
                    }`}
                  >
                    <p>{m.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendChat} className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Message ${profile.firstName}...`}
                className="min-h-10 flex-1 rounded-full bg-surface-bright px-4 py-2 text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                aria-label="Send message"
                className="h-10 w-10 shrink-0 rounded-full bg-primary text-on-primary inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </section>
        )}

        {/* INSTRUCTOR REVIEWS & 5-STAR RATING SECTION */}
        {isInstructor && (
          <section className="space-y-4">
            {/* Rate this Instructor Form — collapses to banner once submitted */}
            {reviewSuccess ? (
              <div
                role="status"
                className="rounded-2xl bg-green-container text-on-green-container px-4 py-3 text-xs font-semibold flex items-center gap-2.5"
              >
                <Check className="h-4 w-4 shrink-0" />
                <span>
                  Thanks! Your review is now live on {profile.firstName}&apos;s
                  profile.
                </span>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitReview}
                className="rounded-[28px] bg-surface-low p-5 space-y-4"
              >
              <div className="space-y-1">
                <h2 className="font-display text-lg font-extrabold text-on-surface">
                  Rate {profile.firstName}
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Share your 5-star rating and feedback with other studio
                  attendants.
                </p>
              </div>

              {/* 5-Star Picker */}
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-surface-bright px-4 py-3">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= displayRating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setSelectedRating(star)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className="p-1 transition-transform hover:scale-110 cursor-pointer"
                      >
                        <Star
                          className={`h-7 w-7 transition ${
                            active
                              ? "fill-[#F59E0B] text-[#F59E0B]"
                              : "text-outline"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs font-bold text-primary">
                  {displayRating > 0 ? STAR_LABELS[displayRating] : "Tap stars"}
                </span>
              </div>

              {profile.lastTaughtClasses &&
                profile.lastTaughtClasses.length > 0 && (
                  <div className="space-y-1">
                    <label
                      htmlFor="review-class-select"
                      className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant"
                    >
                      Class Taken
                    </label>
                    <select
                      id="review-class-select"
                      value={selectedClassName}
                      onChange={(e) => setSelectedClassName(e.target.value)}
                      className="min-h-10 w-full rounded-2xl bg-surface-bright px-3.5 py-2 text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/25"
                    >
                      {profile.lastTaughtClasses.map((cls) => (
                        <option key={cls.className} value={cls.className}>
                          {cls.studioName} · {cls.className}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="How was the energy, playlist, and coaching cues?"
                className="w-full rounded-2xl bg-surface-bright px-3.5 py-2.5 text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary/25 resize-none"
              />

              {reviewError && (
                <p className="rounded-2xl bg-error-container px-3.5 py-2 text-xs font-medium text-on-error-container">
                  {reviewError}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmittingReview || selectedRating < 1}
                className="min-h-11 w-full rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-on-primary hover:bg-primary-hover disabled:opacity-45 inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                {isSubmittingReview ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Posting Review...</span>
                  </>
                ) : (
                  <span>Submit Review</span>
                )}
              </button>
              </form>
            )}

            {/* Attendee Reviews List */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Attendee Reviews ({reviews.length})
                </h2>
                {averageRating > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-on-surface">
                    <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    <span>{averageRating.toFixed(1)} / 5</span>
                  </span>
                )}
              </div>

              {reviews.length === 0 ? (
                <div className="rounded-[24px] bg-surface-low p-5 text-center text-xs text-on-surface-variant">
                  No reviews yet — be the first to rate {profile.firstName}!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {reviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="rounded-[24px] bg-surface-low p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          href={`/profile/${rev.reviewerSlug}`}
                          className="flex items-center gap-2.5 min-w-0 group"
                        >
                          <MemberAvatar
                            firstName={rev.reviewerName}
                            color={rev.reviewerAvatarColor}
                            size="sm"
                            showStatusDot={false}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-on-surface group-hover:text-primary truncate">
                              {rev.reviewerName}
                            </p>
                            <p className="text-[11px] text-on-surface-variant truncate">
                              {rev.studioName} · {rev.className}
                            </p>
                          </div>
                        </Link>
                        <span className="text-[11px] text-on-surface-variant shrink-0">
                          {rev.createdAtLabel}
                        </span>
                      </div>

                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${rev.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= rev.rating
                                ? "fill-[#F59E0B] text-[#F59E0B]"
                                : "text-outline"
                            }`}
                          />
                        ))}
                      </div>

                      {rev.comment && (
                        <p className="text-xs text-on-surface leading-relaxed">
                          {rev.comment}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Last Taught Classes (Instructors) */}
        {isInstructor &&
          profile.lastTaughtClasses &&
          profile.lastTaughtClasses.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant px-1">
                Recent Classes Taught
              </h2>
              <div className="rounded-[24px] bg-surface-low divide-y divide-outline-variant/60 overflow-hidden">
                {profile.lastTaughtClasses.map((cls, i) => (
                  <div
                    key={`${cls.className}-${i}`}
                    className="px-4 py-3 flex items-center gap-3"
                  >
                    <StudioLogo studioName={cls.studioName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-on-surface truncate">
                        {cls.studioName} · {cls.className}
                      </p>
                      <p className="text-[11px] text-on-surface-variant inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 shrink-0" />
                        <span className="font-bold">{cls.timeLabel}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* Last Visited Studios */}
        {profile.lastVisitedStudios.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant px-1">
              Last Visited Studios
            </h2>
            <div className="rounded-[24px] bg-surface-low divide-y divide-outline-variant/60 overflow-hidden">
              {profile.lastVisitedStudios.map((visit, i) => (
                <div
                  key={`${visit.studioName}-${i}`}
                  className="px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <StudioLogo studioName={visit.studioName} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-on-surface truncate">
                        {visit.studioName}
                      </p>
                      <p className="text-[11px] text-on-surface-variant truncate">
                        {visit.className}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-on-surface-variant shrink-0">
                    {visit.visitedLabel}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <FloatingBottomNav
        active="connect"
        connectHref="/"
        signUpHref="/drops"
        friendsHref="/friends"
      />
    </div>
  );
}
