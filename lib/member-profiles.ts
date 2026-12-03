import type {
  AvatarColor,
  ExperienceLevel,
  VibeTag,
} from "@/lib/types/database";

export interface PersonSocialLink {
  platform: "instagram" | "spotify" | "strava" | "tiktok";
  handle: string;
  url: string;
}

export interface VisitedStudioEntry {
  studioName: string;
  neighborhood: string;
  className: string;
  visitedLabel: string;
}

export interface TaughtClassEntry {
  studioName: string;
  className: string;
  timeLabel: string;
  neighborhood: string;
}

export interface PersonProfile {
  memberId: string;
  firstName: string;
  avatarColor: AvatarColor;
  role: "instructor" | "member";
  headline: string;
  bio: string;
  experienceLevel: ExperienceLevel;
  vibeTag: VibeTag;
  socials: PersonSocialLink[];
  lastVisitedStudios: VisitedStudioEntry[];
  lastTaughtClasses?: TaughtClassEntry[];
  defaultStudioName: string;
  defaultNeighborhood: string;
  defaultClassName: string;
  defaultClassTimeLabel: string;
}

const PROFILE_DIRECTORY: Record<string, Omit<PersonProfile, "memberId" | "avatarColor">> = {
  "coach akin": {
    firstName: "Coach Akin",
    role: "instructor",
    headline: "Co-Founder & Head Coach · Aarmy NoHo",
    bio: "Former pro tennis athlete turned cycle & bootcamp coach. Expect relentless sprints, heavy climbs, and hip-hop/house sets that push you past your comfort zone.",
    experienceLevel: "advanced",
    vibeTag: "push_me",
    socials: [
      {
        platform: "instagram",
        handle: "@akinakman",
        url: "https://instagram.com/akinakman",
      },
      {
        platform: "spotify",
        handle: "AARMY Practice Sets",
        url: "https://open.spotify.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Cycle (NoHo)",
        visitedLabel: "Today",
      },
      {
        studioName: "Barry's",
        neighborhood: "NoHo",
        className: "RUN x LIFT: Chest, Back, & Abs",
        visitedLabel: "2 days ago",
      },
    ],
    lastTaughtClasses: [
      {
        studioName: "Aarmy",
        className: "Cycle (NoHo)",
        timeLabel: "Wed • 9:30 AM",
        neighborhood: "NoHo",
      },
      {
        studioName: "Aarmy",
        className: "Bootcamp (NoHo)",
        timeLabel: "Wed • 10:30 AM",
        neighborhood: "NoHo",
      },
      {
        studioName: "Aarmy",
        className: "Yoga (NoHo)",
        timeLabel: "Tue • 4:00 PM",
        neighborhood: "NoHo",
      },
    ],
    defaultStudioName: "Aarmy",
    defaultNeighborhood: "NoHo",
    defaultClassName: "Cycle (NoHo)",
    defaultClassTimeLabel: "Thu • 9:30 AM",
  },
  "coach lauren": {
    firstName: "Coach Lauren",
    role: "instructor",
    headline: "Senior Coach · [solidcore] SoHo",
    bio: "Obsessed with slow, controlled shakes under the blue lights. Come ready for spicy oblique holds, crisp form cues, and throwbacks on the mic.",
    experienceLevel: "advanced",
    vibeTag: "push_me",
    socials: [
      {
        platform: "instagram",
        handle: "@lauren.moves.nyc",
        url: "https://instagram.com",
      },
      {
        platform: "spotify",
        handle: "Blue Lights Core Mix",
        url: "https://open.spotify.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "[solidcore]",
        neighborhood: "SoHo",
        className: "Signature50: Full Body",
        visitedLabel: "Today",
      },
      {
        studioName: "Forma Pilates",
        neighborhood: "SoHo",
        className: "Group Session in SoHo",
        visitedLabel: "3 days ago",
      },
    ],
    lastTaughtClasses: [
      {
        studioName: "[solidcore]",
        className: "Signature50: Full Body",
        timeLabel: "Wed • 12:15 PM",
        neighborhood: "SoHo",
      },
      {
        studioName: "[solidcore]",
        className: "Focus50: Core + Obliques",
        timeLabel: "Tue • 5:30 PM",
        neighborhood: "SoHo",
      },
      {
        studioName: "[solidcore]",
        className: "Starter50: Intro",
        timeLabel: "Mon • 1:30 PM",
        neighborhood: "SoHo",
      },
    ],
    defaultStudioName: "[solidcore]",
    defaultNeighborhood: "SoHo",
    defaultClassName: "Signature50: Full Body",
    defaultClassTimeLabel: "Thu • 12:15 PM",
  },
  "coach jess leigh": {
    firstName: "Coach Jess Leigh",
    role: "instructor",
    headline: "Founding Trainer · Rumble Boxing NoHo",
    bio: "10 rounds, zero ego, maximum energy. Bringing heavy-bag combinations, crisp footwork, and 2000s hip-hop remixes to 700 Broadway.",
    experienceLevel: "advanced",
    vibeTag: "push_me",
    socials: [
      {
        platform: "instagram",
        handle: "@jessleigh.boxing",
        url: "https://instagram.com",
      },
      {
        platform: "spotify",
        handle: "Round 8 Sprint Mix",
        url: "https://open.spotify.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Rumble Boxing",
        neighborhood: "NoHo",
        className: "5V5 (45 MIN)",
        visitedLabel: "Today",
      },
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Bootcamp (NoHo)",
        visitedLabel: "4 days ago",
      },
    ],
    lastTaughtClasses: [
      {
        studioName: "Rumble Boxing",
        className: "5V5 (45 MIN)",
        timeLabel: "Wed • 7:30 AM",
        neighborhood: "NoHo",
      },
      {
        studioName: "Rumble Boxing",
        className: "STRAIGHT UP BOXING (45 MIN)",
        timeLabel: "Wed • 9:00 AM",
        neighborhood: "NoHo",
      },
      {
        studioName: "Rumble Boxing",
        className: "SIGNATURE: FULL BODY (45 MIN)",
        timeLabel: "Tue • 12:00 PM",
        neighborhood: "NoHo",
      },
    ],
    defaultStudioName: "Rumble Boxing",
    defaultNeighborhood: "NoHo",
    defaultClassName: "SIGNATURE: FULL BODY (45 MIN)",
    defaultClassTimeLabel: "Fri • 12:00 PM",
  },
  mario: {
    firstName: "Mario",
    role: "member",
    headline: "NoHo Regular · Cycle & Red Room",
    bio: "Escaping midday Zooms for row-2 bikes at Aarmy and Treads #14 at Barry's. Always down to pair up for off-peak drops and post-class coffee.",
    experienceLevel: "intermediate",
    vibeTag: "friendly_chat",
    socials: [
      {
        platform: "instagram",
        handle: "@mario.moves.nyc",
        url: "https://instagram.com",
      },
      {
        platform: "strava",
        handle: "Mario C.",
        url: "https://strava.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Cycle (NoHo)",
        visitedLabel: "Yesterday",
      },
      {
        studioName: "Barry's",
        neighborhood: "NoHo",
        className: "RUN x LIFT: Abs & Ass (50 min)",
        visitedLabel: "2 days ago",
      },
      {
        studioName: "[solidcore]",
        neighborhood: "SoHo",
        className: "Signature50: Full Body",
        visitedLabel: "Last week",
      },
    ],
    defaultStudioName: "Aarmy",
    defaultNeighborhood: "NoHo",
    defaultClassName: "Cycle (NoHo)",
    defaultClassTimeLabel: "Thu • 9:30 AM",
  },
  jina: {
    firstName: "Jina",
    role: "member",
    headline: "Pilates, Reformer & Cycle · SoHo",
    bio: "Midday [solidcore] regular (always machine #6!) and Forma reformer fan. Huge believer in iced oat lattes before and after class.",
    experienceLevel: "advanced",
    vibeTag: "friendly_chat",
    socials: [
      {
        platform: "instagram",
        handle: "@jina.in.soho",
        url: "https://instagram.com",
      },
      {
        platform: "tiktok",
        handle: "@jinamoves",
        url: "https://tiktok.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "[solidcore]",
        neighborhood: "SoHo",
        className: "Signature50: Full Body",
        visitedLabel: "Today",
      },
      {
        studioName: "Forma Pilates",
        neighborhood: "SoHo",
        className: "Power Reformer Session SoHo",
        visitedLabel: "2 days ago",
      },
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Cycle (NoHo)",
        visitedLabel: "4 days ago",
      },
    ],
    defaultStudioName: "[solidcore]",
    defaultNeighborhood: "SoHo",
    defaultClassName: "Signature50: Full Body",
    defaultClassTimeLabel: "Thu • 12:15 PM",
  },
  nick: {
    firstName: "Nick",
    role: "member",
    headline: "Boxing & Conditioning · NoHo",
    bio: "Lunch-break heavy bag sessions on Broadway keep me sane. Always looking for high-energy workout buddies for Rumble and Aarmy Bootcamp.",
    experienceLevel: "advanced",
    vibeTag: "push_me",
    socials: [
      {
        platform: "instagram",
        handle: "@nick.trains.nyc",
        url: "https://instagram.com",
      },
      {
        platform: "strava",
        handle: "Nick R.",
        url: "https://strava.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Rumble Boxing",
        neighborhood: "NoHo",
        className: "5V5 (45 MIN)",
        visitedLabel: "Yesterday",
      },
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Bootcamp (NoHo)",
        visitedLabel: "3 days ago",
      },
      {
        studioName: "Barry's",
        neighborhood: "NoHo",
        className: "RUN x LIFT: Chest, Back, & Abs",
        visitedLabel: "5 days ago",
      },
    ],
    defaultStudioName: "Rumble Boxing",
    defaultNeighborhood: "NoHo",
    defaultClassName: "5V5 (45 MIN)",
    defaultClassTimeLabel: "Today • 4:30 PM",
  },
  grace: {
    firstName: "Grace",
    role: "member",
    headline: "Reformer & Matcha Regular · SoHo",
    bio: "Creative director who plans her week around 11:30 AM Forma Pilates and [solidcore] sessions. Always down to grab an iced oat latte before class!",
    experienceLevel: "intermediate",
    vibeTag: "friendly_chat",
    socials: [
      {
        platform: "instagram",
        handle: "@grace.in.soho",
        url: "https://instagram.com",
      },
      {
        platform: "tiktok",
        handle: "@gracepilates",
        url: "https://tiktok.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Forma Pilates",
        neighborhood: "SoHo",
        className: "Power Reformer Session SoHo",
        visitedLabel: "Yesterday",
      },
      {
        studioName: "[solidcore]",
        neighborhood: "SoHo",
        className: "Signature50: Full Body",
        visitedLabel: "3 days ago",
      },
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Yoga (NoHo)",
        visitedLabel: "Last week",
      },
    ],
    defaultStudioName: "Forma Pilates",
    defaultNeighborhood: "SoHo",
    defaultClassName: "Power Reformer Session SoHo",
    defaultClassTimeLabel: "Fri • 11:30 AM",
  },
  christine: {
    firstName: "Christine",
    role: "member",
    headline: "Cycle & Yoga Enthusiast · NoHo",
    bio: "Balancing long workdays with afternoon Aarmy Yoga and morning sprints. Love meeting friendly faces in the studio lobby before class starts.",
    experienceLevel: "intermediate",
    vibeTag: "friendly_chat",
    socials: [
      {
        platform: "instagram",
        handle: "@christine.nyc",
        url: "https://instagram.com",
      },
      {
        platform: "spotify",
        handle: "Christine's Studio Mix",
        url: "https://open.spotify.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Yoga (NoHo)",
        visitedLabel: "Today",
      },
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Cycle (NoHo)",
        visitedLabel: "2 days ago",
      },
      {
        studioName: "Forma Pilates",
        neighborhood: "SoHo",
        className: "Group Session in SoHo",
        visitedLabel: "5 days ago",
      },
    ],
    defaultStudioName: "Aarmy",
    defaultNeighborhood: "NoHo",
    defaultClassName: "Yoga (NoHo)",
    defaultClassTimeLabel: "Wed • 4:00 PM",
  },
  jack: {
    firstName: "Jack",
    role: "member",
    headline: "Red Room & Bootcamp · NoHo",
    bio: "Treads #14 at Barry's NoHo, Fuel Bar shake right after. Always looking for someone to push the pace on sprints and heavy rounds.",
    experienceLevel: "advanced",
    vibeTag: "push_me",
    socials: [
      {
        platform: "instagram",
        handle: "@jack.runs.nyc",
        url: "https://instagram.com",
      },
      {
        platform: "strava",
        handle: "Jack M.",
        url: "https://strava.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Barry's",
        neighborhood: "NoHo",
        className: "RUN x LIFT: Abs & Ass (50 min)",
        visitedLabel: "Today",
      },
      {
        studioName: "Rumble Boxing",
        neighborhood: "NoHo",
        className: "5V5 (45 MIN)",
        visitedLabel: "3 days ago",
      },
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Bootcamp (NoHo)",
        visitedLabel: "Last week",
      },
    ],
    defaultStudioName: "Barry's",
    defaultNeighborhood: "NoHo",
    defaultClassName: "RUN x LIFT: Abs & Ass (50 min)",
    defaultClassTimeLabel: "Thu • 12:20 PM",
  },
  maya: {
    firstName: "Maya",
    role: "member",
    headline: "SoHo Regular · Midday Cycle & Reformer",
    bio: "Product designer escaping midday Zooms for row-2 bikes and post-class iced matcha. Always down to pair up for off-peak drops.",
    experienceLevel: "intermediate",
    vibeTag: "friendly_chat",
    socials: [
      {
        platform: "instagram",
        handle: "@mayalin.nyc",
        url: "https://instagram.com",
      },
      {
        platform: "strava",
        handle: "Maya L.",
        url: "https://strava.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Cycle (NoHo)",
        visitedLabel: "Yesterday",
      },
      {
        studioName: "Forma Pilates",
        neighborhood: "SoHo",
        className: "Group Session in SoHo",
        visitedLabel: "3 days ago",
      },
      {
        studioName: "[solidcore]",
        neighborhood: "SoHo",
        className: "Signature50: Full Body",
        visitedLabel: "Last week",
      },
    ],
    defaultStudioName: "Aarmy",
    defaultNeighborhood: "NoHo",
    defaultClassName: "Cycle (NoHo)",
    defaultClassTimeLabel: "Thu • 9:30 AM",
  },
  priya: {
    firstName: "Priya",
    role: "member",
    headline: "Endurance & HIIT Enthusiast · NoHo",
    bio: "Training for my second half-marathon and mixing in Aarmy Cycle + Barry's Red Room sessions all week. Let's push the pace together!",
    experienceLevel: "advanced",
    vibeTag: "push_me",
    socials: [
      {
        platform: "instagram",
        handle: "@priya.runs.nyc",
        url: "https://instagram.com",
      },
      {
        platform: "strava",
        handle: "Priya K.",
        url: "https://strava.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Yoga (NoHo)",
        visitedLabel: "Today",
      },
      {
        studioName: "Barry's",
        neighborhood: "NoHo",
        className: "RUN x LIFT: Chest, Back, & Abs",
        visitedLabel: "2 days ago",
      },
      {
        studioName: "Rumble Boxing",
        neighborhood: "NoHo",
        className: "5V5 (45 MIN)",
        visitedLabel: "5 days ago",
      },
    ],
    defaultStudioName: "Aarmy",
    defaultNeighborhood: "NoHo",
    defaultClassName: "Yoga (NoHo)",
    defaultClassTimeLabel: "Wed • 4:00 PM",
  },
  sienna: {
    firstName: "Sienna",
    role: "member",
    headline: "Pilates & Reformer Devotee · SoHo",
    bio: "Midday [solidcore] regular (always machine #6!). Huge fan of grabbing a quick espresso tonic after class.",
    experienceLevel: "intermediate",
    vibeTag: "friendly_chat",
    socials: [
      {
        platform: "instagram",
        handle: "@siennamoves",
        url: "https://instagram.com",
      },
      {
        platform: "tiktok",
        handle: "@siennapilates",
        url: "https://tiktok.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "[solidcore]",
        neighborhood: "SoHo",
        className: "Signature50: Full Body",
        visitedLabel: "Yesterday",
      },
      {
        studioName: "Forma Pilates",
        neighborhood: "SoHo",
        className: "Power Reformer Session SoHo",
        visitedLabel: "4 days ago",
      },
    ],
    defaultStudioName: "[solidcore]",
    defaultNeighborhood: "SoHo",
    defaultClassName: "Signature50: Full Body",
    defaultClassTimeLabel: "Thu • 12:15 PM",
  },
  elena: {
    firstName: "Elena",
    role: "member",
    headline: "Mindful Mover · West Village / SoHo",
    bio: "Newer to reformer and studio classes—loving the calm, welcoming energy of afternoon sessions. Happy to say hi before class!",
    experienceLevel: "beginner",
    vibeTag: "quiet_focus",
    socials: [
      {
        platform: "instagram",
        handle: "@elena.in.nyc",
        url: "https://instagram.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Forma Pilates",
        neighborhood: "SoHo",
        className: "Power Reformer Session SoHo",
        visitedLabel: "2 days ago",
      },
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Yoga (NoHo)",
        visitedLabel: "Last week",
      },
    ],
    defaultStudioName: "Forma Pilates",
    defaultNeighborhood: "SoHo",
    defaultClassName: "Power Reformer Session SoHo",
    defaultClassTimeLabel: "Fri • 11:30 AM",
  },
  marcus: {
    firstName: "Marcus",
    role: "member",
    headline: "Boxing & Conditioning · NoHo",
    bio: "Lunch-break heavy bag sessions keep me sane. Always looking for high-energy workout buddies for Rumble and Barry's.",
    experienceLevel: "advanced",
    vibeTag: "push_me",
    socials: [
      {
        platform: "instagram",
        handle: "@marcus.trains",
        url: "https://instagram.com",
      },
      {
        platform: "strava",
        handle: "Marcus T.",
        url: "https://strava.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Rumble Boxing",
        neighborhood: "NoHo",
        className: "5V5 (45 MIN)",
        visitedLabel: "Yesterday",
      },
      {
        studioName: "Barry's",
        neighborhood: "NoHo",
        className: "RUN x LIFT: Total Body",
        visitedLabel: "3 days ago",
      },
    ],
    defaultStudioName: "Rumble Boxing",
    defaultNeighborhood: "NoHo",
    defaultClassName: "5V5 (45 MIN)",
    defaultClassTimeLabel: "Today • 4:30 PM",
  },
  camille: {
    firstName: "Camille",
    role: "member",
    headline: "Reformer & Matcha Enthusiast · SoHo",
    bio: "Creative director who schedules meetings around 11:30 AM Forma sessions. Let's grab an iced oat latte before class!",
    experienceLevel: "intermediate",
    vibeTag: "friendly_chat",
    socials: [
      {
        platform: "instagram",
        handle: "@camille.soho",
        url: "https://instagram.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Forma Pilates",
        neighborhood: "SoHo",
        className: "Power Reformer Session SoHo",
        visitedLabel: "Yesterday",
      },
      {
        studioName: "[solidcore]",
        neighborhood: "SoHo",
        className: "Signature50: Full Body",
        visitedLabel: "5 days ago",
      },
    ],
    defaultStudioName: "Forma Pilates",
    defaultNeighborhood: "SoHo",
    defaultClassName: "Power Reformer Session SoHo",
    defaultClassTimeLabel: "Fri • 11:30 AM",
  },
  devon: {
    firstName: "Devon",
    role: "member",
    headline: "Red Room Regular · NoHo",
    bio: "Treads #14 at Barry's NoHo, Fuel Bar shake right after. Down to link up for any midday HIIT or cycle drop.",
    experienceLevel: "intermediate",
    vibeTag: "push_me",
    socials: [
      {
        platform: "instagram",
        handle: "@devon.ny",
        url: "https://instagram.com",
      },
      {
        platform: "strava",
        handle: "Devon R.",
        url: "https://strava.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Barry's",
        neighborhood: "NoHo",
        className: "RUN x LIFT: Abs & Ass (50 min)",
        visitedLabel: "Today",
      },
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Bootcamp (NoHo)",
        visitedLabel: "3 days ago",
      },
    ],
    defaultStudioName: "Barry's",
    defaultNeighborhood: "NoHo",
    defaultClassName: "RUN x LIFT: Abs & Ass (50 min)",
    defaultClassTimeLabel: "Thu • 12:20 PM",
  },
  ian: {
    firstName: "Ian",
    role: "member",
    headline: "Tandem Member · New York",
    bio: "Exploring NYC's best off-peak cycle, reformer, and bootcamp classes with friends.",
    experienceLevel: "intermediate",
    vibeTag: "push_me",
    socials: [
      {
        platform: "instagram",
        handle: "@ian.tandem",
        url: "https://instagram.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: "Aarmy",
        neighborhood: "NoHo",
        className: "Cycle (NoHo)",
        visitedLabel: "2 days ago",
      },
      {
        studioName: "[solidcore]",
        neighborhood: "SoHo",
        className: "Signature50: Full Body",
        visitedLabel: "4 days ago",
      },
    ],
    defaultStudioName: "Aarmy",
    defaultNeighborhood: "NoHo",
    defaultClassName: "Cycle (NoHo)",
    defaultClassTimeLabel: "Thu • 9:30 AM",
  },
};

export function getPersonProfile(input: {
  memberId: string;
  firstName: string;
  avatarColor: AvatarColor;
  role?: "instructor" | "member";
  experienceLevel?: ExperienceLevel;
  vibeTag?: VibeTag;
  studioName?: string;
  neighborhood?: string;
  className?: string;
  classTimeLabel?: string;
}): PersonProfile {
  const key = input.firstName.trim().toLowerCase();
  const known = PROFILE_DIRECTORY[key];

  if (known) {
    return {
      ...known,
      memberId: input.memberId,
      avatarColor: input.avatarColor,
      role: input.role ?? known.role,
    };
  }

  const isInstructor =
    input.role === "instructor" || key.startsWith("coach ");
  const slugHandle = key.replace(/[^a-z0-9]/g, "") || "member";

  return {
    memberId: input.memberId,
    firstName: input.firstName,
    avatarColor: input.avatarColor,
    role: isInstructor ? "instructor" : "member",
    headline: isInstructor
      ? `Coach · ${input.studioName ?? "Aarmy"}`
      : `Tandem Member · ${input.neighborhood ?? "New York"}`,
    bio: isInstructor
      ? "Leading high-energy boutique sessions in NYC. Come say hi before class!"
      : "Always down for an off-peak studio drop and post-class coffee.",
    experienceLevel: input.experienceLevel ?? "intermediate",
    vibeTag: input.vibeTag ?? "friendly_chat",
    socials: [
      {
        platform: "instagram",
        handle: `@${slugHandle}.nyc`,
        url: "https://instagram.com",
      },
    ],
    lastVisitedStudios: [
      {
        studioName: input.studioName ?? "Aarmy",
        neighborhood: input.neighborhood ?? "NoHo",
        className: input.className ?? "Cycle (NoHo)",
        visitedLabel: "Recently",
      },
    ],
    lastTaughtClasses: isInstructor
      ? [
          {
            studioName: input.studioName ?? "Aarmy",
            className: input.className ?? "Cycle (NoHo)",
            timeLabel: input.classTimeLabel ?? "This week",
            neighborhood: input.neighborhood ?? "NoHo",
          },
        ]
      : undefined,
    defaultStudioName: input.studioName ?? "Aarmy",
    defaultNeighborhood: input.neighborhood ?? "NoHo",
    defaultClassName: input.className ?? "Cycle (NoHo)",
    defaultClassTimeLabel: input.classTimeLabel ?? "This week",
  };
}

export function getProfileSlug(name?: string | null): string {
  return (
    (name ?? "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "member"
  );
}

const DEFAULT_SLUG_COLORS: Record<string, AvatarColor> = {
  "coach-akin": "espresso",
  "coach-lauren": "plum",
  mario: "eucalyptus",
  jina: "plum",
  nick: "espresso",
  grace: "sage",
  christine: "sand",
  jack: "terracotta",
  ian: "terracotta",
};

export function getPersonProfileBySlug(
  slug: string,
  opts?: {
    memberId?: string;
    role?: "instructor" | "member";
    avatarColor?: AvatarColor;
    studioName?: string;
  }
): PersonProfile {
  const normalizedSlug = decodeURIComponent(slug).trim().toLowerCase();
  const matchedKey = Object.keys(PROFILE_DIRECTORY).find(
    (k) => getProfileSlug(k) === normalizedSlug
  );
  const displayName = matchedKey
    ? PROFILE_DIRECTORY[matchedKey].firstName
    : normalizedSlug
        .split("-")
        .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
        .join(" ");

  const avatarColor =
    opts?.avatarColor ?? DEFAULT_SLUG_COLORS[normalizedSlug] ?? "eucalyptus";

  return getPersonProfile({
    memberId: opts?.memberId || `profile-${normalizedSlug}`,
    firstName: displayName,
    avatarColor,
    role: opts?.role,
    studioName: opts?.studioName,
  });
}
