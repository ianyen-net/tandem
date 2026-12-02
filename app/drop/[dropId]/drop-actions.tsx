"use client";

import { useActionState, useState } from "react";
import { ArrowRight, Loader2, Sparkles, UserPlus, Users } from "lucide-react";
import { claimDropSpotAction, type ClaimDropState } from "@/app/actions/claim";
import type { ClaimMode } from "@/lib/types/database";

const initialState: ClaimDropState = { status: "idle" };

export function DropActionCards({
  dropId,
  memberId,
  spotsRemaining,
}: {
  dropId: string;
  memberId: string;
  spotsRemaining: number;
}) {
  const [state, formAction, isPending] = useActionState(
    claimDropSpotAction,
    initialState
  );
  const [selectedMode, setSelectedMode] = useState<ClaimMode | null>(null);

  const canBringFriend = spotsRemaining >= 2;

  return (
    <div className="space-y-3.5">
      {state.status === "error" && (
        <div
          role="alert"
          className="rounded-2xl bg-error-container px-4 py-3 text-sm font-medium text-on-error-container"
        >
          {state.error}
        </div>
      )}

      {/* Action Card 1: Bring a Friend (2-for-1) */}
      <form
        action={formAction}
        onSubmit={() => setSelectedMode("bring_friend")}
        className={`rounded-3xl p-6 space-y-4 transition ${
          canBringFriend
            ? "bg-surface-bright shadow-[0_1px_2px_rgba(27,31,28,0.05)]"
            : "bg-surface-low opacity-70"
        }`}
      >
        <input type="hidden" name="dropId" value={dropId} />
        <input type="hidden" name="memberId" value={memberId} />
        <input type="hidden" name="mode" value="bring_friend" />

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-tertiary">
            <UserPlus className="h-3.5 w-3.5" />
            <span>2-for-1 Pass · Uses 2 Spots</span>
          </div>
          <h2 className="font-display text-xl font-semibold text-on-surface">
            Bring a Friend
          </h2>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Reserve two side-by-side spots—bring a friend, partner, or coworker
            along on one drop-in booking.
          </p>
        </div>

        <button
          type="submit"
          disabled={!canBringFriend || isPending}
          className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover disabled:opacity-55 cursor-pointer disabled:cursor-not-allowed"
        >
          {isPending && selectedMode === "bring_friend" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Reserving 2 Spots...</span>
            </>
          ) : canBringFriend ? (
            <>
              <span>Claim 2-for-1 Bring-a-Friend</span>
              <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            <span>Requires 2 Open Spots (1 Left)</span>
          )}
        </button>
      </form>

      {/* Action Card 2: Pair Me with a Studio Buddy */}
      <form
        action={formAction}
        onSubmit={() => setSelectedMode("match_buddy")}
        className="rounded-3xl bg-primary-container/55 p-6 space-y-4"
      >
        <input type="hidden" name="dropId" value={dropId} />
        <input type="hidden" name="memberId" value={memberId} />
        <input type="hidden" name="mode" value="match_buddy" />

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Solo Member · Uses 1 Spot</span>
          </div>
          <h2 className="font-display text-xl font-semibold text-on-surface">
            Pair Me with a Studio Buddy
          </h2>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Coming solo? Sign up for 1 spot and we&apos;ll pair you with another
            member at your level so you never walk in alone.
          </p>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-surface-bright text-primary px-6 py-3.5 text-sm font-semibold shadow-2xs transition hover:bg-primary hover:text-on-primary disabled:opacity-55 cursor-pointer"
        >
          {isPending && selectedMode === "match_buddy" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Pairing Studio Buddy...</span>
            </>
          ) : (
            <>
              <Users className="h-4 w-4" />
              <span>Pair Me with a Studio Buddy</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
