"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MemberAvatar } from "@/components/member-avatar";
import { StudioLogo } from "@/components/studio-logo";
import { BuddyChatDrawer } from "@/components/buddy-chat-drawer";
import { PersonProfileSheet } from "@/components/person-profile-sheet";
import { getPersonProfile } from "@/lib/member-profiles";
import type { AvatarColor } from "@/lib/types/database";
import type { FriendWithMessages } from "@/lib/data";

const WEEK_DAYS = [
  { key: "wed", short: "Wed", dayNum: 2, fullLabel: "Wed, Dec 2" },
  { key: "thu", short: "Thu", dayNum: 3, fullLabel: "Thu, Dec 3" },
  { key: "fri", short: "Fri", dayNum: 4, fullLabel: "Fri, Dec 4" },
  { key: "sat", short: "Sat", dayNum: 5, fullLabel: "Sat, Dec 5" },
  { key: "sun", short: "Sun", dayNum: 6, fullLabel: "Sun, Dec 6" },
  { key: "mon", short: "Mon", dayNum: 7, fullLabel: "Mon, Dec 7" },
  { key: "tue", short: "Tue", dayNum: 8, fullLabel: "Tue, Dec 8" },
] as const;

type DayKey = (typeof WEEK_DAYS)[number]["key"];

function inferDayKey(timeLabel: string): DayKey {
  const lower = timeLabel.toLowerCase();
  if (lower.includes("tue") || lower.includes("tonight")) return "tue";
  if (lower.includes("wed") || lower.includes("tomorrow")) return "wed";
  if (lower.includes("thu")) return "thu";
  if (lower.includes("fri")) return "fri";
  if (lower.includes("sat")) return "sat";
  if (lower.includes("sun")) return "sun";
  if (lower.includes("mon")) return "mon";
  return "wed";
}

function extractTimeOnly(timeLabel: string): string {
  const parts = timeLabel.split(/[•·]/);
  return (parts[1] ?? parts[0] ?? timeLabel).trim();
}

export function FriendsWeekCalendar({
  friends,
  viewer,
}: {
  friends: FriendWithMessages[];
  viewer: {
    id: string;
    first_name: string;
    avatar_color: AvatarColor;
  };
}) {
  const [selectedDay, setSelectedDay] = useState<DayKey | "all">("all");
  const [selectedFriend, setSelectedFriend] =
    useState<FriendWithMessages | null>(null);

  const friendsByDay = useMemo(() => {
    const map = new Map<DayKey, FriendWithMessages[]>();
    for (const day of WEEK_DAYS) {
      map.set(day.key, []);
    }
    for (const f of friends) {
      const k = inferDayKey(f.class_time_label);
      map.get(k)?.push(f);
    }
    return map;
  }, [friends]);

  const visibleGroups = useMemo(() => {
    return WEEK_DAYS.filter((d) => {
      if (selectedDay !== "all" && d.key !== selectedDay) return false;
      return (friendsByDay.get(d.key)?.length ?? 0) > 0;
    });
  }, [selectedDay, friendsByDay]);

  return (
    <div className="space-y-4">
      {/* Compact 7-Day Weekly Strip with Friend Avatars */}
      <section className="rounded-[28px] bg-surface-low p-3.5 space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold text-on-surface">
            This Week
          </span>
          {selectedDay !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedDay("all")}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              Show all week
            </button>
          )}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {WEEK_DAYS.map((day) => {
            const dayFriends = friendsByDay.get(day.key) ?? [];
            const isSelected = selectedDay === day.key;
            const hasClasses = dayFriends.length > 0;

            return (
              <button
                key={day.key}
                type="button"
                onClick={() =>
                  setSelectedDay(isSelected ? "all" : day.key)
                }
                aria-pressed={isSelected}
                className={`rounded-2xl py-2 px-1 flex flex-col items-center gap-1 transition cursor-pointer ${
                  isSelected
                    ? "bg-primary text-on-primary"
                    : hasClasses
                    ? "bg-primary-container/45 text-on-surface hover:bg-primary-container"
                    : "text-on-surface-variant hover:bg-surface-low"
                }`}
              >
                <span className="text-[10px] font-medium uppercase">
                  {day.short}
                </span>
                <span className="text-xs font-bold">{day.dayNum}</span>

                {/* Mini Friend Avatars on Calendar Day */}
                <div className="h-5 flex items-center justify-center -space-x-1.5">
                  {dayFriends.slice(0, 2).map((f) => (
                    <span
                      key={f.id}
                      className="h-5 w-5 rounded-full overflow-hidden ring-1 ring-surface-bright"
                    >
                      <MemberAvatar
                        firstName={f.first_name}
                        color={f.avatar_color}
                        size="xs"
                      />
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Compact Grouped Friend Schedule Rows */}
      {visibleGroups.length === 0 ? (
        <p className="text-xs text-on-surface-variant text-center py-6">
          No friends scheduled for this day yet.
        </p>
      ) : (
        <div className="space-y-4">
          {visibleGroups.map((day) => {
            const list = friendsByDay.get(day.key) ?? [];
            return (
              <section key={day.key} className="space-y-1.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant px-1">
                  {day.fullLabel}
                </h2>

                <div className="rounded-3xl bg-surface-bright divide-y divide-outline-variant/60 shadow-[0_1px_2px_rgba(27,31,28,0.05)] overflow-hidden">
                  {list.map((friend) => {
                    const joinHref = friend.drop_id
                      ? `/drop/${friend.drop_id}?m=${viewer.id}`
                      : "/drops";

                    return (
                      <div
                        key={friend.id}
                        className="px-4 py-3 flex items-center justify-between gap-3"
                      >
                        {/* Left: Clickable Friend Avatar + Overlapped Real Studio Logo */}
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => setSelectedFriend(friend)}
                            aria-label={`View ${friend.first_name}'s profile`}
                            className="relative shrink-0 cursor-pointer"
                          >
                            <MemberAvatar
                              firstName={friend.first_name}
                              color={friend.avatar_color}
                              size="sm"
                            />
                            <StudioLogo
                              studioName={friend.studio_name}
                              size="xs"
                              className="absolute -bottom-1 -right-1 ring-2 ring-surface-bright"
                            />
                          </button>

                          {/* Middle: Compact 2-line Friend (opens profile) + Studio/Class (opens drop) */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-sm">
                              <button
                                type="button"
                                onClick={() => setSelectedFriend(friend)}
                                className="font-semibold text-on-surface truncate hover:underline cursor-pointer"
                              >
                                {friend.first_name}
                              </button>
                              <span className="text-xs text-on-surface-variant shrink-0">
                                · {extractTimeOnly(friend.class_time_label)}
                              </span>
                            </div>
                            <Link
                              href={joinHref}
                              className="block text-xs text-on-surface-variant truncate hover:text-primary transition"
                            >
                              <span className="font-semibold text-on-surface">
                                {friend.studio_name}
                              </span>{" "}
                              · {friend.class_name}
                            </Link>
                          </div>
                        </div>

                        {/* Right: Compact Message Icon + Join Chevron */}
                        <div className="flex items-center gap-1 shrink-0">
                          <BuddyChatDrawer
                            dropId={friend.drop_id ?? "friend-chat"}
                            classNameTitle={`${friend.studio_name} · ${friend.class_name}`}
                            viewer={viewer}
                            buddy={{
                              memberId: friend.friend_id,
                              first_name: friend.first_name,
                              avatar_color: friend.avatar_color,
                            }}
                            initialMessages={friend.messages}
                            variant="icon"
                          />
                          <Link
                            href={joinHref}
                            aria-label={`View ${friend.class_name}`}
                            className="h-9 w-7 inline-flex items-center justify-center text-on-surface-variant hover:text-primary transition"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {selectedFriend && (
        <PersonProfileSheet
          key={selectedFriend.friend_id}
          profile={getPersonProfile({
            memberId: selectedFriend.friend_id,
            firstName: selectedFriend.first_name,
            avatarColor: selectedFriend.avatar_color,
            experienceLevel: selectedFriend.experience_level,
            vibeTag: selectedFriend.vibe_tag,
            studioName: selectedFriend.studio_name,
            neighborhood: selectedFriend.neighborhood,
            className: selectedFriend.class_name,
            classTimeLabel: selectedFriend.class_time_label,
          })}
          viewer={viewer}
          activeDropId={selectedFriend.drop_id ?? "friend-chat"}
          isConnected={true}
          initialMessages={selectedFriend.messages}
          onClose={() => setSelectedFriend(null)}
        />
      )}
    </div>
  );
}
