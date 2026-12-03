import {
  getPersonProfileBySlug,
  getProfileSlug,
} from "@/lib/member-profiles";
import { getInstructorReviews } from "@/lib/instructor-reviews";
import { getActiveViewerMember } from "@/lib/viewer-session";
import { hydrateDemoDb, readDemoDb } from "@/lib/demo-store";
import { ProfileClient } from "./profile-client";
import type { AvatarColor } from "@/lib/types/database";

export default async function StandaloneProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    memberId?: string;
    role?: string;
    color?: string;
    studio?: string;
  }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  await hydrateDemoDb();
  const viewer = await getActiveViewerMember();
  const db = readDemoDb();

  const profile = getPersonProfileBySlug(slug, {
    memberId: sp.memberId,
    role:
      sp.role === "instructor" || sp.role === "member" ? sp.role : undefined,
    avatarColor: sp.color as AvatarColor | undefined,
    studioName: sp.studio,
  });

  const normalizedSlug = getProfileSlug(profile.firstName);
  const isConnected = db.friendships.some(
    (f) =>
      f.member_id === viewer.id &&
      (f.friend_id === profile.memberId ||
        getProfileSlug(f.first_name) === normalizedSlug)
  );

  const reviewData =
    profile.role === "instructor"
      ? await getInstructorReviews(normalizedSlug)
      : { reviews: [], averageRating: 0, totalCount: 0 };

  const isSelf =
    viewer.id === profile.memberId ||
    getProfileSlug(viewer.first_name) === normalizedSlug;

  return (
    <ProfileClient
      profile={profile}
      profileSlug={normalizedSlug}
      viewerId={viewer.id}
      viewerFirstName={viewer.first_name}
      initialIsConnected={isConnected}
      isSelf={isSelf}
      initialReviews={reviewData.reviews}
      initialAverageRating={reviewData.averageRating}
    />
  );
}
