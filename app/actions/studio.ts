"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedManager } from "@/lib/auth";
import { getSiteUrl, isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  demoCreateDrop,
  demoCreateStudio,
  demoUpdateDropStatus,
  readDemoDb,
} from "@/lib/demo-store";
import { sendStudioSms } from "@/lib/sms";
import { formatDropDateTime, slugifyStudioName } from "@/lib/utils/format";

export interface CreateStudioState {
  status: "idle" | "error";
  error?: string;
}

export async function createStudioAction(
  _prevState: CreateStudioState,
  formData: FormData
): Promise<CreateStudioState> {
  const manager = await requireAuthenticatedManager();

  const name = String(formData.get("name") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const slug = slugifyStudioName(rawSlug || name);
  const avgPriceRaw = Number(formData.get("avgDropinPrice") ?? 35);
  const avgDropinPrice = Number.isFinite(avgPriceRaw)
    ? Math.max(1, Math.round(avgPriceRaw))
    : 35;
  const defaultCheckoutUrl = String(
    formData.get("defaultCheckoutUrl") ?? ""
  ).trim();

  if (name.length < 2) {
    return { status: "error", error: "Please enter your studio name." };
  }
  if (slug.length < 2) {
    return {
      status: "error",
      error: "Please enter a valid URL slug (letters and numbers).",
    };
  }
  if (!/^https?:\/\/.+/i.test(defaultCheckoutUrl)) {
    return {
      status: "error",
      error:
        "Please enter a full booking URL starting with https:// (e.g., Mindbody or Mariana Tek).",
    };
  }

  try {
    if (!isSupabaseConfigured()) {
      await demoCreateStudio({
        owner_id: manager.id,
        name,
        slug,
        avg_dropin_price: avgDropinPrice,
        default_checkout_url: defaultCheckoutUrl,
      });
    } else {
      const supabase = await createClient();
      const { error } = await supabase.from("studios").insert({
        owner_id: manager.id,
        name,
        slug,
        avg_dropin_price: avgDropinPrice,
        default_checkout_url: defaultCheckoutUrl,
      });
      if (error) {
        if (error.code === "23505") {
          return {
            status: "error",
            error: "That studio slug is already taken. Try adding your city.",
          };
        }
        throw error;
      }
    }

    revalidatePath("/admin");
    return { status: "idle" };
  } catch (err) {
    return {
      status: "error",
      error:
        err instanceof Error
          ? err.message
          : "Could not create studio. Please try again.",
    };
  }
}

export interface PublishDropState {
  status: "idle" | "published" | "error";
  error?: string;
  dropId?: string;
  notifiedCount?: number;
  isDryRun?: boolean;
}

export async function publishDropAction(
  _prevState: PublishDropState,
  formData: FormData
): Promise<PublishDropState> {
  const manager = await requireAuthenticatedManager();

  const studioId = String(formData.get("studioId") ?? "").trim();
  const className = String(formData.get("className") ?? "").trim();
  const instructorName = String(formData.get("instructorName") ?? "").trim();
  const startsAtRaw = String(formData.get("startsAt") ?? "").trim();
  const spotsTotal = Number(formData.get("spotsTotal") ?? 0);
  const checkoutUrl = String(formData.get("checkoutUrl") ?? "").trim();

  if (!studioId) {
    return { status: "error", error: "Missing studio context." };
  }
  if (!className) {
    return { status: "error", error: "Please enter the class name." };
  }
  if (!instructorName) {
    return { status: "error", error: "Please enter the instructor's name." };
  }

  const parsedStart = new Date(startsAtRaw);
  if (!startsAtRaw || Number.isNaN(parsedStart.getTime())) {
    return { status: "error", error: "Please select a valid start date & time." };
  }

  if (!Number.isInteger(spotsTotal) || spotsTotal < 1 || spotsTotal > 60) {
    return {
      status: "error",
      error: "Open spots must be a whole number between 1 and 60.",
    };
  }

  if (!/^https?:\/\/.+/i.test(checkoutUrl)) {
    return {
      status: "error",
      error: "Checkout URL must begin with https:// or http://.",
    };
  }

  const startsAtIso = parsedStart.toISOString();
  const siteUrl = getSiteUrl();

  try {
    let dropId = "";
    let studioName = "";
    let optedInMembers: Array<{
      id: string;
      first_name: string;
      phone_e164: string;
    }> = [];

    if (!isSupabaseConfigured()) {
      const db = readDemoDb();
      const studio = db.studios.find(
        (s) => s.id === studioId && s.owner_id === manager.id
      );
      if (!studio) {
        return { status: "error", error: "Unauthorized studio access." };
      }
      studioName = studio.name;
      const drop = await demoCreateDrop({
        studio_id: studio.id,
        class_name: className,
        instructor_name: instructorName,
        starts_at: startsAtIso,
        spots_total: spotsTotal,
        checkout_url: checkoutUrl,
      });
      dropId = drop.id;
      optedInMembers = readDemoDb()
        .members.filter((m) => m.studio_id === studio.id && m.sms_opt_in)
        .map((m) => ({
          id: m.id,
          first_name: m.first_name,
          phone_e164: m.phone_e164,
        }));
    } else {
      const supabase = await createClient();
      const { data: studio, error: studioErr } = await supabase
        .from("studios")
        .select("id, name, owner_id")
        .eq("id", studioId)
        .eq("owner_id", manager.id)
        .single();

      if (studioErr || !studio) {
        return { status: "error", error: "Unauthorized studio access." };
      }
      studioName = studio.name;

      const { data: drop, error: dropErr } = await supabase
        .from("drops")
        .insert({
          studio_id: studio.id,
          class_name: className,
          instructor_name: instructorName,
          starts_at: startsAtIso,
          spots_total: spotsTotal,
          checkout_url: checkoutUrl,
          status: "active",
        })
        .select("*")
        .single();

      if (dropErr || !drop) {
        throw dropErr ?? new Error("Failed to insert drop");
      }
      dropId = drop.id;

      const { data: members, error: membersErr } = await supabase
        .from("members")
        .select("id, first_name, phone_e164")
        .eq("studio_id", studio.id)
        .eq("sms_opt_in", true);

      if (membersErr) {
        throw membersErr;
      }
      optedInMembers = members ?? [];
    }

    const formattedTime = formatDropDateTime(startsAtIso);
    let isDryRun = true;

    await Promise.all(
      optedInMembers.map(async (member) => {
        const claimLink = `${siteUrl}/drop/${dropId}?m=${member.id}`;
        const body = `${studioName} Buddy Drop: Hi ${member.first_name}! ${spotsTotal} off-peak spots just opened in ${className} w/ ${instructorName} (${formattedTime}). Claim a 2-for-1 Bring-a-Friend pass or pair with a studio buddy: ${claimLink}`;
        const res = await sendStudioSms({
          studioId,
          toPhone: member.phone_e164,
          body,
        });
        isDryRun = res.isDryRun;
      })
    );

    revalidatePath("/admin");
    revalidatePath("/admin/sms-logs");

    return {
      status: "published",
      dropId,
      notifiedCount: optedInMembers.length,
      isDryRun,
    };
  } catch (err) {
    console.error("[publishDropAction]", err);
    return {
      status: "error",
      error:
        err instanceof Error
          ? err.message
          : "Could not publish drop. Please try again.",
    };
  }
}

export async function expireDropAction(formData: FormData): Promise<void> {
  const manager = await requireAuthenticatedManager();
  const dropId = String(formData.get("dropId") ?? "").trim();
  if (!dropId) return;

  if (!isSupabaseConfigured()) {
    await demoUpdateDropStatus(dropId, manager.id, "expired");
  } else {
    const supabase = await createClient();
    await supabase
      .from("drops")
      .update({ status: "expired" })
      .eq("id", dropId);
  }

  revalidatePath("/admin");
}
