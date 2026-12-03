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
  searchParams: Promise<{ error?: string }>;
}) {
  const manager = await getAuthenticatedManager();
  if (manager) {
    redirect("/admin");
  }

  const params = await searchParams;
  const isDemoMode = !isSupabaseConfigured();

  return (
    <main className="flex-1 mx-auto w-full max-w-md px-5 py-8 flex flex-col justify-between gap-8">
      <div className="space-y-8">
        <Link
          href="/"
          className="min-h-12 -ml-2 inline-flex items-center gap-2 rounded-full px-3 text-sm font-medium text-on-surface-variant hover:bg-surface-low hover:text-on-surface transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Link>

        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 text-xs font-semibold text-on-primary-container">
            <TandemMark className="h-3.5 w-3.5" />
            <span>Tandem Studio Access</span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface">
            Sign in to Tandem
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Passwordless access for studio owners and front-desk leads. Trigger
            off-peak drops in under 20 seconds.
          </p>
        </div>

        <div className="rounded-3xl bg-surface-low border border-outline-variant/80 p-6">
          <LoginForm
            isDemoMode={isDemoMode}
            defaultEmail={isDemoMode ? DEMO_OWNER_EMAIL : ""}
            initialError={params.error}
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
