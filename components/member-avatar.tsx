import { Award } from "lucide-react";
import type { AvatarColor } from "@/lib/types/database";

export const AVATAR_COLOR_OPTIONS: Array<{
  id: AvatarColor;
  label: string;
  bgClass: string;
  textClass: string;
  ringClass: string;
  avatarSrc: string;
}> = [
  {
    id: "eucalyptus",
    label: "Eucalyptus",
    bgClass: "bg-[#214436]",
    textClass: "text-[#F4F9F6]",
    ringClass: "ring-[#D6E7DE]",
    avatarSrc: "/avatars/maya.jpg?v=3",
  },
  {
    id: "terracotta",
    label: "Terracotta",
    bgClass: "bg-[#9A5238]",
    textClass: "text-[#FDF7F4]",
    ringClass: "ring-[#F7E2DA]",
    avatarSrc: "/avatars/jordan.jpg?v=3",
  },
  {
    id: "sage",
    label: "Sage",
    bgClass: "bg-[#557061]",
    textClass: "text-[#F6FAF7]",
    ringClass: "ring-[#DCEAE2]",
    avatarSrc: "/avatars/elena.jpg?v=3",
  },
  {
    id: "sand",
    label: "Warm Sand",
    bgClass: "bg-[#B58B5B]",
    textClass: "text-[#FFFDF9]",
    ringClass: "ring-[#F2E6D6]",
    avatarSrc: "/avatars/sienna.jpg?v=3",
  },
  {
    id: "plum",
    label: "Fig",
    bgClass: "bg-[#6A4C5E]",
    textClass: "text-[#FCF7FA]",
    ringClass: "ring-[#EADDE5]",
    avatarSrc: "/avatars/priya.jpg?v=3",
  },
  {
    id: "espresso",
    label: "Espresso",
    bgClass: "bg-[#3E332C]",
    textClass: "text-[#FAF6F2]",
    ringClass: "ring-[#E4DDD5]",
    avatarSrc: "/avatars/akin.jpg?v=3",
  },
];

const NAMED_AVATAR_MAP: Record<string, string> = {
  ian: "/avatars/alex.jpg?v=4",
  alex: "/avatars/alex.jpg?v=4",
  mario: "/avatars/jordan.jpg?v=3",
  jina: "/avatars/maya.jpg?v=3",
  nick: "/avatars/akin.jpg?v=3",
  grace: "/avatars/elena.jpg?v=3",
  christine: "/avatars/priya.jpg?v=3",
  jack: "/avatars/jordan.jpg?v=3",
  maya: "/avatars/maya.jpg?v=3",
  elena: "/avatars/elena.jpg?v=3",
  jordan: "/avatars/jordan.jpg?v=3",
  priya: "/avatars/priya.jpg?v=3",
  sienna: "/avatars/sienna.jpg?v=3",
  "coach akin": "/avatars/akin.jpg?v=3",
  akin: "/avatars/akin.jpg?v=3",
  "coach lauren": "/avatars/lauren.jpg?v=3",
  lauren: "/avatars/lauren.jpg?v=3",
  "coach noah": "/avatars/jordan.jpg?v=3",
  noah: "/avatars/jordan.jpg?v=3",
  "coach jess leigh": "/avatars/lauren.jpg?v=3",
  "jess leigh": "/avatars/lauren.jpg?v=3",
};

export function getAvatarPalette(
  color: AvatarColor | null | undefined,
  fallbackSeed: string
) {
  const byId = AVATAR_COLOR_OPTIONS.find((opt) => opt.id === color);
  if (byId) return byId;

  let hash = 0;
  for (let i = 0; i < fallbackSeed.length; i += 1) {
    hash = (hash * 31 + fallbackSeed.charCodeAt(i)) % AVATAR_COLOR_OPTIONS.length;
  }
  return AVATAR_COLOR_OPTIONS[Math.abs(hash) % AVATAR_COLOR_OPTIONS.length];
}

export function MemberAvatar({
  firstName,
  color,
  size = "md",
  showStatusDot = false,
  isInstructor = false,
  avatarMode = "photo",
  customPhotoUrl,
}: {
  firstName: string;
  color?: AvatarColor | null;
  size?: "xs" | "sm" | "md" | "lg";
  showStatusDot?: boolean;
  isInstructor?: boolean;
  avatarMode?: "photo" | "monogram";
  customPhotoUrl?: string | null;
}) {
  const normalizedName = firstName.trim().toLowerCase();
  const palette = getAvatarPalette(color, firstName);
  const avatarSrc =
    customPhotoUrl || NAMED_AVATAR_MAP[normalizedName] || palette.avatarSrc;
  const initials = firstName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "T";

  const sizeClasses = {
    xs: "h-7 w-7 text-[10px]",
    sm: "h-9 w-9 text-xs",
    md: "h-11 w-11 text-sm",
    lg: "h-14 w-14 text-lg",
  }[size];

  const dotSizeClasses = {
    xs: "h-2 w-2",
    sm: "h-2.5 w-2.5",
    md: "h-3 w-3",
    lg: "h-3.5 w-3.5",
  }[size];

  const instructorBadgeClasses = {
    xs: "h-3.5 w-3.5",
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  }[size];

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full select-none ring-2 font-bold ${palette.bgClass} ${palette.textClass} ${palette.ringClass} ${sizeClasses}`}
    >
      {avatarMode === "monogram" && !customPhotoUrl ? (
        <span aria-label={firstName}>{initials}</span>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={avatarSrc}
          alt={firstName}
          className="h-full w-full rounded-full object-cover"
        />
      )}
      {isInstructor ? (
        <span
          title="Instructor"
          aria-label="Instructor"
          className={`absolute -bottom-0.5 -right-0.5 rounded-full bg-primary text-on-primary ring-2 ring-surface-bright inline-flex items-center justify-center ${instructorBadgeClasses}`}
        >
          <Award className="h-3 w-3" />
        </span>
      ) : (
        showStatusDot && (
          <span
            className={`absolute -bottom-0.5 -right-0.5 rounded-full bg-[#146C2E] ring-2 ring-surface-bright ${dotSizeClasses}`}
          />
        )
      )}
    </span>
  );
}
