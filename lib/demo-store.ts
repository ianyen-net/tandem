import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { loadPersistedState, savePersistedState } from "@/lib/cloudflare-db";
import type {
  AvatarColor,
  BuddyMessageRow,
  ClaimMode,
  ClaimRow,
  ClassConnectionRow,
  DropInterestRow,
  DropRow,
  DropStatus,
  ExperienceLevel,
  FeedCommentRow,
  FeedReactionRow,
  MemberRow,
  ReactionEmoji,
  SmsLogRow,
  StudioRow,
  VibeTag,
} from "@/lib/types/database";

export function makeBuddyPairKey(memberA: string, memberB: string): string {
  return [memberA, memberB].sort().join(":");
}

export interface DemoUser {
  id: string;
  email: string;
}

export interface DemoFriendEntry {
  id: string;
  member_id: string;
  friend_id: string;
  first_name: string;
  avatar_color: AvatarColor;
  experience_level: ExperienceLevel;
  vibe_tag: VibeTag;
  studio_name: string;
  neighborhood: string;
  class_name: string;
  class_time_label: string;
  drop_id: string | null;
  created_at: string;
}

export interface LocalDemoDatabase {
  users: DemoUser[];
  studios: StudioRow[];
  members: MemberRow[];
  drops: DropRow[];
  claims: ClaimRow[];
  drop_interests: DropInterestRow[];
  class_connections: ClassConnectionRow[];
  buddy_messages: BuddyMessageRow[];
  feed_reactions: FeedReactionRow[];
  feed_comments: FeedCommentRow[];
  friendships: DemoFriendEntry[];
  sms_logs: SmsLogRow[];
}

export const DEMO_OWNER_ID = "00000000-0000-0000-0000-000000000001";
export const DEMO_OWNER_EMAIL = "manager@aarmy.com";
export const DEMO_STUDIO_ID = "11111111-1111-4111-8111-111111111111";
export const DEMO_DROP_ID = "33333333-3333-4333-8333-333333333301";
export const DEMO_ACTIVE_MEMBER_ID = "22222222-2222-4222-8222-222222222202"; // Ian

const DB_FILE_PATH =
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
    ? path.join(os.tmpdir(), "tandem-demo-db.json")
    : path.join(process.cwd(), ".local-demo-db.json");

let memoryDbFallback: LocalDemoDatabase | null = null;

export function createInitialSeedData(): LocalDemoDatabase {
  const now = new Date().toISOString();

  return {
    users: [
      {
        id: DEMO_OWNER_ID,
        email: DEMO_OWNER_EMAIL,
      },
    ],
    studios: [
      {
        id: DEMO_STUDIO_ID,
        owner_id: DEMO_OWNER_ID,
        name: "Aarmy",
        slug: "aarmy",
        avg_dropin_price: 38,
        default_checkout_url: "https://www.aarmy.com/schedule",
        created_at: now,
      },
      {
        id: "11111111-1111-4111-8111-111111111112",
        owner_id: "00000000-0000-0000-0000-000000000002",
        name: "[solidcore]",
        slug: "solidcore-soho",
        avg_dropin_price: 42,
        default_checkout_url: "https://solidcore.co",
        created_at: now,
      },
      {
        id: "11111111-1111-4111-8111-111111111113",
        owner_id: "00000000-0000-0000-0000-000000000003",
        name: "Rumble Boxing",
        slug: "rumble-noho",
        avg_dropin_price: 36,
        default_checkout_url: "https://www.rumbleboxinggym.com",
        created_at: now,
      },
      {
        id: "11111111-1111-4111-8111-111111111114",
        owner_id: "00000000-0000-0000-0000-000000000004",
        name: "Forma Pilates",
        slug: "forma-soho",
        avg_dropin_price: 55,
        default_checkout_url: "https://formapilatesla.com",
        created_at: now,
      },
      {
        id: "11111111-1111-4111-8111-111111111115",
        owner_id: "00000000-0000-0000-0000-000000000005",
        name: "Y7 Studio",
        slug: "y7-soho",
        avg_dropin_price: 34,
        default_checkout_url: "https://www.y7-studio.com",
        created_at: now,
      },
      {
        id: "11111111-1111-4111-8111-111111111116",
        owner_id: "00000000-0000-0000-0000-000000000006",
        name: "Barry's",
        slug: "barrys-noho",
        avg_dropin_price: 40,
        default_checkout_url: "https://www.barrys.com",
        created_at: now,
      },
    ],
    members: [
      {
        id: "22222222-2222-4222-8222-222222222201",
        studio_id: DEMO_STUDIO_ID,
        first_name: "Mario",
        phone_e164: "+14155550101",
        experience_level: "intermediate",
        vibe_tag: "friendly_chat",
        avatar_color: "eucalyptus",
        sms_opt_in: true,
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      },
      {
        id: "22222222-2222-4222-8222-222222222202",
        studio_id: DEMO_STUDIO_ID,
        first_name: "Ian",
        phone_e164: "+14155550102",
        experience_level: "intermediate",
        vibe_tag: "push_me",
        avatar_color: "terracotta",
        sms_opt_in: true,
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
      },
      {
        id: "22222222-2222-4222-8222-222222222203",
        studio_id: DEMO_STUDIO_ID,
        first_name: "Jina",
        phone_e164: "+14155550103",
        experience_level: "intermediate",
        vibe_tag: "friendly_chat",
        avatar_color: "plum",
        sms_opt_in: true,
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      },
      {
        id: "22222222-2222-4222-8222-222222222204",
        studio_id: DEMO_STUDIO_ID,
        first_name: "Nick",
        phone_e164: "+14155550104",
        experience_level: "advanced",
        vibe_tag: "push_me",
        avatar_color: "espresso",
        sms_opt_in: true,
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
      },
      {
        id: "22222222-2222-4222-8222-222222222205",
        studio_id: DEMO_STUDIO_ID,
        first_name: "Jina",
        phone_e164: "+14155550105",
        experience_level: "advanced",
        vibe_tag: "push_me",
        avatar_color: "plum",
        sms_opt_in: true,
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      },
      {
        id: "22222222-2222-4222-8222-222222222212",
        studio_id: "11111111-1111-4111-8111-111111111112",
        first_name: "Ian",
        phone_e164: "+14155550102",
        experience_level: "intermediate",
        vibe_tag: "push_me",
        avatar_color: "terracotta",
        sms_opt_in: true,
        created_at: now,
      },
      {
        id: "22222222-2222-4222-8222-222222222213",
        studio_id: "11111111-1111-4111-8111-111111111113",
        first_name: "Ian",
        phone_e164: "+14155550102",
        experience_level: "intermediate",
        vibe_tag: "push_me",
        avatar_color: "terracotta",
        sms_opt_in: true,
        created_at: now,
      },
      {
        id: "22222222-2222-4222-8222-222222222214",
        studio_id: "11111111-1111-4111-8111-111111111114",
        first_name: "Ian",
        phone_e164: "+14155550102",
        experience_level: "intermediate",
        vibe_tag: "push_me",
        avatar_color: "terracotta",
        sms_opt_in: true,
        created_at: now,
      },
      {
        id: "22222222-2222-4222-8222-222222222215",
        studio_id: "11111111-1111-4111-8111-111111111115",
        first_name: "Ian",
        phone_e164: "+14155550102",
        experience_level: "intermediate",
        vibe_tag: "push_me",
        avatar_color: "terracotta",
        sms_opt_in: true,
        created_at: now,
      },
      {
        id: "22222222-2222-4222-8222-222222222216",
        studio_id: "11111111-1111-4111-8111-111111111116",
        first_name: "Ian",
        phone_e164: "+14155550102",
        experience_level: "intermediate",
        vibe_tag: "push_me",
        avatar_color: "terracotta",
        sms_opt_in: true,
        created_at: now,
      },
    ],
    drops: [
      {
        id: DEMO_DROP_ID,
        studio_id: DEMO_STUDIO_ID,
        class_name: "Cycle (NoHo)",
        instructor_name: "Coach Akin",
        starts_at: "2026-12-03T14:30:00.000Z", // Thu Dec 3 · 9:30 AM EST (crawled live from aarmy.marianatek.com)
        spots_total: 7,
        spots_claimed: 2,
        checkout_url: "https://www.aarmy.com/schedule",
        status: "active",
        created_at: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
      },
      {
        id: "33333333-3333-4333-8333-333333333307",
        studio_id: DEMO_STUDIO_ID,
        class_name: "Yoga (NoHo)",
        instructor_name: "Coach Akin",
        starts_at: "2026-12-02T21:00:00.000Z", // Wed Dec 2 · 4:00 PM EST (crawled live)
        spots_total: 12,
        spots_claimed: 4,
        checkout_url: "https://www.aarmy.com/schedule",
        status: "active",
        created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      },
      {
        id: "33333333-3333-4333-8333-333333333308",
        studio_id: DEMO_STUDIO_ID,
        class_name: "Bootcamp (NoHo)",
        instructor_name: "Coach Danielle",
        starts_at: "2026-12-02T22:00:00.000Z", // Wed Dec 2 · 5:00 PM EST (crawled live)
        spots_total: 18,
        spots_claimed: 6,
        checkout_url: "https://www.aarmy.com/schedule",
        status: "active",
        created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      },
      {
        id: "33333333-3333-4333-8333-333333333302",
        studio_id: "11111111-1111-4111-8111-111111111112",
        class_name: "Signature50: Full Body",
        instructor_name: "Coach Lauren",
        starts_at: "2026-12-03T17:15:00.000Z", // Thu Dec 3 · 12:15 PM EST
        spots_total: 5,
        spots_claimed: 2,
        checkout_url: "https://solidcore.co/ny/new-york/soho/",
        status: "active",
        created_at: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
      },
      {
        id: "33333333-3333-4333-8333-333333333303",
        studio_id: "11111111-1111-4111-8111-111111111113",
        class_name: "5V5 (45 MIN)",
        instructor_name: "Bobbie Jo",
        starts_at: "2026-12-02T21:30:00.000Z", // Wed Dec 2 · 4:30 PM EST (crawled live from members.rumbleboxinggym.com)
        spots_total: 8,
        spots_claimed: 2,
        checkout_url: "https://www.rumbleboxinggym.com/location/noho",
        status: "active",
        created_at: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
      },
      {
        id: "33333333-3333-4333-8333-333333333309",
        studio_id: "11111111-1111-4111-8111-111111111113",
        class_name: "SIGNATURE: FULL BODY (45 MIN)",
        instructor_name: "Jess Leigh",
        starts_at: "2026-12-04T17:00:00.000Z", // Fri Dec 4 · 12:00 PM EST (crawled live)
        spots_total: 10,
        spots_claimed: 3,
        checkout_url: "https://www.rumbleboxinggym.com/location/noho",
        status: "active",
        created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      },
      {
        id: "33333333-3333-4333-8333-333333333304",
        studio_id: "11111111-1111-4111-8111-111111111114",
        class_name: "Group Session in SoHo",
        instructor_name: "Shawnee Kvasnicka",
        starts_at: "2026-12-03T16:30:00.000Z", // Thu Dec 3 · 11:30 AM EST (crawled live from formapilates.marianatek.com)
        spots_total: 10,
        spots_claimed: 4,
        checkout_url: "https://formapilatesla.com",
        status: "active",
        created_at: new Date(Date.now() - 1000 * 60 * 70).toISOString(),
      },
      {
        id: "33333333-3333-4333-8333-333333333310",
        studio_id: "11111111-1111-4111-8111-111111111114",
        class_name: "Power Reformer Session SoHo",
        instructor_name: "Kyleigh Adorno",
        starts_at: "2026-12-04T16:30:00.000Z", // Fri Dec 4 · 11:30 AM EST (crawled live)
        spots_total: 10,
        spots_claimed: 2,
        checkout_url: "https://formapilatesla.com",
        status: "active",
        created_at: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
      },
      {
        id: "33333333-3333-4333-8333-333333333306",
        studio_id: "11111111-1111-4111-8111-111111111116",
        class_name: "RUN x LIFT: Chest, Back, & Abs (50 min)",
        instructor_name: "Mike E.",
        starts_at: "2026-12-02T20:10:00.000Z", // Wed Dec 2 · 3:10 PM EST (crawled live from barrysbootcamp.marianatek.com)
        spots_total: 10,
        spots_claimed: 3,
        checkout_url: "https://www.barrys.com",
        status: "active",
        created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      },
      {
        id: "33333333-3333-4333-8333-333333333311",
        studio_id: "11111111-1111-4111-8111-111111111116",
        class_name: "RUN x LIFT: Abs & Ass (50 min)",
        instructor_name: "Meech R.",
        starts_at: "2026-12-03T17:20:00.000Z", // Thu Dec 3 · 12:20 PM EST (crawled live)
        spots_total: 8,
        spots_claimed: 2,
        checkout_url: "https://www.barrys.com",
        status: "active",
        created_at: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
      },
    ],
    claims: [
      {
        id: "44444444-4444-4444-8444-444444444401",
        drop_id: DEMO_DROP_ID,
        member_id: "22222222-2222-4222-8222-222222222201", // Maya taking class & waiting for buddy
        mode: "match_buddy",
        status: "pending_match",
        buddy_claim_id: null,
        checkout_clicked_at: null,
        created_at: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
      },
      {
        id: "44444444-4444-4444-8444-444444444402",
        drop_id: DEMO_DROP_ID,
        member_id: "22222222-2222-4222-8222-222222222205", // Priya signed up & taking class
        mode: "match_buddy",
        status: "confirmed",
        buddy_claim_id: null,
        checkout_clicked_at: null,
        created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      },
    ],
    drop_interests: [
      {
        id: "55555555-5555-4555-8555-555555555501",
        drop_id: DEMO_DROP_ID,
        member_id: "22222222-2222-4222-8222-222222222201", // Maya's studio hello note
        note: "Grabbing a bike near row 2—would love to say hi before class!",
        created_at: new Date(Date.now() - 1000 * 60 * 17).toISOString(),
      },
      {
        id: "55555555-5555-4555-8555-555555555502",
        drop_id: DEMO_DROP_ID,
        member_id: "22222222-2222-4222-8222-222222222205", // Priya's studio hello note
        note: "Always down for a post-ride matcha at the café next door.",
        created_at: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
      },
      {
        id: "55555555-5555-4555-8555-555555555503",
        drop_id: DEMO_DROP_ID,
        member_id: "22222222-2222-4222-8222-222222222203", // Elena interested
        note: "First midday ride this week—happy to meet by reception!",
        created_at: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
      },
      {
        id: "55555555-5555-4555-8555-555555555504",
        drop_id: DEMO_DROP_ID,
        member_id: "22222222-2222-4222-8222-222222222204", // Jordan interested
        note: "Looking for a friendly face to grab a bike next to.",
        created_at: new Date(Date.now() - 1000 * 60 * 6).toISOString(),
      },
    ],
    class_connections: [],
    buddy_messages: [],
    feed_reactions: [
      {
        id: "66666666-6666-4666-8666-666666666601",
        drop_id: DEMO_DROP_ID,
        target_member_id: "22222222-2222-4222-8222-222222222201", // Maya's thread
        reactor_member_id: "22222222-2222-4222-8222-222222222205", // Priya reacted wave
        emoji: "wave",
        created_at: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      },
      {
        id: "66666666-6666-4666-8666-666666666602",
        drop_id: DEMO_DROP_ID,
        target_member_id: "22222222-2222-4222-8222-222222222205", // Priya's thread
        reactor_member_id: "22222222-2222-4222-8222-222222222201", // Maya reacted matcha
        emoji: "matcha",
        created_at: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
      },
    ],
    feed_comments: [
      {
        id: "77777777-7777-4777-8777-777777777701",
        drop_id: DEMO_DROP_ID,
        target_member_id: "22222222-2222-4222-8222-222222222201", // On Maya's thread
        author_member_id: "22222222-2222-4222-8222-222222222205", // Priya
        body: "See you in row 2! Coach Akin's midday playlist always hits.",
        created_at: new Date(Date.now() - 1000 * 60 * 11).toISOString(),
      },
      {
        id: "77777777-7777-4777-8777-777777777702",
        drop_id: DEMO_DROP_ID,
        target_member_id: "22222222-2222-4222-8222-222222222205", // On Priya's thread
        author_member_id: "22222222-2222-4222-8222-222222222201", // Maya
        body: "Count me in for iced matcha right after!",
        created_at: new Date(Date.now() - 1000 * 60 * 7).toISOString(),
      },
    ],
    friendships: [
      {
        id: "88888888-8888-4888-8888-888888888801",
        member_id: DEMO_ACTIVE_MEMBER_ID,
        friend_id: "22222222-2222-4222-8222-222222222201",
        first_name: "Mario",
        avatar_color: "eucalyptus",
        experience_level: "intermediate",
        vibe_tag: "friendly_chat",
        studio_name: "Aarmy",
        neighborhood: "NoHo",
        class_name: "Cycle (NoHo)",
        class_time_label: "Thu • 9:30 AM",
        drop_id: DEMO_DROP_ID,
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      },
      {
        id: "88888888-8888-4888-8888-888888888802",
        member_id: DEMO_ACTIVE_MEMBER_ID,
        friend_id: "22222222-2222-4222-8222-222222222205",
        first_name: "Jina",
        avatar_color: "plum",
        experience_level: "advanced",
        vibe_tag: "friendly_chat",
        studio_name: "[solidcore]",
        neighborhood: "SoHo",
        class_name: "Signature50: Full Body",
        class_time_label: "Thu • 12:15 PM",
        drop_id: "33333333-3333-4333-8333-333333333302",
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
      },
      {
        id: "88888888-8888-4888-8888-888888888803",
        member_id: DEMO_ACTIVE_MEMBER_ID,
        friend_id: "22222222-2222-4222-8222-222222222204",
        first_name: "Nick",
        avatar_color: "espresso",
        experience_level: "advanced",
        vibe_tag: "push_me",
        studio_name: "Rumble Boxing",
        neighborhood: "NoHo",
        class_name: "5V5 (45 MIN)",
        class_time_label: "Wed • 4:30 PM",
        drop_id: "33333333-3333-4333-8333-333333333303",
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      },
      {
        id: "88888888-8888-4888-8888-888888888804",
        member_id: DEMO_ACTIVE_MEMBER_ID,
        friend_id: "community-grace",
        first_name: "Grace",
        avatar_color: "sage",
        experience_level: "intermediate",
        vibe_tag: "friendly_chat",
        studio_name: "Forma Pilates",
        neighborhood: "SoHo",
        class_name: "Power Reformer Session SoHo",
        class_time_label: "Fri • 11:30 AM",
        drop_id: "33333333-3333-4333-8333-333333333310",
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
      },
      {
        id: "88888888-8888-4888-8888-888888888805",
        member_id: DEMO_ACTIVE_MEMBER_ID,
        friend_id: "community-christine",
        first_name: "Christine",
        avatar_color: "sand",
        experience_level: "intermediate",
        vibe_tag: "friendly_chat",
        studio_name: "Aarmy",
        neighborhood: "NoHo",
        class_name: "Yoga (NoHo)",
        class_time_label: "Wed • 4:00 PM",
        drop_id: "33333333-3333-4333-8333-333333333307",
        created_at: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
      },
      {
        id: "88888888-8888-4888-8888-888888888806",
        member_id: DEMO_ACTIVE_MEMBER_ID,
        friend_id: "community-jack",
        first_name: "Jack",
        avatar_color: "terracotta",
        experience_level: "advanced",
        vibe_tag: "push_me",
        studio_name: "Barry's",
        neighborhood: "NoHo",
        class_name: "RUN x LIFT: Abs & Ass (50 min)",
        class_time_label: "Thu • 12:20 PM",
        drop_id: "33333333-3333-4333-8333-333333333311",
        created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      },
    ],
    sms_logs: [],
  };
}

// Serialized lock to mirror Postgres row-level FOR UPDATE atomicity in local mode
let writeChain: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => T | Promise<T>): Promise<T> {
  const next = writeChain.then(fn, fn);
  writeChain = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export function readDemoDb(): LocalDemoDatabase {
  if (memoryDbFallback) {
    return memoryDbFallback;
  }
  try {
    if (!fs.existsSync(DB_FILE_PATH)) {
      const initial = memoryDbFallback ?? createInitialSeedData();
      memoryDbFallback = initial;
      try {
        fs.writeFileSync(DB_FILE_PATH, JSON.stringify(initial, null, 2), "utf8");
      } catch {
        // Read-only filesystem fallback: keep in memory
      }
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDemoDatabase>;
    const hydrated: LocalDemoDatabase = {
      users: parsed.users ?? [],
      studios: parsed.studios ?? [],
      members: (parsed.members ?? []).map((m) => ({
        ...m,
        avatar_color: m.avatar_color ?? "eucalyptus",
      })),
      drops: parsed.drops ?? [],
      claims: parsed.claims ?? [],
      drop_interests: parsed.drop_interests ?? [],
      class_connections: parsed.class_connections ?? [],
      buddy_messages: parsed.buddy_messages ?? [],
      feed_reactions: parsed.feed_reactions ?? [],
      feed_comments: parsed.feed_comments ?? [],
      friendships: parsed.friendships ?? [],
      sms_logs: parsed.sms_logs ?? [],
    };
    memoryDbFallback = hydrated;
    return hydrated;
  } catch {
    if (!memoryDbFallback) {
      memoryDbFallback = createInitialSeedData();
    }
    return memoryDbFallback;
  }
}

export async function hydrateDemoDb(): Promise<LocalDemoDatabase> {
  const remote = await loadPersistedState<Partial<LocalDemoDatabase>>("main_db");
  if (remote && (remote.members?.length || remote.drops?.length)) {
    const hydrated: LocalDemoDatabase = {
      users: remote.users ?? [],
      studios: remote.studios ?? [],
      members: (remote.members ?? []).map((m) => ({
        ...m,
        avatar_color: m.avatar_color ?? "eucalyptus",
      })),
      drops: remote.drops ?? [],
      claims: remote.claims ?? [],
      drop_interests: remote.drop_interests ?? [],
      class_connections: remote.class_connections ?? [],
      buddy_messages: remote.buddy_messages ?? [],
      feed_reactions: remote.feed_reactions ?? [],
      feed_comments: remote.feed_comments ?? [],
      friendships: remote.friendships ?? [],
      sms_logs: remote.sms_logs ?? [],
    };
    memoryDbFallback = hydrated;
    return hydrated;
  }
  const seeded = readDemoDb();
  return seeded;
}

export async function persistDemoDb(db: LocalDemoDatabase): Promise<void> {
  writeDemoDb(db);
  await savePersistedState("main_db", db);
}

export function writeDemoDb(db: LocalDemoDatabase): void {
  memoryDbFallback = db;
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Read-only filesystem fallback: keep updated state in memory
  }
}

export async function mutateDemoDb<T>(
  mutator: (db: LocalDemoDatabase) => T | Promise<T>
): Promise<T> {
  return withLock(async () => {
    await hydrateDemoDb();
    const db = readDemoDb();
    const result = await mutator(db);
    await persistDemoDb(db);
    return result;
  });
}

export async function demoUpsertUserByEmail(email: string): Promise<DemoUser> {
  const normalized = email.trim().toLowerCase();
  return mutateDemoDb((db) => {
    const existing = db.users.find((u) => u.email.toLowerCase() === normalized);
    if (existing) {
      return existing;
    }
    const created: DemoUser = {
      id: crypto.randomUUID(),
      email: normalized,
    };
    db.users.push(created);
    return created;
  });
}

export async function demoCreateStudio(input: {
  owner_id: string;
  name: string;
  slug: string;
  avg_dropin_price: number;
  default_checkout_url: string;
}): Promise<StudioRow> {
  return mutateDemoDb((db) => {
    if (db.studios.some((s) => s.slug === input.slug)) {
      throw new Error("That studio URL slug is already taken.");
    }
    const studio: StudioRow = {
      id: crypto.randomUUID(),
      owner_id: input.owner_id,
      name: input.name,
      slug: input.slug,
      avg_dropin_price: input.avg_dropin_price,
      default_checkout_url: input.default_checkout_url,
      created_at: new Date().toISOString(),
    };
    db.studios.push(studio);
    return studio;
  });
}

export async function demoUpsertMember(input: {
  studio_id: string;
  first_name: string;
  phone_e164: string;
  experience_level: ExperienceLevel;
  vibe_tag: VibeTag;
  avatar_color: AvatarColor;
  sms_opt_in: boolean;
}): Promise<MemberRow> {
  return mutateDemoDb((db) => {
    const existing = db.members.find(
      (m) =>
        m.studio_id === input.studio_id && m.phone_e164 === input.phone_e164
    );
    if (existing) {
      existing.first_name = input.first_name;
      existing.experience_level = input.experience_level;
      existing.vibe_tag = input.vibe_tag;
      existing.avatar_color = input.avatar_color;
      existing.sms_opt_in = input.sms_opt_in;
      return existing;
    }
    const member: MemberRow = {
      id: crypto.randomUUID(),
      studio_id: input.studio_id,
      first_name: input.first_name,
      phone_e164: input.phone_e164,
      experience_level: input.experience_level,
      vibe_tag: input.vibe_tag,
      avatar_color: input.avatar_color,
      sms_opt_in: input.sms_opt_in,
      created_at: new Date().toISOString(),
    };
    db.members.push(member);
    return member;
  });
}

export async function demoCreateDrop(input: {
  studio_id: string;
  class_name: string;
  instructor_name: string;
  starts_at: string;
  spots_total: number;
  checkout_url: string;
}): Promise<DropRow> {
  return mutateDemoDb((db) => {
    const drop: DropRow = {
      id: crypto.randomUUID(),
      studio_id: input.studio_id,
      class_name: input.class_name,
      instructor_name: input.instructor_name,
      starts_at: input.starts_at,
      spots_total: input.spots_total,
      spots_claimed: 0,
      checkout_url: input.checkout_url,
      status: "active",
      created_at: new Date().toISOString(),
    };
    db.drops.unshift(drop);
    return drop;
  });
}

export async function demoUpdateDropStatus(
  dropId: string,
  ownerId: string,
  status: DropStatus
): Promise<DropRow> {
  return mutateDemoDb((db) => {
    const drop = db.drops.find((d) => d.id === dropId);
    if (!drop) {
      throw new Error("Drop not found.");
    }
    const studio = db.studios.find((s) => s.id === drop.studio_id);
    if (!studio || studio.owner_id !== ownerId) {
      throw new Error("Unauthorized.");
    }
    drop.status = status;
    return drop;
  });
}

export async function demoInsertSmsLog(input: {
  studio_id: string | null;
  to_phone: string;
  body: string;
  is_dry_run: boolean;
}): Promise<SmsLogRow> {
  return mutateDemoDb((db) => {
    const row: SmsLogRow = {
      id: crypto.randomUUID(),
      studio_id: input.studio_id,
      to_phone: input.to_phone,
      body: input.body,
      is_dry_run: input.is_dry_run,
      created_at: new Date().toISOString(),
    };
    db.sms_logs.unshift(row);
    return row;
  });
}

export async function demoToggleDropInterest(input: {
  dropId: string;
  memberId: string;
  note: string | null;
  remove?: boolean;
}): Promise<{ interested: boolean }> {
  return mutateDemoDb((db) => {
    const existingIdx = db.drop_interests.findIndex(
      (i) => i.drop_id === input.dropId && i.member_id === input.memberId
    );
    if (input.remove) {
      if (existingIdx !== -1) {
        db.drop_interests.splice(existingIdx, 1);
      }
      return { interested: false };
    }
    if (existingIdx !== -1) {
      db.drop_interests[existingIdx].note = input.note;
      return { interested: true };
    }
    db.drop_interests.unshift({
      id: crypto.randomUUID(),
      drop_id: input.dropId,
      member_id: input.memberId,
      note: input.note,
      created_at: new Date().toISOString(),
    });
    return { interested: true };
  });
}

export async function demoClaimAndMatchDrop(
  dropId: string,
  memberId: string,
  mode: ClaimMode
): Promise<ClaimRow[]> {
  return mutateDemoDb((db) => {
    const spotsNeeded = mode === "bring_friend" ? 2 : 1;
    const drop = db.drops.find((d) => d.id === dropId);
    if (!drop) {
      throw new Error("DROP_NOT_FOUND");
    }

    const member = db.members.find(
      (m) => m.id === memberId && m.studio_id === drop.studio_id
    );
    if (!member) {
      throw new Error("MEMBER_NOT_FOUND");
    }

    const existing = db.claims.find(
      (c) => c.drop_id === dropId && c.member_id === memberId
    );
    if (existing) {
      throw new Error(`ALREADY_CLAIMED:${existing.id}`);
    }

    if (drop.status !== "active" || drop.spots_claimed >= drop.spots_total) {
      throw new Error("DROP_FULL_OR_INACTIVE");
    }

    if (drop.spots_total - drop.spots_claimed < spotsNeeded) {
      throw new Error("INSUFFICIENT_SPOTS");
    }

    drop.spots_claimed += spotsNeeded;
    if (drop.spots_claimed >= drop.spots_total) {
      drop.status = "filled";
    }

    // Clear caller's interest row once claimed
    db.drop_interests = db.drop_interests.filter(
      (i) => !(i.drop_id === dropId && i.member_id === memberId)
    );

    const now = new Date().toISOString();

    if (mode === "bring_friend") {
      const claim: ClaimRow = {
        id: crypto.randomUUID(),
        drop_id: dropId,
        member_id: memberId,
        mode: "bring_friend",
        status: "confirmed",
        buddy_claim_id: null,
        checkout_clicked_at: null,
        created_at: now,
      };
      db.claims.push(claim);
      return [claim];
    }

    const candidates = db.claims
      .filter(
        (c) =>
          c.drop_id === dropId &&
          c.status === "pending_match" &&
          c.member_id !== memberId
      )
      .map((c) => ({
        claim: c,
        claimMember: db.members.find((m) => m.id === c.member_id),
      }))
      .sort((a, b) => {
        const aSame =
          a.claimMember?.experience_level === member.experience_level ? 0 : 1;
        const bSame =
          b.claimMember?.experience_level === member.experience_level ? 0 : 1;
        if (aSame !== bSame) {
          return aSame - bSame;
        }
        return (
          new Date(a.claim.created_at).getTime() -
          new Date(b.claim.created_at).getTime()
        );
      });

    const waiting = candidates[0]?.claim;
    if (waiting) {
      const newClaim: ClaimRow = {
        id: crypto.randomUUID(),
        drop_id: dropId,
        member_id: memberId,
        mode: "match_buddy",
        status: "matched",
        buddy_claim_id: waiting.id,
        checkout_clicked_at: null,
        created_at: now,
      };
      waiting.status = "matched";
      waiting.buddy_claim_id = newClaim.id;
      db.claims.push(newClaim);
      return [newClaim, { ...waiting }];
    }

    const pendingClaim: ClaimRow = {
      id: crypto.randomUUID(),
      drop_id: dropId,
      member_id: memberId,
      mode: "match_buddy",
      status: "pending_match",
      buddy_claim_id: null,
      checkout_clicked_at: null,
      created_at: now,
    };
    db.claims.push(pendingClaim);
    return [pendingClaim];
  });
}

export async function demoConnectWithBuddy(
  dropId: string,
  memberId: string,
  targetMemberId: string
): Promise<ClaimRow[]> {
  return mutateDemoDb((db) => {
    if (memberId === targetMemberId) {
      throw new Error("CANNOT_CONNECT_SELF");
    }

    const drop = db.drops.find((d) => d.id === dropId);
    if (!drop) throw new Error("DROP_NOT_FOUND");

    const caller = db.members.find(
      (m) => m.id === memberId && m.studio_id === drop.studio_id
    );
    const target = db.members.find(
      (m) => m.id === targetMemberId && m.studio_id === drop.studio_id
    );
    if (!caller || !target) throw new Error("MEMBER_NOT_FOUND");

    const existingCaller = db.claims.find(
      (c) => c.drop_id === dropId && c.member_id === memberId
    );
    if (existingCaller) {
      throw new Error(`ALREADY_CLAIMED:${existingCaller.id}`);
    }

    if (drop.status !== "active" || drop.spots_claimed >= drop.spots_total) {
      throw new Error("DROP_FULL_OR_INACTIVE");
    }

    const now = new Date().toISOString();
    const targetClaim = db.claims.find(
      (c) => c.drop_id === dropId && c.member_id === targetMemberId
    );

    if (targetClaim) {
      if (targetClaim.status !== "pending_match") {
        throw new Error("BUDDY_ALREADY_PAIRED");
      }

      drop.spots_claimed += 1;
      if (drop.spots_claimed >= drop.spots_total) {
        drop.status = "filled";
      }

      const newCallerClaim: ClaimRow = {
        id: crypto.randomUUID(),
        drop_id: dropId,
        member_id: memberId,
        mode: "match_buddy",
        status: "matched",
        buddy_claim_id: targetClaim.id,
        checkout_clicked_at: null,
        created_at: now,
      };
      targetClaim.status = "matched";
      targetClaim.buddy_claim_id = newCallerClaim.id;
      db.claims.push(newCallerClaim);

      db.drop_interests = db.drop_interests.filter(
        (i) =>
          !(
            i.drop_id === dropId &&
            (i.member_id === memberId || i.member_id === targetMemberId)
          )
      );

      return [newCallerClaim, { ...targetClaim }];
    }

    // Target is in drop_interests -> reserve 2 spots so both members are paired
    if (drop.spots_total - drop.spots_claimed < 2) {
      throw new Error("INSUFFICIENT_SPOTS");
    }

    drop.spots_claimed += 2;
    if (drop.spots_claimed >= drop.spots_total) {
      drop.status = "filled";
    }

    const targetNewId = crypto.randomUUID();
    const callerNewId = crypto.randomUUID();

    const newCallerClaim: ClaimRow = {
      id: callerNewId,
      drop_id: dropId,
      member_id: memberId,
      mode: "match_buddy",
      status: "matched",
      buddy_claim_id: targetNewId,
      checkout_clicked_at: null,
      created_at: now,
    };

    const newTargetClaim: ClaimRow = {
      id: targetNewId,
      drop_id: dropId,
      member_id: targetMemberId,
      mode: "match_buddy",
      status: "matched",
      buddy_claim_id: callerNewId,
      checkout_clicked_at: null,
      created_at: now,
    };

    db.claims.push(newTargetClaim, newCallerClaim);
    db.drop_interests = db.drop_interests.filter(
      (i) =>
        !(
          i.drop_id === dropId &&
          (i.member_id === memberId || i.member_id === targetMemberId)
        )
    );

    return [newCallerClaim, newTargetClaim];
  });
}

export async function demoConnectClassmates(input: {
  dropId: string;
  fromMemberId: string;
  toMemberId: string;
}): Promise<{ alreadyConnected: boolean }> {
  return mutateDemoDb((db) => {
    const exists = db.class_connections.some(
      (c) =>
        c.drop_id === input.dropId &&
        c.from_member_id === input.fromMemberId &&
        c.to_member_id === input.toMemberId
    );
    if (exists) {
      return { alreadyConnected: true };
    }
    db.class_connections.unshift({
      id: crypto.randomUUID(),
      drop_id: input.dropId,
      from_member_id: input.fromMemberId,
      to_member_id: input.toMemberId,
      created_at: new Date().toISOString(),
    });
    return { alreadyConnected: false };
  });
}

export async function demoSendBuddyMessage(input: {
  dropId: string;
  pairKey: string;
  senderMemberId: string;
  body: string;
}): Promise<BuddyMessageRow> {
  return mutateDemoDb((db) => {
    const msg: BuddyMessageRow = {
      id: crypto.randomUUID(),
      drop_id: input.dropId,
      pair_key: input.pairKey,
      sender_member_id: input.senderMemberId,
      body: input.body,
      created_at: new Date().toISOString(),
    };
    db.buddy_messages.push(msg);
    return msg;
  });
}

export async function demoToggleFeedReaction(input: {
  dropId: string;
  targetMemberId: string;
  reactorMemberId: string;
  emoji: ReactionEmoji;
}): Promise<{ active: boolean }> {
  return mutateDemoDb((db) => {
    const idx = db.feed_reactions.findIndex(
      (r) =>
        r.drop_id === input.dropId &&
        r.target_member_id === input.targetMemberId &&
        r.reactor_member_id === input.reactorMemberId &&
        r.emoji === input.emoji
    );
    if (idx !== -1) {
      db.feed_reactions.splice(idx, 1);
      return { active: false };
    }
    db.feed_reactions.push({
      id: crypto.randomUUID(),
      drop_id: input.dropId,
      target_member_id: input.targetMemberId,
      reactor_member_id: input.reactorMemberId,
      emoji: input.emoji,
      created_at: new Date().toISOString(),
    });
    return { active: true };
  });
}

export async function demoAddFeedComment(input: {
  dropId: string;
  targetMemberId: string;
  authorMemberId: string;
  body: string;
}): Promise<FeedCommentRow> {
  return mutateDemoDb((db) => {
    const comment: FeedCommentRow = {
      id: crypto.randomUUID(),
      drop_id: input.dropId,
      target_member_id: input.targetMemberId,
      author_member_id: input.authorMemberId,
      body: input.body,
      created_at: new Date().toISOString(),
    };
    db.feed_comments.push(comment);
    return comment;
  });
}

export async function demoToggleFriend(input: {
  memberId: string;
  friendId: string;
  firstName: string;
  avatarColor: AvatarColor;
  experienceLevel: ExperienceLevel;
  vibeTag: VibeTag;
  studioName: string;
  neighborhood: string;
  className: string;
  classTimeLabel: string;
  dropId: string | null;
}): Promise<{ added: boolean }> {
  return mutateDemoDb((db) => {
    const idx = db.friendships.findIndex(
      (f) => f.member_id === input.memberId && f.friend_id === input.friendId
    );
    if (idx !== -1) {
      db.friendships.splice(idx, 1);
      return { added: false };
    }
    db.friendships.unshift({
      id: crypto.randomUUID(),
      member_id: input.memberId,
      friend_id: input.friendId,
      first_name: input.firstName,
      avatar_color: input.avatarColor,
      experience_level: input.experienceLevel,
      vibe_tag: input.vibeTag,
      studio_name: input.studioName,
      neighborhood: input.neighborhood,
      class_name: input.className,
      class_time_label: input.classTimeLabel,
      drop_id: input.dropId,
      created_at: new Date().toISOString(),
    });
    return { added: true };
  });
}

export async function demoMarkCheckoutClicked(
  claimId: string
): Promise<ClaimRow | null> {
  return mutateDemoDb((db) => {
    const claim = db.claims.find((c) => c.id === claimId);
    if (!claim) {
      return null;
    }
    claim.checkout_clicked_at = new Date().toISOString();
    return claim;
  });
}
