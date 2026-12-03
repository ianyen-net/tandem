"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { loadPersistedState, savePersistedState } from "@/lib/cloudflare-db";
import {
  sendAccountCreatedEmail,
  sendVerificationCodeEmail,
} from "@/lib/email";
import {
  DEMO_ACTIVE_MEMBER_ID,
  demoToggleFriend,
  hydrateDemoDb,
  readDemoDb,
} from "@/lib/demo-store";
import {
  VIEWER_COOKIE_NAME,
  appendPersistedCustomThread,
  deleteViewerAccountFromDb,
  getActiveViewerMember,
  saveViewerPreferences,
  upsertViewerMemberInDb,
  type NotificationSettings,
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
  maxAge: 60 * 60 * 24 * 30,
};

interface PendingVerification {
  contact: string;
  firstName: string;
  passwordHash: string;
  smsOptIn: boolean;
  code: string;
  expiresAt: number;
}

interface StoredCredential {
  memberId: string;
  contact: string;
  passwordHash: string;
  provider: "password" | "google" | "apple";
  verified: boolean;
}

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(`tandem-v1:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function requestVerificationCodeAction(input: {
  firstName?: string;
  contact: string;
  password: string;
  smsOptIn: boolean;
}): Promise<{
  ok: boolean;
  error?: string;
  deliveredVia?: "resend" | "brevo" | "simulated";
  providerError?: string;
  previewCode?: string;
}> {
  const contact = input.contact.trim().toLowerCase();
  if (!contact)
    return { ok: false, error: "Please enter your email or phone number." };
  if (input.password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters." };
  }
  const firstName =
    input.firstName?.trim() ||
    contact.split("@")[0]?.replace(/[^a-zA-Z]/g, "") ||
    "Member";

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const passwordHash = await hashPassword(input.password);

  const pending: PendingVerification = {
    contact,
    firstName,
    passwordHash,
    smsOptIn: input.smsOptIn,
    code,
    expiresAt: Date.now() + 10 * 60 * 1000,
  };

  await savePersistedState(`verify:${contact}`, pending);

  let deliveredVia: "resend" | "brevo" | "simulated" = "simulated";
  let providerError: string | undefined;
  if (contact.includes("@")) {
    const res = await sendVerificationCodeEmail(contact, firstName, code);
    deliveredVia = res.deliveredVia;
    providerError = res.providerError;
  }

  return {
    ok: true,
    deliveredVia,
    providerError,
    previewCode: deliveredVia === "simulated" ? code : undefined,
  };
}

export async function verifyAndCreateAccountAction(input: {
  contact: string;
  code: string;
}): Promise<{
  ok: boolean;
  error?: string;
  memberId?: string;
  firstName?: string;
}> {
  const contact = input.contact.trim().toLowerCase();
  const pending = await loadPersistedState<PendingVerification>(
    `verify:${contact}`
  );

  if (!pending) {
    return { ok: false, error: "Verification session expired. Request a new code." };
  }
  if (Date.now() > pending.expiresAt) {
    return { ok: false, error: "That code expired. Request a fresh code." };
  }
  if (pending.code !== input.code.trim()) {
    return { ok: false, error: "Incorrect 6-digit code. Please try again." };
  }

  const member = await upsertViewerMemberInDb({
    firstName: pending.firstName,
    contact: pending.contact,
    smsOptIn: pending.smsOptIn,
  });

  const cred: StoredCredential = {
    memberId: member.id,
    contact: pending.contact,
    passwordHash: pending.passwordHash,
    provider: "password",
    verified: true,
  };
  await savePersistedState(`cred:${pending.contact}`, cred);

  if (pending.contact.includes("@")) {
    await sendAccountCreatedEmail(pending.contact, member.first_name);
  }

  const cookieStore = await cookies();
  cookieStore.set(VIEWER_COOKIE_NAME, member.id, COOKIE_OPTS);

  revalidatePath("/");
  revalidatePath("/friends");
  revalidatePath("/drops");
  revalidatePath("/settings");

  return { ok: true, memberId: member.id, firstName: member.first_name };
}

export async function oauthSignInAction(input: {
  provider: "google" | "apple";
  email?: string;
  firstName?: string;
}): Promise<{ ok: boolean; isNewAccount: boolean; firstName: string }> {
  const email = (
    input.email?.trim() ||
    (input.provider === "google" ? "ian@gmail.com" : "ian@icloud.com")
  ).toLowerCase();
  const firstName = input.firstName?.trim() || "Ian";

  const existingCred = await loadPersistedState<StoredCredential>(`cred:${email}`);
  const member = await upsertViewerMemberInDb({
    id: existingCred?.memberId,
    firstName,
    contact: email,
    smsOptIn: true,
  });

  const isNewAccount = !existingCred;
  if (isNewAccount) {
    await savePersistedState<StoredCredential>(`cred:${email}`, {
      memberId: member.id,
      contact: email,
      passwordHash: "",
      provider: input.provider,
      verified: true,
    });
    await sendAccountCreatedEmail(email, member.first_name);
  }

  const cookieStore = await cookies();
  cookieStore.set(VIEWER_COOKIE_NAME, member.id, COOKIE_OPTS);

  revalidatePath("/");
  revalidatePath("/friends");
  revalidatePath("/drops");
  revalidatePath("/settings");

  return { ok: true, isNewAccount, firstName: member.first_name };
}

export async function signInMemberAction(input: {
  contact?: string;
  password?: string;
  useDemoIan?: boolean;
}): Promise<{ ok: boolean; error?: string; memberId?: string }> {
  await hydrateDemoDb();
  const cookieStore = await cookies();

  if (input.useDemoIan) {
    cookieStore.set(VIEWER_COOKIE_NAME, DEMO_ACTIVE_MEMBER_ID, COOKIE_OPTS);
    revalidatePath("/");
    return { ok: true, memberId: DEMO_ACTIVE_MEMBER_ID };
  }

  const query = (input.contact ?? "").trim().toLowerCase();
  if (!query) {
    return { ok: false, error: "Please enter your email or phone number." };
  }

  const cred = await loadPersistedState<StoredCredential>(`cred:${query}`);
  if (cred && cred.provider === "password") {
    if (!input.password) {
      return { ok: false, error: "Please enter your password." };
    }
    const candidateHash = await hashPassword(input.password);
    if (candidateHash !== cred.passwordHash) {
      return { ok: false, error: "Incorrect password. Please try again." };
    }
    cookieStore.set(VIEWER_COOKIE_NAME, cred.memberId, COOKIE_OPTS);
    revalidatePath("/");
    revalidatePath("/friends");
    revalidatePath("/drops");
    return { ok: true, memberId: cred.memberId };
  }

  const db = readDemoDb();
  const matched =
    db.members.find(
      (m) =>
        m.phone_e164.toLowerCase() === query ||
        m.first_name.toLowerCase() === query
    ) ??
    (query.includes("ian")
      ? db.members.find((m) => m.id === DEMO_ACTIVE_MEMBER_ID)
      : undefined);

  if (!matched) {
    return {
      ok: false,
      error: "No account found for that email/phone. Create an account first!",
    };
  }

  cookieStore.set(VIEWER_COOKIE_NAME, matched.id, COOKIE_OPTS);
  revalidatePath("/");
  revalidatePath("/friends");
  revalidatePath("/drops");

  return { ok: true, memberId: matched.id };
}

export async function signOutMemberAction() {
  const cookieStore = await cookies();
  cookieStore.delete(VIEWER_COOKIE_NAME);
  cookieStore.delete("demo_manager_email");
  revalidatePath("/");
  redirect("/signup");
}

export async function deleteAccountAction() {
  const viewer = await getActiveViewerMember();
  await deleteViewerAccountFromDb(viewer.id);
  const cookieStore = await cookies();
  cookieStore.delete(VIEWER_COOKIE_NAME);
  cookieStore.delete("demo_manager_email");
  revalidatePath("/");
  redirect("/signup");
}

export async function completeOnboardingAction(input: {
  firstName: string;
  lastName?: string;
  city: string;
  instagram: string;
  avatarColor: AvatarColor;
  avatarMode: "photo" | "monogram";
  customAvatarDataUrl: string | null;
  selectedStudioIds: string[];
  experience: ExperienceLevel;
  vibe: VibeTag;
  calendarSynced: "google" | "apple" | null;
  contactsSynced: boolean;
  contactsSyncedCount: number;
  notifications?: NotificationSettings;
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
    lastName: input.lastName?.trim() || "",
    city: input.city,
    instagram: input.instagram,
    avatarMode: input.avatarMode,
    customAvatarDataUrl: input.customAvatarDataUrl,
    followedStudioIds: input.selectedStudioIds,
    calendarProvider: input.calendarSynced,
    contactsSynced: input.contactsSynced,
    contactsSyncedCount: input.contactsSyncedCount,
    ...(input.notifications ? { notifications: input.notifications } : {}),
  });

  const db = readDemoDb();
  const existingFriendIds = new Set(
    db.friendships
      .filter((f) => f.member_id === updated.id)
      .map((f) => f.friend_id)
  );

  for (const friend of input.addedFriends) {
    if (!existingFriendIds.has(friend.id)) {
      await demoToggleFriend({
        memberId: updated.id,
        friendId: friend.id,
        firstName: friend.firstName,
        avatarColor: friend.avatarColor,
        experienceLevel: "intermediate",
        vibeTag: "friendly_chat",
        studioName: friend.studioName,
        neighborhood: input.city === "Seattle" ? "South Lake Union" : "NoHo",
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
  revalidatePath("/settings");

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
  revalidatePath("/settings");
  return { ok: true };
}

export async function saveFollowedStudiosAction(followedStudioIds: string[]) {
  const viewer = await getActiveViewerMember();
  await saveViewerPreferences(viewer.id, { followedStudioIds });
  revalidatePath("/");
  return { ok: true };
}

export async function updateSettingsAction(input: {
  notifications?: NotificationSettings;
  contactsSynced?: boolean;
  contactsSyncedCount?: number;
  clearCalendar?: boolean;
}) {
  const viewer = await getActiveViewerMember();
  await saveViewerPreferences(viewer.id, {
    ...(input.notifications ? { notifications: input.notifications } : {}),
    ...(typeof input.contactsSynced === "boolean"
      ? {
          contactsSynced: input.contactsSynced,
          contactsSyncedCount: input.contactsSyncedCount ?? 0,
        }
      : {}),
    ...(input.clearCalendar
      ? { syncedClasses: [], calendarProvider: null }
      : {}),
  });
  revalidatePath("/");
  revalidatePath("/settings");
  return { ok: true };
}
