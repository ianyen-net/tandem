"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Check,
  ChevronDown,
  Loader2,
  MapPin,
  MessageSquare,
  Navigation,
  Plus,
  Send,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import { MemberAvatar } from "@/components/member-avatar";
import { BuddyChatDrawer } from "@/components/buddy-chat-drawer";
import {
  addFeedCommentAction,
  toggleFeedReactionAction,
  toggleFriendAction,
} from "@/app/actions/social";
import { EXPERIENCE_LABELS, VIBE_LABELS } from "@/lib/utils/format";
import type {
  AvatarColor,
  ExperienceLevel,
  ReactionEmoji,
  VibeTag,
} from "@/lib/types/database";
import type {
  CommunityThread,
  CommunityThreadComment,
  MapStudio,
} from "@/lib/community-directory";
import type { BuddyMessageView } from "@/lib/data";

const REACTION_META: Record<ReactionEmoji, { icon: string; label: string }> = {
  wave: { icon: "👋", label: "Wave" },
  fire: { icon: "🔥", label: "Hyped" },
  flex: { icon: "💪", label: "Let's go" },
  matcha: { icon: "🍵", label: "Post-class coffee" },
};

const INSTRUCTOR_TAGS = [
  "🎵 Song Requests",
  "⚡ Sprint Challenge",
  "🔥 Class Theme",
];

const NEIGHBORHOOD_OPTIONS = [
  { id: "soho-noho", label: "SoHo · NoHo, NYC" },
  { id: "west-village", label: "West Village, NYC" },
  { id: "williamsburg", label: "Williamsburg, BK" },
  { id: "santa-monica", label: "Venice · Santa Monica, LA" },
  { id: "marina-sf", label: "Marina District, SF" },
];

function ThreadCard({
  thread,
  activeDropId,
  viewer,
  pairedBuddyMessages,
  signUpHref,
  initialIsFriend,
}: {
  thread: CommunityThread;
  activeDropId: string;
  viewer: {
    id: string;
    first_name: string;
    avatar_color: AvatarColor;
  };
  pairedBuddyMessages: BuddyMessageView[];
  signUpHref: string;
  initialIsFriend: boolean;
}) {
  const [reactions, setReactions] = useState(thread.reactions);
  const [comments, setComments] = useState<CommunityThreadComment[]>(
    thread.comments
  );
  const [showComments, setShowComments] = useState(thread.comments.length > 0);
  const [commentDraft, setCommentDraft] = useState("");
  const [isFriend, setIsFriend] = useState(
    initialIsFriend || thread.isConnectedByViewer
  );
  const [isPending, startTransition] = useTransition();
  const commentSeqRef = useRef(0);

  const isInstructor = thread.authorRole === "instructor";
  const isLiveAarmyDropThread =
    thread.studioId === "studio-aarmy" &&
    !thread.id.startsWith("local-") &&
    !isInstructor;

  function handleToggleFriend() {
    const nextState = !isFriend;
    setIsFriend(nextState);

    startTransition(async () => {
      await toggleFriendAction({
        memberId: viewer.id,
        friendId: thread.authorMemberId,
        firstName: thread.authorFirstName,
        avatarColor: thread.authorAvatarColor,
        experienceLevel: thread.authorExperience,
        vibeTag: thread.authorVibe,
        studioName: thread.studioName,
        neighborhood: thread.neighborhood,
        className: thread.className,
        classTimeLabel: thread.classTimeLabel,
        dropId: thread.studioId === "studio-aarmy" ? activeDropId : null,
      });
    });
  }

  function handleToggleReaction(emoji: ReactionEmoji) {
    setReactions((prev) =>
      prev.map((r) => {
        if (r.emoji !== emoji) return r;
        const nextActive = !r.reactedByViewer;
        return {
          ...r,
          reactedByViewer: nextActive,
          count: Math.max(0, r.count + (nextActive ? 1 : -1)),
        };
      })
    );

    if (isLiveAarmyDropThread) {
      startTransition(async () => {
        await toggleFeedReactionAction({
          dropId: activeDropId,
          targetMemberId: thread.authorMemberId,
          reactorMemberId: viewer.id,
          emoji,
        });
      });
    }
  }

  function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = commentDraft.trim();
    if (!trimmed) return;

    commentSeqRef.current += 1;
    const tempId = `local-c-${commentSeqRef.current}`;
    const optimistic: CommunityThreadComment = {
      id: tempId,
      authorFirstName: viewer.first_name,
      authorAvatarColor: viewer.avatar_color,
      body: trimmed,
      created_at: "",
    };

    setComments((prev) => [...prev, optimistic]);
    setCommentDraft("");
    setShowComments(true);

    if (isLiveAarmyDropThread) {
      startTransition(async () => {
        await addFeedCommentAction({
          dropId: activeDropId,
          targetMemberId: thread.authorMemberId,
          authorMemberId: viewer.id,
          body: trimmed,
        });
      });
    }
  }

  return (
    <article
      className={`rounded-3xl p-5 space-y-3.5 shadow-[0_1px_2px_rgba(27,31,28,0.05)] ${
        isInstructor ? "bg-surface-bright ring-1 ring-primary/20" : "bg-surface-bright"
      }`}
    >
      {/* Author Row + Top-Right Add Friend Icon */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <MemberAvatar
            firstName={thread.authorFirstName}
            color={thread.authorAvatarColor}
            size="md"
            showStatusDot={thread.attendance === "taking_class"}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-base font-semibold text-on-surface truncate">
                {thread.authorFirstName}
              </span>
              {isInstructor && (
                <span className="inline-flex items-center gap-1 rounded-full bg-on-surface px-2 py-0.5 text-[10px] font-semibold text-surface-bright">
                  <Award className="h-3 w-3" />
                  <span>Instructor</span>
                </span>
              )}
              {thread.isPairedWithViewer && (
                <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-on-primary">
                  Paired
                </span>
              )}
            </div>
            <p className="text-xs text-on-surface-variant truncate">
              {isInstructor
                ? `${thread.studioName} Coach${
                    thread.threadTag ? ` · ${thread.threadTag}` : ""
                  }`
                : `${EXPERIENCE_LABELS[thread.authorExperience]} · ${
                    VIBE_LABELS[thread.authorVibe]
                  }`}
            </p>
          </div>
        </div>

        {thread.authorMemberId !== viewer.id && !thread.isPairedWithViewer && (
          <button
            type="button"
            onClick={handleToggleFriend}
            aria-label={
              isFriend
                ? `Added ${thread.authorFirstName} as friend`
                : `Add ${thread.authorFirstName} as friend`
            }
            aria-pressed={isFriend}
            title={
              isFriend
                ? `Friends with ${thread.authorFirstName}`
                : `Add ${thread.authorFirstName} as friend`
            }
            className={`h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-full transition cursor-pointer ${
              isFriend
                ? "bg-primary-container text-primary"
                : "bg-surface-low text-on-surface-variant hover:bg-primary hover:text-on-primary"
            }`}
          >
            {isFriend ? (
              <UserCheck className="h-4 w-4" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {/* Flat Inline Studio & Class Meta Line */}
      <div className="flex items-center justify-between gap-2 text-xs text-on-surface-variant">
        <div className="flex items-center gap-1.5 min-w-0">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span className="font-semibold text-on-surface shrink-0">
            {thread.studioName}
          </span>
          <span className="truncate">
            · {thread.className} · {thread.classTimeLabel}
          </span>
        </div>

        {thread.studioId === "studio-aarmy" && (
          <Link
            href={signUpHref}
            className="shrink-0 inline-flex items-center gap-0.5 font-semibold text-primary hover:underline"
          >
            <span>Join</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Post Body */}
      <p className="text-[15px] text-on-surface leading-relaxed">
        {thread.body}
      </p>

      {/* Reactions + Comment Toggle */}
      <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
        <div className="flex items-center gap-1.5">
          {reactions.map((r) => {
            const meta = REACTION_META[r.emoji];
            return (
              <button
                key={r.emoji}
                type="button"
                onClick={() => handleToggleReaction(r.emoji)}
                aria-label={`${meta.label} reaction`}
                aria-pressed={r.reactedByViewer}
                className={`min-h-9 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  r.reactedByViewer
                    ? "bg-primary-container text-on-primary-container font-semibold"
                    : "bg-surface-low text-on-surface-variant hover:bg-surface-container"
                }`}
              >
                <span aria-hidden="true">{meta.icon}</span>
                {r.count > 0 && <span>{r.count}</span>}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowComments((prev) => !prev)}
          className="min-h-9 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-on-surface-variant hover:text-on-surface transition cursor-pointer"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span>{comments.length > 0 ? comments.length : "Reply"}</span>
        </button>
      </div>

      {/* Flat Threaded Comments */}
      {showComments && (
        <div className="border-t border-outline-variant/60 pt-3.5 space-y-3">
          {comments.length > 0 && (
            <div className="space-y-2.5">
              {comments.map((c) => (
                <div key={c.id} className="flex items-start gap-2.5">
                  <MemberAvatar
                    firstName={c.authorFirstName}
                    color={c.authorAvatarColor}
                    size="xs"
                  />
                  <p className="min-w-0 flex-1 text-xs leading-relaxed pt-0.5">
                    <span className="font-semibold text-on-surface mr-1.5">
                      {c.authorFirstName}
                    </span>
                    <span className="text-on-surface-variant">{c.body}</span>
                  </p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleAddComment} className="flex items-center gap-2">
            <MemberAvatar
              firstName={viewer.first_name}
              color={viewer.avatar_color}
              size="xs"
            />
            <input
              type="text"
              maxLength={240}
              value={commentDraft}
              onChange={(e) => setCommentDraft(e.target.value)}
              placeholder={`Reply to ${thread.authorFirstName}...`}
              className="min-h-10 flex-1 rounded-full bg-surface-low px-3.5 py-2 text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <button
              type="submit"
              disabled={isPending || !commentDraft.trim()}
              aria-label={`Comment on ${thread.authorFirstName}'s thread`}
              className="h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-full bg-primary text-on-primary transition hover:bg-primary-hover disabled:opacity-40 cursor-pointer"
            >
              {isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
            </button>
          </form>
        </div>
      )}

      {/* Start Chat CTA when matched as Paired Buddy */}
      {thread.authorMemberId !== viewer.id && thread.isPairedWithViewer && (
        <div className="pt-0.5">
          <BuddyChatDrawer
            dropId={activeDropId}
            classNameTitle={thread.className}
            viewer={viewer}
            buddy={{
              memberId: thread.authorMemberId,
              first_name: thread.authorFirstName,
              avatar_color: thread.authorAvatarColor,
            }}
            initialMessages={pairedBuddyMessages}
            variant="secondary"
          />
        </div>
      )}
    </article>
  );
}

export function CommunityFeedClient({
  studios,
  initialThreads,
  activeDropId,
  signUpHref,
  viewer,
  pairedBuddyMessages,
  initialFriendIds,
  signedUpClassNames,
}: {
  studios: MapStudio[];
  initialThreads: CommunityThread[];
  activeDropId: string;
  signUpHref: string;
  viewer: {
    id: string;
    first_name: string;
    avatar_color: AvatarColor;
    experience_level: ExperienceLevel;
    vibe_tag: VibeTag;
  };
  pairedBuddyMessages: BuddyMessageView[];
  initialFriendIds: string[];
  signedUpClassNames: string[];
}) {
  const [threads, setThreads] = useState<CommunityThread[]>(initialThreads);
  const [feedSubTab, setFeedSubTab] = useState<
    "all" | "my_classes" | "following_instructors"
  >("all");
  const [followedStudioIds, setFollowedStudioIds] = useState<string[]>([
    "studio-aarmy",
    "studio-solidcore",
  ]);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(
    NEIGHBORHOOD_OPTIONS[0]
  );
  const [composerOpen, setComposerOpen] = useState(false);

  function toggleFollowStudio(studioId: string) {
    setFollowedStudioIds((prev) =>
      prev.includes(studioId)
        ? prev.filter((id) => id !== studioId)
        : [...prev, studioId]
    );
  }

  const [postAsInstructor, setPostAsInstructor] = useState(false);
  const [postInstructorTag, setPostInstructorTag] = useState(
    INSTRUCTOR_TAGS[0]
  );
  const [postStudioId, setPostStudioId] = useState(
    studios[0]?.id ?? "studio-aarmy"
  );
  const [postClassName, setPostClassName] = useState("");
  const [postClassTime, setPostClassTime] = useState("Tomorrow • 1:30 PM");
  const [postBody, setPostBody] = useState("");
  const postSeqRef = useRef(0);

  const friendIdSet = useMemo(
    () => new Set(initialFriendIds),
    [initialFriendIds]
  );

  const visibleThreads = useMemo(() => {
    if (feedSubTab === "my_classes") {
      return threads.filter(
        (t) =>
          t.authorRole === "instructor" &&
          signedUpClassNames.includes(t.className)
      );
    }
    if (feedSubTab === "following_instructors") {
      return threads.filter(
        (t) =>
          t.authorRole === "instructor" &&
          (followedStudioIds.includes(t.studioId) ||
            friendIdSet.has(t.authorMemberId))
      );
    }
    return threads;
  }, [
    threads,
    feedSubTab,
    signedUpClassNames,
    followedStudioIds,
    friendIdSet,
  ]);

  function handleCreateThread(e: React.FormEvent) {
    e.preventDefault();
    const trimmedBody = postBody.trim();
    const trimmedClass = postClassName.trim();
    if (!trimmedBody || !trimmedClass) return;

    const studio = studios.find((s) => s.id === postStudioId) ?? studios[0];
    if (!studio) return;

    postSeqRef.current += 1;
    const newThread: CommunityThread = {
      id: `local-thread-${postSeqRef.current}`,
      studioId: studio.id,
      studioName: studio.name,
      studioCategory: studio.category,
      neighborhood: studio.neighborhood,
      className: trimmedClass,
      classTimeLabel: postClassTime.trim() || "Upcoming Class",
      authorMemberId: viewer.id,
      authorFirstName: postAsInstructor
        ? `Coach ${viewer.first_name}`
        : viewer.first_name,
      authorAvatarColor: viewer.avatar_color,
      authorExperience: viewer.experience_level,
      authorVibe: viewer.vibe_tag,
      authorRole: postAsInstructor ? "instructor" : "member",
      threadTag: postAsInstructor ? postInstructorTag : undefined,
      attendance: "taking_class",
      isPairedWithViewer: false,
      isConnectedByViewer: false,
      body: trimmedBody,
      reactions: [
        { emoji: "wave", count: 0, reactedByViewer: false },
        { emoji: "fire", count: 0, reactedByViewer: false },
        { emoji: "flex", count: 0, reactedByViewer: false },
        { emoji: "matcha", count: 0, reactedByViewer: false },
      ],
      comments: [],
      created_at: "",
    };

    setThreads((prev) => [newThread, ...prev]);
    setPostClassName("");
    setPostBody("");
    setComposerOpen(false);
  }

  return (
    <div className="space-y-4">
      {/* Neighborhood / City Picker Button */}
      <div className="relative inline-block">
        <button
          type="button"
          onClick={() => setLocationOpen((prev) => !prev)}
          aria-expanded={locationOpen}
          className="min-h-10 inline-flex items-center gap-1.5 rounded-full bg-surface-bright border border-outline-variant px-3.5 py-1.5 text-xs font-semibold text-on-surface shadow-2xs hover:border-primary transition cursor-pointer"
        >
          <Navigation className="h-3.5 w-3.5 text-primary" />
          <span>{selectedLocation.label}</span>
          <ChevronDown className="h-3.5 w-3.5 text-on-surface-variant" />
        </button>

        {locationOpen && (
          <div className="absolute left-0 mt-1.5 w-56 rounded-2xl bg-surface-bright border border-outline-variant shadow-lg p-1.5 space-y-0.5 z-40">
            {NEIGHBORHOOD_OPTIONS.map((opt) => {
              const active = opt.id === selectedLocation.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedLocation(opt);
                    setLocationOpen(false);
                  }}
                  className={`min-h-9 w-full rounded-xl px-3 py-1.5 text-left text-xs font-medium transition cursor-pointer ${
                    active
                      ? "bg-primary-container text-on-primary-container font-semibold"
                      : "text-on-surface hover:bg-surface-low"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Studios to Follow (Horizontal Scrollable Row) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
            Studios Near You
          </h2>
          <span className="text-xs text-on-surface-variant">
            {followedStudioIds.length} following
          </span>
        </div>

        <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1 -mx-5 px-5">
          {studios.map((studio) => {
            const isFollowing = followedStudioIds.includes(studio.id);
            const monogram = studio.name
              .replace(/^\[/, "")
              .slice(0, studio.name.startsWith("Y7") ? 2 : 1)
              .toUpperCase();

            return (
              <div
                key={studio.id}
                className="w-36 shrink-0 rounded-3xl bg-surface-bright p-3.5 flex flex-col justify-between gap-3 shadow-[0_1px_2px_rgba(27,31,28,0.05)]"
              >
                <div className="space-y-2">
                  <span
                    className="h-10 w-10 rounded-full inline-flex items-center justify-center font-display text-sm font-semibold text-white"
                    style={{ backgroundColor: studio.accentHex }}
                  >
                    {monogram}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-on-surface truncate">
                      {studio.name}
                    </p>
                    <p className="text-[11px] text-on-surface-variant truncate">
                      {studio.category} · {studio.neighborhood}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFollowStudio(studio.id)}
                  aria-pressed={isFollowing}
                  className={`min-h-9 w-full inline-flex items-center justify-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isFollowing
                      ? "bg-primary-container text-on-primary-container"
                      : "bg-primary text-on-primary hover:bg-primary-hover"
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      <span>Follow</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Post a Class Thread Trigger / Composer */}
      {!composerOpen ? (
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="min-h-13 w-full rounded-full bg-surface-bright px-4 py-2.5 flex items-center justify-between gap-3 text-left shadow-[0_1px_2px_rgba(27,31,28,0.05)] hover:ring-1 hover:ring-primary/30 transition cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <MemberAvatar
              firstName={viewer.first_name}
              color={viewer.avatar_color}
              size="sm"
            />
            <span className="text-sm text-on-surface-variant truncate">
              Post about a class, song request, or challenge...
            </span>
          </div>
          <span className="h-9 w-9 shrink-0 rounded-full bg-primary text-on-primary inline-flex items-center justify-center">
            <Plus className="h-4 w-4" />
          </span>
        </button>
      ) : (
        <form
          onSubmit={handleCreateThread}
          className="rounded-3xl bg-surface-bright p-5 space-y-3.5 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <MemberAvatar
                firstName={viewer.first_name}
                color={viewer.avatar_color}
                size="sm"
              />
              <span className="text-sm font-semibold text-on-surface">
                Start a Class Thread
              </span>
            </div>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              aria-label="Close post composer"
              className="h-9 w-9 rounded-full bg-surface-low text-on-surface-variant inline-flex items-center justify-center hover:bg-surface-container cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Member vs Instructor Role Toggle */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setPostAsInstructor(false)}
              className={`min-h-9 rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
                !postAsInstructor
                  ? "bg-primary-container text-on-primary-container"
                  : "bg-surface-low text-on-surface-variant"
              }`}
            >
              Member Post
            </button>
            <button
              type="button"
              onClick={() => setPostAsInstructor(true)}
              className={`min-h-9 inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
                postAsInstructor
                  ? "bg-on-surface text-surface-bright"
                  : "bg-surface-low text-on-surface-variant"
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              <span>Instructor Thread</span>
            </button>
          </div>

          {postAsInstructor && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {INSTRUCTOR_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setPostInstructorTag(tag)}
                  className={`min-h-8 rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    postInstructorTag === tag
                      ? "bg-tertiary-container text-on-tertiary-container"
                      : "bg-surface-low text-on-surface-variant"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <select
              value={postStudioId}
              onChange={(e) => setPostStudioId(e.target.value)}
              aria-label="Select studio"
              className="min-h-12 w-full rounded-2xl bg-surface-low px-3.5 py-2.5 text-sm font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {studios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.neighborhood})
                </option>
              ))}
            </select>

            <input
              type="text"
              required
              value={postClassTime}
              onChange={(e) => setPostClassTime(e.target.value)}
              placeholder="e.g., Thu • 12:30 PM"
              className="min-h-12 w-full rounded-2xl bg-surface-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <input
            type="text"
            required
            value={postClassName}
            onChange={(e) => setPostClassName(e.target.value)}
            placeholder="Class name (e.g., Aarmy Cycle • Midday Burn)"
            className="min-h-12 w-full rounded-2xl bg-surface-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
          />

          <textarea
            rows={2}
            required
            maxLength={240}
            value={postBody}
            onChange={(e) => setPostBody(e.target.value)}
            placeholder={
              postAsInstructor
                ? "Ask for song requests, announce a sprint challenge, or hype up your class..."
                : "Say hi! Let people know if you're booking a bike/reformer or want to meet before class..."
            }
            className="w-full rounded-2xl bg-surface-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
          />

          <button
            type="submit"
            className="min-h-12 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-hover transition cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>
              {postAsInstructor ? "Post Instructor Thread" : "Post to Feed"}
            </span>
          </button>
        </form>
      )}

      {/* Feed Sub-Tabs: All vs My Class Instructors vs Following Instructors */}
      <div className="space-y-3 pt-1">
        <div
          role="tablist"
          aria-label="Feed filters"
          className="flex items-center gap-1 border-b border-outline-variant/80"
        >
          <button
            type="button"
            role="tab"
            aria-selected={feedSubTab === "all"}
            onClick={() => setFeedSubTab("all")}
            className={`min-h-11 px-3 py-2 text-xs font-semibold border-b-2 transition cursor-pointer ${
              feedSubTab === "all"
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            All Feed
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={feedSubTab === "my_classes"}
            onClick={() => setFeedSubTab("my_classes")}
            className={`min-h-11 px-3 py-2 text-xs font-semibold border-b-2 transition cursor-pointer ${
              feedSubTab === "my_classes"
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            My Class Coaches
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={feedSubTab === "following_instructors"}
            onClick={() => setFeedSubTab("following_instructors")}
            className={`min-h-11 px-3 py-2 text-xs font-semibold border-b-2 transition cursor-pointer ${
              feedSubTab === "following_instructors"
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Following Coaches
          </button>
        </div>
      </div>

      {/* Thread Feed */}
      {visibleThreads.length === 0 ? (
        <div className="rounded-3xl bg-surface-bright p-7 text-center space-y-3 shadow-[0_1px_2px_rgba(27,31,28,0.05)]">
          <p className="font-display text-lg font-semibold text-on-surface">
            {feedSubTab === "my_classes"
              ? "No signed-up class coach threads yet"
              : "No instructor threads from studios you follow"}
          </p>
          <p className="text-xs text-on-surface-variant leading-relaxed max-w-xs mx-auto">
            {feedSubTab === "my_classes"
              ? "Sign up for an upcoming class to see song requests, sprint challenges, and updates from the instructor teaching your session."
              : "Follow studios above to see song requests and challenges from their instructors here."}
          </p>
          {feedSubTab === "my_classes" && (
            <Link
              href="/drops"
              className="min-h-11 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2 text-xs font-semibold text-on-primary"
            >
              Browse Open Classes
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleThreads.map((thread) => (
            <ThreadCard
              key={thread.id}
              thread={thread}
              activeDropId={activeDropId}
              viewer={viewer}
              pairedBuddyMessages={pairedBuddyMessages}
              signUpHref={signUpHref}
              initialIsFriend={friendIdSet.has(thread.authorMemberId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
