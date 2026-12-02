"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  User,
} from "lucide-react";
import { expireDropAction } from "@/app/actions/studio";
import { formatDropDateTime } from "@/lib/utils/format";
import type { DropRow } from "@/lib/types/database";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function DropsCalendar({ drops }: { drops: DropRow[] }) {
  const initialFocus = drops[0] ? new Date(drops[0].starts_at) : new Date();
  const [monthCursor, setMonthCursor] = useState(
    () => new Date(initialFocus.getFullYear(), initialFocus.getMonth(), 1)
  );
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(
    drops[0] ? toLocalDateKey(new Date(drops[0].starts_at)) : null
  );

  const dropsByDay = useMemo(() => {
    const map = new Map<string, DropRow[]>();
    for (const drop of drops) {
      const key = toLocalDateKey(new Date(drop.starts_at));
      const existing = map.get(key) ?? [];
      existing.push(drop);
      map.set(key, existing);
    }
    return map;
  }, [drops]);

  const calendarDays = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ date: Date | null; key: string }> = [];
    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push({ date: null, key: `empty-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day);
      cells.push({ date, key: toLocalDateKey(date) });
    }
    return cells;
  }, [monthCursor]);

  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(monthCursor);

  const visibleDrops = selectedDayKey
    ? dropsByDay.get(selectedDayKey) ?? []
    : drops;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4 text-primary" />
          <h2 className="font-display text-xl font-semibold text-on-surface">
            Drops Calendar
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          {selectedDayKey && (
            <button
              type="button"
              onClick={() => setSelectedDayKey(null)}
              className="min-h-9 rounded-full bg-surface-low px-3 text-xs font-semibold text-primary hover:bg-surface-container cursor-pointer"
            >
              Show All ({drops.length})
            </button>
          )}
          <button
            type="button"
            aria-label="Previous month"
            onClick={() =>
              setMonthCursor(
                (d) => new Date(d.getFullYear(), d.getMonth() - 1, 1)
              )
            }
            className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-surface-bright text-on-surface hover:bg-surface-low cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-semibold text-on-surface min-w-28 text-center">
            {monthLabel}
          </span>
          <button
            type="button"
            aria-label="Next month"
            onClick={() =>
              setMonthCursor(
                (d) => new Date(d.getFullYear(), d.getMonth() + 1, 1)
              )
            }
            className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-surface-bright text-on-surface hover:bg-surface-low cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-3xl bg-surface-bright p-4 sm:p-5 shadow-[0_1px_2px_rgba(27,31,28,0.05)] space-y-2">
        <div className="grid grid-cols-7 text-center">
          {WEEKDAYS.map((day) => (
            <span
              key={day}
              className="text-[11px] font-semibold text-on-surface-variant py-1"
            >
              {day}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((cell) => {
            if (!cell.date) {
              return <div key={cell.key} className="h-11" />;
            }

            const dayDrops = dropsByDay.get(cell.key) ?? [];
            const isSelected = selectedDayKey === cell.key;
            const hasActive = dayDrops.some((d) => d.status === "active");
            const hasFilled = dayDrops.some((d) => d.status === "filled");
            const hasExpired = dayDrops.some((d) => d.status === "expired");

            return (
              <button
                key={cell.key}
                type="button"
                onClick={() =>
                  setSelectedDayKey(isSelected ? null : cell.key)
                }
                aria-pressed={isSelected}
                className={`h-11 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition cursor-pointer ${
                  isSelected
                    ? "bg-primary text-on-primary"
                    : dayDrops.length > 0
                    ? "bg-primary-container/50 text-on-surface hover:bg-primary-container"
                    : "text-on-surface-variant hover:bg-surface-low"
                }`}
              >
                <span>{cell.date.getDate()}</span>
                {dayDrops.length > 0 && (
                  <span className="flex items-center gap-0.5">
                    {hasActive && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected ? "bg-[#D6E7DE]" : "bg-primary"
                        }`}
                      />
                    )}
                    {hasFilled && (
                      <span className="h-1.5 w-1.5 rounded-full bg-tertiary" />
                    )}
                    {hasExpired && !hasActive && !hasFilled && (
                      <span className="h-1.5 w-1.5 rounded-full bg-outline" />
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day (or All) Drops */}
      <div className="space-y-3">
        {visibleDrops.length === 0 ? (
          <p className="text-xs text-on-surface-variant text-center py-4">
            No drops scheduled for this date. Tap another highlighted day or
            click <strong>Show All</strong>.
          </p>
        ) : (
          visibleDrops.map((drop) => {
            const pct = Math.min(
              100,
              Math.round(
                (drop.spots_claimed / Math.max(1, drop.spots_total)) * 100
              )
            );
            return (
              <article
                key={drop.id}
                className="rounded-3xl bg-surface-bright p-5 space-y-3.5 shadow-[0_1px_2px_rgba(27,31,28,0.05)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display text-lg font-semibold text-on-surface">
                        {drop.class_name}
                      </h3>
                      <span
                        className={`text-xs font-semibold capitalize ${
                          drop.status === "active"
                            ? "text-primary"
                            : drop.status === "filled"
                            ? "text-tertiary"
                            : "text-on-surface-variant"
                        }`}
                      >
                        · {drop.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-on-surface-variant">
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        {drop.instructor_name}
                      </span>
                      <span>{formatDropDateTime(drop.starts_at)}</span>
                    </div>
                  </div>

                  <Link
                    href={`/drop/${drop.id}`}
                    className="min-h-10 shrink-0 inline-flex items-center gap-1 rounded-full bg-surface-low px-3.5 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container transition"
                  >
                    <span>Open</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-on-surface">
                      {drop.spots_claimed} / {drop.spots_total} spots claimed
                    </span>
                    <span className="text-on-surface-variant">{pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-high">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {drop.status === "active" && (
                  <div className="flex justify-end">
                    <form action={expireDropAction}>
                      <input type="hidden" name="dropId" value={drop.id} />
                      <button
                        type="submit"
                        className="min-h-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-on-surface-variant hover:bg-surface-low hover:text-on-surface transition cursor-pointer"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        <span>Mark Expired</span>
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
