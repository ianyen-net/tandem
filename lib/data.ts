import "server-only";
import {
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  makeBuddyPairKey,
  readDemoDb,
  type DemoFriendEntry,
} from "@/lib/demo-store";
import type {
  AvatarColor,
  ClaimRow,
  ClaimStatus,
  DropRow,
  ExperienceLevel,
  MemberRow,
  ReactionEmoji,
  SmsLogRow,
  StudioRow,
  VibeTag,
} from "@/lib/types/database";

const ALL_REACTION_EMOJIS: ReactionEmoji[] = ["wave", "fire", "flex", "matcha"];

export interface ExploreDropItem {
  drop: DropRow;
  studio: StudioRow;
  category: "Cycle" | "Pilates" | "Boxing" | "Yoga" | "HIIT";
  neighborhood: string;
  address: string;
  spotsRemaining: number;
  viewerMemberId: string | null;
  attendeeAvatars: Array<{ firstName: string; color: AvatarColor }>;
}

function inferStudioMeta(slug: string): {
  category: ExploreDropItem["category"];
  neighborhood: string;
  address: string;
} {
  if (slug.includes("solidcore")) {
    return { category: "Pilates", neighborhood: "SoHo", address: "484 Broome St" };
  }
  if (slug.includes("rumble")) {
    return { category: "Boxing", neighborhood: "NoHo", address: "700 Broadway" };
  }
  if (slug.includes("forma")) {
    return { category: "Pilates", neighborhood: "SoHo", address: "115 Mercer St" };
  }
  if (slug.includes("y7")) {
    return { category: "Yoga", neighborhood: "SoHo", address: "25 Mercer St" };
  }
  if (slug.includes("barrys")) {
    return { category: "HIIT", neighborhood: "NoHo", address: "419 Lafayette St" };
  }
  return { category: "Cycle", neighborhood: "NoHo", address: "412 Lafayette St" };
}

export interface FriendWithMessages extends DemoFriendEntry {
  messages: BuddyMessageView[];
}

export async function getFriendsForMember(
  memberId: string
): Promise<FriendWithMessages[]> {
  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const list = db.friendships.filter((f) => f.member_id === memberId);
    const enriched = await Promise.all(
      list.map(async (f) => ({
        ...f,
        messages: await getBuddyMessagesForPair(
          f.drop_id ?? "friend-chat",
          memberId,
          f.friend_id
        ),
      }))
    );
    return enriched;
  }
  return [];
}

export async function getAllActiveDropsForExplore(
  viewerPhoneE164 = "+14155550102"
): Promise<ExploreDropItem[]> {
  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const activeDrops = db.drops
      .filter((d) => d.status === "active" && d.spots_claimed < d.spots_total)
      .sort(
        (a, b) =>
          new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
      );

    return activeDrops
      .map((drop) => {
        const studio = db.studios.find((s) => s.id === drop.studio_id);
        if (!studio) return null;
        const meta = inferStudioMeta(studio.slug);
        const viewerMember = db.members.find(
          (m) => m.studio_id === studio.id && m.phone_e164 === viewerPhoneE164
        );

        const claimMemberIds = db.claims
          .filter((c) => c.drop_id === drop.id)
          .map((c) => c.member_id);
        const attendeeAvatars = claimMemberIds
          .map((id) => db.members.find((m) => m.id === id))
          .filter((m): m is MemberRow => Boolean(m))
          .slice(0, 3)
          .map((m) => ({
            firstName: m.first_name,
            color: m.avatar_color ?? "eucalyptus",
          }));

        return {
          drop,
          studio,
          category: meta.category,
          neighborhood: meta.neighborhood,
          address: meta.address,
          spotsRemaining: Math.max(0, drop.spots_total - drop.spots_claimed),
          viewerMemberId: viewerMember?.id ?? null,
          attendeeAvatars,
        };
      })
      .filter((item): item is ExploreDropItem => Boolean(item));
  }

  const supabase = await createClient();
  const { data: drops } = await supabase
    .from("drops")
    .select("*")
    .eq("status", "active")
    .order("starts_at", { ascending: true });

  if (!drops || drops.length === 0) return [];

  const studioIds = Array.from(new Set(drops.map((d) => d.studio_id)));
  const { data: studios } = await supabase
    .from("studios")
    .select("*")
    .in("id", studioIds);
  const studioMap = new Map((studios ?? []).map((s) => [s.id, s] as const));

  return drops
    .filter((d) => d.spots_claimed < d.spots_total)
    .map((drop): ExploreDropItem | null => {
      const studio = studioMap.get(drop.studio_id);
      if (!studio) return null;
      const meta = inferStudioMeta(studio.slug);
      return {
        drop,
        studio,
        category: meta.category,
        neighborhood: meta.neighborhood,
        address: meta.address,
        spotsRemaining: Math.max(0, drop.spots_total - drop.spots_claimed),
        viewerMemberId: null,
        attendeeAvatars: [],
      };
    })
    .filter((item): item is ExploreDropItem => Boolean(item));
}

export async function getStudioBySlug(slug: string): Promise<StudioRow | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    return db.studios.find((s) => s.slug === cleanSlug) ?? null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("studios")
    .select("*")
    .eq("slug", cleanSlug)
    .maybeSingle();

  if (error) {
    console.error("[getStudioBySlug]", error.message);
    return null;
  }
  return data;
}

export interface ManagerDashboardData {
  studio: StudioRow | null;
  optedInMemberCount: number;
  totalMemberCount: number;
  drops: DropRow[];
  smsLogs: SmsLogRow[];
}

export async function getManagerDashboardData(
  ownerId: string
): Promise<ManagerDashboardData> {
  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const studio = db.studios.find((s) => s.owner_id === ownerId) ?? null;
    if (!studio) {
      return {
        studio: null,
        optedInMemberCount: 0,
        totalMemberCount: 0,
        drops: [],
        smsLogs: [],
      };
    }

    const studioMembers = db.members.filter((m) => m.studio_id === studio.id);
    const optedInMemberCount = studioMembers.filter((m) => m.sms_opt_in).length;
    const drops = db.drops
      .filter((d) => d.studio_id === studio.id)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    const smsLogs = db.sms_logs
      .filter((l) => l.studio_id === studio.id)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, 50);

    return {
      studio,
      optedInMemberCount,
      totalMemberCount: studioMembers.length,
      drops,
      smsLogs,
    };
  }

  const supabase = await createClient();
  const { data: studio } = await supabase
    .from("studios")
    .select("*")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!studio) {
    return {
      studio: null,
      optedInMemberCount: 0,
      totalMemberCount: 0,
      drops: [],
      smsLogs: [],
    };
  }

  const [membersRes, dropsRes, smsLogsRes] = await Promise.all([
    supabase
      .from("members")
      .select("id, sms_opt_in")
      .eq("studio_id", studio.id),
    supabase
      .from("drops")
      .select("*")
      .eq("studio_id", studio.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("sms_logs")
      .select("*")
      .eq("studio_id", studio.id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const membersList = membersRes.data ?? [];
  const optedInMemberCount = membersList.filter((m) => m.sms_opt_in).length;

  return {
    studio,
    optedInMemberCount,
    totalMemberCount: membersList.length,
    drops: dropsRes.data ?? [],
    smsLogs: smsLogsRes.data ?? [],
  };
}

export interface FeedReactionSummary {
  emoji: ReactionEmoji;
  count: number;
  reactedByViewer: boolean;
}

export interface FeedCommentView {
  id: string;
  authorFirstName: string;
  authorAvatarColor: AvatarColor;
  body: string;
  created_at: string;
}

export interface BuddyMessageView {
  id: string;
  senderMemberId: string;
  body: string;
  created_at: string;
}

export interface ClassFeedMember {
  memberId: string;
  first_name: string;
  experience_level: ExperienceLevel;
  vibe_tag: VibeTag;
  avatar_color: AvatarColor;
  attendance: "taking_class" | "interested";
  claimStatus: ClaimStatus | null;
  isPairedWithViewer: boolean;
  isConnectedByViewer: boolean;
  note: string | null;
  reactions: FeedReactionSummary[];
  comments: FeedCommentView[];
  created_at: string;
}

function buildReactionsSummary(
  rows: Array<{
    target_member_id: string;
    reactor_member_id: string;
    emoji: ReactionEmoji;
  }>,
  targetMemberId: string,
  viewerMemberId?: string
): FeedReactionSummary[] {
  const targetRows = rows.filter((r) => r.target_member_id === targetMemberId);
  return ALL_REACTION_EMOJIS.map((emoji) => {
    const matching = targetRows.filter((r) => r.emoji === emoji);
    return {
      emoji,
      count: matching.length,
      reactedByViewer: Boolean(
        viewerMemberId &&
          matching.some((r) => r.reactor_member_id === viewerMemberId)
      ),
    };
  });
}

export async function getBuddyMessagesForPair(
  dropId: string,
  memberA: string,
  memberB: string
): Promise<BuddyMessageView[]> {
  const pairKey = makeBuddyPairKey(memberA, memberB);

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    return db.buddy_messages
      .filter((m) => m.drop_id === dropId && m.pair_key === pairKey)
      .sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      )
      .map((m) => ({
        id: m.id,
        senderMemberId: m.sender_member_id,
        body: m.body,
        created_at: m.created_at,
      }));
  }

  if (!isSupabaseAdminConfigured()) return [];

  const admin = createAdminClient();
  const { data } = await admin
    .from("buddy_messages")
    .select("id, sender_member_id, body, created_at")
    .eq("drop_id", dropId)
    .eq("pair_key", pairKey)
    .order("created_at", { ascending: true });

  return (data ?? []).map((m) => ({
    id: m.id,
    senderMemberId: m.sender_member_id,
    body: m.body,
    created_at: m.created_at,
  }));
}

export async function getClassFeedForDrop(
  dropId: string,
  viewerMemberId?: string
): Promise<{
  feedMembers: ClassFeedMember[];
  viewerNote: string | null;
}> {
  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const dropClaims = db.claims.filter((c) => c.drop_id === dropId);
    const dropInterests = db.drop_interests.filter((i) => i.drop_id === dropId);
    const dropReactions = db.feed_reactions.filter((r) => r.drop_id === dropId);
    const dropComments = db.feed_comments
      .filter((c) => c.drop_id === dropId)
      .sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );

    const viewerClaim = viewerMemberId
      ? dropClaims.find((c) => c.member_id === viewerMemberId) ?? null
      : null;

    const noteByMember = new Map<string, string | null>();
    for (const interest of dropInterests) {
      noteByMember.set(interest.member_id, interest.note);
    }

    const connectedTargets = new Set(
      viewerMemberId
        ? db.class_connections
            .filter(
              (c) => c.drop_id === dropId && c.from_member_id === viewerMemberId
            )
            .map((c) => c.to_member_id)
        : []
    );

    const commentsForTarget = (targetId: string): FeedCommentView[] =>
      dropComments
        .filter((c) => c.target_member_id === targetId)
        .map((c) => {
          const author = db.members.find((m) => m.id === c.author_member_id);
          return {
            id: c.id,
            authorFirstName: author?.first_name ?? "Member",
            authorAvatarColor: author?.avatar_color ?? "eucalyptus",
            body: c.body,
            created_at: c.created_at,
          };
        });

    const feedMembers: ClassFeedMember[] = [];
    const seen = new Set<string>();

    for (const c of dropClaims) {
      if (c.member_id === viewerMemberId || seen.has(c.member_id)) continue;
      const m = db.members.find((row) => row.id === c.member_id);
      if (!m) continue;
      seen.add(m.id);

      const isPairedWithViewer = Boolean(
        viewerClaim &&
          (viewerClaim.buddy_claim_id === c.id ||
            c.buddy_claim_id === viewerClaim.id)
      );

      feedMembers.push({
        memberId: m.id,
        first_name: m.first_name,
        experience_level: m.experience_level,
        vibe_tag: m.vibe_tag,
        avatar_color: m.avatar_color ?? "eucalyptus",
        attendance: "taking_class",
        claimStatus: c.status,
        isPairedWithViewer,
        isConnectedByViewer: isPairedWithViewer || connectedTargets.has(m.id),
        note: noteByMember.get(m.id) ?? null,
        reactions: buildReactionsSummary(dropReactions, m.id, viewerMemberId),
        comments: commentsForTarget(m.id),
        created_at: c.created_at,
      });
    }

    for (const interest of dropInterests) {
      if (interest.member_id === viewerMemberId || seen.has(interest.member_id))
        continue;
      const m = db.members.find((row) => row.id === interest.member_id);
      if (!m) continue;
      seen.add(m.id);

      feedMembers.push({
        memberId: m.id,
        first_name: m.first_name,
        experience_level: m.experience_level,
        vibe_tag: m.vibe_tag,
        avatar_color: m.avatar_color ?? "sage",
        attendance: "interested",
        claimStatus: null,
        isPairedWithViewer: false,
        isConnectedByViewer: connectedTargets.has(m.id),
        note: interest.note,
        reactions: buildReactionsSummary(dropReactions, m.id, viewerMemberId),
        comments: commentsForTarget(m.id),
        created_at: interest.created_at,
      });
    }

    feedMembers.sort((a, b) => {
      if (a.isPairedWithViewer !== b.isPairedWithViewer) {
        return a.isPairedWithViewer ? -1 : 1;
      }
      if (a.attendance !== b.attendance) {
        return a.attendance === "taking_class" ? -1 : 1;
      }
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });

    return {
      feedMembers,
      viewerNote: viewerMemberId
        ? noteByMember.get(viewerMemberId) ?? null
        : null,
    };
  }

  if (!isSupabaseAdminConfigured()) {
    return { feedMembers: [], viewerNote: null };
  }

  const admin = createAdminClient();
  const [
    { data: allClaims },
    { data: interests },
    { data: connections },
    { data: reactionsRows },
    { data: commentsRows },
  ] = await Promise.all([
    admin
      .from("claims")
      .select("id, member_id, status, buddy_claim_id, created_at")
      .eq("drop_id", dropId),
    admin
      .from("drop_interests")
      .select("member_id, note, created_at")
      .eq("drop_id", dropId)
      .order("created_at", { ascending: false }),
    viewerMemberId
      ? admin
          .from("class_connections")
          .select("to_member_id")
          .eq("drop_id", dropId)
          .eq("from_member_id", viewerMemberId)
      : Promise.resolve({ data: [] as Array<{ to_member_id: string }> }),
    admin
      .from("feed_reactions")
      .select("target_member_id, reactor_member_id, emoji")
      .eq("drop_id", dropId),
    admin
      .from("feed_comments")
      .select("id, target_member_id, author_member_id, body, created_at")
      .eq("drop_id", dropId)
      .order("created_at", { ascending: true }),
  ]);

  const claimsList = allClaims ?? [];
  const interestsList = interests ?? [];
  const reactionsList = reactionsRows ?? [];
  const commentsList = commentsRows ?? [];

  const viewerClaim = viewerMemberId
    ? claimsList.find((c) => c.member_id === viewerMemberId) ?? null
    : null;

  const noteByMember = new Map<string, string | null>();
  for (const interest of interestsList) {
    noteByMember.set(interest.member_id, interest.note);
  }

  const connectedTargets = new Set(
    (connections ?? []).map((c) => c.to_member_id)
  );

  const memberIds = Array.from(
    new Set([
      ...claimsList.map((c) => c.member_id),
      ...interestsList.map((i) => i.member_id),
      ...commentsList.map((c) => c.author_member_id),
    ])
  );

  if (memberIds.length === 0) {
    return {
      feedMembers: [],
      viewerNote: viewerMemberId
        ? noteByMember.get(viewerMemberId) ?? null
        : null,
    };
  }

  const { data: membersRows } = await admin
    .from("members")
    .select("id, first_name, experience_level, vibe_tag, avatar_color")
    .in("id", memberIds);

  const memberMap = new Map(
    (membersRows ?? []).map((m) => [m.id, m] as const)
  );

  const commentsForTarget = (targetId: string): FeedCommentView[] =>
    commentsList
      .filter((c) => c.target_member_id === targetId)
      .map((c) => {
        const author = memberMap.get(c.author_member_id);
        return {
          id: c.id,
          authorFirstName: author?.first_name ?? "Member",
          authorAvatarColor: author?.avatar_color ?? "eucalyptus",
          body: c.body,
          created_at: c.created_at,
        };
      });

  const feedMembers: ClassFeedMember[] = [];
  const seen = new Set<string>();

  for (const c of claimsList) {
    if (c.member_id === viewerMemberId || seen.has(c.member_id)) continue;
    const m = memberMap.get(c.member_id);
    if (!m) continue;
    seen.add(m.id);

    const isPairedWithViewer = Boolean(
      viewerClaim &&
        (viewerClaim.buddy_claim_id === c.id ||
          c.buddy_claim_id === viewerClaim.id)
    );

    feedMembers.push({
      memberId: m.id,
      first_name: m.first_name,
      experience_level: m.experience_level,
      vibe_tag: m.vibe_tag,
      avatar_color: m.avatar_color ?? "eucalyptus",
      attendance: "taking_class",
      claimStatus: c.status,
      isPairedWithViewer,
      isConnectedByViewer: isPairedWithViewer || connectedTargets.has(m.id),
      note: noteByMember.get(m.id) ?? null,
      reactions: buildReactionsSummary(reactionsList, m.id, viewerMemberId),
      comments: commentsForTarget(m.id),
      created_at: c.created_at,
    });
  }

  for (const interest of interestsList) {
    if (interest.member_id === viewerMemberId || seen.has(interest.member_id))
      continue;
    const m = memberMap.get(interest.member_id);
    if (!m) continue;
    seen.add(m.id);

    feedMembers.push({
      memberId: m.id,
      first_name: m.first_name,
      experience_level: m.experience_level,
      vibe_tag: m.vibe_tag,
      avatar_color: m.avatar_color ?? "sage",
      attendance: "interested",
      claimStatus: null,
      isPairedWithViewer: false,
      isConnectedByViewer: connectedTargets.has(m.id),
      note: interest.note,
      reactions: buildReactionsSummary(reactionsList, m.id, viewerMemberId),
      comments: commentsForTarget(m.id),
      created_at: interest.created_at,
    });
  }

  feedMembers.sort((a, b) => {
    if (a.isPairedWithViewer !== b.isPairedWithViewer) {
      return a.isPairedWithViewer ? -1 : 1;
    }
    if (a.attendance !== b.attendance) {
      return a.attendance === "taking_class" ? -1 : 1;
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return {
    feedMembers,
    viewerNote: viewerMemberId
      ? noteByMember.get(viewerMemberId) ?? null
      : null,
  };
}

export interface DropPageData {
  drop: DropRow;
  studio: StudioRow;
  member: Pick<
    MemberRow,
    "id" | "first_name" | "experience_level" | "vibe_tag" | "avatar_color"
  > | null;
  existingClaimId: string | null;
  feedMembers: ClassFeedMember[];
  viewerNote: string | null;
  pairedBuddyMessages: BuddyMessageView[];
}

export async function getDropPageData(
  dropId: string,
  memberId?: string
): Promise<DropPageData | null> {
  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const drop = db.drops.find((d) => d.id === dropId);
    if (!drop) return null;
    const studio = db.studios.find((s) => s.id === drop.studio_id);
    if (!studio) return null;

    const fullMember = memberId
      ? db.members.find(
          (m) => m.id === memberId && m.studio_id === studio.id
        ) ?? null
      : null;

    const existingClaim = fullMember
      ? db.claims.find(
          (c) => c.drop_id === drop.id && c.member_id === fullMember.id
        ) ?? null
      : null;

    const { feedMembers, viewerNote } = await getClassFeedForDrop(
      drop.id,
      fullMember?.id
    );

    const pairedBuddy = feedMembers.find((f) => f.isPairedWithViewer);
    const pairedBuddyMessages =
      fullMember && pairedBuddy
        ? await getBuddyMessagesForPair(
            drop.id,
            fullMember.id,
            pairedBuddy.memberId
          )
        : [];

    return {
      drop,
      studio,
      member: fullMember
        ? {
            id: fullMember.id,
            first_name: fullMember.first_name,
            experience_level: fullMember.experience_level,
            vibe_tag: fullMember.vibe_tag,
            avatar_color: fullMember.avatar_color ?? "eucalyptus",
          }
        : null,
      existingClaimId: existingClaim?.id ?? null,
      feedMembers,
      viewerNote,
      pairedBuddyMessages,
    };
  }

  const supabase = await createClient();
  const { data: drop } = await supabase
    .from("drops")
    .select("*")
    .eq("id", dropId)
    .maybeSingle();

  if (!drop) return null;

  const { data: studio } = await supabase
    .from("studios")
    .select("*")
    .eq("id", drop.studio_id)
    .maybeSingle();

  if (!studio) return null;

  let safeMember: DropPageData["member"] = null;
  let existingClaimId: string | null = null;

  if (memberId && isSupabaseAdminConfigured()) {
    const admin = createAdminClient();
    const [{ data: mData }, { data: cData }] = await Promise.all([
      admin
        .from("members")
        .select("id, first_name, experience_level, vibe_tag, avatar_color")
        .eq("id", memberId)
        .eq("studio_id", studio.id)
        .maybeSingle(),
      admin
        .from("claims")
        .select("id")
        .eq("drop_id", drop.id)
        .eq("member_id", memberId)
        .maybeSingle(),
    ]);

    safeMember = mData ?? null;
    existingClaimId = cData?.id ?? null;
  }

  const { feedMembers, viewerNote } = await getClassFeedForDrop(
    drop.id,
    safeMember?.id
  );

  const pairedBuddy = feedMembers.find((f) => f.isPairedWithViewer);
  const pairedBuddyMessages =
    safeMember && pairedBuddy
      ? await getBuddyMessagesForPair(
          drop.id,
          safeMember.id,
          pairedBuddy.memberId
        )
      : [];

  return {
    drop,
    studio,
    member: safeMember,
    existingClaimId,
    feedMembers,
    viewerNote,
    pairedBuddyMessages,
  };
}

export interface SafeBuddyProfile {
  memberId: string;
  first_name: string;
  experience_level: ExperienceLevel;
  vibe_tag: VibeTag;
  avatar_color: AvatarColor;
}

export interface ClaimConfirmationData {
  claim: ClaimRow;
  drop: DropRow;
  studio: StudioRow;
  memberId: string;
  memberFirstName: string;
  memberAvatarColor: AvatarColor;
  buddy: SafeBuddyProfile | null;
  buddyMessages: BuddyMessageView[];
  feedMembers: ClassFeedMember[];
  viewerNote: string | null;
}

export async function getClaimConfirmationData(
  claimId: string
): Promise<ClaimConfirmationData | null> {
  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const claim = db.claims.find((c) => c.id === claimId);
    if (!claim) return null;
    const drop = db.drops.find((d) => d.id === claim.drop_id);
    if (!drop) return null;
    const studio = db.studios.find((s) => s.id === drop.studio_id);
    if (!studio) return null;
    const member = db.members.find((m) => m.id === claim.member_id);
    if (!member) return null;

    let buddy: SafeBuddyProfile | null = null;
    if (claim.buddy_claim_id) {
      const buddyClaim = db.claims.find((c) => c.id === claim.buddy_claim_id);
      const buddyMember = buddyClaim
        ? db.members.find((m) => m.id === buddyClaim.member_id)
        : null;
      if (buddyMember) {
        buddy = {
          memberId: buddyMember.id,
          first_name: buddyMember.first_name,
          experience_level: buddyMember.experience_level,
          vibe_tag: buddyMember.vibe_tag,
          avatar_color: buddyMember.avatar_color ?? "eucalyptus",
        };
      }
    }

    const [{ feedMembers, viewerNote }, buddyMessages] = await Promise.all([
      getClassFeedForDrop(drop.id, member.id),
      buddy
        ? getBuddyMessagesForPair(drop.id, member.id, buddy.memberId)
        : Promise.resolve([]),
    ]);

    return {
      claim,
      drop,
      studio,
      memberId: member.id,
      memberFirstName: member.first_name,
      memberAvatarColor: member.avatar_color ?? "eucalyptus",
      buddy,
      buddyMessages,
      feedMembers,
      viewerNote,
    };
  }

  if (!isSupabaseAdminConfigured()) {
    return null;
  }

  const admin = createAdminClient();
  const { data: claim } = await admin
    .from("claims")
    .select("*")
    .eq("id", claimId)
    .maybeSingle();

  if (!claim) return null;

  const [{ data: drop }, { data: member }] = await Promise.all([
    admin.from("drops").select("*").eq("id", claim.drop_id).maybeSingle(),
    admin
      .from("members")
      .select("id, first_name, avatar_color")
      .eq("id", claim.member_id)
      .maybeSingle(),
  ]);

  if (!drop || !member) return null;

  const { data: studio } = await admin
    .from("studios")
    .select("*")
    .eq("id", drop.studio_id)
    .maybeSingle();

  if (!studio) return null;

  let buddy: SafeBuddyProfile | null = null;
  if (claim.buddy_claim_id) {
    const { data: buddyClaim } = await admin
      .from("claims")
      .select("member_id")
      .eq("id", claim.buddy_claim_id)
      .maybeSingle();

    if (buddyClaim) {
      const { data: buddyMember } = await admin
        .from("members")
        .select("id, first_name, experience_level, vibe_tag, avatar_color")
        .eq("id", buddyClaim.member_id)
        .maybeSingle();

      if (buddyMember) {
        buddy = {
          memberId: buddyMember.id,
          first_name: buddyMember.first_name,
          experience_level: buddyMember.experience_level,
          vibe_tag: buddyMember.vibe_tag,
          avatar_color: buddyMember.avatar_color ?? "eucalyptus",
        };
      }
    }
  }

  const [{ feedMembers, viewerNote }, buddyMessages] = await Promise.all([
    getClassFeedForDrop(drop.id, member.id),
    buddy
      ? getBuddyMessagesForPair(drop.id, member.id, buddy.memberId)
      : Promise.resolve([]),
  ]);

  return {
    claim,
    drop,
    studio,
    memberId: member.id,
    memberFirstName: member.first_name,
    memberAvatarColor: member.avatar_color ?? "eucalyptus",
    buddy,
    buddyMessages,
    feedMembers,
    viewerNote,
  };
}
