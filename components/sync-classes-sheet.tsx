"use client";

import { useState } from "react";
import {
  CalendarCheck2,
  Check,
  Copy,
  Mail,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import { StudioLogo } from "@/components/studio-logo";

export interface SyncedClassItem {
  id: string;
  studioName: string;
  neighborhood: string;
  className: string;
  timeLabel: string;
  source: "google_calendar" | "apple_calendar" | "email_forward";
}

const DETECTED_CALENDAR_CLASSES: SyncedClassItem[] = [
  {
    id: "sync-aarmy-cycle",
    studioName: "Aarmy",
    neighborhood: "NoHo",
    className: "Cycle (NoHo)",
    timeLabel: "Thu • 9:30 AM",
    source: "google_calendar",
  },
  {
    id: "sync-solidcore-sig50",
    studioName: "[solidcore]",
    neighborhood: "SoHo",
    className: "Signature50: Full Body",
    timeLabel: "Thu • 12:15 PM",
    source: "google_calendar",
  },
  {
    id: "sync-barrys-abs",
    studioName: "Barry's",
    neighborhood: "NoHo",
    className: "RUN x LIFT: Abs & Ass (50 min)",
    timeLabel: "Thu • 12:20 PM",
    source: "google_calendar",
  },
  {
    id: "sync-forma-power",
    studioName: "Forma Pilates",
    neighborhood: "SoHo",
    className: "Power Reformer Session SoHo",
    timeLabel: "Fri • 11:30 AM",
    source: "google_calendar",
  },
];

const SAMPLE_EMAIL_CLASS: SyncedClassItem = {
  id: "sync-rumble-email",
  studioName: "Rumble Boxing",
  neighborhood: "NoHo",
  className: "SIGNATURE: FULL BODY (45 MIN)",
  timeLabel: "Fri • 12:00 PM",
  source: "email_forward",
};

export function SyncClassesSheet({
  open,
  onClose,
  viewerFirstName,
  syncedClasses,
  onUpdateSyncedClasses,
}: {
  open: boolean;
  onClose: () => void;
  viewerFirstName: string;
  syncedClasses: SyncedClassItem[];
  onUpdateSyncedClasses: (next: SyncedClassItem[]) => void;
}) {
  const [activeMethod, setActiveMethod] = useState<"calendar" | "email">(
    "calendar"
  );
  const [calendarProvider, setCalendarProvider] = useState<
    "google" | "apple" | null
  >(syncedClasses.some((c) => c.source !== "email_forward") ? "google" : null);
  const [isScanning, setIsScanning] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [emailImported, setEmailImported] = useState(
    syncedClasses.some((c) => c.id === SAMPLE_EMAIL_CLASS.id)
  );

  if (!open) return null;

  const forwardAddress = `${viewerFirstName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")}+sync@tandem.app`;

  const syncedIds = new Set(syncedClasses.map((c) => c.id));

  function handleConnectCalendar(provider: "google" | "apple") {
    setCalendarProvider(provider);
    setIsScanning(true);

    setTimeout(() => {
      setIsScanning(false);
      // Auto-select first 2 detected studio classes on first connect
      if (syncedClasses.length === 0) {
        onUpdateSyncedClasses(
          DETECTED_CALENDAR_CLASSES.slice(0, 2).map((item) => ({
            ...item,
            source:
              provider === "apple" ? "apple_calendar" : "google_calendar",
          }))
        );
      }
    }, 550);
  }

  function handleToggleClass(item: SyncedClassItem) {
    if (syncedIds.has(item.id)) {
      onUpdateSyncedClasses(syncedClasses.filter((c) => c.id !== item.id));
    } else {
      onUpdateSyncedClasses([
        ...syncedClasses,
        {
          ...item,
          source:
            calendarProvider === "apple"
              ? "apple_calendar"
              : "google_calendar",
        },
      ]);
    }
  }

  function handleCopyForwardAddress() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(forwardAddress).catch(() => {});
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  }

  function handleSimulateEmailImport() {
    if (!syncedIds.has(SAMPLE_EMAIL_CLASS.id)) {
      onUpdateSyncedClasses([...syncedClasses, SAMPLE_EMAIL_CLASS]);
    }
    setEmailImported(true);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sync My Classes"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-t-[32px] sm:rounded-[32px] bg-surface-bright overflow-hidden shadow-2xl flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="bg-midnight text-white px-5 pt-5 pb-4 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orchid px-2.5 py-0.5 text-[10px] font-bold text-on-orchid">
              <Sparkles className="h-3 w-3" />
              <span>Works with every studio app</span>
            </span>
            <h2 className="font-display text-xl font-extrabold text-white">
              Sync My Classes
            </h2>
            <p className="text-xs text-periwinkle leading-relaxed">
              Booked directly in Aarmy, Barry&apos;s, [solidcore], or ClassPass?
              Auto-sync them to <strong>My classes</strong> and your Friends
              calendar.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sync modal"
            className="h-9 w-9 shrink-0 rounded-full bg-midnight-surface text-white/80 hover:bg-white/15 inline-flex items-center justify-center transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Method Switcher */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-full bg-surface-low p-1">
            <button
              type="button"
              onClick={() => setActiveMethod("calendar")}
              className={`min-h-10 rounded-full px-3 py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeMethod === "calendar"
                  ? "bg-primary text-on-primary shadow-2xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <CalendarCheck2 className="h-3.5 w-3.5" />
              <span>Calendar Sync</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveMethod("email")}
              className={`min-h-10 rounded-full px-3 py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeMethod === "email"
                  ? "bg-primary text-on-primary shadow-2xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Email Forward</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {activeMethod === "calendar" ? (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleConnectCalendar("google")}
                  className={`rounded-2xl p-3.5 text-left transition cursor-pointer ${
                    calendarProvider === "google"
                      ? "bg-primary-container text-on-primary-container ring-2 ring-primary"
                      : "bg-surface-low text-on-surface hover:bg-surface-container"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">Google Calendar</span>
                    {calendarProvider === "google" && (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    )}
                  </div>
                  <p className="text-[11px] opacity-75 mt-1">
                    Read-only studio events
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleConnectCalendar("apple")}
                  className={`rounded-2xl p-3.5 text-left transition cursor-pointer ${
                    calendarProvider === "apple"
                      ? "bg-primary-container text-on-primary-container ring-2 ring-primary"
                      : "bg-surface-low text-on-surface hover:bg-surface-container"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">Apple Calendar</span>
                    {calendarProvider === "apple" && (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    )}
                  </div>
                  <p className="text-[11px] opacity-75 mt-1">
                    iCloud / .ics auto-sync
                  </p>
                </button>
              </div>

              {isScanning ? (
                <div className="rounded-2xl bg-surface-low p-6 text-center space-y-2">
                  <RefreshCw className="mx-auto h-5 w-5 text-primary animate-spin" />
                  <p className="text-xs font-semibold text-on-surface">
                    Scanning upcoming studio bookings...
                  </p>
                </div>
              ) : calendarProvider ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                      Detected This Week
                    </h3>
                    <span className="text-[11px] font-semibold text-on-green-container bg-green-container rounded-full px-2.5 py-0.5">
                      {syncedClasses.length} synced
                    </span>
                  </div>

                  <div className="space-y-2">
                    {DETECTED_CALENDAR_CLASSES.map((item) => {
                      const active = syncedIds.has(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleToggleClass(item)}
                          className={`w-full rounded-2xl px-3.5 py-3 flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                            active
                              ? "bg-green-container/55 ring-1 ring-[#146C2E]/30"
                              : "bg-surface-low hover:bg-surface-container"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <StudioLogo
                              studioName={item.studioName}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-on-surface truncate">
                                {item.studioName} · {item.className}
                              </p>
                              <p className="text-[11px] text-on-surface-variant truncate">
                                {item.timeLabel} · {item.neighborhood}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`h-6 w-6 shrink-0 rounded-full inline-flex items-center justify-center transition ${
                              active
                                ? "bg-[#146C2E] text-white"
                                : "bg-surface-bright border border-outline"
                            }`}
                          >
                            {active && <Check className="h-3.5 w-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-on-surface-variant leading-relaxed rounded-2xl bg-surface-low p-4">
                  Tip: Turn on{" "}
                  <strong className="text-on-surface">
                    &ldquo;Add bookings to Calendar&rdquo;
                  </strong>{" "}
                  inside your Aarmy, Barry&apos;s, or [solidcore] app, then pick
                  your calendar above to sync automatically.
                </p>
              )}
            </>
          ) : (
            /* Email Forwarding Tab */
            <div className="space-y-3.5">
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Forward any studio booking confirmation email (or set an
                auto-forward filter) to your personal Tandem address:
              </p>

              <div className="rounded-2xl bg-surface-low p-3 flex items-center justify-between gap-2">
                <code className="text-xs font-mono font-semibold text-on-surface truncate pl-1">
                  {forwardAddress}
                </code>
                <button
                  type="button"
                  onClick={handleCopyForwardAddress}
                  className="min-h-9 shrink-0 inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-on-primary hover:bg-primary-hover transition cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="rounded-2xl bg-orchid-container/50 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-on-orchid">
                    Demo Confirmation Email
                  </span>
                  <span className="text-[11px] text-on-orchid/80">
                    Rumble Boxing NoHo
                  </span>
                </div>
                <p className="text-xs text-on-surface leading-relaxed">
                  &ldquo;You&apos;re booked for{" "}
                  <strong>SIGNATURE: FULL BODY (45 MIN)</strong> with Jess Leigh
                  on <strong>Fri • 12:00 PM</strong> at 700 Broadway.&rdquo;
                </p>
                <button
                  type="button"
                  onClick={handleSimulateEmailImport}
                  disabled={emailImported}
                  className={`min-h-10 w-full inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                    emailImported
                      ? "bg-green-container text-on-green-container"
                      : "bg-midnight text-orchid hover:opacity-95"
                  }`}
                >
                  {emailImported ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Imported to My classes</span>
                    </>
                  ) : (
                    <>
                      <Mail className="h-3.5 w-3.5" />
                      <span>Simulate Forwarding This Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Done Footer */}
        <div className="border-t border-outline-variant/80 px-5 py-3.5 bg-surface-bright flex items-center justify-between gap-3">
          <span className="text-xs text-on-surface-variant">
            {syncedClasses.length === 0
              ? "No external classes synced yet"
              : `${syncedClasses.length} ${
                  syncedClasses.length === 1 ? "class" : "classes"
                } synced to My classes`}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-on-primary hover:bg-primary-hover transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
