"use client";

import { useActionState } from "react";
import { Mail, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import {
  requestMagicLinkAction,
  type MagicLinkActionState,
} from "@/app/actions/auth";

const initialState: MagicLinkActionState = { status: "idle" };

export function LoginForm({
  isDemoMode,
  defaultEmail,
  initialError,
}: {
  isDemoMode: boolean;
  defaultEmail: string;
  initialError?: string;
}) {
  const [state, formAction, isPending] = useActionState(
    requestMagicLinkAction,
    initialState
  );

  if (state.status === "sent") {
    return (
      <div className="rounded-3xl bg-primary-container/65 border border-primary/20 p-6 space-y-3">
        <div className="h-11 w-11 rounded-2xl bg-primary text-on-primary flex items-center justify-center">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h2 className="font-display text-xl font-semibold text-on-surface">
          Check your inbox
        </h2>
        <p className="text-sm text-on-surface-variant leading-relaxed">
          {state.message}
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {(state.status === "error" || initialError) && (
        <div
          role="alert"
          className="rounded-2xl bg-error-container px-4 py-3 text-sm font-medium text-on-error-container"
        >
          {state.message ??
            "That magic link expired or was already used. Request a fresh link below."}
        </div>
      )}

      <div className="space-y-2">
        <label
          htmlFor="email"
          className="block text-sm font-semibold text-on-surface"
        >
          Studio Manager Email
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant" />
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={defaultEmail}
            placeholder="manager@yourstudio.com"
            className="min-h-13 w-full rounded-2xl border border-outline bg-surface-bright pl-11 pr-4 py-3 text-base text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-on-primary shadow-xs transition hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Sending Magic Link...</span>
          </>
        ) : (
          <>
            <span>
              {isDemoMode
                ? "Continue with Instant Demo Link"
                : "Send Email Magic Link"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>

      {isDemoMode && (
        <div className="rounded-2xl bg-surface-container px-4 py-3 text-xs text-on-surface-variant leading-relaxed">
          <strong className="font-semibold text-on-surface">
            Local Preview Mode:
          </strong>{" "}
          Use{" "}
          <span className="font-mono text-on-surface">
            manager@aarmy.com
          </span>{" "}
          to open the seeded Aarmy studio, or enter any new email to test the 1-step{" "}
          <em>Create Your Studio</em> onboarding flow.
        </div>
      )}
    </form>
  );
}
