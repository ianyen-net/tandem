"use server";

import { revalidatePath } from "next/cache";
import {
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  demoAddFeedComment,
  demoSendBuddyMessage,
  demoToggleFeedReaction,
  demoToggleFriend,
  makeBuddyPairKey,
} from "@/lib/demo-store";
import type {
  AvatarColor,
  ExperienceLevel,
  ReactionEmoji,
  VibeTag,
} from "@/lib/types/database";

const VALID_EMOJIS: ReactionEmoji[] = ["wave", "fire", "flex", "matcha"];

export async function sendBuddyMessageAction(input: {
  dropId: string;
  claimId?: string | null;
  senderMemberId: string;
  buddyMemberId: string;
  body: string;
}): Promise<{
  ok: boolean;
  message?: {
    id: string;
    senderMemberId: string;
    body: string;
    created_at: string;
  };
  error?: string;
}> {
  const body = input.body.trim().slice(0, 500);
  if (!body) {
    return { ok: false, error: "Please write a message first." };
  }

  const pairKey = makeBuddyPairKey(input.senderMemberId, input.buddyMemberId);

  try {
    if (!isSupabaseConfigured()) {
      const saved = await demoSendBuddyMessage({
        dropId: input.dropId,
        pairKey,
        senderMemberId: input.senderMemberId,
        body,
      });
      revalidatePath(`/drop/${input.dropId}`);
      if (input.claimId) {
        revalidatePath(`/claim/${input.claimId}`);
      }
      return {
        ok: true,
        message: {
          id: saved.id,
          senderMemberId: saved.sender_member_id,
          body: saved.body,
          created_at: saved.created_at,
        },
      };
    }

    if (!isSupabaseAdminConfigured()) {
      return {
        ok: false,
        error: "Server configuration missing SUPABASE_SERVICE_ROLE_KEY.",
      };
    }

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("buddy_messages")
      .insert({
        drop_id: input.dropId,
        pair_key: pairKey,
        sender_member_id: input.senderMemberId,
        body,
      })
      .select("id, sender_member_id, body, created_at")
      .single();

    if (error || !data) {
      throw error ?? new Error("Failed to send buddy message");
    }

    revalidatePath(`/drop/${input.dropId}`);
    if (input.claimId) {
      revalidatePath(`/claim/${input.claimId}`);
    }

    return {
      ok: true,
      message: {
        id: data.id,
        senderMemberId: data.sender_member_id,
        body: data.body,
        created_at: data.created_at,
      },
    };
  } catch (err) {
    console.error("[sendBuddyMessageAction]", err);
    return { ok: false, error: "Could not send message right now." };
  }
}

export async function toggleFeedReactionAction(input: {
  dropId: string;
  claimId?: string | null;
  targetMemberId: string;
  reactorMemberId: string;
  emoji: ReactionEmoji;
}): Promise<{ ok: boolean; active?: boolean }> {
  if (!VALID_EMOJIS.includes(input.emoji)) {
    return { ok: false };
  }

  try {
    if (!isSupabaseConfigured()) {
      const res = await demoToggleFeedReaction({
        dropId: input.dropId,
        targetMemberId: input.targetMemberId,
        reactorMemberId: input.reactorMemberId,
        emoji: input.emoji,
      });
      revalidatePath(`/drop/${input.dropId}`);
      if (input.claimId) {
        revalidatePath(`/claim/${input.claimId}`);
      }
      return { ok: true, active: res.active };
    }

    if (!isSupabaseAdminConfigured()) {
      return { ok: false };
    }

    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("feed_reactions")
      .select("id")
      .eq("drop_id", input.dropId)
      .eq("target_member_id", input.targetMemberId)
      .eq("reactor_member_id", input.reactorMemberId)
      .eq("emoji", input.emoji)
      .maybeSingle();

    if (existing) {
      await admin.from("feed_reactions").delete().eq("id", existing.id);
      revalidatePath(`/drop/${input.dropId}`);
      if (input.claimId) {
        revalidatePath(`/claim/${input.claimId}`);
      }
      return { ok: true, active: false };
    }

    await admin.from("feed_reactions").insert({
      drop_id: input.dropId,
      target_member_id: input.targetMemberId,
      reactor_member_id: input.reactorMemberId,
      emoji: input.emoji,
    });

    revalidatePath(`/drop/${input.dropId}`);
    if (input.claimId) {
      revalidatePath(`/claim/${input.claimId}`);
    }
    return { ok: true, active: true };
  } catch (err) {
    console.error("[toggleFeedReactionAction]", err);
    return { ok: false };
  }
}

export async function addFeedCommentAction(input: {
  dropId: string;
  claimId?: string | null;
  targetMemberId: string;
  authorMemberId: string;
  body: string;
}): Promise<{
  ok: boolean;
  comment?: {
    id: string;
    body: string;
    created_at: string;
  };
  error?: string;
}> {
  const body = input.body.trim().slice(0, 240);
  if (!body) {
    return { ok: false, error: "Please write a comment first." };
  }

  try {
    if (!isSupabaseConfigured()) {
      const saved = await demoAddFeedComment({
        dropId: input.dropId,
        targetMemberId: input.targetMemberId,
        authorMemberId: input.authorMemberId,
        body,
      });
      revalidatePath(`/drop/${input.dropId}`);
      if (input.claimId) {
        revalidatePath(`/claim/${input.claimId}`);
      }
      return {
        ok: true,
        comment: {
          id: saved.id,
          body: saved.body,
          created_at: saved.created_at,
        },
      };
    }

    if (!isSupabaseAdminConfigured()) {
      return {
        ok: false,
        error: "Server configuration missing SUPABASE_SERVICE_ROLE_KEY.",
      };
    }

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("feed_comments")
      .insert({
        drop_id: input.dropId,
        target_member_id: input.targetMemberId,
        author_member_id: input.authorMemberId,
        body,
      })
      .select("id, body, created_at")
      .single();

    if (error || !data) {
      throw error ?? new Error("Failed to add comment");
    }

    revalidatePath(`/drop/${input.dropId}`);
    if (input.claimId) {
      revalidatePath(`/claim/${input.claimId}`);
    }

    return {
      ok: true,
      comment: {
        id: data.id,
        body: data.body,
        created_at: data.created_at,
      },
    };
  } catch (err) {
    console.error("[addFeedCommentAction]", err);
    return { ok: false, error: "Could not post comment right now." };
  }
}

export async function toggleFriendAction(input: {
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
}): Promise<{ ok: boolean; added?: boolean }> {
  try {
    if (!isSupabaseConfigured()) {
      const res = await demoToggleFriend(input);
      revalidatePath("/");
      revalidatePath("/friends");
      return { ok: true, added: res.added };
    }
    // Fallback for remote mode until friendships table is provisioned
    revalidatePath("/");
    revalidatePath("/friends");
    return { ok: true, added: true };
  } catch (err) {
    console.error("[toggleFriendAction]", err);
    return { ok: false };
  }
}
