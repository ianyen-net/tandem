import "server-only";
import twilio from "twilio";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { createAdminClient } from "@/lib/supabase/admin";
import { demoInsertSmsLog } from "@/lib/demo-store";

export interface SendSmsParams {
  studioId: string | null;
  toPhone: string;
  body: string;
}

export interface SendSmsResult {
  isDryRun: boolean;
  sid?: string;
}

export function isDryRunSms(): boolean {
  const raw = process.env.DRY_RUN_SMS?.trim().toLowerCase();
  // Default to true unless explicitly set to "false"
  if (!raw) return true;
  return raw !== "false" && raw !== "0";
}

async function persistSmsLog(params: {
  studioId: string | null;
  toPhone: string;
  body: string;
  isDryRun: boolean;
}) {
  if (isSupabaseAdminConfigured()) {
    const supabaseAdmin = createAdminClient();
    const { error } = await supabaseAdmin.from("sms_logs").insert({
      studio_id: params.studioId,
      to_phone: params.toPhone,
      body: params.body,
      is_dry_run: params.isDryRun,
    });
    if (error) {
      console.error("[SMS] Failed to insert sms_logs row:", error.message);
    }
    return;
  }

  await demoInsertSmsLog({
    studio_id: params.studioId,
    to_phone: params.toPhone,
    body: params.body,
    is_dry_run: params.isDryRun,
  });
}

export async function sendStudioSms({
  studioId,
  toPhone,
  body,
}: SendSmsParams): Promise<SendSmsResult> {
  const dryRun = isDryRunSms();

  if (dryRun) {
    console.info(
      `\n[DRY_RUN_SMS] To: ${toPhone} | Studio: ${studioId ?? "n/a"}\n  "${body}"\n`
    );
    await persistSmsLog({
      studioId,
      toPhone,
      body,
      isDryRun: true,
    });
    return { isDryRun: true };
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const fromPhone = process.env.TWILIO_PHONE_NUMBER?.trim();

  if (!accountSid || !authToken || !fromPhone) {
    throw new Error(
      "DRY_RUN_SMS is false, but TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, or TWILIO_PHONE_NUMBER is missing."
    );
  }

  const client = twilio(accountSid, authToken);
  const message = await client.messages.create({
    to: toPhone,
    from: fromPhone,
    body,
  });

  await persistSmsLog({
    studioId,
    toPhone,
    body,
    isDryRun: false,
  });

  return {
    isDryRun: false,
    sid: message.sid,
  };
}
