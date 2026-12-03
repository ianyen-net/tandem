import Link from "next/link";
import { ArrowRight, CheckCircle2, UserPlus } from "lucide-react";
import { TandemMark } from "@/components/tandem-logo";

export default function SignedOutPage() {
  return (
    <main className="flex-1 mx-auto w-full max-w-md px-5 py-10 flex flex-col justify-between gap-8">
      <div className="space-y-6 my-auto">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3.5 py-1.5 text-xs font-bold text-on-primary-container">
          <TandemMark className="h-3.5 w-3.5" />
          <span>Tandem</span>
        </div>

        <section className="rounded-[32px] bg-surface-low p-7 space-y-5">
          <div className="h-12 w-12 rounded-2xl bg-green-container text-on-green-container inline-flex items-center justify-center">
            <CheckCircle2 className="h-6 w-6" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface">
              You&apos;re signed out
            </h1>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Your session on this device has been cleared. Sign back in anytime
              to check your friends&apos; classes and upcoming drops.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <Link
              href="/login"
              className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary hover:bg-primary-hover transition"
            >
              <span>Sign Back In</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/signup"
              className="min-h-12 w-full inline-flex items-center justify-center gap-2 rounded-full bg-surface-bright px-6 py-2.5 text-sm font-semibold text-on-surface hover:bg-surface-container transition"
            >
              <UserPlus className="h-4 w-4 text-primary" />
              <span>Create New Account</span>
            </Link>
          </div>
        </section>
      </div>

      <p className="text-center text-xs text-on-surface-variant">
        Running a studio?{" "}
        <Link
          href="/login?tab=studio"
          className="font-semibold text-primary hover:underline"
        >
          Studio Manager Sign In
        </Link>
      </p>
    </main>
  );
}
