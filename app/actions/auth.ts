"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSiteUrl, isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { DEMO_AUTH_COOKIE } from "@/lib/supabase/session";
import { demoUpsertUserByEmail } from "@/lib/demo-store";

export interface MagicLinkActionState {
  status: "idle" | "sent" | "error";
  message?: string;
}

export async function requestMagicLinkAction(
  _prevState: MagicLinkActionState,
  formData: FormData
): Promise<MagicLinkActionState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      status: "error",
      message: "Please enter a valid work email address.",
    };
  }

  if (!isSupabaseConfigured()) {
    // Local preview mode: sign in immediately so managers can test /admin without live SMTP/Supabase keys
    const demoUser = await demoUpsertUserByEmail(email);
    const cookieStore = await cookies();
    cookieStore.set(
      DEMO_AUTH_COOKIE,
      JSON.stringify({ id: demoUser.id, email: demoUser.email }),
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      }
    );
    redirect("/admin");
  }

  const supabase = await createClient();
  const redirectTo = `${getSiteUrl()}/auth/callback?next=/admin`;

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: redirectTo,
    },
  });

  if (error) {
    return {
      status: "error",
      message: error.message,
    };
  }

  return {
    status: "sent",
    message: `We sent a sign-in link to ${email}. Tap it on this device to open your studio dashboard.`,
  };
}

export async function signOutAction() {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    cookieStore.delete(DEMO_AUTH_COOKIE);
    redirect("/login");
  }

  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
