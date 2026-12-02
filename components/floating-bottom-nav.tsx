"use client";

import Link from "next/link";
import { CalendarPlus, Compass, Ticket, Users } from "lucide-react";

export function FloatingBottomNav({
  active,
  connectHref = "/",
  signUpHref = "/drops",
  friendsHref = "/friends",
  signUpLabel = "Sign Up",
  isClassPass = false,
}: {
  active: "connect" | "signup" | "friends";
  connectHref?: string;
  signUpHref?: string;
  friendsHref?: string;
  signUpLabel?: string;
  isClassPass?: boolean;
}) {
  return (
    <nav
      aria-label="App navigation"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 rounded-full bg-surface-bright/95 backdrop-blur-md border border-outline-variant/90 shadow-lg p-1.5"
    >
      <div className="flex items-center gap-1.5">
        {/* Left: Sign Up */}
        <Link
          href={signUpHref}
          aria-label={signUpLabel}
          title={signUpLabel}
          aria-current={active === "signup" ? "page" : undefined}
          className={`h-12 w-14 inline-flex items-center justify-center rounded-full transition ${
            active === "signup"
              ? "bg-primary text-on-primary shadow-xs"
              : "text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
          }`}
        >
          {isClassPass ? (
            <Ticket className="h-5 w-5" />
          ) : (
            <CalendarPlus className="h-5 w-5" />
          )}
        </Link>

        {/* Middle: Feed */}
        <Link
          href={connectHref}
          aria-label="Feed"
          title="Feed"
          aria-current={active === "connect" ? "page" : undefined}
          className={`h-12 w-14 inline-flex items-center justify-center rounded-full transition ${
            active === "connect"
              ? "bg-primary text-on-primary shadow-xs"
              : "text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
          }`}
        >
          <Compass className="h-5 w-5" />
        </Link>

        {/* Right: Friends */}
        <Link
          href={friendsHref}
          aria-label="Friends"
          title="Friends"
          aria-current={active === "friends" ? "page" : undefined}
          className={`h-12 w-14 inline-flex items-center justify-center rounded-full transition ${
            active === "friends"
              ? "bg-primary text-on-primary shadow-xs"
              : "text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
          }`}
        >
          <Users className="h-5 w-5" />
        </Link>
      </div>
    </nav>
  );
}
