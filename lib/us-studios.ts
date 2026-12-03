import type { StudioCategory } from "@/lib/community-directory";

export interface UsStudio {
  id: string;
  name: string;
  city: string;
  neighborhood: string;
  category: StudioCategory;
  address: string;
}

export const US_CITIES = ["New York", "Seattle"] as const;

export type UsCity = (typeof US_CITIES)[number];

export const US_STUDIOS: UsStudio[] = [
  // New York
  { id: "studio-aarmy", name: "Aarmy", city: "New York", neighborhood: "NoHo", category: "Cycle", address: "636 Broadway" },
  { id: "studio-solidcore", name: "[solidcore]", city: "New York", neighborhood: "SoHo", category: "Pilates", address: "259B Hudson St" },
  { id: "studio-rumble", name: "Rumble Boxing", city: "New York", neighborhood: "NoHo", category: "Boxing", address: "700 Broadway" },
  { id: "studio-forma", name: "Forma Pilates", city: "New York", neighborhood: "SoHo", category: "Pilates", address: "115 Mercer St" },
  { id: "studio-barrys", name: "Barry's", city: "New York", neighborhood: "NoHo", category: "HIIT", address: "419 Lafayette St" },
  { id: "studio-soulcycle-nyc", name: "SoulCycle", city: "New York", neighborhood: "SoHo", category: "Cycle", address: "103 Crosby St" },
  { id: "studio-slt-nyc", name: "SLT", city: "New York", neighborhood: "SoHo", category: "Pilates", address: "481 Broadway" },
  { id: "studio-corepower-nyc", name: "CorePower Yoga", city: "New York", neighborhood: "Flatiron", category: "Yoga", address: "120 E 23rd St" },

  // Seattle
  { id: "studio-barrys-sea", name: "Barry's", city: "Seattle", neighborhood: "South Lake Union", category: "HIIT", address: "420 Terry Ave N" },
  { id: "studio-solidcore-sea", name: "[solidcore]", city: "Seattle", neighborhood: "South Lake Union", category: "Pilates", address: "315 Westlake Ave N" },
  { id: "studio-rumble-sea", name: "Rumble Boxing", city: "Seattle", neighborhood: "Belltown", category: "Boxing", address: "2214 5th Ave" },
  { id: "studio-soulcycle-sea", name: "SoulCycle", city: "Seattle", neighborhood: "South Lake Union", category: "Cycle", address: "400 Dexter Ave N" },
  { id: "studio-corepower-sea", name: "CorePower Yoga", city: "Seattle", neighborhood: "Ballard", category: "Yoga", address: "2226 NW Market St" },
  { id: "studio-inspire-sea", name: "Inspire Pilates", city: "Seattle", neighborhood: "Capitol Hill", category: "Pilates", address: "1420 E Pine St" },
  { id: "studio-hauteyoga-sea", name: "Hauteyoga", city: "Seattle", neighborhood: "Queen Anne", category: "Yoga", address: "2131 Queen Anne Ave N" },
  { id: "studio-f45-sea", name: "F45 Training", city: "Seattle", neighborhood: "Capitol Hill", category: "HIIT", address: "1525 11th Ave" },
];

export function getStudiosForCity(city: string): UsStudio[] {
  const normalized = city.trim().toLowerCase();
  const matched = US_STUDIOS.filter(
    (s) => s.city.toLowerCase() === normalized
  );
  return matched.length > 0
    ? matched
    : US_STUDIOS.filter((s) => s.city === "New York");
}
