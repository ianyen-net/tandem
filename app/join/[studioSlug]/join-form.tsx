"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import {
  joinStudioBuddyListAction,
  type JoinBuddyListState,
} from "@/app/actions/member";
import {
  AVATAR_COLOR_OPTIONS,
  MemberAvatar,
} from "@/components/member-avatar";
import {
  EXPERIENCE_DESCRIPTIONS,
  EXPERIENCE_LABELS,
  VIBE_DESCRIPTIONS,
  VIBE_LABELS,
} from "@/lib/utils/format";
import type {
  AvatarColor,
  ExperienceLevel,
  VibeTag,
} from "@/lib/types/database";

const EXPERIENCE_OPTIONS: ExperienceLevel[] = [
  "beginner",
  "intermediate",
  "advanced",
];
const VIBE_OPTIONS: VibeTag[] = ["quiet_focus", "friendly_chat", "push_me"];

const initialState: JoinBuddyListState = { status: "idle" };

export function JoinForm({
  studioId,
  studioSlug,
  studioName,
}: {
  studioId: string;
  studioSlug: string;
  studioName: string;
}) {
  const [state, formAction, isPending] = useActionState(
    joinStudioBuddyListAction,
    initialState
  );
  const [firstNamePreview, setFirstNamePreview] = useState("");
  const [avatarColor, setAvatarColor] = useState<AvatarColor>("eucalyptus");
  const [experience, setExperience] = useState<ExperienceLevel>("intermediate");
  const [vibe, setVibe] = useState<VibeTag>("friendly_chat");
  const [smsOptIn, setSmsOptIn] = useState(false);

  if (state.status === "success") {
    return (
      <div className="rounded-3xl bg-primary-container/60 border border-primary/20 p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-3">
          <MemberAvatar
            firstName={state.firstName ?? "M"}
            color={state.avatarColor ?? avatarColor}
            size="lg"
            showStatusDot
          />
          <div className="h-10 w-10 rounded-2xl bg-primary text-on-primary flex items-center justify-center">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Confirmed • {studioName}
          </p>
          <h2 className="font-display text-2xl font-semibold text-on-surface leading-snug">
            You&apos;re on the Off-Peak Buddy List
          </h2>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Welcome, {state.firstName}. Whenever an off-peak class opens at{" "}
            {studioName}, you can see who else is interested, connect with a new
            studio friend, or claim a{" "}
            <strong className="font-semibold text-on-surface">
              2-for-1 Bring-a-Friend
            </strong>{" "}
            spot.
          </p>
        </div>

        <div className="rounded-2xl bg-surface-bright/85 px-4 py-3.5 flex flex-wrap items-center gap-2 text-xs font-medium text-on-surface">
          <span className="text-on-surface-variant">Your profile:</span>
          <span className="rounded-full bg-surface-container px-3 py-1 font-semibold">
            {EXPERIENCE_LABELS[experience]}
          </span>
          <span className="rounded-full bg-tertiary-container text-on-tertiary-container px-3 py-1 font-semibold">
            {VIBE_LABELS[vibe]}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <Link
            href="/"
            className="min-h-12 flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-hover transition"
          >
            <span>Open Tandem Home</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/drops"
            className="min-h-12 flex-1 inline-flex items-center justify-center rounded-full bg-surface-bright px-5 py-2.5 text-sm font-semibold text-on-surface hover:bg-surface-container transition"
          >
            Browse Open Spots
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="studioId" value={studioId} />
      <input type="hidden" name="studioSlug" value={studioSlug} />
      <input type="hidden" name="avatarColor" value={avatarColor} />
      <input type="hidden" name="experienceLevel" value={experience} />
      <input type="hidden" name="vibeTag" value={vibe} />

      {state.status === "error" && (
        <div
          role="alert"
          className="rounded-2xl bg-error-container px-4 py-3 text-sm font-medium text-on-error-container"
        >
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="firstName"
            className="block text-sm font-semibold text-on-surface"
          >
            First Name
          </label>
          <div className="flex items-center gap-3">
            <MemberAvatar
              firstName={firstNamePreview || "A"}
              color={avatarColor}
              size="md"
            />
            <input
              id="firstName"
              name="firstName"
              type="text"
              required
              autoComplete="given-name"
              value={firstNamePreview}
              onChange={(e) => setFirstNamePreview(e.target.value)}
              placeholder="e.g., Jina"
              className="min-h-13 flex-1 rounded-2xl border border-outline bg-surface-bright px-4 py-3 text-base text-on-surface placeholder:text-on-surface-variant/55 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {/* Avatar Color Picker */}
        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold text-on-surface-variant">
            Choose Your Avatar Badge
          </legend>
          <div className="flex items-center gap-2.5 flex-wrap">
            {AVATAR_COLOR_OPTIONS.map((option) => {
              const selected = avatarColor === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setAvatarColor(option.id)}
                  aria-label={`Avatar color ${option.label}`}
                  aria-pressed={selected}
                  className={`h-12 w-12 rounded-full inline-flex items-center justify-center transition cursor-pointer ${
                    selected
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-surface-low scale-105"
                      : "opacity-80 hover:opacity-100"
                  }`}
                >
                  <MemberAvatar
                    firstName={firstNamePreview || "A"}
                    color={option.id}
                    size="sm"
                  />
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-1.5">
          <label
            htmlFor="phone"
            className="block text-sm font-semibold text-on-surface"
          >
            Mobile Number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            placeholder="(415) 555-0199"
            className="min-h-13 w-full rounded-2xl border border-outline bg-surface-bright px-4 py-3 text-base text-on-surface placeholder:text-on-surface-variant/55 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Experience Level Selector Chips */}
      <fieldset className="space-y-2.5">
        <legend className="text-sm font-semibold text-on-surface">
          Experience Level
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {EXPERIENCE_OPTIONS.map((option) => {
            const selected = experience === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setExperience(option)}
                aria-pressed={selected}
                className={`min-h-13 w-full rounded-2xl border px-4 py-2.5 text-left transition flex items-center justify-between gap-2 cursor-pointer ${
                  selected
                    ? "border-primary bg-primary-container text-on-primary-container shadow-2xs"
                    : "border-outline-variant bg-surface-bright text-on-surface hover:bg-surface-low"
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">
                    {EXPERIENCE_LABELS[option]}
                  </div>
                  <div className="text-xs text-on-surface-variant">
                    {EXPERIENCE_DESCRIPTIONS[option]}
                  </div>
                </div>
                {selected && (
                  <span className="h-6 w-6 shrink-0 rounded-full bg-primary text-on-primary flex items-center justify-center">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Class Vibe Selector Chips */}
      <fieldset className="space-y-2.5">
        <legend className="text-sm font-semibold text-on-surface">
          Class Vibe
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {VIBE_OPTIONS.map((option) => {
            const selected = vibe === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setVibe(option)}
                aria-pressed={selected}
                className={`min-h-13 w-full rounded-2xl border px-4 py-2.5 text-left transition flex items-center justify-between gap-2 cursor-pointer ${
                  selected
                    ? "border-tertiary bg-tertiary-container text-on-tertiary-container shadow-2xs"
                    : "border-outline-variant bg-surface-bright text-on-surface hover:bg-surface-low"
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">
                    {VIBE_LABELS[option]}
                  </div>
                  <div className="text-xs text-on-surface-variant">
                    {VIBE_DESCRIPTIONS[option]}
                  </div>
                </div>
                {selected && (
                  <span className="h-6 w-6 shrink-0 rounded-full bg-tertiary text-white flex items-center justify-center">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Explicit TCPA SMS Opt-in */}
      <label
        htmlFor="smsOptIn"
        className="min-h-14 flex items-start gap-3.5 rounded-2xl border border-outline-variant bg-surface-bright p-4 cursor-pointer select-none"
      >
        <input
          id="smsOptIn"
          name="smsOptIn"
          type="checkbox"
          required
          checked={smsOptIn}
          onChange={(e) => setSmsOptIn(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 rounded border-outline accent-primary cursor-pointer"
        />
        <span className="text-xs text-on-surface-variant leading-relaxed">
          <strong className="font-semibold text-on-surface">
            Yes, text me off-peak class drops.
          </strong>{" "}
          By checking this box, I agree to receive automated SMS class invites
          and buddy match alerts from {studioName}. Msg &amp; data rates may
          apply. Reply STOP anytime to opt out.
        </span>
      </label>

      <button
        type="submit"
        disabled={isPending}
        className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-base font-semibold text-on-primary shadow-xs transition hover:bg-primary-hover active:scale-[0.99] disabled:opacity-60 cursor-pointer"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Joining Buddy List...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>Join Off-Peak Buddy List</span>
          </>
        )}
      </button>
    </form>
  );
}
