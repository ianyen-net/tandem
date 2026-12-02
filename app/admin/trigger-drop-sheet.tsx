"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Plus,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import {
  publishDropAction,
  type PublishDropState,
} from "@/app/actions/studio";

const initialState: PublishDropState = { status: "idle" };

function getDefaultOffPeakLocalDateTime(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(13, 30, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function TriggerDropSheet({
  studioId,
  defaultCheckoutUrl,
  optedInMemberCount,
}: {
  studioId: string;
  defaultCheckoutUrl: string;
  optedInMemberCount: number;
}) {
  const [open, setOpen] = useState(false);
  const [defaultStartsAt, setDefaultStartsAt] = useState("");

  const [state, formAction, isPending] = useActionState(
    async (prev: PublishDropState, formData: FormData) => {
      const next = await publishDropAction(prev, formData);
      if (next.status === "published") {
        setOpen(false);
      }
      return next;
    },
    initialState
  );

  function handleOpen() {
    setDefaultStartsAt(getDefaultOffPeakLocalDateTime());
    setOpen(true);
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleOpen}
        className="min-h-13 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-on-primary shadow-xs transition hover:bg-primary-hover active:scale-[0.99] cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>Trigger New Drop</span>
      </button>

      {state.status === "published" && state.dropId && (
        <div className="rounded-3xl bg-primary-container/70 border border-primary/25 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-primary mt-0.5" />
            <div className="text-sm text-on-primary-container">
              <strong className="font-semibold">Buddy Drop published!</strong>{" "}
              {state.isDryRun ? "Logged dry-run SMS to" : "Texted"}{" "}
              <strong className="font-semibold">
                {state.notifiedCount ?? 0} opted-in members
              </strong>
              .
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/drop/${state.dropId}`}
              className="min-h-12 inline-flex items-center justify-center rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-on-primary"
            >
              Open Drop Link
            </Link>
          </div>
        </div>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trigger-drop-title"
        >
          <div className="w-full max-w-lg rounded-t-4xl sm:rounded-4xl bg-surface border border-outline-variant p-5 sm:p-7 max-h-[92dvh] overflow-y-auto shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>SMS Blast • {optedInMemberCount} Opted-In Members</span>
                </div>
                <h2
                  id="trigger-drop-title"
                  className="font-display text-2xl font-semibold text-on-surface"
                >
                  Trigger Off-Peak Drop
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close modal"
                className="h-12 w-12 shrink-0 inline-flex items-center justify-center rounded-full bg-surface-container text-on-surface hover:bg-surface-high cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form action={formAction} className="space-y-4">
              <input type="hidden" name="studioId" value={studioId} />

              {state.status === "error" && (
                <div
                  role="alert"
                  className="rounded-2xl bg-error-container px-4 py-3 text-sm font-medium text-on-error-container"
                >
                  {state.error}
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="className"
                  className="block text-sm font-semibold text-on-surface"
                >
                  Class Name
                </label>
                <input
                  id="className"
                  name="className"
                  type="text"
                  required
                  defaultValue="Aarmy Cycle • Midday Burn"
                  placeholder="e.g., Aarmy Cycle • Midday Burn"
                  className="min-h-12 w-full rounded-2xl border border-outline bg-surface-bright px-4 py-3 text-base text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="instructorName"
                    className="block text-sm font-semibold text-on-surface"
                  >
                    Instructor Name
                  </label>
                  <input
                    id="instructorName"
                    name="instructorName"
                    type="text"
                    required
                    defaultValue="Coach Akin"
                    placeholder="e.g., Coach Akin"
                    className="min-h-12 w-full rounded-2xl border border-outline bg-surface-bright px-4 py-3 text-base text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="spotsTotal"
                    className="block text-sm font-semibold text-on-surface"
                  >
                    Open Spots
                  </label>
                  <input
                    id="spotsTotal"
                    name="spotsTotal"
                    type="number"
                    min={1}
                    max={60}
                    defaultValue={4}
                    required
                    className="min-h-12 w-full rounded-2xl border border-outline bg-surface-bright px-4 py-3 text-base text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="startsAt"
                  className="block text-sm font-semibold text-on-surface"
                >
                  Start Date &amp; Time
                </label>
                <input
                  id="startsAt"
                  name="startsAt"
                  type="datetime-local"
                  required
                  defaultValue={defaultStartsAt}
                  className="min-h-12 w-full rounded-2xl border border-outline bg-surface-bright px-4 py-3 text-base text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkoutUrl"
                  className="block text-sm font-semibold text-on-surface"
                >
                  Checkout URL
                </label>
                <input
                  id="checkoutUrl"
                  name="checkoutUrl"
                  type="url"
                  required
                  defaultValue={defaultCheckoutUrl}
                  className="min-h-12 w-full rounded-2xl border border-outline bg-surface-bright px-4 py-3 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <p className="text-xs text-on-surface-variant">
                  Members are deep-linked here once they claim or match.
                </p>
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="min-h-13 sm:w-1/3 inline-flex items-center justify-center rounded-full border border-outline bg-surface-bright px-5 py-3 text-sm font-semibold text-on-surface hover:bg-surface-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="min-h-13 sm:flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-on-primary shadow-xs transition hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Publishing &amp; Texting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Publish &amp; Text Members</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
