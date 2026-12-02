import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { getDropPageData } from "@/lib/data";
import { formatDropDateTime } from "@/lib/utils/format";
import { MemberAccountMenu } from "@/components/member-account-menu";
import { FloatingBottomNav } from "@/components/floating-bottom-nav";
import { DropActionCards } from "./drop-actions";
import { PhoneLookupCard } from "./phone-lookup-card";

export default async function DropSignUpPage({
  params,
  searchParams,
}: {
  params: Promise<{ dropId: string }>;
  searchParams: Promise<{ m?: string }>;
}) {
  const { dropId } = await params;
  const { m: memberId } = await searchParams;

  const data = await getDropPageData(dropId, memberId);

  if (!data) {
    return (
      <main className="flex-1 mx-auto w-full max-w-md px-5 py-12 flex flex-col justify-center">
        <div className="rounded-3xl bg-surface-bright p-6 space-y-4 text-center shadow-xs">
          <h1 className="font-display text-2xl font-semibold text-on-surface">
            Drop link not found
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            This class drop link may have been removed or mistyped.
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

  const { drop, studio, member, existingClaimId } = data;
  const spotsRemaining = Math.max(0, drop.spots_total - drop.spots_claimed);
  const isDropOpen = drop.status === "active" && spotsRemaining > 0;

  return (
    <main className="flex-1 mx-auto w-full max-w-md sm:max-w-lg px-5 pt-5 pb-28 sm:pt-8 flex flex-col justify-between gap-6">
      <div className="space-y-6">
        {/* App Top Bar: Back to Open Drops (Left) + Account Avatar (Right) */}
        <header className="flex items-center justify-between gap-3">
          <Link
            href="/drops"
            className="min-h-11 -ml-2 inline-flex items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-on-surface-variant hover:bg-surface-low hover:text-on-surface transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Open Drops</span>
          </Link>

          {member && (
            <MemberAccountMenu
              firstName={member.first_name}
              avatarColor={member.avatar_color}
              experienceLevel={member.experience_level}
              vibeTag={member.vibe_tag}
              studioName={studio.name}
              studioSlug={studio.slug}
            />
          )}
        </header>

        {/* Flat Editorial Class Hero (directly on canvas, no extra box) */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 text-xs font-semibold text-on-primary-container">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{studio.name}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                isDropOpen ? "text-tertiary" : "text-on-surface-variant"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>
                {isDropOpen
                  ? `${spotsRemaining} ${
                      spotsRemaining === 1 ? "spot" : "spots"
                    } left`
                  : "Drop Full"}
              </span>
            </span>
          </div>

          <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface leading-[1.15]">
            {drop.class_name}
          </h1>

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
        </section>

        {/* Sign Up for Class Journey */}
        {existingClaimId ? (
          <section className="rounded-3xl bg-primary-container/55 p-6 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
              <CheckCircle2 className="h-4 w-4" />
              <span>Spot Reserved</span>
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-semibold text-on-surface">
                You&apos;re signed up for this class!
              </h2>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Open your Class Pass to chat with your buddy or complete
                booking, or head to Connect to browse studio threads.
              </p>
            </div>
            <Link
              href={`/claim/${existingClaimId}`}
              className="min-h-13 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-on-primary"
            >
              <span>View My Class Pass &amp; Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </section>
        ) : !isDropOpen ? (
          <section className="rounded-3xl bg-surface-bright p-6 sm:p-7 text-center space-y-4 shadow-[0_1px_2px_rgba(27,31,28,0.05)]">
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-semibold text-on-surface leading-snug">
                This drop is full—we&apos;ll text you on the next one!
              </h2>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                All off-peak Buddy Drop spots for {drop.class_name} have been
                claimed. Stay tuned for the next invite from {studio.name}.
              </p>
            </div>
            <Link
              href={`/join/${studio.slug}`}
              className="min-h-12 inline-flex items-center justify-center gap-2 rounded-full bg-surface-low px-5 py-2.5 text-xs font-semibold text-on-surface hover:bg-surface-container transition"
            >
              <span>Not on the SMS list yet? Join here</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        ) : !member ? (
          <PhoneLookupCard
            dropId={drop.id}
            studioId={studio.id}
            studioSlug={studio.slug}
            studioName={studio.name}
          />
        ) : (
          <DropActionCards
            dropId={drop.id}
            memberId={member.id}
            spotsRemaining={spotsRemaining}
          />
        )}
      </div>

      <footer className="flex items-center justify-center gap-2 text-xs text-on-surface-variant text-center pt-2">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
        <span>
          Phone numbers stay private—buddies only see first name, avatar, level
          &amp; vibe.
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
