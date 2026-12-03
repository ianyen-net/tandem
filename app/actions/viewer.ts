"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  DEMO_ACTIVE_MEMBER_ID,
  hydrateDemoDb,
  readDemoDb,
  toggleLocalFriend,
} from "@/lib/demo-store";
import {
  VIEWER_COOKIE_NAME,
  appendPersistedCustomThread,
  getActiveViewerMember,
  saveViewerPreferences,
  upsertViewerMemberInDb,
} from "@/lib/viewer-session";
import type {
  AvatarColor,
  ExperienceLevel,
  VibeTag,
} from "@/lib/types/database";
import type { CommunityThread } from "@/lib/community-directory";
import type { SyncedClassItem } from "@/components/sync-classes-sheet";

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 30, // 30 days
};

export async function signUpMemberAction(input: {
  firstName: string;
  contact: string;
  smsOptIn: boolean;
}) {
  const member = await upsertViewerMemberInDb({
    firstName: input.firstName,
    contact: input.contact,
    smsOptIn: input.smsOptIn,
  });

  const cookieStore = await cookies();
  cookieStore.set(VIEWER_COOKIE_NAME, member.id, COOKIE_OPTS);

  revalidatePath("/");
  revalidatePath("/friends");
  revalidatePath("/drops");

  return { ok: true, memberId: member.id, firstName: member.first_name };
}

export async function signInMemberAction(input: {
  contact?: string;
  useDemoIan?: boolean;
}) {
  await hydrateDemoDb();
  const cookieStore = await cookies();

  if (input.useDemoIan) {
    cookieStore.set(VIEWER_COOKIE_NAME, DEMO_ACTIVE_MEMBER_ID, COOKIE_OPTS);
    revalidatePath("/");
    return { ok: true, memberId: DEMO_ACTIVE_MEMBER_ID };
  }

  const db = readDemoDb();
  const query = (input.contact ?? "").trim().toLowerCase();

  // Match by phone/email or first name; otherwise create a returning member session
  const matched =
    db.members.find(
      (m) =>
        m.phone_e164.toLowerCase() === query ||
        m.first_name.toLowerCase() === query
    ) ??
    (query.includes("ian")
      ? db.members.find((m) => m.id === DEMO_ACTIVE_MEMBER_ID)
      : undefined);

  const member =
    matched ??
    (await upsertViewerMemberInDb({
      firstName: query.split("@")[0]?.replace(/[^a-zA-Z]/g, "") || "Member",
      contact: input.contact,
    }));

  cookieStore.set(VIEWER_COOKIE_NAME, member.id, COOKIE_OPTS);
  revalidatePath("/");
  revalidatePath("/friends");
  revalidatePath("/drops");

  return { ok: true, memberId: member.id };
}

export async function signOutMemberAction() {
  const cookieStore = await cookies();
  cookieStore.delete(VIEWER_COOKIE_NAME);
  cookieStore.delete("demo_manager_email");
  revalidatePath("/");
  redirect("/signed-out");
}

export async function completeOnboardingAction(input: {
  firstName: string;
  city: string;
  instagram: string;
  avatarColor: AvatarColor;
  selectedStudioIds: string[];
  experience: ExperienceLevel;
  vibe: VibeTag;
  calendarSynced: "google" | "apple" | null;
  addedFriends: Array<{
    id: string;
    firstName: string;
    avatarColor: AvatarColor;
    studioName: string;
    className: string;
    classTimeLabel: string;
  }>;
}) {
  const viewer = await getActiveViewerMember();

  const updated = await upsertViewerMemberInDb({
    id: viewer.id,
    firstName: input.firstName,
    avatarColor: input.avatarColor,
    experienceLevel: input.experience,
    vibeTag: input.vibe,
  });

  await saveViewerPreferences(updated.id, {
    city: input.city,
    instagram: input.instagram,
    followedStudioIds: input.selectedStudioIds,
    calendarProvider: input.calendarSynced,
  });

  // Ensure selected onboarding friends are connected in persistent DB
  const db = readDemoDb();
  const existingFriendIds = new Set(
    db.friendships
      .filter((f) => f.member_id === updated.id)
      .map((f) => f.friend_id)
  );

  for (const friend of input.addedFriends) {
    if (!existingFriendIds.has(friend.id)) {
      await toggleLocalFriend({
        memberId: updated.id,
        friendId: friend.id,
        firstName: friend.firstName,
        avatarColor: friend.avatarColor,
        experienceLevel: "intermediate",
        vibeTag: "friendly_chat",
        studioName: friend.studioName,
        neighborhood: "NoHo",
        className: friend.className,
        classTimeLabel: friend.classTimeLabel,
        dropId: null,
      });
    }
  }

  const cookieStore = await cookies();
  cookieStore.set(VIEWER_COOKIE_NAME, updated.id, COOKIE_OPTS);

  revalidatePath("/");
  revalidatePath("/friends");
  revalidatePath("/drops");

  return { ok: true, memberId: updated.id };
}

export async function createCommunityThreadAction(thread: CommunityThread) {
  await appendPersistedCustomThread(thread);
  revalidatePath("/");
  return { ok: true };
}

export async function saveSyncedClassesAction(
  syncedClasses: SyncedClassItem[]
) {
  const viewer = await getActiveViewerMember();
  await saveViewerPreferences(viewer.id, { syncedClasses });
  revalidatePath("/");
  return { ok: true };
}

export async function saveFollowedStudiosAction(followedStudioIds: string[]) {
  const viewer = await getActiveViewerMember();
  await saveViewerPreferences(viewer.id, { followedStudioIds });
  revalidatePath("/");
  return { ok: true };
}
