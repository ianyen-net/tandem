"use server";

import { revalidatePath } from "next/cache";
import {
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { demoUpsertMember } from "@/lib/demo-store";
import { formatToE164US } from "@/lib/utils/format";
import type {
  AvatarColor,
  ExperienceLevel,
  VibeTag,
} from "@/lib/types/database";

const VALID_EXPERIENCE: ExperienceLevel[] = [
  "beginner",
  "intermediate",
  "advanced",
];
const VALID_VIBES: VibeTag[] = ["quiet_focus", "friendly_chat", "push_me"];
const VALID_AVATAR_COLORS: AvatarColor[] = [
  "eucalyptus",
  "terracotta",
  "sage",
  "sand",
  "plum",
  "espresso",
];

export interface JoinBuddyListState {
  status: "idle" | "success" | "error";
  firstName?: string;
  avatarColor?: AvatarColor;
  error?: string;
}

export async function joinStudioBuddyListAction(
  _prevState: JoinBuddyListState,
  formData: FormData
): Promise<JoinBuddyListState> {
  const studioId = String(formData.get("studioId") ?? "").trim();
  const studioSlug = String(formData.get("studioSlug") ?? "").trim();
  const rawFirstName = String(formData.get("firstName") ?? "").trim();
  const rawPhone = String(formData.get("phone") ?? "").trim();
  const experienceLevel = String(
    formData.get("experienceLevel") ?? ""
  ) as ExperienceLevel;
  const vibeTag = String(formData.get("vibeTag") ?? "") as VibeTag;
  const rawAvatarColor = String(
    formData.get("avatarColor") ?? "eucalyptus"
  ) as AvatarColor;
  const avatarColor: AvatarColor = VALID_AVATAR_COLORS.includes(rawAvatarColor)
    ? rawAvatarColor
    : "eucalyptus";
  const smsOptIn = formData.get("smsOptIn") === "on";

  if (!studioId) {
    return { status: "error", error: "Invalid studio reference." };
  }

  const firstName = rawFirstName.split(/\s+/)[0]?.slice(0, 40) ?? "";
  if (firstName.length < 1) {
    return { status: "error", error: "Please enter your first name." };
  }

  const phoneE164 = formatToE164US(rawPhone);
  if (!phoneE164) {
    return {
      status: "error",
      error: "Please enter a valid 10-digit US mobile number.",
    };
  }

  if (!VALID_EXPERIENCE.includes(experienceLevel)) {
    return { status: "error", error: "Please choose your experience level." };
  }

  if (!VALID_VIBES.includes(vibeTag)) {
    return { status: "error", error: "Please choose your preferred class vibe." };
  }

  if (!smsOptIn) {
    return {
      status: "error",
      error: "Please check the SMS consent box to receive off-peak drops.",
    };
  }

  try {
    if (!isSupabaseConfigured()) {
      await demoUpsertMember({
        studio_id: studioId,
        first_name: firstName,
        phone_e164: phoneE164,
        experience_level: experienceLevel,
        vibe_tag: vibeTag,
        avatar_color: avatarColor,
        sms_opt_in: true,
      });
    } else if (isSupabaseAdminConfigured()) {
      const admin = createAdminClient();
      const { error } = await admin.from("members").upsert(
        {
          studio_id: studioId,
          first_name: firstName,
          phone_e164: phoneE164,
          experience_level: experienceLevel,
          vibe_tag: vibeTag,
          avatar_color: avatarColor,
          sms_opt_in: true,
        },
        { onConflict: "studio_id,phone_e164" }
      );
      if (error) {
        throw error;
      }
    } else {
      const supabase = await createClient();
      const { error } = await supabase.from("members").insert({
        studio_id: studioId,
        first_name: firstName,
        phone_e164: phoneE164,
        experience_level: experienceLevel,
        vibe_tag: vibeTag,
        avatar_color: avatarColor,
        sms_opt_in: true,
      });
      if (error) {
        if (error.code === "23505") {
          return { status: "success", firstName, avatarColor };
        }
        throw error;
      }
    }

    if (studioSlug) {
      revalidatePath(`/join/${studioSlug}`);
    }
    revalidatePath("/admin");

    return {
      status: "success",
      firstName,
      avatarColor,
    };
  } catch (err) {
    console.error("[joinStudioBuddyListAction]", err);
    return {
      status: "error",
      error: "Something went wrong saving your spot. Please try again.",
    };
  }
}
