"use client";

import { useActionState, useState } from "react";
import { ArrowRight, Building2, Loader2 } from "lucide-react";
import {
  createStudioAction,
  type CreateStudioState,
} from "@/app/actions/studio";
import { slugifyStudioName } from "@/lib/utils/format";

const initialState: CreateStudioState = { status: "idle" };

export function CreateStudioForm() {
  const [state, formAction, isPending] = useActionState(
    createStudioAction,
    initialState
  );
  const [studioName, setStudioName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEditedManually, setSlugEditedManually] = useState(false);

  return (
    <div className="rounded-3xl bg-surface-low border border-outline-variant p-6 sm:p-8 space-y-6">
      <div className="space-y-2">
        <div className="h-11 w-11 rounded-2xl bg-primary-container text-on-primary-container flex items-center justify-center">
          <Building2 className="h-5 w-5" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-on-surface">
          Create Your Studio
        </h1>
        <p className="text-sm text-on-surface-variant leading-relaxed">
          Set up your front-desk QR link and external booking checkout URL in one
          quick step.
        </p>
      </div>

      <form action={formAction} className="space-y-5">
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
            htmlFor="name"
            className="block text-sm font-semibold text-on-surface"
          >
            Studio Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            value={studioName}
            onChange={(e) => {
              const nextName = e.target.value;
              setStudioName(nextName);
              if (!slugEditedManually) {
                setSlug(slugifyStudioName(nextName));
              }
            }}
            placeholder="e.g., Atelier Reformer Studio"
            className="min-h-12 w-full rounded-2xl border border-outline bg-surface-bright px-4 py-3 text-base text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="slug"
              className="block text-sm font-semibold text-on-surface"
            >
              Front-Desk QR Slug
            </label>
            <input
              id="slug"
              name="slug"
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugEditedManually(true);
                setSlug(slugifyStudioName(e.target.value));
              }}
              placeholder="atelier-reformer"
              className="min-h-12 w-full rounded-2xl border border-outline bg-surface-bright px-4 py-3 font-mono text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <p className="text-xs text-on-surface-variant">
              QR URL: <span className="font-mono">/join/{slug || "studio"}</span>
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="avgDropinPrice"
              className="block text-sm font-semibold text-on-surface"
            >
              Avg. Drop-In Price ($)
            </label>
            <input
              id="avgDropinPrice"
              name="avgDropinPrice"
              type="number"
              min={5}
              max={250}
              defaultValue={35}
              required
              className="min-h-12 w-full rounded-2xl border border-outline bg-surface-bright px-4 py-3 text-base text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <p className="text-xs text-on-surface-variant">
              Used to estimate recovered revenue.
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="defaultCheckoutUrl"
            className="block text-sm font-semibold text-on-surface"
          >
            Default Booking / Checkout URL
          </label>
          <input
            id="defaultCheckoutUrl"
            name="defaultCheckoutUrl"
            type="url"
            required
            placeholder="https://clients.mindbodyonline.com/classic/ws?studioid=..."
            className="min-h-12 w-full rounded-2xl border border-outline bg-surface-bright px-4 py-3 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <p className="text-xs text-on-surface-variant">
            Mindbody, Mariana Tek, Momence, or your studio&apos;s schedule URL.
          </p>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-on-primary shadow-xs transition hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating Studio...</span>
            </>
          ) : (
            <>
              <span>Launch Studio Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
