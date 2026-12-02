import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import { getClaimConfirmationData } from "@/lib/data";
import {
  EXPERIENCE_LABELS,
  formatDropDateTime,
  VIBE_LABELS,
} from "@/lib/utils/format";
import { MemberAvatar } from "@/components/member-avatar";
import { MemberAccountMenu } from "@/components/member-account-menu";
import { BuddyChatDrawer } from "@/components/buddy-chat-drawer";
import { FloatingBottomNav } from "@/components/floating-bottom-nav";

export default async function ClaimConfirmationPage({
  params,
}: {
  params: Promise<{ claimId: string }>;
}) {
  const { claimId } = await params;
  const data = await getClaimConfirmationData(claimId);

  if (!data) {
    return (
      <main className="flex-1 mx-auto w-full max-w-md px-5 py-12 flex flex-col justify-center">
        <div className="rounded-3xl bg-surface-bright p-6 space-y-4 text-center shadow-xs">
          <h1 className="font-display text-2xl font-semibold text-on-surface">
            Reservation not found
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Check your SMS link from your studio to view your reservation.
          </p>
          <Link
            href="/"
            className="min-h-12 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary"
          >
            Back to Connect Feed
          </Link>
        </div>
      </main>
    );
  }

  const {
    claim,
    drop,
    studio,
    memberId,
    memberFirstName,
    memberAvatarColor,
    buddy,
    buddyMessages,
  } = data;

  return (
    <main className="flex-1 mx-auto w-full max-w-md sm:max-w-lg px-5 pt-5 pb-28 sm:pt-8 flex flex-col justify-between gap-6">
      <div className="space-y-5">
        {/* App Top Bar */}
        <header className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3.5 py-1.5 text-xs font-semibold text-on-primary-container">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{studio.name}</span>
          </span>

          <MemberAccountMenu
            firstName={memberFirstName}
            avatarColor={memberAvatarColor}
            studioName={studio.name}
            studioSlug={studio.slug}
          />
        </header>

        {/* State 1: pending_match (single flat surface) */}
        {claim.status === "pending_match" && (
          <section className="rounded-3xl bg-surface-bright p-6 space-y-3 shadow-[0_1px_2px_rgba(27,31,28,0.05)]">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-tertiary">
              <Clock className="h-4 w-4" />
              <span>Pairing in Progress</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-on-surface leading-snug">
              Spot reserved! We&apos;re pairing you with a studio buddy and will
              text you the second they claim.
            </h1>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              You can also browse studio threads on the{" "}
              <strong>Connect</strong> tab below anytime.
            </p>
          </section>
        )}

        {/* State 2: matched (single flat surface — no nested white box inside) */}
        {claim.status === "matched" && (
          <section className="rounded-3xl bg-primary-container/55 p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center -space-x-2.5">
                <MemberAvatar
                  firstName={memberFirstName}
                  color={memberAvatarColor}
                  size="lg"
                />
                {buddy && (
                  <MemberAvatar
                    firstName={buddy.first_name}
                    color={buddy.avatar_color}
                    size="lg"
                    showStatusDot
                  />
                )}
              </div>
              <span className="rounded-full bg-primary text-on-primary px-3 py-1 text-xs font-semibold">
                Class Buddy Matched
              </span>
            </div>

            <div className="space-y-1.5">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-on-surface leading-snug">
                You&apos;re paired with{" "}
                {buddy?.first_name ?? "a Studio Buddy"}
              </h1>
              {buddy && (
                <p className="text-sm font-semibold text-primary">
                  {EXPERIENCE_LABELS[buddy.experience_level]} ·{" "}
                  {VIBE_LABELS[buddy.vibe_tag]}
                </p>
              )}
              <p className="text-sm text-on-surface-variant leading-relaxed pt-1">
                Say a quick hello at reception 5 minutes before class—your
                buddy is booked for the same session so neither of you walks in
                solo.
              </p>
            </div>

            {buddy && (
              <BuddyChatDrawer
                dropId={drop.id}
                claimId={claim.id}
                classNameTitle={drop.class_name}
                viewer={{
                  id: memberId,
                  first_name: memberFirstName,
                  avatar_color: memberAvatarColor,
                }}
                buddy={{
                  memberId: buddy.memberId,
                  first_name: buddy.first_name,
                  avatar_color: buddy.avatar_color,
                }}
                initialMessages={buddyMessages}
                variant="primary"
              />
            )}
          </section>
        )}

        {/* State 3: confirmed (Bring a Friend 2-for-1) */}
        {claim.status === "confirmed" && (
          <section className="rounded-3xl bg-primary-container/55 p-6 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
              <UserPlus className="h-4 w-4" />
              <span>2-for-1 Confirmed</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-on-surface leading-snug">
              Your 2-for-1 Bring-a-Friend pass is held!
            </h1>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Two spots have been claimed for you and your guest. Complete your
              studio booking below and check in together at reception.
            </p>
          </section>
        )}

        {/* Flat Class Details + Primary Checkout CTA */}
        <section className="rounded-3xl bg-surface-bright p-6 space-y-4 shadow-[0_1px_2px_rgba(27,31,28,0.05)]">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Class Details
            </p>
            <h2 className="font-display text-xl font-semibold text-on-surface">
              {drop.class_name}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4 text-primary" />
                <span>with {drop.instructor_name}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-primary" />
                <span>{formatDropDateTime(drop.starts_at)}</span>
              </span>
            </div>
          </div>

          <a
            href={`/claim/${claim.id}/checkout`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-center text-sm font-semibold text-on-primary transition hover:bg-primary-hover active:scale-[0.99]"
          >
            <span>Complete Booking at {studio.name}</span>
            <ExternalLink className="h-4 w-4 shrink-0" />
          </a>

          {claim.checkout_clicked_at && (
            <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-primary">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Checkout opened—see you in the studio!</span>
            </p>
          )}
        </section>
      </div>

      <footer className="flex items-center justify-center gap-2 text-xs text-on-surface-variant text-center pt-2">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
        <span>
          Privacy protected • Last names and phone numbers are never shared.
        </span>
      </footer>

      <FloatingBottomNav
        active="signup"
        connectHref="/"
        signUpHref="/drops"
        signUpLabel="Sign Up"
      />
    </main>
  );
}
