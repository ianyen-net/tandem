import type { StudioCategory } from "@/lib/community-directory";

export interface UsStudio {
  id: string;
  name: string;
  city: string;
  category: StudioCategory;
}

export const US_CITIES = ["New York", "Seattle"] as const;

export type UsCity = (typeof US_CITIES)[number];

export const US_STUDIOS: UsStudio[] = [
  // New York City
  { id: "studio-aarmy", name: "Aarmy", city: "New York", category: "Cycle" },
  { id: "studio-solidcore", name: "[solidcore]", city: "New York", category: "Pilates" },
  { id: "studio-rumble", name: "Rumble Boxing", city: "New York", category: "Boxing" },
  { id: "studio-forma", name: "Forma Pilates", city: "New York", category: "Pilates" },
  { id: "studio-barrys", name: "Barry's", city: "New York", category: "HIIT" },
  { id: "studio-soulcycle-nyc", name: "SoulCycle", city: "New York", category: "Cycle" },
  { id: "studio-slt-nyc", name: "SLT", city: "New York", category: "Pilates" },
  { id: "studio-corepower-nyc", name: "CorePower Yoga", city: "New York", category: "Yoga" },
  { id: "studio-equinox-nyc", name: "Equinox", city: "New York", category: "HIIT" },
  { id: "studio-y7-nyc", name: "Y7 Studio", city: "New York", category: "Yoga" },
  { id: "studio-dogpound-nyc", name: "DOGPOUND", city: "New York", category: "HIIT" },
  { id: "studio-peloton-nyc", name: "Peloton Studios", city: "New York", category: "Cycle" },
  { id: "studio-purebarre-nyc", name: "Pure Barre", city: "New York", category: "Pilates" },
  { id: "studio-clubpilates-nyc", name: "Club Pilates", city: "New York", category: "Pilates" },
  { id: "studio-otf-nyc", name: "Orangetheory Fitness", city: "New York", category: "HIIT" },
  { id: "studio-f45-nyc", name: "F45 Training", city: "New York", category: "HIIT" },
  { id: "studio-modoyoga-nyc", name: "Modo Yoga", city: "New York", category: "Yoga" },
  { id: "studio-milehigh-nyc", name: "Mile High Run Club", city: "New York", category: "HIIT" },
  { id: "studio-shadowbox-nyc", name: "Shadowbox", city: "New York", category: "Boxing" },
  { id: "studio-bodyrok-nyc", name: "BODYROK", city: "New York", category: "Pilates" },

  // Seattle
  { id: "studio-barrys-sea", name: "Barry's", city: "Seattle", category: "HIIT" },
  { id: "studio-solidcore-sea", name: "[solidcore]", city: "Seattle", category: "Pilates" },
  { id: "studio-rumble-sea", name: "Rumble Boxing", city: "Seattle", category: "Boxing" },
  { id: "studio-soulcycle-sea", name: "SoulCycle", city: "Seattle", category: "Cycle" },
  { id: "studio-corepower-sea", name: "CorePower Yoga", city: "Seattle", category: "Yoga" },
  { id: "studio-inspire-sea", name: "Inspire Pilates", city: "Seattle", category: "Pilates" },
  { id: "studio-hauteyoga-sea", name: "HauteYoga", city: "Seattle", category: "Yoga" },
  { id: "studio-f45-sea", name: "F45 Training", city: "Seattle", category: "HIIT" },
  { id: "studio-clubpilates-sea", name: "Club Pilates", city: "Seattle", category: "Pilates" },
  { id: "studio-purebarre-sea", name: "Pure Barre", city: "Seattle", category: "Pilates" },
  { id: "studio-otf-sea", name: "Orangetheory Fitness", city: "Seattle", category: "HIIT" },
  { id: "studio-trufusion-sea", name: "TruFusion", city: "Seattle", category: "HIIT" },
  { id: "studio-urbanyoga-sea", name: "Urban Yoga Spa", city: "Seattle", category: "Yoga" },
  { id: "studio-rowhouse-sea", name: "Row House", city: "Seattle", category: "HIIT" },
  { id: "studio-cyclebar-sea", name: "CycleBar", city: "Seattle", category: "Cycle" },
  { id: "studio-bodyrok-sea", name: "BODYROK", city: "Seattle", category: "Pilates" },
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
