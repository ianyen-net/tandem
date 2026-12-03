import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { loadPersistedState, savePersistedState } from "@/lib/cloudflare-db";
import { sendAccountCreatedEmail } from "@/lib/email";
import {
  VIEWER_COOKIE_NAME,
  upsertViewerMemberInDb,
} from "@/lib/viewer-session";

function decodeJwtPayload(jwt: string): Record<string, unknown> | null {
  try {
    const parts = jwt.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const idToken = String(form.get("id_token") ?? "");
  const userJson = String(form.get("user") ?? "");
  const error = form.get("error");

  if (error || !idToken) {
    const dest = new URL("/signup", req.nextUrl.origin);
    dest.searchParams.set("oauth_error", "Apple Sign In was cancelled or failed.");
    return NextResponse.redirect(dest, 303);
  }

  const claims = decodeJwtPayload(idToken);
  const email =
    typeof claims?.email === "string" ? claims.email.toLowerCase() : "";

  let firstName = "Member";
  if (userJson) {
    try {
      const parsedUser = JSON.parse(userJson) as {
        name?: { firstName?: string };
      };
      if (parsedUser.name?.firstName) firstName = parsedUser.name.firstName;
    } catch {
      // Apple only sends user JSON on the very first sign-in
    }
  } else if (email) {
    firstName = email.split("@")[0].replace(/[^a-zA-Z]/g, "") || "Member";
  }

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
      provider: "apple",
      verified: true,
    });
    await sendAccountCreatedEmail(email, member.first_name);
  }

  const cookieStore = await cookies();
  cookieStore.delete("tandem_apple_state");
  cookieStore.set(VIEWER_COOKIE_NAME, member.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  const dest = new URL(
    existingCred ? "/" : `/onboarding?name=${encodeURIComponent(member.first_name)}`,
    req.nextUrl.origin
  );
  return NextResponse.redirect(dest, 303);
}
