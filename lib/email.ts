import "server-only";
import { loadPersistedState, savePersistedState } from "@/lib/cloudflare-db";

export interface SentEmailLog {
  id: string;
  to: string;
  subject: string;
  kind: "verification" | "welcome";
  deliveredVia: "resend" | "brevo" | "simulated";
  providerError?: string;
  createdAt: string;
}

async function getWorkerEnvVar(name: string): Promise<string | null> {
  if (typeof process !== "undefined" && process.env?.[name]) {
    return process.env[name] ?? null;
  }
  try {
    const mod = await import("cloudflare:workers");
    const env = (mod as unknown as { env?: Record<string, string | undefined> })
      .env;
    return env?.[name] ?? null;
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
}): Promise<{
  deliveredVia: "resend" | "brevo" | "simulated";
  providerError?: string;
}> {
  const [resendKey, brevoKey, fromEmail] = await Promise.all([
    getWorkerEnvVar("RESEND_API_KEY"),
    getWorkerEnvVar("BREVO_API_KEY"),
    getWorkerEnvVar("TANDEM_FROM_EMAIL"),
  ]);

  let deliveredVia: "resend" | "brevo" | "simulated" = "simulated";
  let providerError: string | undefined;

  if (resendKey && input.to.includes("@")) {
    try {
      const from = fromEmail || "Tandem <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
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
        const errBody = await res.text();
        providerError = `Resend HTTP ${res.status}: ${errBody}`;
        console.warn("[email]", providerError);
      }
    } catch (err) {
      providerError = err instanceof Error ? err.message : "Resend request failed";
      console.warn("[email] Resend send failed:", err);
    }
  } else if (brevoKey && input.to.includes("@")) {
    try {
      const senderAddress = fromEmail || "noreply@tandem-app.workers.dev";
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sender: { name: "Tandem", email: senderAddress },
          to: [{ email: input.to }],
          subject: input.subject,
          htmlContent: input.html,
          textContent: input.text,
        }),
      });
      if (res.ok) {
        deliveredVia = "brevo";
      } else {
        const errBody = await res.text();
        providerError = `Brevo HTTP ${res.status}: ${errBody}`;
        console.warn("[email]", providerError);
      }
    } catch (err) {
      providerError = err instanceof Error ? err.message : "Brevo request failed";
      console.warn("[email] Brevo send failed:", err);
    }
  }

  await recordEmailLog({
    id: crypto.randomUUID(),
    to: input.to,
    subject: input.subject,
    kind: input.kind,
    deliveredVia,
    providerError,
    createdAt: new Date().toISOString(),
  });

  return { deliveredVia, providerError };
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
