"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, ChevronRight, Clock, User } from "lucide-react";
import { MemberAvatar } from "@/components/member-avatar";
import { StudioLogo } from "@/components/studio-logo";
import { StudioMap } from "@/components/studio-map";
import { formatDropDateTime } from "@/lib/utils/format";
import { MAP_STUDIOS, type StudioCategory } from "@/lib/community-directory";
import type { ExploreDropItem } from "@/lib/data";

const CATEGORIES: Array<"All" | StudioCategory> = [
  "All",
  "Cycle",
  "Pilates",
  "Boxing",
  "Yoga",
  "HIIT",
];

const CATEGORY_ACTIVE_PILL: Record<"All" | StudioCategory, string> = {
  All: "bg-midnight text-white",
  Cycle: "bg-primary text-on-primary",
  Pilates: "bg-orchid text-on-orchid",
  Boxing: "bg-tertiary-container text-on-tertiary-container",
  Yoga: "bg-green-container text-on-green-container",
  HIIT: "bg-butter-container text-on-butter",
};

const DROP_CARD_TONE: Record<StudioCategory, string> = {
  Cycle: "bg-[#EFF4FF] hover:bg-[#E3ECFF]",
  Pilates: "bg-[#FDF2FC] hover:bg-[#FDE2FA]",
  Boxing: "bg-[#FFF2EC] hover:bg-[#FFE6DC]",
  Yoga: "bg-[#EDF9F0] hover:bg-[#D9F7E2]",
  HIIT: "bg-[#FFF9E6] hover:bg-[#FFF2CC]",
};

function matchMapStudioId(slug: string): string {
  const exact = MAP_STUDIOS.find((s) => s.slug === slug);
  if (exact) return exact.id;
  return MAP_STUDIOS[0].id;
}

export function DropsExploreClient({ items }: { items: ExploreDropItem[] }) {
  const [selectedStudioId, setSelectedStudioId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | StudioCategory
  >("All");

  const spotsByStudio = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of items) {
      const mapId = matchMapStudioId(item.studio.slug);
      counts[mapId] = (counts[mapId] ?? 0) + item.spotsRemaining;
    }
    return counts;
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (selectedStudioId && matchMapStudioId(item.studio.slug) !== selectedStudioId) {
        return false;
      }
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      return true;
    });
  }, [items, selectedStudioId, selectedCategory]);

  const selectedStudioName = selectedStudioId
    ? MAP_STUDIOS.find((s) => s.id === selectedStudioId)?.name ?? "Studio"
    : null;

  return (
    <div className="space-y-5">
      {/* Interactive Studio Map above all Sign-Up Cards */}
      <StudioMap
        studios={MAP_STUDIOS}
        selectedStudioId={selectedStudioId}
        threadCountByStudio={spotsByStudio}
        countLabel="open spots"
        onSelectStudio={(id) => {
          setSelectedStudioId(id);
          if (id) setSelectedCategory("All");
        }}
      />

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-5 px-5">
        {CATEGORIES.map((category) => {
          const active =
            selectedCategory === category && selectedStudioId === null;
          return (
            <button
              key={category}
              type="button"
              onClick={() => {
                setSelectedCategory(category);
                setSelectedStudioId(null);
              }}
              aria-pressed={active}
              className={`min-h-10 shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                active
                  ? CATEGORY_ACTIVE_PILL[category]
                  : "bg-surface-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
              }`}
            >
              {category === "All" ? "All Studios" : category}
            </button>
          );
        })}
      </div>

      {/* Count Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-xl font-semibold text-on-surface">
          {selectedStudioName
            ? `${selectedStudioName} Open Spots`
            : selectedCategory === "All"
            ? "Last-Minute Open Spots"
            : `${selectedCategory} Open Spots`}
        </h2>
        <span className="text-xs font-medium text-on-surface-variant">
          {filtered.length} {filtered.length === 1 ? "class" : "classes"}
        </span>
      </div>

      {/* Clean Flat Studio Drop Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-surface-bright p-8 text-center space-y-1.5 shadow-[0_1px_2px_rgba(27,31,28,0.05)]">
          <p className="text-sm font-semibold text-on-surface">
            No open drops here right now
          </p>
          <p className="text-xs text-on-surface-variant">
            Tap Show All Studios on the map or choose another category.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const href = `/drop/${item.drop.id}${
              item.viewerMemberId ? `?m=${item.viewerMemberId}` : ""
            }`;

            return (
              <Link
                key={item.drop.id}
                href={href}
                className={`block rounded-[28px] p-5 space-y-3 transition active:scale-[0.995] ${
                  DROP_CARD_TONE[item.category] ?? "bg-surface-low hover:bg-surface-container"
                }`}
              >
                {/* Top Meta Row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs min-w-0">
                    <StudioLogo studioName={item.studio.name} size="sm" />
                    <span className="font-semibold text-on-surface truncate">
                      {item.studio.name}
                    </span>
                    <span className="text-on-surface-variant shrink-0">
                      · {item.neighborhood}
                    </span>
                  </div>

                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-tertiary-container px-2.5 py-0.5 text-[11px] font-semibold text-on-tertiary-container">
                    <Clock className="h-3 w-3" />
                    <span>
                      {item.spotsRemaining}{" "}
                      {item.spotsRemaining === 1 ? "spot" : "spots"} left
                    </span>
                  </span>
                </div>

                {/* Class Title & Instructor/Time */}
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-display text-xl font-semibold text-on-surface leading-snug truncate">
                      {item.drop.class_name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-on-surface-variant">
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-primary" />
                        <span>{item.drop.instructor_name}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-primary" />
                        <span>{formatDropDateTime(item.drop.starts_at)}</span>
                      </span>
                    </div>
                  </div>

                  <ChevronRight className="h-5 w-5 shrink-0 text-on-surface-variant" />
                </div>

                {/* Bottom Row */}
                <div className="flex items-center justify-between gap-2 pt-1 text-xs text-on-surface-variant">
                  <span className="font-medium text-primary">
                    {item.category} · 2-for-1 or Buddy Pair
                  </span>

                  {item.attendeeAvatars.length > 0 && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center -space-x-1.5">
                        {item.attendeeAvatars.map((a) => (
                          <MemberAvatar
                            key={a.firstName}
                            firstName={a.firstName}
                            color={a.color}
                            size="xs"
                          />
                        ))}
                      </div>
                      <span className="text-[11px]">
                        {item.attendeeAvatars
                          .map((a) => a.firstName)
                          .join(", ")}{" "}
                        going
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
