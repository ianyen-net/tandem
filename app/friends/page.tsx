import Link from "next/link";
import { ArrowUpRight, MapPin, ShieldCheck, Sparkles, Users } from "lucide-react";
import { getDropPageData, getFriendsForMember } from "@/lib/data";
import { DEMO_ACTIVE_MEMBER_ID, DEMO_DROP_ID } from "@/lib/demo-store";
import { EXPERIENCE_LABELS, VIBE_LABELS } from "@/lib/utils/format";
import { MemberAvatar } from "@/components/member-avatar";
import { MemberAccountMenu } from "@/components/member-account-menu";
import { BuddyChatDrawer } from "@/components/buddy-chat-drawer";
import { FloatingBottomNav } from "@/components/floating-bottom-nav";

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
          <div className="space-y-0.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 text-[11px] font-semibold text-on-primary-container">
              <Sparkles className="h-3 w-3" />
              <span>Buddy Drop</span>
            </span>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-on-surface pt-0.5">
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

        <p className="text-sm text-on-surface-variant leading-relaxed">
          See upcoming classes your studio friends are taking and message them
          to coordinate spots.
        </p>

        {friends.length === 0 ? (
          <section className="rounded-3xl bg-surface-bright p-7 text-center space-y-3 shadow-[0_1px_2px_rgba(27,31,28,0.05)]">
            <Users className="mx-auto h-7 w-7 text-primary" />
            <h2 className="font-display text-xl font-semibold text-on-surface">
              No studio friends added yet
            </h2>
            <p className="text-xs text-on-surface-variant leading-relaxed max-w-xs mx-auto">
              Tap the add-person icon on any thread in the{" "}
              <strong>Feed</strong> to add classmates and see their upcoming
              classes here.
            </p>
            <Link
              href="/"
              className="min-h-12 inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-on-primary"
            >
              Explore Feed
            </Link>
          </section>
        ) : (
          <div className="space-y-3">
            {friends.map((friend) => {
              const joinClassHref = friend.drop_id
                ? `/drop/${friend.drop_id}?m=${viewer.id}`
                : "/drops";

              return (
                <article
                  key={friend.id}
                  className="rounded-3xl bg-surface-bright p-5 space-y-3.5 shadow-[0_1px_2px_rgba(27,31,28,0.05)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <MemberAvatar
                        firstName={friend.first_name}
                        color={friend.avatar_color}
                        size="md"
                        showStatusDot
                      />
                      <div className="min-w-0">
                        <h2 className="text-base font-semibold text-on-surface truncate">
                          {friend.first_name}
                        </h2>
                        <p className="text-xs text-on-surface-variant truncate">
                          {EXPERIENCE_LABELS[friend.experience_level]} ·{" "}
                          {VIBE_LABELS[friend.vibe_tag]}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={joinClassHref}
                      className="shrink-0 inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:underline"
                    >
                      <span>Join Class</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {/* Flat Inline Class Info */}
                  <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="font-semibold text-on-surface shrink-0">
                      {friend.studio_name}
                    </span>
                    <span className="truncate">
                      · {friend.class_name} · {friend.class_time_label}
                    </span>
                  </div>

                  <BuddyChatDrawer
                    dropId={friend.drop_id ?? "friend-chat"}
                    classNameTitle={`${friend.studio_name} · ${friend.class_name}`}
                    viewer={{
                      id: viewer.id,
                      first_name: viewer.first_name,
                      avatar_color: viewer.avatar_color,
                    }}
                    buddy={{
                      memberId: friend.friend_id,
                      first_name: friend.first_name,
                      avatar_color: friend.avatar_color,
                    }}
                    initialMessages={friend.messages}
                    variant="secondary"
                  />
                </article>
              );
            })}
          </div>
        )}
      </div>

      <footer className="flex items-center justify-center gap-2 text-xs text-on-surface-variant text-center pt-2">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
        <span>Messages stay private inside Buddy Drop—no phone numbers shared.</span>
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
