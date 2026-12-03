import type {
  AvatarColor,
  ExperienceLevel,
  ReactionEmoji,
  VibeTag,
} from "@/lib/types/database";

export type StudioCategory = "Cycle" | "Pilates" | "Boxing" | "Yoga" | "HIIT";

export interface MapStudio {
  id: string;
  name: string;
  slug: string;
  category: StudioCategory;
  neighborhood: string;
  address: string;
  /** Percentage coordinates on the boutique neighborhood map (0–100) */
  mapX: number;
  mapY: number;
  accentHex: string;
  scheduleUrl: string;
}

export const MAP_STUDIOS: MapStudio[] = [
  {
    id: "studio-aarmy",
    name: "Aarmy",
    slug: "aarmy",
    category: "Cycle",
    neighborhood: "NoHo",
    address: "636 Broadway",
    mapX: 54,
    mapY: 36,
    accentHex: "#17946F",
    scheduleUrl: "https://www.aarmy.com/schedule",
  },
  {
    id: "studio-solidcore",
    name: "[solidcore]",
    slug: "solidcore-soho",
    category: "Pilates",
    neighborhood: "SoHo",
    address: "259B Hudson St",
    mapX: 28,
    mapY: 66,
    accentHex: "#111111",
    scheduleUrl: "https://solidcore.co",
  },
  {
    id: "studio-rumble",
    name: "Rumble Boxing",
    slug: "rumble-noho",
    category: "Boxing",
    neighborhood: "NoHo",
    address: "700 Broadway",
    mapX: 46,
    mapY: 22,
    accentHex: "#9A5238",
    scheduleUrl: "https://www.rumbleboxinggym.com",
  },
  {
    id: "studio-forma",
    name: "Forma Pilates",
    slug: "forma-soho",
    category: "Pilates",
    neighborhood: "SoHo",
    address: "115 Mercer St",
    mapX: 39,
    mapY: 56,
    accentHex: "#557061",
    scheduleUrl: "https://formapilatesla.com",
  },
  {
    id: "studio-y7",
    name: "Y7 Studio",
    slug: "y7-soho",
    category: "Yoga",
    neighborhood: "SoHo",
    address: "25 Mercer St",
    mapX: 73,
    mapY: 62,
    accentHex: "#6A4C5E",
    scheduleUrl: "https://www.y7-studio.com",
  },
  {
    id: "studio-barrys",
    name: "Barry's",
    slug: "barrys-noho",
    category: "HIIT",
    neighborhood: "NoHo",
    address: "419 Lafayette St",
    mapX: 72,
    mapY: 30,
    accentHex: "#8E4A33",
    scheduleUrl: "https://www.barrys.com",
  },
];

export interface CommunityThreadComment {
  id: string;
  authorFirstName: string;
  authorAvatarColor: AvatarColor;
  body: string;
  created_at: string;
}

export interface CommunityThreadReaction {
  emoji: ReactionEmoji;
  count: number;
  reactedByViewer: boolean;
}

export interface CommunityThread {
  id: string;
  studioId: string;
  studioName: string;
  studioCategory: StudioCategory;
  neighborhood: string;
  className: string;
  classTimeLabel: string;
  authorMemberId: string;
  authorFirstName: string;
  authorAvatarColor: AvatarColor;
  authorExperience: ExperienceLevel;
  authorVibe: VibeTag;
  authorRole?: "member" | "instructor";
  threadTag?: string;
  attendance: "taking_class" | "looking_for_buddy";
  isPairedWithViewer: boolean;
  isConnectedByViewer: boolean;
  body: string;
  reactions: CommunityThreadReaction[];
  comments: CommunityThreadComment[];
  created_at: string;
}

export function createSeedCommunityThreads(): CommunityThread[] {
  return [
    {
      id: "thread-instructor-akin",
      studioId: "studio-aarmy",
      studioName: "Aarmy",
      studioCategory: "Cycle",
      neighborhood: "NoHo",
      className: "Cycle (NoHo)",
      classTimeLabel: "Thu • 9:30 AM",
      authorMemberId: "instructor-akin",
      authorFirstName: "Coach Akin",
      authorAvatarColor: "espresso",
      authorExperience: "advanced",
      authorVibe: "push_me",
      authorRole: "instructor",
      threadTag: "🎵 Song Requests",
      attendance: "taking_class",
      isPairedWithViewer: false,
      isConnectedByViewer: false,
      body: "Building the playlist now! Drop your favorite hip-hop or house track below—top-reacted song opens our final sprint.",
      reactions: [
        { emoji: "wave", count: 2, reactedByViewer: false },
        { emoji: "fire", count: 7, reactedByViewer: false },
        { emoji: "flex", count: 4, reactedByViewer: false },
        { emoji: "matcha", count: 0, reactedByViewer: false },
      ],
      comments: [
        {
          id: "c-akin-1",
          authorFirstName: "Mario",
          authorAvatarColor: "eucalyptus",
          body: "Fred again.. — Rumble for the final climb please!!",
          created_at: new Date(Date.now() - 1000 * 60 * 19).toISOString(),
        },
        {
          id: "c-akin-2",
          authorFirstName: "Jina",
          authorAvatarColor: "plum",
          body: "Seconding Fred again.. or Disclosure — Latch!",
          created_at: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
        },
      ],
      created_at: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    },
    {
      id: "thread-instructor-lauren",
      studioId: "studio-solidcore",
      studioName: "[solidcore]",
      studioCategory: "Pilates",
      neighborhood: "SoHo",
      className: "Signature50: Full Body",
      classTimeLabel: "Thu • 12:15 PM",
      authorMemberId: "instructor-lauren",
      authorFirstName: "Coach Lauren",
      authorAvatarColor: "sage",
      authorExperience: "advanced",
      authorVibe: "push_me",
      authorRole: "instructor",
      threadTag: "⚡ Core Challenge",
      attendance: "taking_class",
      isPairedWithViewer: false,
      isConnectedByViewer: false,
      body: "Who's taking on a 60-second plank-to-pike finisher with zero knees down? Reply 'IN' below so I know who to hype up in the blue lights!",
      reactions: [
        { emoji: "wave", count: 1, reactedByViewer: false },
        { emoji: "fire", count: 5, reactedByViewer: false },
        { emoji: "flex", count: 6, reactedByViewer: false },
        { emoji: "matcha", count: 0, reactedByViewer: false },
      ],
      comments: [
        {
          id: "c-lauren-1",
          authorFirstName: "Jina",
          authorAvatarColor: "plum",
          body: "IN! Praying for my obliques already haha.",
          created_at: new Date(Date.now() - 1000 * 60 * 28).toISOString(),
        },
      ],
      created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    },
    {
      id: "thread-instructor-noah",
      studioId: "studio-rumble",
      studioName: "Rumble Boxing",
      studioCategory: "Boxing",
      neighborhood: "NoHo",
      className: "SIGNATURE: FULL BODY (45 MIN)",
      classTimeLabel: "Fri • 12:00 PM",
      authorMemberId: "instructor-noah",
      authorFirstName: "Coach Jess Leigh",
      authorAvatarColor: "terracotta",
      authorExperience: "advanced",
      authorVibe: "push_me",
      authorRole: "instructor",
      threadTag: "⚡ Sprint Challenge",
      attendance: "taking_class",
      isPairedWithViewer: false,
      isConnectedByViewer: false,
      body: "We're running a 30-second all-out punch-sprint leaderboard on Round 8. Drop your walk-out hype song below!",
      reactions: [
        { emoji: "wave", count: 1, reactedByViewer: false },
        { emoji: "fire", count: 4, reactedByViewer: false },
        { emoji: "flex", count: 5, reactedByViewer: false },
        { emoji: "matcha", count: 0, reactedByViewer: false },
      ],
      comments: [],
      created_at: new Date(Date.now() - 1000 * 60 * 52).toISOString(),
    },
    {
      id: "thread-solidcore-1",
      studioId: "studio-solidcore",
      studioName: "[solidcore]",
      studioCategory: "Pilates",
      neighborhood: "SoHo",
      className: "Signature50: Full Body",
      classTimeLabel: "Thu • 12:15 PM",
      authorMemberId: "22222222-2222-4222-8222-222222222205",
      authorFirstName: "Jina",
      authorAvatarColor: "plum",
      authorExperience: "intermediate",
      authorVibe: "friendly_chat",
      attendance: "taking_class",
      isPairedWithViewer: false,
      isConnectedByViewer: false,
      body: "Booked machine #6 for the 12:15 midday burn in SoHo! Always way more fun getting through plank-to-pike with a friendly face next to me.",
      reactions: [
        { emoji: "wave", count: 3, reactedByViewer: false },
        { emoji: "fire", count: 2, reactedByViewer: false },
        { emoji: "flex", count: 1, reactedByViewer: false },
        { emoji: "matcha", count: 0, reactedByViewer: false },
      ],
      comments: [
        {
          id: "c-sc-1",
          authorFirstName: "Mario",
          authorAvatarColor: "eucalyptus",
          body: "Just grabbed machine #7! See you in the blue lights.",
          created_at: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
        },
      ],
      created_at: new Date(Date.now() - 1000 * 60 * 48).toISOString(),
    },
    {
      id: "thread-rumble-1",
      studioId: "studio-rumble",
      studioName: "Rumble Boxing",
      studioCategory: "Boxing",
      neighborhood: "NoHo",
      className: "5V5 (45 MIN)",
      classTimeLabel: "Today • 4:30 PM",
      authorMemberId: "22222222-2222-4222-8222-222222222204",
      authorFirstName: "Nick",
      authorAvatarColor: "espresso",
      authorExperience: "advanced",
      authorVibe: "push_me",
      attendance: "taking_class",
      isPairedWithViewer: false,
      isConnectedByViewer: false,
      body: "Heading to Bobbie Jo's 4:30 PM 5V5 on Broadway—5 straight rounds on bags then 5 on floor. Looking for someone who likes high-energy rounds!",
      reactions: [
        { emoji: "wave", count: 1, reactedByViewer: false },
        { emoji: "fire", count: 3, reactedByViewer: false },
        { emoji: "flex", count: 2, reactedByViewer: false },
        { emoji: "matcha", count: 0, reactedByViewer: false },
      ],
      comments: [],
      created_at: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
    },
    {
      id: "thread-forma-1",
      studioId: "studio-forma",
      studioName: "Forma Pilates",
      studioCategory: "Pilates",
      neighborhood: "SoHo",
      className: "Power Reformer Session SoHo",
      classTimeLabel: "Fri • 11:30 AM",
      authorMemberId: "community-grace",
      authorFirstName: "Grace",
      authorAvatarColor: "sage",
      authorExperience: "intermediate",
      authorVibe: "friendly_chat",
      attendance: "looking_for_buddy",
      isPairedWithViewer: false,
      isConnectedByViewer: false,
      body: "Snagged a spot in Kyleigh Adorno's 11:30 AM Power Reformer! Happy to meet 10 minutes early for an iced oat latte across the street before class.",
      reactions: [
        { emoji: "wave", count: 2, reactedByViewer: false },
        { emoji: "fire", count: 0, reactedByViewer: false },
        { emoji: "flex", count: 0, reactedByViewer: false },
        { emoji: "matcha", count: 4, reactedByViewer: false },
      ],
      comments: [
        {
          id: "c-forma-1",
          authorFirstName: "Christine",
          authorAvatarColor: "sand",
          body: "Count me in for lattes before! Grabbing a spot right now.",
          created_at: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
        },
      ],
      created_at: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    },
    {
      id: "thread-aarmy-yoga-1",
      studioId: "studio-aarmy",
      studioName: "Aarmy",
      studioCategory: "Yoga",
      neighborhood: "NoHo",
      className: "Yoga (NoHo)",
      classTimeLabel: "Wed • 4:00 PM",
      authorMemberId: "community-christine",
      authorFirstName: "Christine",
      authorAvatarColor: "sand",
      authorExperience: "intermediate",
      authorVibe: "friendly_chat",
      attendance: "taking_class",
      isPairedWithViewer: false,
      isConnectedByViewer: false,
      body: "Sneaking out for Akin's 4:00 PM Yoga flow to reset mid-week. Let me know if you're going—I'll save mats near the front!",
      reactions: [
        { emoji: "wave", count: 3, reactedByViewer: false },
        { emoji: "fire", count: 1, reactedByViewer: false },
        { emoji: "flex", count: 0, reactedByViewer: false },
        { emoji: "matcha", count: 2, reactedByViewer: false },
      ],
      comments: [],
      created_at: new Date(Date.now() - 1000 * 60 * 125).toISOString(),
    },
    {
      id: "thread-barrys-1",
      studioId: "studio-barrys",
      studioName: "Barry's",
      studioCategory: "HIIT",
      neighborhood: "NoHo",
      className: "RUN x LIFT: Abs & Ass (50 min)",
      classTimeLabel: "Thu • 12:20 PM",
      authorMemberId: "community-jack",
      authorFirstName: "Jack",
      authorAvatarColor: "terracotta",
      authorExperience: "advanced",
      authorVibe: "push_me",
      attendance: "taking_class",
      isPairedWithViewer: false,
      isConnectedByViewer: false,
      body: "Starting on Treads #14 for Meech R.'s 12:20 PM Abs & Ass in NoHo—come say hi at the Fuel Bar after if you're in this class!",
      reactions: [
        { emoji: "wave", count: 2, reactedByViewer: false },
        { emoji: "fire", count: 1, reactedByViewer: false },
        { emoji: "flex", count: 3, reactedByViewer: false },
        { emoji: "matcha", count: 1, reactedByViewer: false },
      ],
      comments: [
        {
          id: "c-barrys-1",
          authorFirstName: "Nick",
          authorAvatarColor: "espresso",
          body: "Just grabbed Treads #15! Let's run it.",
          created_at: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
        },
      ],
      created_at: new Date(Date.now() - 1000 * 60 * 145).toISOString(),
    },
  ];
}
