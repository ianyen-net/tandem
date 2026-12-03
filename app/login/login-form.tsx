"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  User,
  X,
} from "lucide-react";
import {
  requestMagicLinkAction,
  type MagicLinkActionState,
} from "@/app/actions/auth";
import { signInMemberAction } from "@/app/actions/viewer";
import { MemberAvatar } from "@/components/member-avatar";

const initialState: MagicLinkActionState = { status: "idle" };

export function LoginForm({
  isDemoMode,
  defaultEmail,
  initialError,
  initialRole = "member",
}: {
  isDemoMode: boolean;
  defaultEmail: string;
  initialError?: string;
  initialRole?: "member" | "studio";
}) {
  const router = useRouter();
  const [role, setRole] = useState<"member" | "studio">(initialRole);
  const [hasCachedAccount, setHasCachedAccount] = useState(true);
  const [memberContact, setMemberContact] = useState("");
  const [memberPassword, setMemberPassword] = useState("");
  const [memberError, setMemberError] = useState<string | null>(null);
  const [isMemberPending, startMemberTransition] = useTransition();
  const [state, formAction, isPending] = useActionState(
    requestMagicLinkAction,
    initialState
  );

  function handleMemberSignIn(e: React.FormEvent) {
    e.preventDefault();
    setMemberError(null);
    startMemberTransition(async () => {
      const res = await signInMemberAction({
        contact: memberContact.trim(),
        password: memberPassword,
      });
      if (!res.ok) {
        setMemberError(res.error ?? "Could not sign in.");
        return;
      }
      router.push("/");
    });
  }

  function handleContinueAsIan() {
    setMemberError(null);
    startMemberTransition(async () => {
      await signInMemberAction({ useDemoIan: true });
      router.push("/");
    });
  }

  return (
    <div className="space-y-5">
      {/* Role Toggle: Member vs Studio Manager */}
      <div className="grid grid-cols-2 gap-1.5 rounded-full bg-surface-bright p-1">
        <button
          type="button"
          onClick={() => setRole("member")}
          className={`min-h-10 rounded-full px-3 py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
            role === "member"
              ? "bg-primary text-on-primary shadow-2xs"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          <User className="h-3.5 w-3.5" />
          <span>Member</span>
        </button>

        <button
          type="button"
          onClick={() => setRole("studio")}
          className={`min-h-10 rounded-full px-3 py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
            role === "studio"
              ? "bg-midnight text-orchid shadow-2xs"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          <Building2 className="h-3.5 w-3.5" />
          <span>Studio Manager</span>
        </button>
      </div>

      {role === "member" ? (
        hasCachedAccount ? (
          <div className="space-y-3">
            <div className="relative rounded-2xl bg-surface-bright p-4 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={isMemberPending}
                onClick={handleContinueAsIan}
                className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer disabled:opacity-60"
              >
                <MemberAvatar firstName="Ian" color="terracotta" size="md" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-on-surface truncate">
                    Ian
                  </p>
                  <p className="text-xs text-on-surface-variant truncate">
                    Aarmy · New York
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setHasCachedAccount(false)}
                aria-label="Remove cached account"
                title="Use another account"
                className="h-8 w-8 shrink-0 rounded-full bg-surface-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface inline-flex items-center justify-center transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={isMemberPending}
              onClick={handleContinueAsIan}
              className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary shadow-xs transition hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
            >
              {isMemberPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Continue as Ian</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        ) : (
          <form onSubmit={handleMemberSignIn} className="space-y-4">
            {memberError && (
              <p
                role="alert"
                className="rounded-2xl bg-error-container px-4 py-2.5 text-xs font-medium text-on-error-container"
              >
                {memberError}
              </p>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="member-contact"
                className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
              >
                Phone or Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant" />
                <input
                  id="member-contact"
                  type="text"
                  required
                  value={memberContact}
                  onChange={(e) => setMemberContact(e.target.value)}
                  placeholder="you@example.com or (917) 555-0192"
                  className="min-h-12 w-full rounded-2xl bg-surface-bright pl-11 pr-4 py-2.5 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="member-password"
                className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant" />
                <input
                  id="member-password"
                  type="password"
                  required
                  value={memberPassword}
                  onChange={(e) => setMemberPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="min-h-12 w-full rounded-2xl bg-surface-bright pl-11 pr-4 py-2.5 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isMemberPending}
              className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary shadow-xs transition hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
            >
              {isMemberPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <Link
              href="/signup"
              className="min-h-12 w-full inline-flex items-center justify-center rounded-full bg-surface-bright px-6 py-2.5 text-sm font-semibold text-on-surface hover:bg-surface-container transition"
            >
              Create Account
            </Link>
          </form>
        )
      ) : state.status === "sent" ? (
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
      ) : (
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
              className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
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
                className="min-h-12 w-full rounded-2xl bg-surface-bright pl-11 pr-4 py-2.5 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-midnight px-6 py-3 text-sm font-semibold text-orchid shadow-xs transition hover:opacity-95 disabled:opacity-60 cursor-pointer"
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
                    ? "Open Studio Admin"
                    : "Send Email Magic Link"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          {isDemoMode && (
            <div className="rounded-2xl bg-surface-container px-4 py-3 text-xs text-on-surface-variant leading-relaxed">
              <strong className="font-semibold text-on-surface">
                Preview Mode:
              </strong>{" "}
              Use{" "}
              <span className="font-mono text-on-surface">
                manager@aarmy.com
              </span>{" "}
              for the Aarmy Studio Dashboard.
            </div>
          )}
        </form>
      )}
    </div>
  );
}
