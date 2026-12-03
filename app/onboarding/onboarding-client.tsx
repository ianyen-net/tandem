"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  Check,
  Loader2,
  MapPin,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { completeOnboardingAction } from "@/app/actions/viewer";
import { TandemMark } from "@/components/tandem-logo";
import { StudioLogo } from "@/components/studio-logo";
import {
  AVATAR_COLOR_OPTIONS,
  MemberAvatar,
} from "@/components/member-avatar";
import { MAP_STUDIOS } from "@/lib/community-directory";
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

const CITIES = [
  "New York",
  "Los Angeles",
  "San Francisco",
  "Chicago",
  "Miami",
  "Austin",
];

const STUDIO_TONES: Record<string, string> = {
  Cycle: "bg-[#E3ECFF]",
  Pilates: "bg-[#FDE2FA]",
  Boxing: "bg-[#FFE6DC]",
  Yoga: "bg-[#D9F7E2]",
  HIIT: "bg-[#FFF2CC]",
};

const SUGGESTED_CLASSMATES: Array<{
  id: string;
  firstName: string;
  avatarColor: AvatarColor;
  subtitle: string;
}> = [
  {
    id: "mario",
    firstName: "Mario",
    avatarColor: "eucalyptus",
    subtitle: "Aarmy · Barry's",
  },
  {
    id: "jina",
    firstName: "Jina",
    avatarColor: "plum",
    subtitle: "[solidcore] · Forma",
  },
  {
    id: "nick",
    firstName: "Nick",
    avatarColor: "espresso",
    subtitle: "Rumble · Aarmy",
  },
  {
    id: "grace",
    firstName: "Grace",
    avatarColor: "sage",
    subtitle: "Forma Pilates",
  },
  {
    id: "christine",
    firstName: "Christine",
    avatarColor: "sand",
    subtitle: "Aarmy Yoga",
  },
  {
    id: "jack",
    firstName: "Jack",
    avatarColor: "terracotta",
    subtitle: "Barry's NoHo",
  },
];

const EXPERIENCE_OPTIONS: ExperienceLevel[] = [
  "beginner",
  "intermediate",
  "advanced",
];
const VIBE_OPTIONS: VibeTag[] = ["quiet_focus", "friendly_chat", "push_me"];

export function OnboardingClient({
  initialName = "",
}: {
  initialName?: string;
}) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isPending, startTransition] = useTransition();

  // Step 1: Profile
  const [firstName, setFirstName] = useState(initialName || "Ian");
  const [city, setCity] = useState("New York");
  const [instagram, setInstagram] = useState("@ian.tandem");
  const [avatarColor, setAvatarColor] = useState<AvatarColor>("terracotta");

  // Step 2: Studios
  const [selectedStudioIds, setSelectedStudioIds] = useState<string[]>([
    "studio-aarmy",
    "studio-solidcore",
  ]);

  // Step 3: Vibe & Level
  const [experience, setExperience] = useState<ExperienceLevel>("intermediate");
  const [vibe, setVibe] = useState<VibeTag>("push_me");

  // Step 4: Sync & Friends
  const [calendarSynced, setCalendarSynced] = useState<"google" | "apple" | null>(
    null
  );
  const [addedFriendIds, setAddedFriendIds] = useState<string[]>([
    "mario",
    "jina",
    "nick",
  ]);

  function toggleStudio(id: string) {
    setSelectedStudioIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function toggleFriend(id: string) {
    setAddedFriendIds((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  }

  function handleFinish() {
    const selectedFriends = SUGGESTED_CLASSMATES.filter((c) =>
      addedFriendIds.includes(c.id)
    ).map((c) => ({
      id: `community-${c.id}`,
      firstName: c.firstName,
      avatarColor: c.avatarColor,
      studioName: c.subtitle.split("·")[0]?.trim() || "Aarmy",
      className: "Cycle (NoHo)",
      classTimeLabel: "Thu • 9:30 AM",
    }));

    startTransition(async () => {
      await completeOnboardingAction({
        firstName: firstName.trim() || "Ian",
        city,
        instagram: instagram.trim(),
        avatarColor,
        selectedStudioIds,
        experience,
        vibe,
        calendarSynced,
        addedFriends: selectedFriends,
      });
      router.push("/");
    });
  }

  const canContinueStep1 = firstName.trim().length > 0;
  const canContinueStep2 = selectedStudioIds.length > 0;

  return (
    <main className="flex-1 mx-auto w-full max-w-md sm:max-w-lg px-5 py-6 flex flex-col justify-between gap-6">
      <div className="space-y-6">
        {/* Top Bar: Back + Step Progress */}
        <header className="flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
              aria-label="Previous step"
              className="h-10 w-10 rounded-full bg-surface-low text-on-surface inline-flex items-center justify-center hover:bg-surface-container transition cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          ) : (
            <Link
              href="/signup"
              aria-label="Back to sign up"
              className="h-10 w-10 rounded-full bg-surface-low text-on-surface inline-flex items-center justify-center hover:bg-surface-container transition"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
          )}

          {/* 4-Pill Progress Bar */}
          <div className="flex-1 flex items-center gap-1.5 max-w-[180px]">
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className={`h-1.5 flex-1 rounded-full transition-all ${
                  n <= step ? "bg-primary" : "bg-surface-container"
                }`}
              />
            ))}
          </div>

          <Link
            href="/"
            className="text-xs font-semibold text-on-surface-variant hover:text-on-surface transition px-2 py-1"
          >
            Skip
          </Link>
        </header>

        {/* STEP 1: Profile & City */}
        {step === 1 && (
          <section className="space-y-5">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 text-[11px] font-bold text-on-primary-container">
                <TandemMark className="h-3.5 w-3.5" />
                <span>Step 1 of 4</span>
              </span>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface">
                Set up your profile
              </h1>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                This is how studio friends and coaches see you on Home and in
                class threads.
              </p>
            </div>

            <div className="rounded-[28px] bg-surface-low p-5 space-y-4">
              <div className="flex items-center gap-4">
                <MemberAvatar
                  firstName={firstName || "Ian"}
                  color={avatarColor}
                  size="lg"
                  showStatusDot
                />
                <div className="flex-1 space-y-1">
                  <label
                    htmlFor="onb-name"
                    className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                  >
                    First Name
                  </label>
                  <input
                    id="onb-name"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Your first name"
                    className="min-h-11 w-full rounded-2xl bg-surface-bright px-3.5 py-2 text-sm font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/25"
                  />
                </div>
              </div>

              {/* Accent Ring Picker */}
              <div className="space-y-1.5">
                <span className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Profile Ring
                </span>
                <div className="flex items-center gap-2">
                  {AVATAR_COLOR_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAvatarColor(opt.id)}
                      aria-label={opt.label}
                      className={`h-8 w-8 rounded-full ${opt.bgClass} transition cursor-pointer inline-flex items-center justify-center ${
                        avatarColor === opt.id
                          ? "ring-2 ring-offset-2 ring-primary scale-105"
                          : "opacity-75 hover:opacity-100"
                      }`}
                    >
                      {avatarColor === opt.id && (
                        <Check className="h-3.5 w-3.5 text-white" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* City Selector */}
              <div className="space-y-1.5">
                <span className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  City
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CITIES.map((c) => {
                    const active = city === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCity(c)}
                        className={`min-h-9 inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-primary text-on-primary"
                            : "bg-surface-bright text-on-surface-variant hover:text-on-surface"
                        }`}
                      >
                        {active && <MapPin className="h-3 w-3" />}
                        <span>{c}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Instagram */}
              <div className="space-y-1">
                <label
                  htmlFor="onb-ig"
                  className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                >
                  Instagram Handle (Optional)
                </label>
                <input
                  id="onb-ig"
                  type="text"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  placeholder="@yourhandle"
                  className="min-h-11 w-full rounded-2xl bg-surface-bright px-3.5 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>
            </div>
          </section>
        )}

        {/* STEP 2: Pick Studios */}
        {step === 2 && (
          <section className="space-y-5">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orchid-container px-3 py-1 text-[11px] font-bold text-on-orchid">
                <span>Step 2 of 4</span>
              </span>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface">
                Follow your studios
              </h1>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Pick the studios you visit in {city} so we can personalize your{" "}
                <strong>Following</strong> feed and open spots.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {MAP_STUDIOS.map((studio) => {
                const selected = selectedStudioIds.includes(studio.id);
                const tone = STUDIO_TONES[studio.category] ?? "bg-surface-low";
                return (
                  <button
                    key={studio.id}
                    type="button"
                    onClick={() => toggleStudio(studio.id)}
                    aria-pressed={selected}
                    className={`rounded-[24px] p-4 text-left space-y-3 transition cursor-pointer ${tone} ${
                      selected
                        ? "ring-2 ring-primary"
                        : "opacity-80 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <StudioLogo studioName={studio.name} size="md" />
                      <span
                        className={`h-6 w-6 rounded-full inline-flex items-center justify-center transition ${
                          selected
                            ? "bg-primary text-on-primary"
                            : "bg-surface-bright/80 text-transparent"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-on-surface truncate">
                        {studio.name}
                      </p>
                      <p className="text-[11px] text-on-surface-variant truncate">
                        {studio.category} · {studio.neighborhood}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* STEP 3: Class Level & Vibe */}
        {step === 3 && (
          <section className="space-y-5">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-container px-3 py-1 text-[11px] font-bold text-on-green-container">
                <span>Step 3 of 4</span>
              </span>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface">
                Your class vibe
              </h1>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Helps Tandem match you with compatible Studio Buddies when you
                claim a spot.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Experience Level
                </h2>
                <div className="space-y-2">
                  {EXPERIENCE_OPTIONS.map((opt) => {
                    const active = experience === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setExperience(opt)}
                        className={`w-full rounded-2xl p-4 text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                          active
                            ? "bg-primary-container text-on-primary-container ring-2 ring-primary"
                            : "bg-surface-low text-on-surface hover:bg-surface-container"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold">
                            {EXPERIENCE_LABELS[opt]}
                          </p>
                          <p className="text-xs opacity-75">
                            {EXPERIENCE_DESCRIPTIONS[opt]}
                          </p>
                        </div>
                        {active && <Check className="h-4 w-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Social Vibe
                </h2>
                <div className="space-y-2">
                  {VIBE_OPTIONS.map((opt) => {
                    const active = vibe === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setVibe(opt)}
                        className={`w-full rounded-2xl p-4 text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                          active
                            ? "bg-midnight text-white ring-2 ring-orchid"
                            : "bg-surface-low text-on-surface hover:bg-surface-container"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold">
                            {VIBE_LABELS[opt]}
                          </p>
                          <p
                            className={`text-xs ${
                              active ? "text-periwinkle" : "opacity-75"
                            }`}
                          >
                            {VIBE_DESCRIPTIONS[opt]}
                          </p>
                        </div>
                        {active && (
                          <Check className="h-4 w-4 shrink-0 text-orchid" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* STEP 4: Sync Calendar & Add Friends */}
        {step === 4 && (
          <section className="space-y-5">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-butter-container px-3 py-1 text-[11px] font-bold text-on-butter">
                <Sparkles className="h-3 w-3" />
                <span>Final Step</span>
              </span>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface">
                Sync &amp; find friends
              </h1>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Auto-sync classes you book in studio apps and connect with
                regulars in {city}.
              </p>
            </div>

            {/* Quick Calendar Sync Card */}
            <div className="rounded-[28px] bg-midnight text-white p-5 space-y-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-orchid">
                <CalendarCheck2 className="h-4 w-4" />
                <span>Auto-Sync Studio Bookings</span>
              </div>
              <p className="text-xs text-white/80 leading-relaxed">
                Connect your calendar so classes booked in Aarmy, Barry&apos;s,
                or [solidcore] automatically show up in <strong>My classes</strong>.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCalendarSynced(
                      calendarSynced === "google" ? null : "google"
                    )
                  }
                  className={`min-h-11 rounded-full px-3 py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    calendarSynced === "google"
                      ? "bg-orchid text-on-orchid"
                      : "bg-midnight-surface text-white hover:bg-white/15"
                  }`}
                >
                  {calendarSynced === "google" && <Check className="h-3.5 w-3.5" />}
                  <span>Google Calendar</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCalendarSynced(
                      calendarSynced === "apple" ? null : "apple"
                    )
                  }
                  className={`min-h-11 rounded-full px-3 py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    calendarSynced === "apple"
                      ? "bg-orchid text-on-orchid"
                      : "bg-midnight-surface text-white hover:bg-white/15"
                  }`}
                >
                  {calendarSynced === "apple" && <Check className="h-3.5 w-3.5" />}
                  <span>Apple Calendar</span>
                </button>
              </div>
            </div>

            {/* Suggested Classmates */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  People at Your Studios
                </h2>
                <span className="text-xs font-semibold text-primary">
                  {addedFriendIds.length} connected
                </span>
              </div>

              <div className="rounded-[24px] bg-surface-low divide-y divide-outline-variant/60 overflow-hidden">
                {SUGGESTED_CLASSMATES.map((person) => {
                  const added = addedFriendIds.includes(person.id);
                  return (
                    <div
                      key={person.id}
                      className="px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <MemberAvatar
                          firstName={person.firstName}
                          color={person.avatarColor}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-on-surface truncate">
                            {person.firstName}
                          </p>
                          <p className="text-xs text-on-surface-variant truncate">
                            {person.subtitle}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleFriend(person.id)}
                        className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer ${
                          added
                            ? "bg-green-container text-on-green-container"
                            : "bg-surface-bright text-on-surface hover:bg-primary hover:text-on-primary"
                        }`}
                      >
                        {added ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-3.5 w-3.5" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Bottom Sticky Continue / Finish CTA */}
      <div className="pt-2">
        {step < 4 ? (
          <button
            type="button"
            disabled={
              (step === 1 && !canContinueStep1) ||
              (step === 2 && !canContinueStep2)
            }
            onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
            className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-40 transition cursor-pointer"
          >
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={isPending}
            onClick={handleFinish}
            className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60 transition cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving Profile...</span>
              </>
            ) : (
              <>
                <span>Enter Tandem</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        )}
      </div>
    </main>
  );
}
