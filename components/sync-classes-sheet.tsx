"use client";

import { useRef, useState } from "react";
import {
  CalendarCheck2,
  Check,
  Copy,
  FileUp,
  Link2,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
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

const SAMPLE_REAL_ICS = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Tandem//Studio Booking Export//EN
BEGIN:VEVENT
UID:aarmy-noho-cycle-20261203
DTSTART:20261203T143000Z
SUMMARY:Aarmy - Cycle (NoHo)
LOCATION:636 Broadway, NoHo
DESCRIPTION:Booked via AARMY App with Coach Akin
END:VEVENT
BEGIN:VEVENT
UID:solidcore-soho-20261203
DTSTART:20261203T171500Z
SUMMARY:[solidcore] - Signature50: Full Body
LOCATION:259B Hudson St, SoHo
DESCRIPTION:Machine #6
END:VEVENT
BEGIN:VEVENT
UID:private-dentist-20261203
DTSTART:20261203T190000Z
SUMMARY:Dentist Appointment
LOCATION:Midtown
DESCRIPTION:Private personal event (automatically discarded)
END:VEVENT
END:VCALENDAR`;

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
  const [provider, setProvider] = useState<"google_calendar" | "apple_calendar">(
    "google_calendar"
  );
  const [icsUrl, setIcsUrl] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [emailImported, setEmailImported] = useState(
    syncedClasses.some((c) => c.id === SAMPLE_EMAIL_CLASS.id)
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const forwardAddress = `${viewerFirstName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")}+sync@tandem.app`;

  async function submitIcsToServer(payload: {
    icsUrl?: string;
    icsContent?: string;
  }) {
    setIsSyncing(true);
    setSyncError(null);
    setSyncMessage(null);
    try {
      const res = await fetch("/api/sync-calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, provider }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        syncedClasses?: SyncedClassItem[];
        newlyMatched?: number;
        totalEventsScanned?: number;
        privateEventsDiscarded?: number;
      };
      if (!res.ok || !data.ok) {
        setSyncError(data.error ?? "Calendar sync failed.");
        return;
      }
      if (data.syncedClasses) {
        onUpdateSyncedClasses(data.syncedClasses);
      }
      setSyncMessage(
        `Synced ${data.newlyMatched ?? 0} studio class(es) from ${
          data.totalEventsScanned ?? 0
        } events (${data.privateEventsDiscarded ?? 0} private non-fitness events discarded).`
      );
      setIcsUrl("");
    } catch {
      setSyncError("Network error while syncing calendar.");
    } finally {
      setIsSyncing(false);
    }
  }

  function handleIcsFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      if (text) {
        void submitIcsToServer({ icsContent: text });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleRemoveClass(id: string) {
    onUpdateSyncedClasses(syncedClasses.filter((c) => c.id !== id));
  }

  function handleCopyForwardAddress() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(forwardAddress).catch(() => {});
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  }

  function handleSimulateEmailImport() {
    if (!syncedClasses.some((c) => c.id === SAMPLE_EMAIL_CLASS.id)) {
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
      <div className="w-full max-w-md rounded-t-[32px] sm:rounded-[32px] bg-surface-bright overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-midnight text-white px-5 pt-5 pb-4 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orchid px-2.5 py-0.5 text-[10px] font-bold text-on-orchid">
              <Sparkles className="h-3 w-3" />
              <span>Live iCal (.ics) &amp; Email Sync</span>
            </span>
            <h2 className="font-display text-xl font-extrabold text-white">
              Sync My Classes
            </h2>
            <p className="text-xs text-periwinkle leading-relaxed">
              Connect your Google or Apple Calendar iCal feed or upload a studio
              `.ics` booking file. Non-fitness events are automatically discarded.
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
              <span>Calendar (.ics)</span>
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
              {/* Direct Google Calendar OAuth Button */}
              <a
                href="/api/auth/google?calendar=1&returnTo=/"
                className="min-h-11 w-full rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-primary hover:bg-primary-hover inline-flex items-center justify-center gap-2 transition"
              >
                <CalendarCheck2 className="h-4 w-4" />
                <span>Connect Google Calendar API</span>
              </a>

              {/* Provider selector */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setProvider("google_calendar")}
                  className={`rounded-2xl p-3 text-left transition cursor-pointer ${
                    provider === "google_calendar"
                      ? "bg-primary-container text-on-primary-container ring-2 ring-primary"
                      : "bg-surface-low text-on-surface hover:bg-surface-container"
                  }`}
                >
                  <p className="text-xs font-bold">Google Calendar</p>
                  <p className="text-[11px] opacity-75">Secret iCal URL / .ics</p>
                </button>
                <button
                  type="button"
                  onClick={() => setProvider("apple_calendar")}
                  className={`rounded-2xl p-3 text-left transition cursor-pointer ${
                    provider === "apple_calendar"
                      ? "bg-primary-container text-on-primary-container ring-2 ring-primary"
                      : "bg-surface-low text-on-surface hover:bg-surface-container"
                  }`}
                >
                  <p className="text-xs font-bold">Apple Calendar</p>
                  <p className="text-[11px] opacity-75">iCloud webcal:// / .ics</p>
                </button>
              </div>

              {/* Real .ics URL Sync Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (icsUrl.trim()) {
                    void submitIcsToServer({ icsUrl: icsUrl.trim() });
                  }
                }}
                className="space-y-2"
              >
                <label
                  htmlFor="ics-url-input"
                  className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant"
                >
                  Paste iCal / webcal:// URL
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Link2 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-on-surface-variant" />
                    <input
                      id="ics-url-input"
                      type="url"
                      value={icsUrl}
                      onChange={(e) => setIcsUrl(e.target.value)}
                      placeholder="https://calendar.google.com/calendar/ical/..."
                      className="min-h-10 w-full rounded-full bg-surface-low pl-9 pr-3 py-2 text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary/25"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSyncing || !icsUrl.trim()}
                    className="min-h-10 shrink-0 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-40 transition cursor-pointer"
                  >
                    {isSyncing ? (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      "Sync"
                    )}
                  </button>
                </div>
              </form>

              {/* Upload .ics File OR Test Live Parser */}
              <div className="grid grid-cols-2 gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".ics,text/calendar"
                  onChange={handleIcsFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-10 rounded-full bg-surface-low hover:bg-surface-container px-3 py-2 text-xs font-semibold text-on-surface inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <FileUp className="h-3.5 w-3.5 text-primary" />
                  <span>Upload .ics File</span>
                </button>

                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() =>
                    void submitIcsToServer({ icsContent: SAMPLE_REAL_ICS })
                  }
                  className="min-h-10 rounded-full bg-orchid-container hover:bg-orchid px-3 py-2 text-xs font-semibold text-on-orchid inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Test Sample .ics</span>
                </button>
              </div>

              {syncError && (
                <p className="rounded-2xl bg-error-container px-3.5 py-2.5 text-xs font-medium text-on-error-container">
                  {syncError}
                </p>
              )}

              {syncMessage && (
                <p className="rounded-2xl bg-green-container px-3.5 py-2.5 text-xs font-medium text-on-green-container">
                  {syncMessage}
                </p>
              )}

              {/* Synced Classes List */}
              {syncedClasses.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                    Synced to Your Account ({syncedClasses.length})
                  </h3>
                  <div className="space-y-1.5">
                    {syncedClasses.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl bg-surface-low px-3.5 py-2.5 flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <StudioLogo studioName={item.studioName} size="sm" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-on-surface truncate">
                              {item.studioName} · {item.className}
                            </p>
                            <p className="text-[11px] text-on-surface-variant truncate">
                              {item.timeLabel} · {item.neighborhood}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveClass(item.id)}
                          aria-label={`Remove ${item.className}`}
                          className="h-8 w-8 shrink-0 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Privacy Notice */}
              <div className="rounded-2xl bg-surface-low p-3 flex items-start gap-2 text-[11px] text-on-surface-variant leading-relaxed">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#146C2E] mt-0.5" />
                <span>
                  Privacy-first: Tandem only saves events matching fitness
                  studios. All personal/non-fitness events are discarded in
                  memory and never stored.
                </span>
              </div>
            </>
          ) : (
            /* Email Forwarding Tab */
            <div className="space-y-3.5">
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Forward any studio booking confirmation email to your personal
                Tandem address—zero calendar access required:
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
                    Test Confirmation Email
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
                      <span>Import This Booking</span>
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
              ? "No classes synced yet"
              : `${syncedClasses.length} ${
                  syncedClasses.length === 1 ? "class" : "classes"
                } saved to your account`}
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
