import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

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

export async function GET(req: NextRequest) {
  const clientId = await getWorkerEnv("GOOGLE_CLIENT_ID");
  const wantCalendar = req.nextUrl.searchParams.get("calendar") === "1";
  const returnTo = req.nextUrl.searchParams.get("returnTo") || (wantCalendar ? "/" : "/onboarding");

  if (!clientId) {
    const fallbackPath =
      req.nextUrl.searchParams.get("returnTo") ||
      (wantCalendar ? "/settings" : "/signup");
    const fallbackUrl = new URL(fallbackPath, req.nextUrl.origin);
    fallbackUrl.searchParams.set(
      "oauth_error",
      "Google Calendar OAuth isn't connected yet — paste your Google Calendar Secret iCal URL or upload an .ics file below to sync immediately."
    );
    return NextResponse.redirect(fallbackUrl);
  }

  const state = crypto.randomUUID();
  const cookieStore = await cookies();
  cookieStore.set("tandem_oauth_state", JSON.stringify({ state, wantCalendar, returnTo }), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  const redirectUri = `${req.nextUrl.origin}/api/auth/google/callback`;
  const scopes = wantCalendar
    ? "openid email profile https://www.googleapis.com/auth/calendar.events.readonly"
    : "openid email profile";

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", scopes);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("access_type", "online");
  authUrl.searchParams.set("prompt", "consent");

  return NextResponse.redirect(authUrl);
}
