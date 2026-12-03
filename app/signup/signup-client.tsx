"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { signUpMemberAction } from "@/app/actions/viewer";
import { TandemMark } from "@/components/tandem-logo";
import { MemberAvatar } from "@/components/member-avatar";
import { StudioLogo } from "@/components/studio-logo";

export function SignUpClient() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [contact, setContact] = useState("");
  const [smsOptIn, setSmsOptIn] = useState(true);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = firstName.trim() || "Ian";
    startTransition(async () => {
      await signUpMemberAction({
        firstName: trimmedName,
        contact: contact.trim(),
        smsOptIn,
      });
      router.push(`/onboarding?name=${encodeURIComponent(trimmedName)}`);
    });
  }

  return (
    <main className="flex-1 mx-auto w-full max-w-md sm:max-w-lg px-5 py-7 flex flex-col justify-between gap-6">
      <div className="space-y-6">
        {/* Brand Top Bar */}
        <header className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3.5 py-1.5 text-xs font-bold text-on-primary-container"
          >
            <TandemMark className="h-3.5 w-3.5" />
            <span>Tandem</span>
          </Link>

          <Link
            href="/login"
            className="text-xs font-semibold text-on-surface-variant hover:text-primary transition"
          >
            Sign in
          </Link>
        </header>

        {/* Expressive Midnight Navy + Orchid Hero Card */}
        <section className="rounded-[32px] bg-midnight text-white p-6 space-y-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orchid px-3 py-1 text-[11px] font-bold text-on-orchid">
              <Sparkles className="h-3 w-3" />
              <span>NYC Boutique Fitness Community</span>
            </span>
            <h1 className="font-display text-3xl font-extrabold tracking-tight leading-tight text-white">
              Never take a studio class solo again.
            </h1>
            <p className="text-sm text-periwinkle leading-relaxed">
              See which friends are going to Aarmy, [solidcore], Rumble, Forma,
              and Barry&apos;s—and claim last-minute 2-for-1 buddy drops.
            </p>
          </div>

          {/* Social Proof Strip: Real Avatars + Studio Logos */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center -space-x-2">
              <MemberAvatar firstName="Mario" color="eucalyptus" size="sm" />
              <MemberAvatar firstName="Jina" color="plum" size="sm" />
              <MemberAvatar firstName="Nick" color="espresso" size="sm" />
              <MemberAvatar firstName="Grace" color="sage" size="sm" />
            </div>
            <div className="flex items-center gap-1.5">
              <StudioLogo studioName="Aarmy" size="xs" />
              <StudioLogo studioName="[solidcore]" size="xs" />
              <StudioLogo studioName="Rumble Boxing" size="xs" />
              <StudioLogo studioName="Forma Pilates" size="xs" />
              <StudioLogo studioName="Barry's" size="xs" />
            </div>
          </div>
        </section>

        {/* Member Sign-Up Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-[28px] bg-surface-low p-5 space-y-4"
        >
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-on-surface">
              Create your account
            </h2>
            <p className="text-xs text-on-surface-variant">
              Takes under 30 seconds—sync your studio classes next.
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label
                htmlFor="signup-name"
                className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
              >
                First Name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="e.g., Ian"
                className="min-h-12 w-full rounded-2xl bg-surface-bright px-4 py-2.5 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/55 focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="signup-contact"
                className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
              >
                Phone or Email
              </label>
              <input
                id="signup-contact"
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="you@example.com or (917) 555-0192"
                className="min-h-12 w-full rounded-2xl bg-surface-bright px-4 py-2.5 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/55 focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            </div>

            <button
              type="button"
              onClick={() => setSmsOptIn((v) => !v)}
              aria-pressed={smsOptIn}
              className="w-full flex items-start gap-2.5 text-left pt-1 cursor-pointer"
            >
              <span
                className={`mt-0.5 h-5 w-5 shrink-0 rounded-md inline-flex items-center justify-center transition ${
                  smsOptIn
                    ? "bg-primary text-on-primary"
                    : "bg-surface-bright border border-outline"
                }`}
              >
                {smsOptIn && <Check className="h-3.5 w-3.5" />}
              </span>
              <span className="text-xs text-on-surface-variant leading-relaxed">
                Notify me when friends book nearby classes or off-peak 2-for-1
                spots drop at my studios.
              </span>
            </button>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60 transition cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <span>Continue to Onboarding</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>

      <footer className="space-y-3 text-center pt-2">
        <div className="flex items-center justify-center gap-2 text-xs text-on-surface-variant">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
          <span>Direct studio checkout—no middleman booking fees.</span>
        </div>
        <p className="text-xs text-on-surface-variant">
          Running a studio?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary hover:underline"
          >
            Sign in to Studio Admin
          </Link>
        </p>
      </footer>
    </main>
  );
}
