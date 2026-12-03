import "server-only";
import { cookies } from "next/headers";
import { loadPersistedState, savePersistedState } from "@/lib/cloudflare-db";
import {
  DEMO_ACTIVE_MEMBER_ID,
  DEMO_STUDIO_ID,
  readDemoDb,
  hydrateDemoDb,
  persistDemoDb,
} from "@/lib/demo-store";
import type {
  AvatarColor,
  ExperienceLevel,
  MemberRow,
  VibeTag,
} from "@/lib/types/database";
import type { CommunityThread } from "@/lib/community-directory";
import type { SyncedClassItem } from "@/components/sync-classes-sheet";

export const VIEWER_COOKIE_NAME = "tandem_member_id";

export interface NotificationSettings {
  friendClassAlerts: boolean;
  offPeakDropAlerts: boolean;
  coachReplies: boolean;
  emailConfirmations: boolean;
}

export interface StoredUserPreferences {
  lastName?: string;
  city: string;
  instagram: string;
  avatarMode: "photo" | "monogram";
  customAvatarDataUrl: string | null;
  followedStudioIds: string[];
  syncedClasses: SyncedClassItem[];
  calendarProvider: "google" | "apple" | null;
  contactsSynced: boolean;
  contactsSyncedCount: number;
  notifications: NotificationSettings;
}

const DEFAULT_PREFS: StoredUserPreferences = {
  lastName: "",
  city: "New York",
  instagram: "@ian.tandem",
  avatarMode: "photo",
  customAvatarDataUrl: null,
  followedStudioIds: ["studio-aarmy", "studio-solidcore"],
  syncedClasses: [],
  calendarProvider: null,
  contactsSynced: false,
  contactsSyncedCount: 0,
  notifications: {
    friendClassAlerts: true,
    offPeakDropAlerts: true,
    coachReplies: true,
    emailConfirmations: true,
  },
};

export async function getActiveViewerMember(): Promise<MemberRow> {
  await hydrateDemoDb();
  const cookieStore = await cookies();
  const memberId =
    cookieStore.get(VIEWER_COOKIE_NAME)?.value || DEMO_ACTIVE_MEMBER_ID;

  const db = readDemoDb();
  const existing = db.members.find((m) => m.id === memberId);
  if (existing) return existing;

  const fallback = db.members.find((m) => m.id === DEMO_ACTIVE_MEMBER_ID);
  if (fallback) return fallback;

  return {
    id: DEMO_ACTIVE_MEMBER_ID,
    studio_id: DEMO_STUDIO_ID,
    first_name: "Ian",
    phone_e164: "+14155550102",
    experience_level: "intermediate",
    vibe_tag: "push_me",
    avatar_color: "terracotta",
    sms_opt_in: true,
    created_at: new Date().toISOString(),
  };
}

export async function getViewerPreferences(
  memberId: string
): Promise<StoredUserPreferences> {
  const stored = await loadPersistedState<StoredUserPreferences>(
    `prefs:${memberId}`
  );
  if (!stored) return DEFAULT_PREFS;
  return {
    ...DEFAULT_PREFS,
    ...stored,
  };
}

export async function saveViewerPreferences(
  memberId: string,
  patch: Partial<StoredUserPreferences>
): Promise<StoredUserPreferences> {
  const current = await getViewerPreferences(memberId);
  const next: StoredUserPreferences = {
    ...current,
    ...patch,
  };
  await savePersistedState(`prefs:${memberId}`, next);
  return next;
}

export async function getPersistedCustomThreads(): Promise<CommunityThread[]> {
  const threads = await loadPersistedState<CommunityThread[]>("custom_threads");
  return threads ?? [];
}

export async function appendPersistedCustomThread(
  thread: CommunityThread
): Promise<CommunityThread[]> {
  const current = await getPersistedCustomThreads();
  const next = [thread, ...current].slice(0, 60);
  await savePersistedState("custom_threads", next);
  return next;
}

export async function upsertViewerMemberInDb(input: {
  id?: string;
  firstName: string;
  contact?: string;
  avatarColor?: AvatarColor;
  experienceLevel?: ExperienceLevel;
  vibeTag?: VibeTag;
  smsOptIn?: boolean;
}): Promise<MemberRow> {
  await hydrateDemoDb();
  const db = readDemoDb();
  const now = new Date().toISOString();
  const cleanName = input.firstName.trim() || "Ian";

  let existing = input.id
    ? db.members.find((m) => m.id === input.id)
    : undefined;

  if (!existing && input.contact) {
    const normalizedContact = input.contact.trim().toLowerCase();
    existing = db.members.find(
      (m) => m.phone_e164.toLowerCase() === normalizedContact
    );
  }

  if (existing) {
    existing.first_name = cleanName;
    if (input.avatarColor) existing.avatar_color = input.avatarColor;
    if (input.experienceLevel)
      existing.experience_level = input.experienceLevel;
    if (input.vibeTag) existing.vibe_tag = input.vibeTag;
    if (typeof input.smsOptIn === "boolean")
      existing.sms_opt_in = input.smsOptIn;
    await persistDemoDb(db);
    return existing;
  }

  const created: MemberRow = {
    id: input.id || crypto.randomUUID(),
    studio_id: DEMO_STUDIO_ID,
    first_name: cleanName,
    phone_e164: input.contact?.trim() || `+1917555${Math.floor(1000 + Math.random() * 9000)}`,
    experience_level: input.experienceLevel ?? "intermediate",
    vibe_tag: input.vibeTag ?? "friendly_chat",
    avatar_color: input.avatarColor ?? "eucalyptus",
    sms_opt_in: input.smsOptIn ?? true,
    created_at: now,
  };

  db.members.push(created);
  await persistDemoDb(db);
  return created;
}

export async function deleteViewerAccountFromDb(memberId: string): Promise<void> {
  await hydrateDemoDb();
  const db = readDemoDb();
  // Never delete the seeded default demo Ian record's base row if someone tests delete; just remove custom accounts & friendships
  if (memberId !== DEMO_ACTIVE_MEMBER_ID) {
    db.members = db.members.filter((m) => m.id !== memberId);
  }
  db.friendships = db.friendships.filter((f) => f.member_id !== memberId);
  await persistDemoDb(db);
  await savePersistedState(`prefs:${memberId}`, DEFAULT_PREFS);
}
