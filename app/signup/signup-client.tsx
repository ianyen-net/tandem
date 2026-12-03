"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  oauthSignInAction,
  requestVerificationCodeAction,
  verifyAndCreateAccountAction,
} from "@/app/actions/viewer";
import { TandemMark } from "@/components/tandem-logo";
import { MemberAvatar } from "@/components/member-avatar";
import { StudioLogo } from "@/components/studio-logo";

export function SignUpClient() {
  const router = useRouter();
  const [stage, setStage] = useState<"form" | "verify">("form");
  const [firstName, setFirstName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [smsOptIn, setSmsOptIn] = useState(true);
  const [code, setCode] = useState("");
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [deliveredVia, setDeliveredVia] = useState<"resend" | "simulated" | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleOAuth(provider: "google" | "apple") {
    setError(null);
    startTransition(async () => {
      const res = await oauthSignInAction({ provider });
      if (res.ok) {
        router.push(
          res.isNewAccount
            ? `/onboarding?name=${encodeURIComponent(res.firstName)}`
            : "/"
        );
      }
    });
  }

  function handleRequestVerification(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await requestVerificationCodeAction({
        firstName: firstName.trim(),
        contact: contact.trim(),
        password,
        smsOptIn,
      });
      if (!res.ok) {
        setError(res.error ?? "Could not send verification code.");
        return;
      }
      setPreviewCode(res.previewCode ?? null);
      setDeliveredVia(res.deliveredVia ?? null);
      setStage("verify");
    });
  }

  function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await verifyAndCreateAccountAction({
        contact: contact.trim(),
        code: code.trim(),
      });
      if (!res.ok) {
        setError(res.error ?? "Verification failed.");
        return;
      }
      router.push(
        `/onboarding?name=${encodeURIComponent(res.firstName ?? firstName.trim())}`
      );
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

        {stage === "form" ? (
          <>
            {/* Expressive Midnight Navy + Orchid Hero Card */}
            <section className="rounded-[32px] bg-midnight text-white p-6 space-y-5">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-orchid px-3 py-1 text-[11px] font-bold text-on-orchid">
                  <Sparkles className="h-3 w-3" />
                  <span>New York &amp; Seattle</span>
                </span>
                <h1 className="font-display text-3xl font-extrabold tracking-tight leading-tight text-white">
                  Never take a studio class solo again.
                </h1>
                <p className="text-sm text-periwinkle leading-relaxed">
                  See which friends are going to Aarmy, [solidcore], Rumble,
                  Forma, and Barry&apos;s—and claim last-minute 2-for-1 drops.
                </p>
              </div>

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

            {/* Sign-Up Card: Google / Apple + Email/Phone/Password */}
            <div className="rounded-[28px] bg-surface-low p-5 space-y-4">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-bold text-on-surface">
                  Create your account
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Sign up with Google, Apple, or verify your email/phone.
                </p>
              </div>

              {/* OAuth Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleOAuth("google")}
                  className="min-h-12 rounded-full bg-surface-bright hover:bg-surface-container px-4 py-2.5 text-xs font-semibold text-on-surface inline-flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <span className="font-bold text-primary">G</span>
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleOAuth("apple")}
                  className="min-h-12 rounded-full bg-on-surface hover:opacity-90 px-4 py-2.5 text-xs font-semibold text-surface-bright inline-flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <span></span>
                  <span>Apple</span>
                </button>
              </div>

              <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                <span className="h-px flex-1 bg-outline-variant" />
                <span>or with email / phone</span>
                <span className="h-px flex-1 bg-outline-variant" />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-2xl bg-error-container px-4 py-2.5 text-xs font-medium text-on-error-container"
                >
                  {error}
                </p>
              )}

              <form onSubmit={handleRequestVerification} className="space-y-3">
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
                    Email or Phone
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant" />
                    <input
                      id="signup-contact"
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="you@example.com or (917) 555-0192"
                      className="min-h-12 w-full rounded-2xl bg-surface-bright pl-11 pr-4 py-2.5 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/55 focus:outline-none focus:ring-2 focus:ring-primary/25"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="signup-password"
                    className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant" />
                    <input
                      id="signup-password"
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="min-h-12 w-full rounded-2xl bg-surface-bright pl-11 pr-4 py-2.5 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/55 focus:outline-none focus:ring-2 focus:ring-primary/25"
                    />
                  </div>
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
                    Notify me when friends book nearby classes or off-peak
                    2-for-1 spots drop.
                  </span>
                </button>

                <button
                  type="submit"
                  disabled={isPending}
                  className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60 transition cursor-pointer"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending Code...</span>
                    </>
                  ) : (
                    <>
                      <span>Next</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </>
        ) : (
          /* 6-Digit Verification Screen */
          <form
            onSubmit={handleVerifyCode}
            className="rounded-[28px] bg-surface-low p-6 space-y-5"
          >
            <button
              type="button"
              onClick={() => {
                setStage("form");
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Edit details</span>
            </button>

            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-extrabold text-on-surface">
                Verify your {contact.includes("@") ? "email" : "phone"}
              </h1>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                We sent a 6-digit verification code to{" "}
                <strong className="text-on-surface">{contact}</strong>.
                {deliveredVia === "resend" &&
                  " Check your inbox (and spam folder)."}
              </p>
            </div>

            {previewCode && (
              <div className="rounded-2xl bg-primary-container px-4 py-3 text-xs text-on-primary-container flex items-center justify-between gap-2">
                <span>
                  Verification code (add <code className="font-mono">RESEND_API_KEY</code> for live inbox delivery):
                </span>
                <span className="font-mono text-base font-extrabold tracking-widest">
                  {previewCode}
                </span>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-2xl bg-error-container px-4 py-2.5 text-xs font-medium text-on-error-container"
              >
                {error}
              </p>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="verify-code"
                className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
              >
                6-Digit Code
              </label>
              <input
                id="verify-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="min-h-14 w-full rounded-2xl bg-surface-bright px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.35em] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            </div>

            <button
              type="submit"
              disabled={isPending || code.length < 6}
              className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-50 transition cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>

      <footer className="space-y-3 text-center pt-2">
        <div className="flex items-center justify-center gap-2 text-xs text-on-surface-variant">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
          <span>Direct studio checkout—no middleman booking fees.</span>
        </div>
        <p className="text-xs text-on-surface-variant">
          Running a studio?{" "}
          <Link
            href="/login?tab=studio"
            className="font-semibold text-primary hover:underline"
          >
            Sign in to Studio Admin
          </Link>
        </p>
      </footer>
    </main>
  );
}
