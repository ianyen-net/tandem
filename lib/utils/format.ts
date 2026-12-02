import type { ExperienceLevel, VibeTag } from "@/lib/types/database";

/**
 * Formats a phone input to E.164 (defaults 10-digit numbers to US +1).
 * Returns null if invalid.
 */
export function formatToE164US(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");

  if (hasPlus) {
    if (digits.length >= 10 && digits.length <= 15) {
      return `+${digits}`;
    }
    return null;
  }

  if (digits.length === 10) {
    return `+1${digits}`;
  }

  if (digits.length === 11 && digits.startsWith("1")) {
    return `+${digits}`;
  }

  return null;
}

export function formatPhoneDisplay(e164: string): string {
  const match = e164.match(/^\+1(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return `(${match[1]}) ${match[2]}-${match[3]}`;
  }
  return e164;
}

export function slugifyStudioName(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export const EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const EXPERIENCE_DESCRIPTIONS: Record<ExperienceLevel, string> = {
  beginner: "New to studio cues",
  intermediate: "Steady & familiar",
  advanced: "Love a challenge",
};

export const VIBE_LABELS: Record<VibeTag, string> = {
  quiet_focus: "Quiet Focus",
  friendly_chat: "Friendly Chat",
  push_me: "Push Me",
};

export const VIBE_DESCRIPTIONS: Record<VibeTag, string> = {
  quiet_focus: "Mindful & low-key",
  friendly_chat: "Say hi before class",
  push_me: "High-energy accountability",
};

export function formatDropDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
