"use client";

import { useState } from "react";
import { ChevronDown, MapPin, Navigation, Sparkles } from "lucide-react";
import type { MapStudio } from "@/lib/community-directory";

const NEIGHBORHOOD_OPTIONS = [
  { id: "soho-noho", label: "SoHo · NoHo, NYC" },
  { id: "west-village", label: "West Village, NYC" },
  { id: "williamsburg", label: "Williamsburg, BK" },
  { id: "santa-monica", label: "Venice · Santa Monica, LA" },
  { id: "marina-sf", label: "Marina District, SF" },
];

export function StudioMap({
  studios,
  selectedStudioId,
  threadCountByStudio,
  countLabel = "spots",
  onSelectStudio,
}: {
  studios: MapStudio[];
  selectedStudioId: string | null;
  threadCountByStudio: Record<string, number>;
  countLabel?: string;
  onSelectStudio: (studioId: string | null) => void;
}) {
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(
    NEIGHBORHOOD_OPTIONS[0]
  );
  const selectedStudio =
    studios.find((s) => s.id === selectedStudioId) ?? null;

  return (
    <section className="rounded-3xl bg-surface-low border border-outline-variant overflow-hidden shadow-2xs">
      {/* Interactive Boutique Neighborhood Map Canvas */}
      <div className="relative h-64 sm:h-72 w-full bg-[#EFECE3] overflow-hidden select-none">
        {/* Architectural Minimalist Street Grid SVG (SoHo / NoHo) */}
        <svg
          viewBox="0 0 400 260"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >
          {/* Soft Park Blocks */}
          <rect x="16" y="18" width="66" height="44" rx="10" fill="#DDE7DC" />
          <rect x="314" y="180" width="70" height="58" rx="12" fill="#DDE7DC" />
          <rect x="150" y="188" width="52" height="36" rx="8" fill="#E3EAE1" />

          {/* Building Footprints */}
          <rect x="96" y="22" width="54" height="38" rx="6" fill="#E6E1D6" />
          <rect x="170" y="22" width="62" height="38" rx="6" fill="#E6E1D6" />
          <rect x="252" y="22" width="58" height="42" rx="6" fill="#E6E1D6" />
          <rect x="24" y="84" width="58" height="54" rx="6" fill="#E6E1D6" />
          <rect x="100" y="84" width="54" height="48" rx="6" fill="#E6E1D6" />
          <rect x="174" y="84" width="62" height="50" rx="6" fill="#E6E1D6" />
          <rect x="256" y="84" width="64" height="52" rx="6" fill="#E6E1D6" />
          <rect x="336" y="84" width="48" height="56" rx="6" fill="#E6E1D6" />
          <rect x="24" y="156" width="62" height="58" rx="6" fill="#E6E1D6" />
          <rect x="104" y="152" width="38" height="62" rx="6" fill="#E6E1D6" />
          <rect x="220" y="154" width="76" height="56" rx="6" fill="#E6E1D6" />

          {/* Major Avenues & Streets */}
          <g stroke="#FAF8F4" strokeLinecap="round">
            <line x1="0" y1="72" x2="400" y2="72" strokeWidth="7" />
            <line x1="0" y1="144" x2="400" y2="144" strokeWidth="6" />
            <line x1="0" y1="218" x2="400" y2="218" strokeWidth="5" />
            <line x1="90" y1="0" x2="90" y2="260" strokeWidth="7" />
            <line x1="164" y1="0" x2="164" y2="260" strokeWidth="6" />
            <line x1="244" y1="0" x2="244" y2="260" strokeWidth="8" />
            <line x1="326" y1="0" x2="326" y2="260" strokeWidth="5" />
          </g>

          {/* Subtle Street Labels */}
          <text
            x="14"
            y="68"
            fill="#8E948C"
            fontSize="7"
            fontWeight="600"
            letterSpacing="1.2"
          >
            E HOUSTON ST
          </text>
          <text
            x="14"
            y="140"
            fill="#8E948C"
            fontSize="7"
            fontWeight="600"
            letterSpacing="1.2"
          >
            PRINCE ST
          </text>
          <text
            x="249"
            y="244"
            fill="#8E948C"
            fontSize="7"
            fontWeight="600"
            letterSpacing="1.2"
          >
            LAFAYETTE ST
          </text>
          <text
            x="95"
            y="244"
            fill="#8E948C"
            fontSize="7"
            fontWeight="600"
            letterSpacing="1.2"
          >
            MERCER ST
          </text>
        </svg>

        {/* Top-Left Neighborhood / City Picker Button */}
        <div className="absolute top-3 left-3 z-40">
          <button
            type="button"
            onClick={() => setLocationOpen((prev) => !prev)}
            aria-expanded={locationOpen}
            className="min-h-9 inline-flex items-center gap-1.5 rounded-full bg-surface-bright/95 backdrop-blur-xs border border-outline-variant px-3 py-1.5 text-[11px] font-semibold text-on-surface shadow-2xs hover:border-primary transition cursor-pointer"
          >
            <Navigation className="h-3 w-3 text-primary" />
            <span>{selectedLocation.label}</span>
            <ChevronDown className="h-3 w-3 text-on-surface-variant" />
          </button>

          {locationOpen && (
            <div className="mt-1.5 w-52 rounded-2xl bg-surface-bright border border-outline-variant shadow-lg p-1.5 space-y-0.5">
              {NEIGHBORHOOD_OPTIONS.map((opt) => {
                const active = opt.id === selectedLocation.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSelectedLocation(opt);
                      setLocationOpen(false);
                    }}
                    className={`min-h-9 w-full rounded-xl px-3 py-1.5 text-left text-xs font-medium transition cursor-pointer ${
                      active
                        ? "bg-primary-container text-on-primary-container font-semibold"
                        : "text-on-surface hover:bg-surface-low"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Top-Right Reset Filter Button when a studio is selected */}
        {selectedStudioId && (
          <button
            type="button"
            onClick={() => onSelectStudio(null)}
            className="absolute top-3 right-3 z-10 min-h-9 rounded-full bg-surface-bright/95 backdrop-blur-xs border border-outline px-3 py-1 text-[11px] font-semibold text-primary hover:bg-primary hover:text-on-primary transition shadow-2xs cursor-pointer"
          >
            Show All Studios
          </button>
        )}

        {/* Clickable Studio Map Pins (ClassPass-style pill markers) */}
        {studios.map((studio) => {
          const isSelected = selectedStudioId === studio.id;
          const count = threadCountByStudio[studio.id] ?? 0;

          return (
            <button
              key={studio.id}
              type="button"
              onClick={() =>
                onSelectStudio(isSelected ? null : studio.id)
              }
              style={{
                left: `${studio.mapX}%`,
                top: `${studio.mapY}%`,
              }}
              aria-pressed={isSelected}
              aria-label={`${studio.name} — ${studio.category} in ${studio.neighborhood}, ${count} threads`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                isSelected
                  ? "bg-primary text-on-primary scale-110 shadow-md ring-4 ring-primary/25 z-30"
                  : "bg-surface-bright text-on-surface border border-outline-variant shadow-sm hover:scale-105 hover:border-primary"
              }`}
            >
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{
                  backgroundColor: isSelected ? "#D6E7DE" : studio.accentHex,
                }}
              />
              <span>{studio.name}</span>
              {count > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    isSelected
                      ? "bg-white/20 text-on-primary"
                      : "bg-primary-container text-on-primary-container"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}

        {/* Bottom Floating Selected Studio Card */}
        {selectedStudio && (
          <div className="absolute bottom-3 left-3 right-3 z-30 rounded-2xl bg-surface-bright/95 backdrop-blur-md border border-outline-variant p-3 shadow-md flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold text-on-surface truncate">
                  {selectedStudio.name}
                </span>
                <span className="rounded-full bg-primary-container px-2 py-0.5 text-[10px] font-semibold text-on-primary-container">
                  {selectedStudio.category}
                </span>
              </div>
              <p className="text-[11px] text-on-surface-variant inline-flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3 shrink-0 text-primary" />
                <span>
                  {selectedStudio.address} • {selectedStudio.neighborhood}
                </span>
              </p>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-surface-low px-2.5 py-1 text-[11px] font-semibold text-primary">
              <Sparkles className="h-3 w-3" />
              <span>
                {threadCountByStudio[selectedStudio.id] ?? 0} {countLabel}
              </span>
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
