"use client";

import Link from "next/link";
import { Home, ShoppingCart, Ticket, Users } from "lucide-react";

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
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 rounded-full bg-surface-bright/95 backdrop-blur-md border border-outline-variant/80 shadow-[0_6px_22px_rgba(11,87,208,0.12)] p-1.5"
    >
      <div className="flex items-center gap-1.5">
        {/* First: Home */}
        <Link
          href={connectHref}
          aria-label="Home"
          title="Home"
          aria-current={active === "connect" ? "page" : undefined}
          className={`h-12 w-14 inline-flex items-center justify-center rounded-full transition ${
            active === "connect"
              ? "bg-cooling-container text-on-cooling"
              : "text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
          }`}
        >
          <Home className="h-5 w-5" />
        </Link>

        {/* Middle: Friends */}
        <Link
          href={friendsHref}
          aria-label="Friends"
          title="Friends"
          aria-current={active === "friends" ? "page" : undefined}
          className={`h-12 w-14 inline-flex items-center justify-center rounded-full transition ${
            active === "friends"
              ? "bg-cooling-container text-on-cooling"
              : "text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
          }`}
        >
          <Users className="h-5 w-5" />
        </Link>

        {/* Right: Sign Up */}
        <Link
          href={signUpHref}
          aria-label={signUpLabel}
          title={signUpLabel}
          aria-current={active === "signup" ? "page" : undefined}
          className={`h-12 w-14 inline-flex items-center justify-center rounded-full transition ${
            active === "signup"
              ? "bg-cooling-container text-on-cooling"
              : "text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
          }`}
        >
          {isClassPass ? (
            <Ticket className="h-5 w-5" />
          ) : (
            <ShoppingCart className="h-5 w-5" />
          )}
        </Link>
      </div>
    </nav>
  );
}
