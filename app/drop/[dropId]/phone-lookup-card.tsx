"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Phone } from "lucide-react";
import {
  lookupMemberForDropAction,
  type LookupMemberState,
} from "@/app/actions/claim";

const initialState: LookupMemberState = { status: "idle" };

export function PhoneLookupCard({
  dropId,
  studioId,
  studioSlug,
  studioName,
}: {
  dropId: string;
  studioId: string;
  studioSlug: string;
  studioName: string;
}) {
  const [state, formAction, isPending] = useActionState(
    lookupMemberForDropAction,
    initialState
  );

  return (
    <div className="rounded-3xl bg-surface-low border border-outline-variant p-5 sm:p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="font-display text-xl font-semibold text-on-surface">
          Confirm your member number
        </h2>
        <p className="text-sm text-on-surface-variant leading-relaxed">
          Enter the mobile number you registered on {studioName}&apos;s Buddy
          List to claim your spot.
        </p>
      </div>

      <form action={formAction} className="space-y-3.5">
        <input type="hidden" name="dropId" value={dropId} />
        <input type="hidden" name="studioId" value={studioId} />

        {(state.status === "error" || state.status === "not_found") && (
          <div
            role="alert"
            className="rounded-2xl bg-tertiary-container px-4 py-3 text-sm font-medium text-on-tertiary-container space-y-2"
          >
            <p>{state.error}</p>
            {state.status === "not_found" && (
              <Link
                href={`/join/${studioSlug}`}
                className="min-h-12 inline-flex items-center gap-1.5 rounded-full bg-tertiary px-4 py-2.5 text-xs font-semibold text-white"
              >
                <span>Join {studioName} Buddy List</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        )}

        <div className="relative">
          <Phone className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant" />
          <input
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            placeholder="(415) 555-0101"
            className="min-h-13 w-full rounded-2xl border border-outline bg-surface-bright pl-11 pr-4 py-3 text-base text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-on-primary shadow-xs transition hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Looking up member...</span>
            </>
          ) : (
            <>
              <span>Continue to Claim Options</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-xs text-on-surface-variant">
        New to Buddy Drop?{" "}
        <Link
          href={`/join/${studioSlug}`}
          className="font-semibold text-primary hover:underline"
        >
          Opt in here in 15 seconds
        </Link>
      </p>
    </div>
  );
}
