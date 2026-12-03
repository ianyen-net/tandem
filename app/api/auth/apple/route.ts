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
  const clientId = await getWorkerEnv("APPLE_CLIENT_ID");
  if (!clientId) {
    const fallbackUrl = new URL("/signup", req.nextUrl.origin);
    fallbackUrl.searchParams.set(
      "oauth_error",
      "APPLE_CLIENT_ID is not configured on Cloudflare Workers yet. Add your Apple Services ID as APPLE_CLIENT_ID via `cf workers secrets`."
    );
    return NextResponse.redirect(fallbackUrl);
  }

  const state = crypto.randomUUID();
  const cookieStore = await cookies();
  cookieStore.set("tandem_apple_state", state, {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    path: "/",
    maxAge: 600,
  });

  const redirectUri = `${req.nextUrl.origin}/api/auth/apple/callback`;
  const authUrl = new URL("https://appleid.apple.com/auth/authorize");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code id_token");
  authUrl.searchParams.set("response_mode", "form_post");
  authUrl.searchParams.set("scope", "name email");
  authUrl.searchParams.set("state", state);

  return NextResponse.redirect(authUrl);
}
