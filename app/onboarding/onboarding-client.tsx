"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarCheck2,
  Camera,
  Check,
  CheckCircle2,
  Contact,
  FileUp,
  Link2,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Type,
  UserPlus,
} from "lucide-react";
import { completeOnboardingAction } from "@/app/actions/viewer";
import { StudioLogo } from "@/components/studio-logo";
import {
  AVATAR_COLOR_OPTIONS,
  MemberAvatar,
} from "@/components/member-avatar";
import { getStudiosForCity, US_CITIES } from "@/lib/us-studios";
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
import type { SyncedClassItem } from "@/components/sync-classes-sheet";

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
  fromContacts?: boolean;
}> = [
  { id: "mario", firstName: "Mario", avatarColor: "eucalyptus", subtitle: "Aarmy · Barry's", fromContacts: true },
  { id: "jina", firstName: "Jina", avatarColor: "plum", subtitle: "[solidcore] · Forma", fromContacts: true },
  { id: "nick", firstName: "Nick", avatarColor: "espresso", subtitle: "Rumble · Aarmy", fromContacts: true },
  { id: "grace", firstName: "Grace", avatarColor: "sage", subtitle: "Forma Pilates", fromContacts: true },
  { id: "christine", firstName: "Christine", avatarColor: "sand", subtitle: "Aarmy Yoga", fromContacts: true },
  { id: "jack", firstName: "Jack", avatarColor: "terracotta", subtitle: "Barry's NoHo", fromContacts: true },
];

const EXPERIENCE_OPTIONS: ExperienceLevel[] = [
  "beginner",
  "intermediate",
  "advanced",
];
const VIBE_OPTIONS: VibeTag[] = ["quiet_focus", "friendly_chat", "push_me"];

interface DeviceContactEntry {
  id: string;
  firstName: string;
  avatarColor: AvatarColor;
  subtitle: string;
  fromContacts: boolean;
}

const CONTACT_COLORS: AvatarColor[] = [
  "eucalyptus",
  "plum",
  "espresso",
  "sage",
  "sand",
  "terracotta",
];

function parseVcfContacts(vcfText: string): Array<{ name: string; detail: string }> {
  const blocks = vcfText.split(/BEGIN:VCARD/i).slice(1);
  const results: Array<{ name: string; detail: string }> = [];
  for (const block of blocks) {
    const fnMatch = block.match(/^FN(?:;[^:]*)?:(.+)$/im);
    const nMatch = block.match(/^N(?:;[^:]*)?:([^;\r\n]*);([^;\r\n]*)/im);
    const telMatch = block.match(/^TEL(?:;[^:]*)?:(.+)$/im);
    const emailMatch = block.match(/^EMAIL(?:;[^:]*)?:(.+)$/im);
    const rawName =
      fnMatch?.[1]?.trim() ||
      [nMatch?.[2]?.trim(), nMatch?.[1]?.trim()].filter(Boolean).join(" ");
    if (!rawName) continue;
    const detail =
      emailMatch?.[1]?.trim() || telMatch?.[1]?.trim() || "From device contacts";
    results.push({ name: rawName, detail });
  }
  return results;
}

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("Invalid image"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

export function OnboardingClient({
  initialName = "",
  initialStep = 1,
  initialOAuthError,
  initialCalendarSynced = false,
}: {
  initialName?: string;
  initialStep?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  initialOAuthError?: string;
  initialCalendarSynced?: boolean;
}) {
  const router = useRouter();
  // Steps 1..6 = setup steps; Step 7 = confirmation screen
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(initialStep);
  const [isPending, startTransition] = useTransition();

  // Step 1: Profile + Monogram/Photo Upload + First & Last Name + City + Instagram
  const [firstName, setFirstName] = useState(initialName || "");
  const [lastName, setLastName] = useState("");
  const [city, setCity] = useState<string>("New York");
  const [instagramUsername, setInstagramUsername] = useState("");
  const [avatarMode, setAvatarMode] = useState<"monogram" | "photo">("monogram");
  const [avatarColor, setAvatarColor] = useState<AvatarColor>("terracotta");
  const [customAvatarDataUrl, setCustomAvatarDataUrl] = useState<string | null>(
    null
  );
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  // Step 2: Studios (filtered by selected city)
  const [selectedStudioIds, setSelectedStudioIds] = useState<string[]>([
    "studio-aarmy",
    "studio-solidcore",
  ]);

  // Step 3: Vibe & Level
  const [experience, setExperience] = useState<ExperienceLevel>("intermediate");
  const [vibe, setVibe] = useState<VibeTag>("push_me");

  // Step 4: Calendar Sync (real Google OAuth + .ics URL + .ics file upload)
  const [calendarProvider, setCalendarProvider] = useState<
    "google_calendar" | "apple_calendar"
  >("google_calendar");
  const [icsUrl, setIcsUrl] = useState("");
  const [isCalendarSyncing, setIsCalendarSyncing] = useState(false);
  const [calendarStatus, setCalendarStatus] = useState<string | null>(
    initialCalendarSynced ? "Google Calendar connected and studio classes synced." : null
  );
  const [calendarError, setCalendarError] = useState<string | null>(
    initialOAuthError ?? null
  );
  const [syncedClasses, setSyncedClasses] = useState<SyncedClassItem[]>([]);
  const icsFileInputRef = useRef<HTMLInputElement | null>(null);

  // Step 5: Sync Contacts & Find Friends
  const [contactsSynced, setContactsSynced] = useState(false);
  const [contactsCount, setContactsCount] = useState(0);
  const [contactsNote, setContactsNote] = useState<string | null>(null);
  const [contactsError, setContactsError] = useState<string | null>(null);
  const [deviceContacts, setDeviceContacts] = useState<DeviceContactEntry[]>([]);
  const vcfInputRef = useRef<HTMLInputElement | null>(null);
  const [addedFriendIds, setAddedFriendIds] = useState<string[]>([
    "mario",
    "jina",
    "nick",
  ]);

  // Step 6: Notifications
  const [notifyFriendClasses, setNotifyFriendClasses] = useState(true);
  const [notifyOffPeakDrops, setNotifyOffPeakDrops] = useState(true);
  const [notifyCoachReplies, setNotifyCoachReplies] = useState(true);

  const cityStudios = getStudiosForCity(city);

  function handleCityChange(nextCity: string) {
    setCity(nextCity);
    const nextStudios = getStudiosForCity(nextCity);
    setSelectedStudioIds(nextStudios.slice(0, 2).map((s) => s.id));
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setCustomAvatarDataUrl(dataUrl);
      setAvatarMode("photo");
    } catch {
      // Ignore invalid image
    }
    e.target.value = "";
  }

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

  async function runRealCalendarSync(payload: {
    icsUrl?: string;
    icsContent?: string;
  }) {
    setIsCalendarSyncing(true);
    setCalendarError(null);
    setCalendarStatus(null);
    try {
      const res = await fetch("/api/sync-calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, provider: calendarProvider }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        syncedClasses?: SyncedClassItem[];
        newlyMatched?: number;
      };
      if (!res.ok || !data.ok) {
        setCalendarError(data.error ?? "Calendar sync failed.");
        return;
      }
      setSyncedClasses(data.syncedClasses ?? []);
      setCalendarStatus(
        `Synced ${data.newlyMatched ?? 0} studio class(es) to your account.`
      );
      setIcsUrl("");
    } catch {
      setCalendarError("Network error while syncing calendar.");
    } finally {
      setIsCalendarSyncing(false);
    }
  }

  function handleIcsFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      if (text) void runRealCalendarSync({ icsContent: text });
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  async function handleSyncContacts() {
    setContactsNote(null);
    setContactsError(null);

    // 1. Native Contact Picker API (Android Chrome/Edge, iOS Safari when enabled)
    const nav = navigator as Navigator & {
      contacts?: {
        select: (
          props: string[],
          opts?: { multiple?: boolean }
        ) => Promise<
          Array<{ name?: string[]; tel?: string[]; email?: string[] }>
        >;
      };
    };

    if (nav.contacts && typeof nav.contacts.select === "function") {
      try {
        const picked = await nav.contacts.select(["name", "tel", "email"], {
          multiple: true,
        });
        if (!picked || picked.length === 0) {
          setContactsError("No contacts were selected.");
          return;
        }
        const imported: DeviceContactEntry[] = picked
          .map((c, idx) => {
            const name = c.name?.[0]?.trim() || "";
            if (!name) return null;
            const detail =
              c.email?.[0]?.trim() ||
              c.tel?.[0]?.trim() ||
              "From device contacts";
            return {
              id: `device-${idx}-${name.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
              firstName: name,
              avatarColor: CONTACT_COLORS[idx % CONTACT_COLORS.length],
              subtitle: detail,
              fromContacts: true,
            };
          })
          .filter((x): x is DeviceContactEntry => Boolean(x));

        setDeviceContacts(imported);
        setContactsSynced(true);
        setContactsCount(imported.length);
        setContactsNote(
          `Synced ${imported.length} contact(s) from your device.`
        );
        return;
      } catch (err) {
        const name = err instanceof Error ? err.name : "";
        if (name === "AbortError" || name === "SecurityError") {
          setContactsError(
            "Contact permission was dismissed or blocked by your browser."
          );
          return;
        }
      }
    }

    // 2. On iOS Safari / desktop browsers where navigator.contacts isn't exposed,
    // open the native file picker for exported .vcf contact cards from iOS Contacts.
    setContactsNote(
      "Your browser restricts direct Contacts permission — choose a .vcf contact card exported from iOS Contacts / Files to sync."
    );
    vcfInputRef.current?.click();
  }

  function handleVcfUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setContactsError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const parsed = parseVcfContacts(text);
      if (parsed.length === 0) {
        setContactsError(
          "No contacts found in that file. Export contacts as a .vcf vCard from your Contacts app."
        );
        return;
      }
      const imported: DeviceContactEntry[] = parsed.map((c, idx) => ({
        id: `vcf-${idx}-${c.name.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
        firstName: c.name,
        avatarColor: CONTACT_COLORS[idx % CONTACT_COLORS.length],
        subtitle: c.detail,
        fromContacts: true,
      }));
      setDeviceContacts(imported);
      setContactsSynced(true);
      setContactsCount(imported.length);
      setContactsNote(
        `Imported ${imported.length} contact(s) from ${file.name}.`
      );
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleCompleteOnboarding() {
    const allPeople = [...deviceContacts, ...SUGGESTED_CLASSMATES];
    const selectedFriends = allPeople
      .filter((c) => addedFriendIds.includes(c.id))
      .map((c) => ({
        id: `community-${c.id}`,
        firstName: c.firstName,
        avatarColor: c.avatarColor,
        studioName: c.subtitle.split("·")[0]?.trim() || "Aarmy",
        className: "Cycle",
        classTimeLabel: "Thu • 9:30 AM",
      }));

    startTransition(async () => {
      await completeOnboardingAction({
        firstName: firstName.trim() || "Ian",
        lastName: lastName.trim(),
        city,
        instagram: instagramUsername.trim()
          ? `@${instagramUsername.trim().replace(/^@+/, "")}`
          : "",
        avatarColor,
        avatarMode,
        customAvatarDataUrl,
        selectedStudioIds,
        experience,
        vibe,
        calendarSynced:
          syncedClasses.length > 0 || initialCalendarSynced
            ? calendarProvider === "apple_calendar"
              ? "apple"
              : "google"
            : null,
        contactsSynced,
        contactsSyncedCount: contactsCount,
        notifications: {
          friendClassAlerts: notifyFriendClasses,
          offPeakDropAlerts: notifyOffPeakDrops,
          coachReplies: notifyCoachReplies,
          emailConfirmations: true,
        },
        addedFriends: selectedFriends,
      });
      setStep(7);
    });
  }

  const canContinueStep1 =
    firstName.trim().length > 0 && lastName.trim().length > 0;
  const canContinueStep2 = selectedStudioIds.length > 0;

  return (
    <main className="flex-1 mx-auto w-full max-w-md sm:max-w-lg px-5 py-6 flex flex-col justify-between gap-6">
      <div className="space-y-6">
        {/* Top Bar: Back + Dot Stepper (no "Step X of Y" text!) */}
        {step < 7 && (
          <header className="flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={() =>
                  setStep(
                    (s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7
                  )
                }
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

            {/* Minimal Dot Stepper */}
            <div
              className="flex items-center gap-2"
              aria-label={`Progress ${step} of 6`}
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <span
                  key={n}
                  className={`h-2 rounded-full transition-all ${
                    n === step
                      ? "w-6 bg-primary"
                      : n < step
                      ? "w-2 bg-primary/50"
                      : "w-2 bg-outline"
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
        )}

        {/* STEP 1: Profile + Monogram / Photo Upload + City (NY/Seattle) + Instagram */}
        {step === 1 && (
          <section className="space-y-5">
            <div className="space-y-1.5">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface">
                Set up your profile
              </h1>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Pick a monogram or upload your photo so friends recognize you in
                class threads.
              </p>
            </div>

            <div className="rounded-[28px] bg-surface-low p-5 space-y-4">
              {/* Avatar Preview (NO green dot!) + Monogram vs Photo toggle */}
              <div className="flex items-center gap-4">
                {avatarMode === "photo" ? (
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    aria-label={
                      customAvatarDataUrl
                        ? "Change profile photo"
                        : "Upload profile photo"
                    }
                    className="h-16 w-16 shrink-0 rounded-full overflow-hidden bg-surface-bright border-2 border-dashed border-outline-variant hover:border-primary text-on-surface-variant hover:text-primary inline-flex items-center justify-center transition cursor-pointer"
                  >
                    {customAvatarDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={customAvatarDataUrl}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Camera className="h-6 w-6" />
                    )}
                  </button>
                ) : (
                  <MemberAvatar
                    firstName={firstName || "T"}
                    color={avatarColor}
                    size="lg"
                    showStatusDot={false}
                    avatarMode="monogram"
                    customPhotoUrl={null}
                  />
                )}

                <div className="flex-1 space-y-2">
                  <div className="grid grid-cols-2 gap-1.5 rounded-full bg-surface-bright p-1">
                    <button
                      type="button"
                      onClick={() => setAvatarMode("monogram")}
                      className={`min-h-8 rounded-full px-2.5 py-1 text-xs font-semibold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                        avatarMode === "monogram"
                          ? "bg-primary text-on-primary"
                          : "text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      <Type className="h-3 w-3" />
                      <span>Monogram</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAvatarMode("photo")}
                      className={`min-h-8 rounded-full px-2.5 py-1 text-xs font-semibold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                        avatarMode === "photo"
                          ? "bg-primary text-on-primary"
                          : "text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      <Camera className="h-3 w-3" />
                      <span>Photo</span>
                    </button>
                  </div>

                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Monogram Color Picker (only shown for Monogram mode) */}
              {avatarMode === "monogram" && (
                <div className="space-y-1.5">
                  <span className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    Monogram Color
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
              )}

              {/* First & Last Name */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label
                    htmlFor="onb-first-name"
                    className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                  >
                    First Name
                  </label>
                  <input
                    id="onb-first-name"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    className="min-h-11 w-full rounded-2xl bg-surface-bright px-3.5 py-2 text-sm font-semibold text-on-surface placeholder:text-on-surface-variant/45 focus:outline-none focus:ring-2 focus:ring-primary/25"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="onb-last-name"
                    className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                  >
                    Last Name
                  </label>
                  <input
                    id="onb-last-name"
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    className="min-h-11 w-full rounded-2xl bg-surface-bright px-3.5 py-2 text-sm font-semibold text-on-surface placeholder:text-on-surface-variant/45 focus:outline-none focus:ring-2 focus:ring-primary/25"
                  />
                </div>
              </div>

              {/* City Selector (New York & Seattle MVP) */}
              <div className="space-y-1.5">
                <span className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  City
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {US_CITIES.map((c) => {
                    const active = city === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleCityChange(c)}
                        className={`min-h-10 inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-primary text-on-primary"
                            : "bg-surface-bright text-on-surface-variant hover:text-on-surface"
                        }`}
                      >
                        {active && <MapPin className="h-3.5 w-3.5" />}
                        <span>{c}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Instagram Handle with fixed non-deletable "@" + greyed-out placeholder */}
              <div className="space-y-1">
                <label
                  htmlFor="onb-ig"
                  className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                >
                  Instagram Handle (Optional)
                </label>
                <div className="min-h-11 w-full rounded-2xl bg-surface-bright px-3.5 py-2 flex items-center focus-within:ring-2 focus-within:ring-primary/25">
                  <span
                    aria-hidden="true"
                    className="text-sm font-semibold text-on-surface select-none pr-0.5"
                  >
                    @
                  </span>
                  <input
                    id="onb-ig"
                    type="text"
                    value={instagramUsername}
                    onChange={(e) =>
                      setInstagramUsername(e.target.value.replace(/^@+/, ""))
                    }
                    placeholder="instagram account"
                    className="flex-1 bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant/45 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* STEP 2: Pick Studios in Selected City */}
        {step === 2 && (
          <section className="space-y-5">
            <div className="space-y-1.5">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface">
                Follow your studios
              </h1>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Available studios in <strong>{city}</strong>. Pick your
                favorites to personalize your <strong>Following</strong> feed.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {cityStudios.map((studio) => {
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
                        {studio.category}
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

        {/* STEP 4: Sync Calendars (Dedicated Step!) */}
        {step === 4 && (
          <section className="space-y-5">
            <div className="space-y-1.5">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface">
                Sync your calendar
              </h1>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Automatically pull studio classes you book in Aarmy,
                Barry&apos;s, or [solidcore] into <strong>My classes</strong>.
              </p>
            </div>

            <div className="rounded-[28px] bg-midnight text-white p-5 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCalendarProvider("google_calendar");
                    setCalendarError(null);
                  }}
                  className={`min-h-10 rounded-full px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                    calendarProvider === "google_calendar"
                      ? "bg-orchid text-on-orchid"
                      : "bg-midnight-surface text-white/85 hover:bg-white/15"
                  }`}
                >
                  Google Calendar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCalendarProvider("apple_calendar");
                    setCalendarError(null);
                  }}
                  className={`min-h-10 rounded-full px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                    calendarProvider === "apple_calendar"
                      ? "bg-orchid text-on-orchid"
                      : "bg-midnight-surface text-white/85 hover:bg-white/15"
                  }`}
                >
                  Apple Calendar
                </button>
              </div>

              {calendarProvider === "google_calendar" ? (
                <div className="space-y-3">
                  <a
                    href="/api/auth/google?calendar=1&returnTo=/onboarding?step=4"
                    className="min-h-11 w-full rounded-full bg-white text-midnight hover:bg-white/90 px-4 py-2.5 text-xs font-bold inline-flex items-center justify-center gap-2 transition"
                  >
                    <CalendarCheck2 className="h-4 w-4 text-primary" />
                    <span>Connect Google Calendar</span>
                  </a>
                  <p className="text-[11px] text-periwinkle leading-relaxed">
                    Or paste your Google Calendar{" "}
                    <strong>Secret address in iCal format</strong> (Google
                    Calendar → Settings → Integrate calendar):
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-periwinkle leading-relaxed">
                  In Apple Calendar or iCloud, tap the share icon on your
                  calendar, turn on <strong>Public Calendar</strong>, and paste
                  the <code className="text-orchid">webcal://</code> link below
                  — or upload an <code className="text-orchid">.ics</code> file.
                </p>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (icsUrl.trim()) {
                    void runRealCalendarSync({ icsUrl: icsUrl.trim() });
                  }
                }}
                className="flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-periwinkle" />
                  <input
                    type="text"
                    inputMode="url"
                    value={icsUrl}
                    onChange={(e) => setIcsUrl(e.target.value)}
                    placeholder={
                      calendarProvider === "apple_calendar"
                        ? "Paste webcal:// or iCloud .ics URL..."
                        : "Paste https://calendar.google.com/.../basic.ics"
                    }
                    className="min-h-10 w-full rounded-full bg-midnight-surface pl-9 pr-3 py-2 text-xs text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-orchid/50"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isCalendarSyncing || !icsUrl.trim()}
                  className="min-h-10 shrink-0 rounded-full bg-orchid px-4 py-2 text-xs font-bold text-on-orchid disabled:opacity-40 cursor-pointer"
                >
                  {isCalendarSyncing ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    "Sync"
                  )}
                </button>
              </form>

              <div>
                <input
                  ref={icsFileInputRef}
                  type="file"
                  accept=".ics,text/calendar,text/plain"
                  onChange={handleIcsFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isCalendarSyncing}
                  onClick={() => icsFileInputRef.current?.click()}
                  className="min-h-10 w-full rounded-full bg-midnight-surface hover:bg-white/15 px-3 py-2 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <FileUp className="h-3.5 w-3.5 text-orchid" />
                  <span>Upload .ics calendar file from device</span>
                </button>
              </div>

              {calendarError && (
                <p className="rounded-2xl bg-error-container px-3 py-2 text-xs text-on-error-container">
                  {calendarError}
                </p>
              )}

              {calendarStatus && (
                <p className="rounded-2xl bg-green-container px-3 py-2 text-xs font-semibold text-on-green-container">
                  {calendarStatus}
                </p>
              )}
            </div>

            {syncedClasses.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Synced Classes ({syncedClasses.length})
                </h2>
                <div className="space-y-1.5">
                  {syncedClasses.map((cls) => (
                    <div
                      key={cls.id}
                      className="rounded-2xl bg-surface-low px-3.5 py-2.5 flex items-center gap-2.5"
                    >
                      <StudioLogo studioName={cls.studioName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-on-surface truncate">
                          {cls.studioName} · {cls.className}
                        </p>
                        <p className="text-[11px] text-on-surface-variant">
                          {cls.timeLabel}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-surface-low p-3.5 flex items-start gap-2.5 text-xs text-on-surface-variant">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#146C2E] mt-0.5" />
              <span>
                Only fitness studio bookings are saved. Personal events are
                discarded in memory and you can disconnect anytime in Settings.
              </span>
            </div>
          </section>
        )}

        {/* STEP 5: Sync Contacts & Find Friends (Dedicated Step!) */}
        {step === 5 && (
          <section className="space-y-5">
            <div className="space-y-1.5">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface">
                Find your friends
              </h1>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Sync your contacts to see who&apos;s already taking classes in{" "}
                <strong>{city}</strong>.
              </p>
            </div>

            {/* Sync Contacts Card */}
            <div className="rounded-[24px] bg-primary-container/60 p-4 flex items-center justify-between gap-3">
              <input
                ref={vcfInputRef}
                type="file"
                accept=".vcf,text/vcard,text/x-vcard"
                onChange={handleVcfUpload}
                className="hidden"
              />
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 shrink-0 rounded-2xl bg-primary text-on-primary inline-flex items-center justify-center">
                  <Contact className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-on-surface">
                    Sync Contacts
                  </p>
                  <p className="text-xs text-on-surface-variant truncate">
                    {contactsSynced
                      ? `${contactsCount} device contact(s) synced`
                      : "Access your phone contacts"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSyncContacts}
                className={`min-h-10 shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  contactsSynced
                    ? "bg-green-container text-on-green-container"
                    : "bg-primary text-on-primary hover:bg-primary-hover"
                }`}
              >
                {contactsSynced ? "Sync More" : "Sync"}
              </button>
            </div>

            {contactsNote && (
              <p className="text-xs font-medium text-[#146C2E] px-1">
                {contactsNote}
              </p>
            )}

            {contactsError && (
              <p className="rounded-2xl bg-error-container px-3.5 py-2 text-xs font-medium text-on-error-container">
                {contactsError}
              </p>
            )}

            {/* Matched / Suggested Friends */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  {deviceContacts.length > 0
                    ? "From Your Contacts & Studios"
                    : "People at Your Studios"}
                </h2>
                <span className="text-xs font-semibold text-primary">
                  {addedFriendIds.length} added
                </span>
              </div>

              <div className="rounded-[24px] bg-surface-low divide-y divide-outline-variant/60 overflow-hidden">
                {[...deviceContacts, ...SUGGESTED_CLASSMATES].map((person) => {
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

        {/* STEP 6: Notifications Opt-In (Dedicated Step!) */}
        {step === 6 && (
          <section className="space-y-5">
            <div className="space-y-1.5">
              <div className="h-11 w-11 rounded-2xl bg-primary-container text-on-primary-container inline-flex items-center justify-center mb-2">
                <Bell className="h-5 w-5" />
              </div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface">
                Never miss a class with friends
              </h1>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Choose which alerts you want—you can change these anytime in{" "}
                <strong>Settings</strong>.
              </p>
            </div>

            <div className="rounded-[28px] bg-surface-low p-4 space-y-2.5">
              {[
                {
                  label: "Friends booking nearby studios",
                  desc: "Notify me when friends book classes at studios near me",
                  checked: notifyFriendClasses,
                  toggle: () => setNotifyFriendClasses((v) => !v),
                },
                {
                  label: "Off-peak 2-for-1 drops",
                  desc: "Last-minute open spots at my followed studios",
                  checked: notifyOffPeakDrops,
                  toggle: () => setNotifyOffPeakDrops((v) => !v),
                },
                {
                  label: "Coach & thread replies",
                  desc: "Song requests, sprint challenges, and replies",
                  checked: notifyCoachReplies,
                  toggle: () => setNotifyCoachReplies((v) => !v),
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl bg-surface-bright px-4 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-on-surface">
                      {item.label}
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      {item.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.checked}
                    onClick={item.toggle}
                    className={`relative h-7 w-12 shrink-0 rounded-full transition cursor-pointer ${
                      item.checked ? "bg-primary" : "bg-outline"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                        item.checked ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STEP 7: Onboarding Confirmation Screen */}
        {step === 7 && (
          <section className="space-y-6 py-4">
            <div className="rounded-[32px] bg-midnight text-white p-7 text-center space-y-4">
              <div className="mx-auto w-fit relative">
                <MemberAvatar
                  firstName={firstName || "Ian"}
                  color={avatarColor}
                  size="lg"
                  showStatusDot={false}
                  avatarMode={avatarMode}
                  customPhotoUrl={
                    avatarMode === "photo" ? customAvatarDataUrl : null
                  }
                />
                <span className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-green-container text-on-green-container ring-2 ring-midnight inline-flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
              </div>

              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-orchid px-3 py-0.5 text-[11px] font-bold text-on-orchid">
                  <Sparkles className="h-3 w-3" />
                  <span>All set!</span>
                </span>
                <h1 className="font-display text-3xl font-extrabold text-white">
                  Welcome to Tandem, {firstName}!
                </h1>
                <p className="text-sm text-periwinkle leading-relaxed">
                  Your profile is saved and synced for <strong>{city}</strong>.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2">
                <div className="rounded-2xl bg-midnight-surface p-3">
                  <p className="text-lg font-extrabold text-white">
                    {selectedStudioIds.length}
                  </p>
                  <p className="text-[11px] text-periwinkle">Studios</p>
                </div>
                <div className="rounded-2xl bg-midnight-surface p-3">
                  <p className="text-lg font-extrabold text-white">
                    {syncedClasses.length}
                  </p>
                  <p className="text-[11px] text-periwinkle">Synced</p>
                </div>
                <div className="rounded-2xl bg-midnight-surface p-3">
                  <p className="text-lg font-extrabold text-white">
                    {addedFriendIds.length}
                  </p>
                  <p className="text-[11px] text-periwinkle">Friends</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push("/")}
              className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary hover:bg-primary-hover transition cursor-pointer"
            >
              <span>Enter Tandem</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </section>
        )}
      </div>

      {/* Bottom Sticky Next / Finish CTA */}
      {step < 7 && (
        <div className="pt-2">
          {step < 6 ? (
            <button
              type="button"
              disabled={
                (step === 1 && !canContinueStep1) ||
                (step === 2 && !canContinueStep2)
              }
              onClick={() =>
                setStep((s) => (s + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7)
              }
              className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-40 transition cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isPending}
              onClick={handleCompleteOnboarding}
              className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60 transition cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Finishing Setup...</span>
                </>
              ) : (
                <>
                  <span>Complete Setup</span>
                  <CalendarCheck2 className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      )}
    </main>
  );
}
