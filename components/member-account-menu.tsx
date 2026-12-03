"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  Compass,
  LayoutDashboard,
  LogIn,
  LogOut,
  Settings,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { signOutMemberAction } from "@/app/actions/viewer";
import { MemberAvatar } from "@/components/member-avatar";
import { EXPERIENCE_LABELS, VIBE_LABELS } from "@/lib/utils/format";
import type {
  AvatarColor,
  ExperienceLevel,
  VibeTag,
} from "@/lib/types/database";

export function MemberAccountMenu({
  firstName,
  avatarColor,
  experienceLevel,
  vibeTag,
  studioName,
  studioSlug,
  isStudioAdmin = false,
}: {
  firstName: string;
  avatarColor: AvatarColor;
  experienceLevel?: ExperienceLevel;
  vibeTag?: VibeTag;
  studioName: string;
  studioSlug: string;
  isStudioAdmin?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement | null>(null);

  function handleSignOut() {
    setOpen(false);
    startTransition(async () => {
      await signOutMemberAction();
    });
  }

  useEffect(() => {
    if (!open) return;
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`${firstName}'s account`}
        aria-expanded={open}
        className="h-12 w-12 inline-flex items-center justify-center rounded-full transition hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
      >
        <MemberAvatar
          firstName={firstName}
          color={avatarColor}
          size="md"
          showStatusDot
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-3xl bg-surface-bright border border-outline-variant shadow-xl p-4 space-y-3.5 z-50">
          <div className="flex items-center gap-3">
            <MemberAvatar
              firstName={firstName}
              color={avatarColor}
              size="md"
              showStatusDot
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-on-surface truncate">
                {firstName}
              </p>
              <p className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                <Sparkles className="h-3 w-3" />
                <span>
                  {isStudioAdmin
                    ? `${studioName} Admin`
                    : `${studioName} Member`}
                </span>
              </p>
            </div>
          </div>

          {(experienceLevel || vibeTag) && (
            <p className="text-xs text-on-surface-variant">
              {[
                experienceLevel ? EXPERIENCE_LABELS[experienceLevel] : null,
                vibeTag ? VIBE_LABELS[vibeTag] : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}

          <div className="border-t border-outline-variant pt-2.5 space-y-2">
            {isStudioAdmin && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary hover:bg-primary-hover px-4 py-2 text-xs font-semibold transition"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Studio Manager Dashboard</span>
              </Link>
            )}

            <Link
              href="/settings"
              onClick={() => setOpen(false)}
              className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-full bg-surface-low hover:bg-surface-container px-4 py-2 text-xs font-semibold text-on-surface transition"
            >
              <Settings className="h-3.5 w-3.5 text-primary" />
              <span>Settings</span>
            </Link>

            <Link
              href="/onboarding"
              onClick={() => setOpen(false)}
              className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-full bg-surface-low hover:bg-surface-container px-4 py-2 text-xs font-semibold text-on-surface transition"
            >
              <Compass className="h-3.5 w-3.5 text-primary" />
              <span>Onboarding Flow</span>
            </Link>

            <Link
              href="/signup"
              onClick={() => setOpen(false)}
              className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-full bg-surface-low hover:bg-surface-container px-4 py-2 text-xs font-semibold text-on-surface transition"
            >
              <UserPlus className="h-3.5 w-3.5 text-primary" />
              <span>Member Sign Up</span>
            </Link>

            <Link
              href={`/join/${studioSlug}`}
              onClick={() => setOpen(false)}
              className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-full bg-surface-low hover:bg-surface-container px-4 py-2 text-xs font-semibold text-on-surface transition"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
              <span>Studio Preferences</span>
            </Link>

            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="min-h-10 inline-flex items-center justify-center gap-1.5 rounded-full bg-surface-low hover:bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface transition"
              >
                <LogIn className="h-3.5 w-3.5 text-primary" />
                <span>Sign In</span>
              </Link>

              <button
                type="button"
                disabled={isPending}
                onClick={handleSignOut}
                className="min-h-10 inline-flex items-center justify-center gap-1.5 rounded-full bg-error-container/70 hover:bg-error-container disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-on-error-container transition cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
