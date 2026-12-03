import "server-only";
import { loadPersistedState, savePersistedState } from "@/lib/cloudflare-db";

export interface SentEmailLog {
  id: string;
  to: string;
  subject: string;
  kind: "verification" | "welcome";
  deliveredVia: "resend" | "simulated";
  createdAt: string;
}

async function getResendApiKey(): Promise<string | null> {
  if (typeof process !== "undefined" && process.env?.RESEND_API_KEY) {
    return process.env.RESEND_API_KEY;
  }
  try {
    const mod = await import("cloudflare:workers");
    const env = (mod as unknown as { env?: Record<string, string | undefined> })
      .env;
    return env?.RESEND_API_KEY ?? null;
  } catch {
    return null;
  }
}

async function recordEmailLog(entry: SentEmailLog) {
  const existing = (await loadPersistedState<SentEmailLog[]>("email_logs")) ?? [];
  await savePersistedState("email_logs", [entry, ...existing].slice(0, 100));
}

export async function sendTransactionalEmail(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
  kind: "verification" | "welcome";
}): Promise<{ deliveredVia: "resend" | "simulated" }> {
  const apiKey = await getResendApiKey();
  let deliveredVia: "resend" | "simulated" = "simulated";

  if (apiKey && input.to.includes("@")) {
    try {
      const from =
        (typeof process !== "undefined" && process.env?.TANDEM_FROM_EMAIL) ||
        "Tandem <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [input.to],
          subject: input.subject,
          html: input.html,
          text: input.text,
        }),
      });
      if (res.ok) {
        deliveredVia = "resend";
      } else {
        console.warn("[email] Resend returned HTTP", res.status, await res.text());
      }
    } catch (err) {
      console.warn("[email] Resend send failed, falling back to log:", err);
    }
  }

  await recordEmailLog({
    id: crypto.randomUUID(),
    to: input.to,
    subject: input.subject,
    kind: input.kind,
    deliveredVia,
    createdAt: new Date().toISOString(),
  });

  return { deliveredVia };
}

export async function sendVerificationCodeEmail(to: string, firstName: string, code: string) {
  return sendTransactionalEmail({
    to,
    kind: "verification",
    subject: `${code} is your Tandem verification code`,
    text: `Hi ${firstName},\n\nYour Tandem verification code is: ${code}\n\nThis code expires in 10 minutes.\n\n— Tandem`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:460px;margin:0 auto;padding:24px;background:#ffffff;color:#1f1f1f">
      <p style="font-weight:700;color:#0b57d0;margin:0 0 12px">Tandem</p>
      <h2 style="margin:0 0 12px;font-size:22px">Verify your account</h2>
      <p style="margin:0 0 20px;color:#444746">Hi ${firstName}, enter this 6-digit code in Tandem to finish creating your account:</p>
      <div style="font-size:32px;font-weight:800;letter-spacing:6px;background:#eff3fa;padding:16px 24px;border-radius:16px;text-align:center;color:#0b57d0">${code}</div>
      <p style="margin:20px 0 0;font-size:12px;color:#5b5b5b">Expires in 10 minutes. If you didn't request this, you can safely ignore this email.</p>
    </div>`,
  });
}

export async function sendAccountCreatedEmail(to: string, firstName: string) {
  return sendTransactionalEmail({
    to,
    kind: "welcome",
    subject: `Welcome to Tandem, ${firstName}!`,
    text: `Hi ${firstName},\n\nYour Tandem account is live! Follow your favorite studios in New York or Seattle, sync your classes, and see which friends are heading to class this week.\n\nOpen Tandem: https://tandem.tandem-app.workers.dev\n\n— Tandem`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:460px;margin:0 auto;padding:24px;background:#ffffff;color:#1f1f1f">
      <p style="font-weight:700;color:#0b57d0;margin:0 0 12px">Tandem</p>
      <h2 style="margin:0 0 12px;font-size:22px">Welcome to Tandem, ${firstName}!</h2>
      <p style="margin:0 0 20px;color:#444746">Your account is confirmed and ready. Follow your studios in New York or Seattle, sync your classes, and never take a studio class solo again.</p>
      <a href="https://tandem.tandem-app.workers.dev" style="display:inline-block;background:#0b57d0;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 24px;border-radius:999px">Open Tandem</a>
    </div>`,
  });
}
