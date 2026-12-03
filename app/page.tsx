import { ShieldCheck } from "lucide-react";
import { getDropPageData, getFriendsForMember } from "@/lib/data";
import { DEMO_DROP_ID } from "@/lib/demo-store";
import {
  getActiveViewerMember,
  getPersistedCustomThreads,
  getViewerPreferences,
} from "@/lib/viewer-session";
import {
  createSeedCommunityThreads,
  MAP_STUDIOS,
  type CommunityThread,
} from "@/lib/community-directory";
import { formatDropDateTime } from "@/lib/utils/format";
import { MemberAccountMenu } from "@/components/member-account-menu";
import { CommunityFeedClient } from "@/components/community-feed-client";
import { FloatingBottomNav } from "@/components/floating-bottom-nav";
import { PostClassSurveyPrompt } from "@/components/post-class-survey-prompt";
import { TandemMark } from "@/components/tandem-logo";
import { getPendingPostClassSurvey } from "@/lib/instructor-reviews";

export default async function ConnectHomePage() {
  const viewer = await getActiveViewerMember();
  const [dropData, friends, prefs, customThreads, pendingSurvey] =
    await Promise.all([
      getDropPageData(DEMO_DROP_ID, viewer.id),
      getFriendsForMember(viewer.id),
      getViewerPreferences(viewer.id),
      getPersistedCustomThreads(),
      getPendingPostClassSurvey(viewer.id),
    ]);

  const aarmyThreads: CommunityThread[] = (dropData?.feedMembers ?? []).map(
    (m) => ({
      id: `aarmy-${m.memberId}`,
      studioId: "studio-aarmy",
      studioName: dropData?.studio.name ?? "Aarmy",
      studioCategory: "Cycle",
      neighborhood: "NoHo",
      className: dropData?.drop.class_name ?? "Aarmy Cycle • Midday Burn",
      classTimeLabel: dropData?.drop.starts_at
        ? formatDropDateTime(dropData.drop.starts_at)
        : "Tomorrow • 1:30 PM",
      authorMemberId: m.memberId,
      authorFirstName: m.first_name,
      authorAvatarColor: m.avatar_color,
      authorExperience: m.experience_level,
      authorVibe: m.vibe_tag,
      authorRole: "member",
      attendance:
        m.attendance === "taking_class" ? "taking_class" : "looking_for_buddy",
      isPairedWithViewer: m.isPairedWithViewer,
      isConnectedByViewer: m.isConnectedByViewer,
      body:
        m.note ??
        "Signed up for this off-peak Aarmy session—would love to connect with a buddy before class!",
      reactions: m.reactions,
      comments: m.comments,
      created_at: m.created_at,
    })
  );

  // Place instructor threads at the top mixed with live Aarmy & nearby studio threads
  const seedThreads = createSeedCommunityThreads();
  const instructorThreads = seedThreads.filter(
    (t) => t.authorRole === "instructor"
  );
  const otherStudioThreads = seedThreads.filter(
    (t) => t.authorRole !== "instructor"
  );

  const initialThreads = [
    ...customThreads,
    ...instructorThreads,
    ...aarmyThreads,
    ...otherStudioThreads,
  ];

  const signUpHref = dropData?.existingClaimId
    ? `/claim/${dropData.existingClaimId}`
    : `/drop/${DEMO_DROP_ID}?m=${viewer.id}`;

  const signedUpClassNames = dropData?.existingClaimId
    ? [dropData.drop.class_name]
    : [];

  return (
    <main className="flex-1 mx-auto w-full max-w-md sm:max-w-lg px-5 pt-5 pb-28 sm:pt-8 flex flex-col justify-between gap-6">
      <div className="space-y-5">
        {/* App Top Bar: Brand (Left) + Account Avatar (Right — Studio Admin inside popover) */}
        <header className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 text-[11px] font-bold tracking-wide text-on-primary-container">
              <TandemMark className="h-3.5 w-3.5" />
              <span>Tandem</span>
            </span>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface pt-0.5">
              Home
            </h1>
          </div>

          <MemberAccountMenu
            firstName={viewer.first_name}
            avatarColor={viewer.avatar_color}
            experienceLevel={viewer.experience_level}
            vibeTag={viewer.vibe_tag}
            studioName={dropData?.studio.name ?? "Aarmy"}
            studioSlug={dropData?.studio.slug ?? "aarmy"}
            isStudioAdmin={true}
          />
        </header>

        {/* Interactive Neighborhood Studio Map + Multi-Studio & Instructor Feed */}
        <CommunityFeedClient
          studios={MAP_STUDIOS}
          initialThreads={initialThreads}
          activeDropId={DEMO_DROP_ID}
          signUpHref={signUpHref}
          viewer={viewer}
          pairedBuddyMessages={dropData?.pairedBuddyMessages ?? []}
          initialFriendIds={friends.map((f) => f.friend_id)}
          signedUpClassNames={signedUpClassNames}
          initialFollowedStudioIds={prefs.followedStudioIds}
          initialSyncedClasses={prefs.syncedClasses}
          initialCity={prefs.city}
        />
      </div>

      <footer className="flex items-center justify-center gap-2 text-xs text-on-surface-variant text-center pt-2">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
        <span>
          Privacy-first fitness community—only first name, avatar &amp; class
          vibe are shown.
        </span>
      </footer>

      <FloatingBottomNav
        active="connect"
        connectHref="/"
        signUpHref="/drops"
        friendsHref="/friends"
      />

      <PostClassSurveyPrompt survey={pendingSurvey} />
    </main>
  );
}
