import Link from "next/link";
import { ShieldCheck, Users } from "lucide-react";
import { getDropPageData, getFriendsForMember } from "@/lib/data";
import { DEMO_ACTIVE_MEMBER_ID, DEMO_DROP_ID } from "@/lib/demo-store";
import { MemberAccountMenu } from "@/components/member-account-menu";
import { FloatingBottomNav } from "@/components/floating-bottom-nav";
import { TandemMark } from "@/components/tandem-logo";
import { FriendsWeekCalendar } from "./friends-week-calendar";

export default async function FriendsPage() {
  const [dropData, friends] = await Promise.all([
    getDropPageData(DEMO_DROP_ID, DEMO_ACTIVE_MEMBER_ID),
    getFriendsForMember(DEMO_ACTIVE_MEMBER_ID),
  ]);

  const viewer = dropData?.member ?? {
    id: DEMO_ACTIVE_MEMBER_ID,
    first_name: "Alex",
    experience_level: "intermediate" as const,
    vibe_tag: "push_me" as const,
    avatar_color: "terracotta" as const,
  };

  return (
    <main className="flex-1 mx-auto w-full max-w-md sm:max-w-lg px-5 pt-5 pb-28 sm:pt-8 flex flex-col justify-between gap-6">
      <div className="space-y-5">
        {/* App Top Bar */}
        <header className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 text-[11px] font-bold tracking-wide text-on-primary-container">
              <TandemMark className="h-3.5 w-3.5" />
              <span>Tandem</span>
            </span>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface pt-0.5">
              Friends
            </h1>
          </div>

          <MemberAccountMenu
            firstName={viewer.first_name}
            avatarColor={viewer.avatar_color}
            experienceLevel={viewer.experience_level}
            vibeTag={viewer.vibe_tag}
            studioName="Aarmy"
            studioSlug="aarmy"
            isStudioAdmin={true}
          />
        </header>

        {friends.length === 0 ? (
          <section className="rounded-3xl bg-surface-bright p-7 text-center space-y-3 shadow-[0_1px_2px_rgba(27,31,28,0.05)]">
            <Users className="mx-auto h-7 w-7 text-primary" />
            <h2 className="font-display text-xl font-semibold text-on-surface">
              No studio friends added yet
            </h2>
            <p className="text-xs text-on-surface-variant leading-relaxed max-w-xs mx-auto">
              Tap the add-person icon on any thread in{" "}
              <strong>Home</strong> to add classmates and see their weekly class
              schedule here.
            </p>
            <Link
              href="/"
              className="min-h-12 inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-on-primary"
            >
              Explore Home
            </Link>
          </section>
        ) : (
          <FriendsWeekCalendar
            friends={friends}
            viewer={{
              id: viewer.id,
              first_name: viewer.first_name,
              avatar_color: viewer.avatar_color,
            }}
          />
        )}
      </div>

      <footer className="flex items-center justify-center gap-2 text-xs text-on-surface-variant text-center pt-2">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
        <span>
          Messages stay private inside Tandem—no phone numbers shared.
        </span>
      </footer>

      <FloatingBottomNav
        active="friends"
        connectHref="/"
        signUpHref="/drops"
        friendsHref="/friends"
      />
    </main>
  );
}
