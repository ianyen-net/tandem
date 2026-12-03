import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAuthenticatedManager } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { DEMO_OWNER_EMAIL } from "@/lib/demo-store";
import { TandemMark } from "@/components/tandem-logo";
import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; tab?: string }>;
}) {
  const params = await searchParams;
  const initialRole = params.tab === "studio" ? "studio" : "member";

  if (initialRole === "studio") {
    const manager = await getAuthenticatedManager();
    if (manager) {
      redirect("/admin");
    }
  }

  const isDemoMode = !isSupabaseConfigured();

  return (
    <main className="flex-1 mx-auto w-full max-w-md px-5 py-8 flex flex-col justify-between gap-8">
      <div className="space-y-6">
        <Link
          href="/signup"
          className="min-h-11 -ml-2 inline-flex items-center gap-2 rounded-full px-3 text-sm font-medium text-on-surface-variant hover:bg-surface-low hover:text-on-surface transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Link>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 text-xs font-bold text-on-primary-container">
            <TandemMark className="h-3.5 w-3.5" />
            <span>Tandem</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface">
            Welcome back
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Sign in to see your friends&apos; classes, claim off-peak drops, or
            manage your studio.
          </p>
        </div>

        <div className="rounded-[28px] bg-surface-low p-5">
          <LoginForm
            isDemoMode={isDemoMode}
            defaultEmail={isDemoMode ? DEMO_OWNER_EMAIL : ""}
            initialError={params.error}
            initialRole={initialRole}
          />
        </div>
      </div>

      <p className="text-center text-xs text-on-surface-variant">
        New to Tandem as a member?{" "}
        <Link
          href="/signup"
          className="font-semibold text-primary hover:underline"
        >
          Create a member account
        </Link>
      </p>
    </main>
  );
}
