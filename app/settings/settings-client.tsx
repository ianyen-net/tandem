"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  CalendarCheck2,
  Check,
  Contact,
  Loader2,
  Trash2,
} from "lucide-react";
import {
  deleteAccountAction,
  saveSyncedClassesAction,
  updateSettingsAction,
} from "@/app/actions/viewer";
import {
  SyncClassesSheet,
  type SyncedClassItem,
} from "@/components/sync-classes-sheet";
import { MemberAvatar } from "@/components/member-avatar";
import type { AvatarColor } from "@/lib/types/database";
import type {
  NotificationSettings,
  StoredUserPreferences,
} from "@/lib/viewer-session";

export function SettingsClient({
  viewer,
  initialPrefs,
}: {
  viewer: {
    id: string;
    first_name: string;
    avatar_color: AvatarColor;
  };
  initialPrefs: StoredUserPreferences;
}) {
  const [notifications, setNotifications] = useState<NotificationSettings>(
    initialPrefs.notifications
  );
  const [contactsSynced, setContactsSynced] = useState(
    initialPrefs.contactsSynced
  );
  const [contactsCount, setContactsCount] = useState(
    initialPrefs.contactsSyncedCount
  );
  const [syncedClasses, setSyncedClasses] = useState<SyncedClassItem[]>(
    initialPrefs.syncedClasses
  );
  const [syncSheetOpen, setSyncSheetOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function showSaved(msg: string) {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 2000);
  }

  function toggleNotification(key: keyof NotificationSettings) {
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);
    startTransition(async () => {
      await updateSettingsAction({ notifications: next });
      showSaved("Notification preferences saved");
    });
  }

  function handleToggleContactsSync() {
    const nextSynced = !contactsSynced;
    const nextCount = nextSynced ? 6 : 0;
    setContactsSynced(nextSynced);
    setContactsCount(nextCount);
    startTransition(async () => {
      await updateSettingsAction({
        contactsSynced: nextSynced,
        contactsSyncedCount: nextCount,
      });
      showSaved(nextSynced ? "Contacts synced" : "Contacts disconnected");
    });
  }

  function handleDisconnectCalendar() {
    setSyncedClasses([]);
    startTransition(async () => {
      await updateSettingsAction({ clearCalendar: true });
      showSaved("Calendar disconnected");
    });
  }

  function handleUpdateSyncedClasses(next: SyncedClassItem[]) {
    setSyncedClasses(next);
    void saveSyncedClassesAction(next);
  }

  function handleDeleteAccount() {
    startTransition(async () => {
      await deleteAccountAction();
    });
  }

  return (
    <main className="flex-1 mx-auto w-full max-w-md sm:max-w-lg px-5 py-6 pb-16 space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Back to Home"
            className="h-10 w-10 rounded-full bg-surface-low text-on-surface inline-flex items-center justify-center hover:bg-surface-container transition"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-on-surface">
            Settings
          </h1>
        </div>

        <MemberAvatar
          firstName={viewer.first_name}
          color={viewer.avatar_color}
          size="sm"
          avatarMode={initialPrefs.avatarMode}
          customPhotoUrl={initialPrefs.customAvatarDataUrl}
        />
      </header>

      {savedToast && (
        <div className="rounded-2xl bg-green-container px-4 py-2.5 text-xs font-semibold text-on-green-container flex items-center gap-2">
          <Check className="h-4 w-4" />
          <span>{savedToast}</span>
        </div>
      )}

      {/* 1. Notifications Management */}
      <section className="rounded-[28px] bg-surface-low p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" />
          <h2 className="font-display text-base font-bold text-on-surface">
            Notifications
          </h2>
        </div>

        <div className="space-y-2.5">
          {(
            [
              {
                key: "friendClassAlerts",
                label: "Friend class alerts",
                desc: "When Mario, Jina, or friends book a class near you",
              },
              {
                key: "offPeakDropAlerts",
                label: "Off-peak 2-for-1 drops",
                desc: "Last-minute open spots at studios you follow",
              },
              {
                key: "coachReplies",
                label: "Coach & thread replies",
                desc: "Song requests, challenges, and replies to your posts",
              },
              {
                key: "emailConfirmations",
                label: "Email confirmations",
                desc: "Account verification and booking summaries",
              },
            ] as const
          ).map((item) => {
            const on = notifications[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3 rounded-2xl bg-surface-bright px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-on-surface">
                    {item.label}
                  </p>
                  <p className="text-xs text-on-surface-variant">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => toggleNotification(item.key)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition cursor-pointer ${
                    on ? "bg-primary" : "bg-outline"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                      on ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Calendar Sync Management */}
      <section className="rounded-[28px] bg-surface-low p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="h-4 w-4 text-primary" />
            <h2 className="font-display text-base font-bold text-on-surface">
              Calendar Sync
            </h2>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              syncedClasses.length > 0
                ? "bg-green-container text-on-green-container"
                : "bg-surface-container text-on-surface-variant"
            }`}
          >
            {syncedClasses.length > 0
              ? `${syncedClasses.length} synced`
              : "Not connected"}
          </span>
        </div>

        <p className="text-xs text-on-surface-variant leading-relaxed">
          Sync Google or Apple Calendar iCal feeds (`.ics`) to automatically
          populate <strong>My classes</strong>. Only fitness bookings are
          stored.
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSyncSheetOpen(true)}
            className="min-h-10 flex-1 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-primary hover:bg-primary-hover transition cursor-pointer"
          >
            {syncedClasses.length > 0 ? "Manage Calendar Sync" : "Connect Calendar"}
          </button>

          {syncedClasses.length > 0 && (
            <button
              type="button"
              disabled={isPending}
              onClick={handleDisconnectCalendar}
              className="min-h-10 rounded-full bg-surface-bright px-4 py-2 text-xs font-semibold text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition cursor-pointer"
            >
              Disconnect
            </button>
          )}
        </div>
      </section>

      {/* 3. Contacts Sync Management */}
      <section className="rounded-[28px] bg-surface-low p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Contact className="h-4 w-4 text-primary" />
            <h2 className="font-display text-base font-bold text-on-surface">
              Contacts Sync
            </h2>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              contactsSynced
                ? "bg-green-container text-on-green-container"
                : "bg-surface-container text-on-surface-variant"
            }`}
          >
            {contactsSynced ? `${contactsCount} matched` : "Off"}
          </span>
        </div>

        <p className="text-xs text-on-surface-variant leading-relaxed">
          Match phone contacts with friends taking boutique classes in your
          city. Disconnect anytime to remove synced contact matches.
        </p>

        <button
          type="button"
          disabled={isPending}
          onClick={handleToggleContactsSync}
          className={`min-h-10 w-full rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
            contactsSynced
              ? "bg-surface-bright text-on-surface hover:bg-error-container hover:text-on-error-container"
              : "bg-primary text-on-primary hover:bg-primary-hover"
          }`}
        >
          {contactsSynced ? "Disconnect Contacts Sync" : "Sync Phone Contacts"}
        </button>
      </section>

      {/* 4. Danger Zone: Delete Account */}
      <section className="rounded-[28px] bg-error-container/50 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Trash2 className="h-4 w-4 text-error" />
          <h2 className="font-display text-base font-bold text-on-error-container">
            Delete Account
          </h2>
        </div>

        <p className="text-xs text-on-error-container/85 leading-relaxed">
          Permanently remove your Tandem profile, preferences, synced classes,
          and friend connections from our server.
        </p>

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="min-h-11 w-full rounded-full bg-surface-bright px-4 py-2 text-xs font-semibold text-error hover:bg-error hover:text-white transition cursor-pointer"
          >
            Delete Account
          </button>
        ) : (
          <div className="space-y-2 pt-1">
            <p className="text-xs font-bold text-on-error-container">
              Are you sure? This action cannot be undone.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-10 rounded-full bg-surface-bright px-4 py-2 text-xs font-semibold text-on-surface cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleDeleteAccount}
                className="min-h-10 rounded-full bg-error px-4 py-2 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <span>Yes, Delete</span>
                )}
              </button>
            </div>
          </div>
        )}
      </section>

      <SyncClassesSheet
        open={syncSheetOpen}
        onClose={() => setSyncSheetOpen(false)}
        viewerFirstName={viewer.first_name}
        syncedClasses={syncedClasses}
        onUpdateSyncedClasses={handleUpdateSyncedClasses}
      />
    </main>
  );
}
