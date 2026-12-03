import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { loadPersistedState, savePersistedState } from "@/lib/cloudflare-db";
import { sendAccountCreatedEmail } from "@/lib/email";
import {
  VIEWER_COOKIE_NAME,
  getViewerPreferences,
  saveViewerPreferences,
  upsertViewerMemberInDb,
} from "@/lib/viewer-session";
import type { SyncedClassItem } from "@/components/sync-classes-sheet";

async function getWorkerEnv(key: string): Promise<string | null> {
  if (typeof process !== "undefined" && process.env?.[key]) {
    return process.env[key]!;
  }
  try {
    const mod = await import("cloudflare:workers");
    const env = (mod as unknown as { env?: Record<string, string | undefined> })
      .env;
    return env?.[key] ?? null;
  } catch {
    return null;
  }
}

const STUDIO_MATCHERS: Array<{ pattern: RegExp; studioName: string; neighborhood: string }> = [
  { pattern: /\baarmy\b/i, studioName: "Aarmy", neighborhood: "NoHo" },
  { pattern: /solidcore/i, studioName: "[solidcore]", neighborhood: "SoHo" },
  { pattern: /\brumble\b/i, studioName: "Rumble Boxing", neighborhood: "NoHo" },
  { pattern: /\bforma\b/i, studioName: "Forma Pilates", neighborhood: "SoHo" },
  { pattern: /barry'?s/i, studioName: "Barry's", neighborhood: "NoHo" },
  { pattern: /soulcycle/i, studioName: "SoulCycle", neighborhood: "SoHo" },
  { pattern: /corepower/i, studioName: "CorePower Yoga", neighborhood: "Flatiron" },
  { pattern: /\bslt\b/i, studioName: "SLT", neighborhood: "SoHo" },
];

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const errParam = req.nextUrl.searchParams.get("error");

  if (errParam || !code) {
    const dest = new URL("/signup", req.nextUrl.origin);
    dest.searchParams.set("oauth_error", errParam ?? "Google sign-in was cancelled.");
    return NextResponse.redirect(dest);
  }

  const cookieStore = await cookies();
  const savedRaw = cookieStore.get("tandem_oauth_state")?.value;
  cookieStore.delete("tandem_oauth_state");

  let wantCalendar = false;
  let returnTo = "/onboarding";
  if (savedRaw) {
    try {
      const parsed = JSON.parse(savedRaw) as {
        state: string;
        wantCalendar?: boolean;
        returnTo?: string;
      };
      if (parsed.state !== state) {
        const dest = new URL("/signup", req.nextUrl.origin);
        dest.searchParams.set("oauth_error", "Invalid OAuth state. Please try again.");
        return NextResponse.redirect(dest);
      }
      wantCalendar = Boolean(parsed.wantCalendar);
      returnTo = parsed.returnTo || "/onboarding";
    } catch {
      // Ignore malformed state
    }
  }

  const clientId = await getWorkerEnv("GOOGLE_CLIENT_ID");
  const clientSecret = await getWorkerEnv("GOOGLE_CLIENT_SECRET");
  if (!clientId || !clientSecret) {
    const dest = new URL("/signup", req.nextUrl.origin);
    dest.searchParams.set(
      "oauth_error",
      "Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET on Cloudflare Workers."
    );
    return NextResponse.redirect(dest);
  }

  const redirectUri = `${req.nextUrl.origin}/api/auth/google/callback`;
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    const dest = new URL("/signup", req.nextUrl.origin);
    dest.searchParams.set("oauth_error", "Google token exchange failed.");
    return NextResponse.redirect(dest);
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    const dest = new URL("/signup", req.nextUrl.origin);
    dest.searchParams.set("oauth_error", "No access token returned by Google.");
    return NextResponse.redirect(dest);
  }

  // Fetch verified Google user profile
  const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const profile = (await userRes.json()) as {
    email?: string;
    given_name?: string;
    name?: string;
    picture?: string;
  };

  const email = (profile.email ?? "").toLowerCase();
  const firstName =
    profile.given_name || profile.name?.split(" ")[0] || "Member";

  const existingCred = email
    ? await loadPersistedState<{ memberId: string }>(`cred:${email}`)
    : null;

  const member = await upsertViewerMemberInDb({
    id: existingCred?.memberId,
    firstName,
    contact: email || undefined,
    smsOptIn: true,
  });

  if (email && !existingCred) {
    await savePersistedState(`cred:${email}`, {
      memberId: member.id,
      contact: email,
      passwordHash: "",
      provider: "google",
      verified: true,
    });
    await sendAccountCreatedEmail(email, member.first_name);
  }

  // If Google Calendar scope was requested, fetch real upcoming studio events via Calendar API v3
  if (wantCalendar) {
    const nowIso = new Date().toISOString();
    const nextWeekIso = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
    const calUrl = new URL(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events"
    );
    calUrl.searchParams.set("timeMin", nowIso);
    calUrl.searchParams.set("timeMax", nextWeekIso);
    calUrl.searchParams.set("singleEvents", "true");
    calUrl.searchParams.set("orderBy", "startTime");
    calUrl.searchParams.set("maxResults", "50");

    const calRes = await fetch(calUrl.toString(), {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (calRes.ok) {
      const calData = (await calRes.json()) as {
        items?: Array<{
          id?: string;
          summary?: string;
          location?: string;
          description?: string;
          start?: { dateTime?: string; date?: string };
        }>;
      };

      const matched: SyncedClassItem[] = [];
      for (const ev of calData.items ?? []) {
        const text = [ev.summary, ev.location, ev.description]
          .filter(Boolean)
          .join(" ");
        const studio = STUDIO_MATCHERS.find((m) => m.pattern.test(text));
        if (!studio) continue;

        const dtRaw = ev.start?.dateTime ?? ev.start?.date;
        const dt = dtRaw ? new Date(dtRaw) : null;
        const timeLabel =
          dt && !Number.isNaN(dt.getTime())
            ? `${dt.toLocaleDateString("en-US", {
                weekday: "short",
                timeZone: "America/New_York",
              })} • ${dt.toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
                timeZone: "America/New_York",
              })}`
            : "Upcoming";

        matched.push({
          id: `gcal-${ev.id ?? crypto.randomUUID()}`,
          studioName: studio.studioName,
          neighborhood: studio.neighborhood,
          className: ev.summary?.trim() || `${studio.studioName} Class`,
          timeLabel,
          source: "google_calendar",
        });
      }

      const prefs = await getViewerPreferences(member.id);
      const map = new Map(prefs.syncedClasses.map((c) => [c.id, c]));
      for (const m of matched) map.set(m.id, m);

      await saveViewerPreferences(member.id, {
        syncedClasses: Array.from(map.values()),
        calendarProvider: "google",
      });
    }
  }

  cookieStore.set(VIEWER_COOKIE_NAME, member.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  const dest = new URL(
    existingCred && !wantCalendar ? "/" : returnTo,
    req.nextUrl.origin
  );
  if (!existingCred && returnTo === "/onboarding") {
    dest.searchParams.set("name", member.first_name);
  }
  return NextResponse.redirect(dest);
}
