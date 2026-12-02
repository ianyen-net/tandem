"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  getSiteUrl,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  demoClaimAndMatchDrop,
  demoConnectClassmates,
  demoConnectWithBuddy,
  demoToggleDropInterest,
  readDemoDb,
} from "@/lib/demo-store";
import { sendStudioSms } from "@/lib/sms";
import {
  EXPERIENCE_LABELS,
  formatDropDateTime,
  formatToE164US,
  VIBE_LABELS,
} from "@/lib/utils/format";
import type { ClaimMode, ClaimRow } from "@/lib/types/database";

export interface LookupMemberState {
  status: "idle" | "not_found" | "error";
  error?: string;
}

export async function lookupMemberForDropAction(
  _prevState: LookupMemberState,
  formData: FormData
): Promise<LookupMemberState> {
  const dropId = String(formData.get("dropId") ?? "").trim();
  const studioId = String(formData.get("studioId") ?? "").trim();
  const rawPhone = String(formData.get("phone") ?? "").trim();

  const phoneE164 = formatToE164US(rawPhone);
  if (!phoneE164) {
    return {
      status: "error",
      error: "Please enter the 10-digit mobile number you used to opt in.",
    };
  }

  let foundMemberId: string | null = null;

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const member = db.members.find(
      (m) => m.studio_id === studioId && m.phone_e164 === phoneE164
    );
    foundMemberId = member?.id ?? null;
  } else if (isSupabaseAdminConfigured()) {
    const admin = createAdminClient();
    const { data: member } = await admin
      .from("members")
      .select("id")
      .eq("studio_id", studioId)
      .eq("phone_e164", phoneE164)
      .maybeSingle();
    foundMemberId = member?.id ?? null;
  } else {
    return {
      status: "error",
      error: "Server configuration missing SUPABASE_SERVICE_ROLE_KEY.",
    };
  }

  if (!foundMemberId) {
    return {
      status: "not_found",
      error:
        "We couldn't find that number on this studio's Buddy List yet. Join below in 15 seconds!",
    };
  }

  redirect(`/drop/${dropId}?m=${foundMemberId}`);
}

export interface ToggleInterestState {
  status: "idle" | "saved" | "removed" | "error";
  error?: string;
}

export async function toggleDropInterestAction(
  _prevState: ToggleInterestState,
  formData: FormData
): Promise<ToggleInterestState> {
  const dropId = String(formData.get("dropId") ?? "").trim();
  const memberId = String(formData.get("memberId") ?? "").trim();
  const intent = String(formData.get("intent") ?? "add");
  const rawNote = String(formData.get("note") ?? "").trim().slice(0, 90);
  const note = rawNote.length > 0 ? rawNote : null;

  if (!dropId || !memberId) {
    return { status: "error", error: "Missing drop or member identity." };
  }

  try {
    if (!isSupabaseConfigured()) {
      const res = await demoToggleDropInterest({
        dropId,
        memberId,
        note,
        remove: intent === "remove",
      });
      revalidatePath(`/drop/${dropId}`);
      if (formData.get("claimId")) {
        revalidatePath(`/claim/${String(formData.get("claimId"))}`);
      }
      return { status: res.interested ? "saved" : "removed" };
    }

    if (!isSupabaseAdminConfigured()) {
      return {
        status: "error",
        error: "Server configuration missing SUPABASE_SERVICE_ROLE_KEY.",
      };
    }

    const admin = createAdminClient();
    if (intent === "remove") {
      await admin
        .from("drop_interests")
        .delete()
        .eq("drop_id", dropId)
        .eq("member_id", memberId);
      revalidatePath(`/drop/${dropId}`);
      return { status: "removed" };
    }

    const { error } = await admin.from("drop_interests").upsert(
      {
        drop_id: dropId,
        member_id: memberId,
        note,
      },
      { onConflict: "drop_id,member_id" }
    );
    if (error) throw error;

    revalidatePath(`/drop/${dropId}`);
    return { status: "saved" };
  } catch (err) {
    console.error("[toggleDropInterestAction]", err);
    return {
      status: "error",
      error: "Could not update your class interest right now.",
    };
  }
}

export interface ConnectClassmateState {
  status: "idle" | "connected" | "error";
  connectedMemberId?: string;
  error?: string;
}

export async function connectClassmateAction(
  _prevState: ConnectClassmateState,
  formData: FormData
): Promise<ConnectClassmateState> {
  const dropId = String(formData.get("dropId") ?? "").trim();
  const claimId = String(formData.get("claimId") ?? "").trim();
  const fromMemberId = String(formData.get("fromMemberId") ?? "").trim();
  const toMemberId = String(formData.get("toMemberId") ?? "").trim();

  if (!dropId || !fromMemberId || !toMemberId || fromMemberId === toMemberId) {
    return { status: "error", error: "Unable to connect right now." };
  }

  try {
    let alreadyConnected = false;

    if (!isSupabaseConfigured()) {
      const res = await demoConnectClassmates({
        dropId,
        fromMemberId,
        toMemberId,
      });
      alreadyConnected = res.alreadyConnected;

      if (!alreadyConnected) {
        const db = readDemoDb();
        const drop = db.drops.find((d) => d.id === dropId);
        const studio = drop
          ? db.studios.find((s) => s.id === drop.studio_id)
          : null;
        const fromMember = db.members.find((m) => m.id === fromMemberId);
        const toMember = db.members.find((m) => m.id === toMemberId);

        if (drop && studio && fromMember && toMember) {
          await sendStudioSms({
            studioId: studio.id,
            toPhone: toMember.phone_e164,
            body: `${studio.name} Class Buddy: ${fromMember.first_name} (${EXPERIENCE_LABELS[fromMember.experience_level]} • ${VIBE_LABELS[fromMember.vibe_tag]}) wants to connect before ${drop.class_name} (${formatDropDateTime(drop.starts_at)})! Say hi by reception.`,
          });
        }
      }
    } else if (isSupabaseAdminConfigured()) {
      const admin = createAdminClient();
      const { error } = await admin.from("class_connections").upsert(
        {
          drop_id: dropId,
          from_member_id: fromMemberId,
          to_member_id: toMemberId,
        },
        { onConflict: "drop_id,from_member_id,to_member_id" }
      );
      if (error) throw error;

      const [{ data: drop }, { data: members }] = await Promise.all([
        admin.from("drops").select("*").eq("id", dropId).maybeSingle(),
        admin
          .from("members")
          .select("id, first_name, phone_e164, experience_level, vibe_tag")
          .in("id", [fromMemberId, toMemberId]),
      ]);

      if (drop && members) {
        const { data: studio } = await admin
          .from("studios")
          .select("*")
          .eq("id", drop.studio_id)
          .maybeSingle();
        const fromMember = members.find((m) => m.id === fromMemberId);
        const toMember = members.find((m) => m.id === toMemberId);
        if (studio && fromMember && toMember) {
          await sendStudioSms({
            studioId: studio.id,
            toPhone: toMember.phone_e164,
            body: `${studio.name} Class Buddy: ${fromMember.first_name} (${EXPERIENCE_LABELS[fromMember.experience_level]} • ${VIBE_LABELS[fromMember.vibe_tag]}) wants to connect before ${drop.class_name} (${formatDropDateTime(drop.starts_at)})! Say hi by reception.`,
          });
        }
      }
    }

    revalidatePath(`/drop/${dropId}`);
    if (claimId) {
      revalidatePath(`/claim/${claimId}`);
    }
    revalidatePath("/admin/sms-logs");

    return {
      status: "connected",
      connectedMemberId: toMemberId,
    };
  } catch (err) {
    console.error("[connectClassmateAction]", err);
    return {
      status: "error",
      error: "Could not send buddy connection right now.",
    };
  }
}

export interface ClaimDropState {
  status: "idle" | "error";
  error?: string;
}

export async function connectWithBuddyAction(
  _prevState: ClaimDropState,
  formData: FormData
): Promise<ClaimDropState> {
  const dropId = String(formData.get("dropId") ?? "").trim();
  const memberId = String(formData.get("memberId") ?? "").trim();
  const targetMemberId = String(formData.get("targetMemberId") ?? "").trim();

  if (!dropId || !memberId || !targetMemberId) {
    return {
      status: "error",
      error: "Please confirm your member profile before connecting with a buddy.",
    };
  }

  let claimsResult: ClaimRow[] = [];
  let redirectClaimId: string | null = null;

  try {
    if (!isSupabaseConfigured()) {
      claimsResult = await demoConnectWithBuddy(dropId, memberId, targetMemberId);
    } else {
      if (!isSupabaseAdminConfigured()) {
        return {
          status: "error",
          error:
            "SUPABASE_SERVICE_ROLE_KEY is required on the server to connect buddies.",
        };
      }
      const admin = createAdminClient();
      const { data, error } = await admin.rpc("connect_with_buddy_on_drop", {
        p_drop_id: dropId,
        p_member_id: memberId,
        p_target_member_id: targetMemberId,
      });

      if (error) {
        throw new Error(error.message);
      }
      claimsResult = data ?? [];
    }

    const primaryClaim = claimsResult[0];
    if (!primaryClaim) {
      return {
        status: "error",
        error: "Could not connect with this buddy right now. Please refresh.",
      };
    }

    redirectClaimId = primaryClaim.id;

    if (claimsResult.length >= 2) {
      const buddyClaim = claimsResult[1];
      await sendMatchedBuddyNotifications(
        dropId,
        primaryClaim,
        buddyClaim
      ).catch((smsErr) => {
        console.error("[sendMatchedBuddyNotifications]", smsErr);
      });
    }

    revalidatePath(`/drop/${dropId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/sms-logs");
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);

    if (msg.includes("ALREADY_CLAIMED:")) {
      const existingId = msg.split("ALREADY_CLAIMED:")[1]?.trim().split(/\s/)[0];
      if (existingId) {
        redirectClaimId = existingId;
      }
    } else if (msg.includes("BUDDY_ALREADY_PAIRED")) {
      revalidatePath(`/drop/${dropId}`);
      return {
        status: "error",
        error:
          "Someone just paired with that member! Choose another interested buddy below or tap Auto-Match.",
      };
    } else if (msg.includes("DROP_FULL_OR_INACTIVE")) {
      revalidatePath(`/drop/${dropId}`);
      return {
        status: "error",
        error: "This drop just filled up—we'll text you on the next one!",
      };
    } else if (msg.includes("INSUFFICIENT_SPOTS")) {
      revalidatePath(`/drop/${dropId}`);
      return {
        status: "error",
        error:
          "Only 1 spot remains—connect with a buddy who already reserved a spot or tap Auto-Match!",
      };
    } else {
      console.error("[connectWithBuddyAction]", err);
      return {
        status: "error",
        error: "Could not connect with that buddy right now. Please try again.",
      };
    }
  }

  if (redirectClaimId) {
    redirect(`/claim/${redirectClaimId}`);
  }

  return { status: "idle" };
}

export async function claimDropSpotAction(
  _prevState: ClaimDropState,
  formData: FormData
): Promise<ClaimDropState> {
  const dropId = String(formData.get("dropId") ?? "").trim();
  const memberId = String(formData.get("memberId") ?? "").trim();
  const mode = String(formData.get("mode") ?? "").trim() as ClaimMode;

  if (!dropId || !memberId) {
    return {
      status: "error",
      error: "Please confirm your mobile number before claiming a spot.",
    };
  }

  if (mode !== "bring_friend" && mode !== "match_buddy") {
    return { status: "error", error: "Invalid claim option selected." };
  }

  let claimsResult: ClaimRow[] = [];
  let redirectClaimId: string | null = null;

  try {
    if (!isSupabaseConfigured()) {
      claimsResult = await demoClaimAndMatchDrop(dropId, memberId, mode);
    } else {
      if (!isSupabaseAdminConfigured()) {
        return {
          status: "error",
          error:
            "SUPABASE_SERVICE_ROLE_KEY is required on the server to process atomic claims.",
        };
      }
      const admin = createAdminClient();
      const { data, error } = await admin.rpc("claim_and_match_drop", {
        p_drop_id: dropId,
        p_member_id: memberId,
        p_mode: mode,
      });

      if (error) {
        throw new Error(error.message);
      }
      claimsResult = data ?? [];
    }

    const primaryClaim = claimsResult[0];
    if (!primaryClaim) {
      return {
        status: "error",
        error: "Could not reserve spot. Please refresh and try again.",
      };
    }

    redirectClaimId = primaryClaim.id;

    // When claim_and_match_drop returns 2 records, notify BOTH matched buddies via SMS
    if (claimsResult.length >= 2 && primaryClaim.status === "matched") {
      const buddyClaim = claimsResult[1];
      await sendMatchedBuddyNotifications(
        dropId,
        primaryClaim,
        buddyClaim
      ).catch((smsErr) => {
        console.error("[sendMatchedBuddyNotifications]", smsErr);
      });
    }

    revalidatePath(`/drop/${dropId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/sms-logs");
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);

    if (msg.includes("ALREADY_CLAIMED:")) {
      const existingId = msg.split("ALREADY_CLAIMED:")[1]?.trim().split(/\s/)[0];
      if (existingId) {
        redirectClaimId = existingId;
      }
    } else if (msg.includes("DROP_FULL_OR_INACTIVE")) {
      revalidatePath(`/drop/${dropId}`);
      return {
        status: "error",
        error: "This drop just filled up—we'll text you on the next one!",
      };
    } else if (msg.includes("INSUFFICIENT_SPOTS")) {
      revalidatePath(`/drop/${dropId}`);
      return {
        status: "error",
        error:
          "Only 1 spot remains—tap 'Match Me with a Studio Buddy' to grab the final spot!",
      };
    } else {
      console.error("[claimDropSpotAction]", err);
      return {
        status: "error",
        error: "Could not claim this spot right now. Please try again.",
      };
    }
  }

  if (redirectClaimId) {
    redirect(`/claim/${redirectClaimId}`);
  }

  return { status: "idle" };
}

async function sendMatchedBuddyNotifications(
  dropId: string,
  claimA: ClaimRow,
  claimB: ClaimRow
) {
  const siteUrl = getSiteUrl();

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const drop = db.drops.find((d) => d.id === dropId);
    if (!drop) return;
    const studio = db.studios.find((s) => s.id === drop.studio_id);
    if (!studio) return;

    const memberA = db.members.find((m) => m.id === claimA.member_id);
    const memberB = db.members.find((m) => m.id === claimB.member_id);
    if (!memberA || !memberB) return;

    const timeStr = formatDropDateTime(drop.starts_at);

    await Promise.all([
      sendStudioSms({
        studioId: studio.id,
        toPhone: memberA.phone_e164,
        body: `You're Matched at ${studio.name}! You're paired with ${memberB.first_name} (${EXPERIENCE_LABELS[memberB.experience_level]} • ${VIBE_LABELS[memberB.vibe_tag]}) for ${drop.class_name} (${timeStr}). Complete booking: ${siteUrl}/claim/${claimA.id}`,
      }),
      sendStudioSms({
        studioId: studio.id,
        toPhone: memberB.phone_e164,
        body: `You're Matched at ${studio.name}! You're paired with ${memberA.first_name} (${EXPERIENCE_LABELS[memberA.experience_level]} • ${VIBE_LABELS[memberA.vibe_tag]}) for ${drop.class_name} (${timeStr}). Complete booking: ${siteUrl}/claim/${claimB.id}`,
      }),
    ]);
    return;
  }

  if (!isSupabaseAdminConfigured()) return;

  const admin = createAdminClient();
  const { data: drop } = await admin
    .from("drops")
    .select("*")
    .eq("id", dropId)
    .maybeSingle();
  if (!drop) return;

  const [{ data: studio }, { data: members }] = await Promise.all([
    admin.from("studios").select("*").eq("id", drop.studio_id).maybeSingle(),
    admin
      .from("members")
      .select("id, first_name, phone_e164, experience_level, vibe_tag")
      .in("id", [claimA.member_id, claimB.member_id]),
  ]);

  if (!studio || !members) return;

  const memberA = members.find((m) => m.id === claimA.member_id);
  const memberB = members.find((m) => m.id === claimB.member_id);
  if (!memberA || !memberB) return;

  const timeStr = formatDropDateTime(drop.starts_at);

  await Promise.all([
    sendStudioSms({
      studioId: studio.id,
      toPhone: memberA.phone_e164,
      body: `You're Matched at ${studio.name}! You're paired with ${memberB.first_name} (${EXPERIENCE_LABELS[memberB.experience_level]} • ${VIBE_LABELS[memberB.vibe_tag]}) for ${drop.class_name} (${timeStr}). Complete booking: ${siteUrl}/claim/${claimA.id}`,
    }),
    sendStudioSms({
      studioId: studio.id,
      toPhone: memberB.phone_e164,
      body: `You're Matched at ${studio.name}! You're paired with ${memberA.first_name} (${EXPERIENCE_LABELS[memberA.experience_level]} • ${VIBE_LABELS[memberA.vibe_tag]}) for ${drop.class_name} (${timeStr}). Complete booking: ${siteUrl}/claim/${claimB.id}`,
    }),
  ]);
}
