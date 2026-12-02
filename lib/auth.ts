import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { DEMO_AUTH_COOKIE } from "@/lib/supabase/session";
import { readDemoDb } from "@/lib/demo-store";

export interface AuthenticatedManager {
  id: string;
  email: string;
  isDemoMode: boolean;
}

export async function getAuthenticatedManager(): Promise<AuthenticatedManager | null> {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    const raw = cookieStore.get(DEMO_AUTH_COOKIE)?.value;
    if (!raw) {
      return null;
    }
    try {
      const parsed = JSON.parse(raw) as { id: string; email: string };
      if (!parsed.id || !parsed.email) return null;
      const db = readDemoDb();
      const found = db.users.find((u) => u.id === parsed.id);
      return {
        id: found?.id ?? parsed.id,
        email: found?.email ?? parsed.email,
        isDemoMode: true,
      };
    } catch {
      return null;
    }
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email ?? "",
    isDemoMode: false,
  };
}

export async function requireAuthenticatedManager(): Promise<AuthenticatedManager> {
  const manager = await getAuthenticatedManager();
  if (!manager) {
    redirect("/login");
  }
  return manager;
}
