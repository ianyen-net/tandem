"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Calendar,
  CalendarCheck2,
  Check,
  ChevronDown,
  Loader2,
  MessageSquare,
  Navigation,
  Plus,
  Send,
  UserPlus,
  X,
} from "lucide-react";
import { MemberAvatar } from "@/components/member-avatar";
import { StudioLogo } from "@/components/studio-logo";
import { BuddyChatDrawer } from "@/components/buddy-chat-drawer";
import { PersonProfileSheet } from "@/components/person-profile-sheet";
import {
  SyncClassesSheet,
  type SyncedClassItem,
} from "@/components/sync-classes-sheet";
import { getPersonProfile, type PersonProfile } from "@/lib/member-profiles";
import {
  addFeedCommentAction,
  toggleFeedReactionAction,
  toggleFriendAction,
} from "@/app/actions/social";
import {
  createCommunityThreadAction,
  saveFollowedStudiosAction,
  saveSyncedClassesAction,
} from "@/app/actions/viewer";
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

const CITY_OPTIONS = [
  { id: "nyc", label: "New York" },
  { id: "la", label: "Los Angeles" },
  { id: "sf", label: "San Francisco" },
  { id: "chicago", label: "Chicago" },
  { id: "miami", label: "Miami" },
  { id: "austin", label: "Austin" },
];

const STUDIO_CARD_TONES: Record<string, string> = {
  Cycle: "bg-[#E3ECFF]",
  Pilates: "bg-[#FDE2FA]",
  Boxing: "bg-[#FFE6DC]",
  Yoga: "bg-[#D9F7E2]",
  HIIT: "bg-[#FFF2CC]",
};

const MEMBER_CARD_TONES: Record<string, string> = {
  Cycle: "bg-[#EFF4FF]",
  Pilates: "bg-[#FDF2FC]",
  Boxing: "bg-[#FFF2EC]",
  Yoga: "bg-[#EDF9F0]",
  HIIT: "bg-[#FFF9E6]",
};

function ThreadCard({
  thread,
  activeDropId,
  viewer,
  pairedBuddyMessages,
  signUpHref,
  isConnected,
  onToggleFriendLocal,
  onSelectProfile,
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
  isConnected: boolean;
  onToggleFriendLocal: (memberId: string, nextState: boolean) => void;
  onSelectProfile: (profile: PersonProfile) => void;
}) {
  const [reactions, setReactions] = useState(thread.reactions);
  const [comments, setComments] = useState<CommunityThreadComment[]>(
    thread.comments
  );
  const [commentsExpanded, setCommentsExpanded] = useState(false);
  const [commentDraft, setCommentDraft] = useState("");
  const [isPending, startTransition] = useTransition();
  const commentSeqRef = useRef(0);

  const isFriend = isConnected || thread.isConnectedByViewer;
  const isInstructor = thread.authorRole === "instructor";
  const isLiveAarmyDropThread =
    thread.studioId === "studio-aarmy" &&
    !thread.id.startsWith("local-") &&
    !isInstructor;

  function handleToggleFriend() {
    const nextState = !isFriend;
    onToggleFriendLocal(thread.authorMemberId, nextState);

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

  function handleOpenAuthorProfile() {
    onSelectProfile(
      getPersonProfile({
        memberId: thread.authorMemberId,
        firstName: thread.authorFirstName,
        avatarColor: thread.authorAvatarColor,
        role: isInstructor ? "instructor" : "member",
        experienceLevel: thread.authorExperience,
        vibeTag: thread.authorVibe,
        studioName: thread.studioName,
        neighborhood: thread.neighborhood,
        className: thread.className,
        classTimeLabel: thread.classTimeLabel,
      })
    );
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
    setCommentsExpanded(true);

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

  const memberTone =
    MEMBER_CARD_TONES[thread.studioCategory] ?? "bg-surface-low";

  return (
    <article
      className={`rounded-[28px] p-5 space-y-3.5 transition ${
        isInstructor
          ? "bg-midnight text-white"
          : `${memberTone} text-on-surface`
      }`}
    >
      {/* Author Row + Top-Right Add Friend Icon */}
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={handleOpenAuthorProfile}
          className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
        >
          <MemberAvatar
            firstName={thread.authorFirstName}
            color={thread.authorAvatarColor}
            size="md"
            showStatusDot={thread.attendance === "taking_class"}
            isInstructor={isInstructor}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`text-base font-bold truncate group-hover:underline ${
                  isInstructor ? "text-white" : "text-on-surface"
                }`}
              >
                {thread.authorFirstName}
              </span>
              {thread.isPairedWithViewer && (
                <span className="rounded-full bg-orchid px-2 py-0.5 text-[10px] font-bold text-on-orchid">
                  Paired
                </span>
              )}
            </div>
            <p
              className={`text-xs truncate ${
                isInstructor ? "text-periwinkle" : "text-on-surface-variant"
              }`}
            >
              {isInstructor
                ? `${thread.studioName} Coach${
                    thread.threadTag ? ` · ${thread.threadTag}` : ""
                  }`
                : `${EXPERIENCE_LABELS[thread.authorExperience]} · ${
                    VIBE_LABELS[thread.authorVibe]
                  }`}
            </p>
          </div>
        </button>

        {thread.authorMemberId !== viewer.id &&
          !thread.isPairedWithViewer &&
          !isFriend && (
            <button
              type="button"
              onClick={handleToggleFriend}
              aria-label={`Add ${thread.authorFirstName} as friend`}
              title={`Add ${thread.authorFirstName} as friend`}
              className={`h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-full transition cursor-pointer ${
                isInstructor
                  ? "bg-midnight-surface text-orchid hover:bg-orchid hover:text-on-orchid"
                  : "bg-surface-bright text-on-surface-variant hover:bg-primary hover:text-on-primary"
              }`}
            >
              <UserPlus className="h-4 w-4" />
            </button>
          )}
      </div>

      {/* Flat Inline Studio & Upcoming Class Meta Line (Calendar icon) */}
      <div
        className={`flex items-center justify-between gap-2 text-xs ${
          isInstructor ? "text-white/80" : "text-on-surface-variant"
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Calendar
            className={`h-3.5 w-3.5 shrink-0 ${
              isInstructor ? "text-orchid" : "text-primary"
            }`}
          />
          <span
            className={`shrink-0 ${
              isInstructor ? "font-bold text-white" : "font-semibold text-on-surface"
            }`}
          >
            {thread.studioName}
          </span>
          <span
            className={`truncate ${
              isInstructor ? "font-bold text-white" : ""
            }`}
          >
            · {thread.className} · {thread.classTimeLabel}
          </span>
        </div>

        {thread.studioId === "studio-aarmy" && (
          <Link
            href={signUpHref}
            className={`shrink-0 inline-flex items-center gap-0.5 font-semibold hover:underline ${
              isInstructor ? "text-orchid" : "text-primary"
            }`}
          >
            <span>Join</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Post Body */}
      <p
        className={`text-[15px] leading-relaxed ${
          isInstructor ? "text-white/95" : "text-on-surface"
        }`}
      >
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
                  isInstructor
                    ? r.reactedByViewer
                      ? "bg-orchid text-on-orchid font-semibold"
                      : "bg-midnight-surface text-white/85 hover:bg-white/15"
                    : r.reactedByViewer
                    ? "bg-primary-container text-on-primary-container font-semibold"
                    : "bg-surface-bright text-on-surface-variant hover:bg-surface-container"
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
          onClick={() => setCommentsExpanded((prev) => !prev)}
          aria-expanded={commentsExpanded}
          aria-label={
            commentsExpanded ? "Collapse comments" : "View comments and reply"
          }
          className={`min-h-9 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
            isInstructor
              ? "text-periwinkle hover:text-white"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          {comments.length > 0 && <span>{comments.length}</span>}
        </button>
      </div>

      {/* Show 1 top comment by default; rest + reply input behind the comment icon button */}
      {(comments.length > 0 || commentsExpanded) && (
        <div
          className={`border-t pt-3 space-y-2.5 ${
            isInstructor ? "border-white/15" : "border-outline-variant/60"
          }`}
        >
          {(commentsExpanded ? comments : comments.slice(0, 1)).map((c) => {
            const openCommenter = () =>
              onSelectProfile(
                getPersonProfile({
                  memberId: `commenter-${c.authorFirstName.toLowerCase()}`,
                  firstName: c.authorFirstName,
                  avatarColor: c.authorAvatarColor,
                  studioName: thread.studioName,
                  neighborhood: thread.neighborhood,
                  className: thread.className,
                  classTimeLabel: thread.classTimeLabel,
                })
              );

            return (
              <div key={c.id} className="flex items-start gap-2.5">
                <button
                  type="button"
                  onClick={openCommenter}
                  aria-label={`View ${c.authorFirstName}'s profile`}
                  className="shrink-0 cursor-pointer"
                >
                  <MemberAvatar
                    firstName={c.authorFirstName}
                    color={c.authorAvatarColor}
                    size="xs"
                  />
                </button>
                <p className="min-w-0 flex-1 text-xs leading-relaxed pt-0.5">
                  <button
                    type="button"
                    onClick={openCommenter}
                    className={`font-semibold mr-1.5 hover:underline cursor-pointer ${
                      isInstructor ? "text-white" : "text-on-surface"
                    }`}
                  >
                    {c.authorFirstName}
                  </button>
                  <span
                    className={
                      isInstructor ? "text-white/80" : "text-on-surface-variant"
                    }
                  >
                    {c.body}
                  </span>
                </p>
              </div>
            );
          })}

          {!commentsExpanded && comments.length > 1 && (
            <button
              type="button"
              onClick={() => setCommentsExpanded(true)}
              className={`text-xs font-semibold hover:underline pl-9 cursor-pointer ${
                isInstructor ? "text-orchid" : "text-primary"
              }`}
            >
              View {comments.length - 1} more{" "}
              {comments.length - 1 === 1 ? "comment" : "comments"}
            </button>
          )}

          {commentsExpanded && (
            <form
              onSubmit={handleAddComment}
              className="flex items-center gap-2 pt-0.5"
            >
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
                className={`min-h-10 flex-1 rounded-full px-3.5 py-2 text-xs focus:outline-none focus:ring-2 ${
                  isInstructor
                    ? "bg-midnight-surface text-white placeholder:text-white/50 focus:ring-orchid/40"
                    : "bg-surface-bright text-on-surface placeholder:text-on-surface-variant/60 focus:ring-primary/20"
                }`}
              />
              <button
                type="submit"
                disabled={isPending || !commentDraft.trim()}
                aria-label={`Comment on ${thread.authorFirstName}'s thread`}
                className={`h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-full transition disabled:opacity-40 cursor-pointer ${
                  isInstructor
                    ? "bg-orchid text-on-orchid hover:bg-orchid/90"
                    : "bg-primary text-on-primary hover:bg-primary-hover"
                }`}
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
              </button>
            </form>
          )}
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
  initialFollowedStudioIds,
  initialSyncedClasses,
  initialCity,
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
  initialFollowedStudioIds?: string[];
  initialSyncedClasses?: SyncedClassItem[];
  initialCity?: string;
}) {
  const [threads, setThreads] = useState<CommunityThread[]>(initialThreads);
  const [feedSubTab, setFeedSubTab] = useState<
    "all" | "my_classes" | "following"
  >("all");
  const [followedStudioIds, setFollowedStudioIds] = useState<string[]>(
    initialFollowedStudioIds ?? ["studio-aarmy", "studio-solidcore"]
  );
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(
    () =>
      CITY_OPTIONS.find(
        (c) => c.label.toLowerCase() === (initialCity ?? "").toLowerCase()
      ) ?? CITY_OPTIONS[0]
  );
  const [composerOpen, setComposerOpen] = useState(false);
  const [friendIds, setFriendIds] = useState<string[]>(initialFriendIds);
  const [selectedProfile, setSelectedProfile] = useState<PersonProfile | null>(
    null
  );
  const [syncSheetOpen, setSyncSheetOpen] = useState(false);
  const [syncedClasses, setSyncedClasses] = useState<SyncedClassItem[]>(
    initialSyncedClasses ?? []
  );

  function handleConnectionChange(memberId: string, connected: boolean) {
    setFriendIds((prev) =>
      connected
        ? prev.includes(memberId)
          ? prev
          : [...prev, memberId]
        : prev.filter((id) => id !== memberId)
    );
  }

  function toggleFollowStudio(studioId: string) {
    const next = followedStudioIds.includes(studioId)
      ? followedStudioIds.filter((id) => id !== studioId)
      : [...followedStudioIds, studioId];
    setFollowedStudioIds(next);
    void saveFollowedStudiosAction(next);
  }

  function handleUpdateSyncedClasses(next: SyncedClassItem[]) {
    setSyncedClasses(next);
    void saveSyncedClassesAction(next);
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

  const friendIdSet = useMemo(() => new Set(friendIds), [friendIds]);

  const effectiveSignedUpClassNames = useMemo(() => {
    const combined = new Set(signedUpClassNames);
    for (const sc of syncedClasses) {
      combined.add(sc.className);
    }
    return combined;
  }, [signedUpClassNames, syncedClasses]);

  const visibleThreads = useMemo(() => {
    if (feedSubTab === "my_classes") {
      return threads.filter((t) =>
        effectiveSignedUpClassNames.has(t.className)
      );
    }
    if (feedSubTab === "following") {
      return threads.filter(
        (t) =>
          followedStudioIds.includes(t.studioId) ||
          friendIdSet.has(t.authorMemberId)
      );
    }
    return threads;
  }, [
    threads,
    feedSubTab,
    effectiveSignedUpClassNames,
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
    void createCommunityThreadAction(newThread);
  }

  return (
    <div className="space-y-4">
      {/* City Picker + Sync My Classes Row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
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
            <div className="absolute left-0 mt-1.5 w-44 rounded-2xl bg-surface-bright border border-outline-variant shadow-lg p-1.5 space-y-0.5 z-40">
              {CITY_OPTIONS.map((opt) => {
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

        <button
          type="button"
          onClick={() => setSyncSheetOpen(true)}
          className={`min-h-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
            syncedClasses.length > 0
              ? "bg-green-container text-on-green-container"
              : "bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary"
          }`}
        >
          <CalendarCheck2 className="h-3.5 w-3.5" />
          <span>
            {syncedClasses.length > 0
              ? `Synced (${syncedClasses.length})`
              : "Sync My Classes"}
          </span>
        </button>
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
            const cardTone = STUDIO_CARD_TONES[studio.category] ?? "bg-surface-low";

            return (
              <div
                key={studio.id}
                className={`w-36 shrink-0 rounded-[24px] p-3.5 flex flex-col justify-between gap-3 ${cardTone}`}
              >
                <div className="space-y-2">
                  <StudioLogo studioName={studio.name} size="md" />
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
          className="min-h-13 w-full rounded-full bg-surface-low px-4 py-2 flex items-center justify-between gap-3 text-left hover:bg-surface-container transition cursor-pointer"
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
          <span className="h-10 w-10 shrink-0 rounded-2xl bg-green-container text-on-green-container inline-flex items-center justify-center">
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
              {postAsInstructor ? "Post Instructor Thread" : "Post to Home"}
            </span>
          </button>
        </form>
      )}

      {/* Home Sub-Tabs: All vs My classes vs Following */}
      <div className="space-y-3 pt-1">
        <div
          role="tablist"
          aria-label="Home filters"
          className="flex items-center gap-1 border-b border-outline-variant/80"
        >
          <button
            type="button"
            role="tab"
            aria-selected={feedSubTab === "all"}
            onClick={() => setFeedSubTab("all")}
            className={`min-h-11 px-3 py-2 text-xs font-semibold border-b-2 transition cursor-pointer ${
              feedSubTab === "all"
                ? "border-primary text-on-surface"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            All
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={feedSubTab === "my_classes"}
            onClick={() => setFeedSubTab("my_classes")}
            className={`min-h-11 px-3 py-2 text-xs font-semibold border-b-2 transition cursor-pointer ${
              feedSubTab === "my_classes"
                ? "border-primary text-on-surface"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            My classes
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={feedSubTab === "following"}
            onClick={() => setFeedSubTab("following")}
            className={`min-h-11 px-3 py-2 text-xs font-semibold border-b-2 transition cursor-pointer ${
              feedSubTab === "following"
                ? "border-primary text-on-surface"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Following
          </button>
        </div>
      </div>

      {/* Thread Feed */}
      {visibleThreads.length === 0 ? (
        <div className="rounded-3xl bg-surface-low border border-outline-variant p-7 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-on-surface">
            {feedSubTab === "my_classes"
              ? "No threads for your classes yet"
              : "No posts from studios or friends you follow"}
          </p>
          <p className="text-xs text-on-surface-variant leading-relaxed max-w-xs mx-auto">
            {feedSubTab === "my_classes"
              ? "Sign up for an upcoming class to see updates, song requests, and classmates in your session."
              : "Follow studios above or connect with classmates to see their updates here."}
          </p>
          {feedSubTab === "my_classes" && (
            <div className="flex items-center justify-center gap-2 flex-wrap pt-1">
              <button
                type="button"
                onClick={() => setSyncSheetOpen(true)}
                className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-on-primary hover:bg-primary-hover transition cursor-pointer"
              >
                <CalendarCheck2 className="h-3.5 w-3.5" />
                <span>Sync My Classes</span>
              </button>
              <Link
                href="/drops"
                className="min-h-11 inline-flex items-center justify-center rounded-full bg-surface-bright px-5 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container transition"
              >
                Browse Open Classes
              </Link>
            </div>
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
              isConnected={friendIdSet.has(thread.authorMemberId)}
              onToggleFriendLocal={handleConnectionChange}
              onSelectProfile={setSelectedProfile}
            />
          ))}
        </div>
      )}

      {selectedProfile && (
        <PersonProfileSheet
          key={selectedProfile.memberId}
          profile={selectedProfile}
          viewer={viewer}
          activeDropId={activeDropId}
          isConnected={friendIdSet.has(selectedProfile.memberId)}
          onConnectionChange={handleConnectionChange}
          onClose={() => setSelectedProfile(null)}
        />
      )}

      <SyncClassesSheet
        open={syncSheetOpen}
        onClose={() => setSyncSheetOpen(false)}
        viewerFirstName={viewer.first_name}
        syncedClasses={syncedClasses}
        onUpdateSyncedClasses={handleUpdateSyncedClasses}
      />
    </div>
  );
}
