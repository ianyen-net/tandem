import type { SyncedClassItem } from "@/components/sync-classes-sheet";

const KNOWN_STUDIO_PATTERNS: Array<{
  pattern: RegExp;
  studioName: string;
  defaultNeighborhood: string;
}> = [
  { pattern: /\baarmy\b/i, studioName: "Aarmy", defaultNeighborhood: "NoHo" },
  { pattern: /solidcore/i, studioName: "[solidcore]", defaultNeighborhood: "SoHo" },
  { pattern: /\brumble\b/i, studioName: "Rumble Boxing", defaultNeighborhood: "NoHo" },
  { pattern: /\bforma\b/i, studioName: "Forma Pilates", defaultNeighborhood: "SoHo" },
  { pattern: /barry'?s/i, studioName: "Barry's", defaultNeighborhood: "NoHo" },
  { pattern: /soulcycle/i, studioName: "SoulCycle", defaultNeighborhood: "SoHo" },
  { pattern: /corepower/i, studioName: "CorePower Yoga", defaultNeighborhood: "Flatiron" },
  { pattern: /\bslt\b/i, studioName: "SLT", defaultNeighborhood: "SoHo" },
  { pattern: /classpass/i, studioName: "ClassPass", defaultNeighborhood: "NYC" },
  { pattern: /\by7\b/i, studioName: "Y7 Studio", defaultNeighborhood: "NYC" },
  { pattern: /equinox/i, studioName: "Equinox", defaultNeighborhood: "NYC" },
  { pattern: /dogpound/i, studioName: "DOGPOUND", defaultNeighborhood: "NYC" },
  { pattern: /peloton/i, studioName: "Peloton Studios", defaultNeighborhood: "NYC" },
  { pattern: /pure\s*barre/i, studioName: "Pure Barre", defaultNeighborhood: "NYC" },
  { pattern: /club\s*pilates/i, studioName: "Club Pilates", defaultNeighborhood: "NYC" },
  { pattern: /orange\s*theory/i, studioName: "Orangetheory Fitness", defaultNeighborhood: "NYC" },
  { pattern: /\bf45\b/i, studioName: "F45 Training", defaultNeighborhood: "NYC" },
  { pattern: /modo\s*yoga/i, studioName: "Modo Yoga", defaultNeighborhood: "NYC" },
  { pattern: /mile\s*high/i, studioName: "Mile High Run Club", defaultNeighborhood: "NYC" },
  { pattern: /shadowbox/i, studioName: "Shadowbox", defaultNeighborhood: "NYC" },
  { pattern: /bodyrok/i, studioName: "BODYROK", defaultNeighborhood: "NYC" },
  { pattern: /inspire\s*pilates/i, studioName: "Inspire Pilates", defaultNeighborhood: "Seattle" },
  { pattern: /haute\s*yoga/i, studioName: "HauteYoga", defaultNeighborhood: "Seattle" },
  { pattern: /urban\s*yoga/i, studioName: "Urban Yoga Spa", defaultNeighborhood: "Seattle" },
  { pattern: /row\s*house/i, studioName: "Row House", defaultNeighborhood: "Seattle" },
  { pattern: /cyclebar/i, studioName: "CycleBar", defaultNeighborhood: "Seattle" },
  { pattern: /trufusion/i, studioName: "TruFusion", defaultNeighborhood: "Seattle" },
];

const FITNESS_KEYWORDS =
  /\b(cycle|pilates|reformer|boxing|bootcamp|vinyasa|yoga|hiit|run\s*x\s*lift|signature50|focus50|starter50|5v5|workout|fitness|spin|barre)\b/i;

function unfoldIcsLines(raw: string): string[] {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\n[ \t]/g, "")
    .split("\n");
}

function unescapeIcsText(val: string): string {
  return val
    .replace(/\\n/g, " ")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\")
    .trim();
}

function parseIcsDate(raw: string): Date | null {
  // Supports YYYYMMDDTHHMMSSZ, YYYYMMDDTHHMMSS, YYYYMMDD
  const clean = raw.trim();
  const match = clean.match(
    /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/
  );
  if (!match) return null;
  const [, y, m, d, hh = "12", mm = "00", ss = "00", z] = match;
  if (z === "Z") {
    return new Date(`${y}-${m}-${d}T${hh}:${mm}:${ss}Z`);
  }
  return new Date(
    Number(y),
    Number(m) - 1,
    Number(d),
    Number(hh),
    Number(mm),
    Number(ss)
  );
}

function formatEventTimeLabel(dt: Date | null): string {
  if (!dt || Number.isNaN(dt.getTime())) return "Upcoming";
  const day = dt.toLocaleDateString("en-US", {
    weekday: "short",
    timeZone: "America/New_York",
  });
  const time = dt.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  });
  return `${day} • ${time}`;
}

export function parseIcsToFitnessClasses(
  icsContent: string,
  source: "google_calendar" | "apple_calendar"
): {
  classes: SyncedClassItem[];
  totalEventsScanned: number;
  privateEventsDiscarded: number;
} {
  const lines = unfoldIcsLines(icsContent);
  const events: Array<{
    uid?: string;
    summary?: string;
    location?: string;
    description?: string;
    dtstart?: string;
  }> = [];

  let current: (typeof events)[number] | null = null;

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") {
      current = {};
      continue;
    }
    if (line === "END:VEVENT") {
      if (current) events.push(current);
      current = null;
      continue;
    }
    if (!current) continue;

    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const keyPart = line.slice(0, colonIdx).toUpperCase();
    const key = keyPart.split(";")[0];
    const value = unescapeIcsText(line.slice(colonIdx + 1));

    if (key === "UID") current.uid = value;
    else if (key === "SUMMARY") current.summary = value;
    else if (key === "LOCATION") current.location = value;
    else if (key === "DESCRIPTION") current.description = value;
    else if (key === "DTSTART") current.dtstart = value;
  }

  const classes: SyncedClassItem[] = [];
  let discarded = 0;

  for (let i = 0; i < events.length; i += 1) {
    const ev = events[i];
    const haystack = [ev.summary, ev.location, ev.description]
      .filter(Boolean)
      .join(" ");

    const matchedStudio = KNOWN_STUDIO_PATTERNS.find((p) =>
      p.pattern.test(haystack)
    );
    const isFitness = Boolean(matchedStudio) || FITNESS_KEYWORDS.test(haystack);

    if (!isFitness) {
      discarded += 1;
      continue;
    }

    const dt = ev.dtstart ? parseIcsDate(ev.dtstart) : null;
    const studioName = matchedStudio?.studioName ?? "Boutique Studio";
    const summaryClean = (ev.summary ?? "Fitness Class")
      .replace(new RegExp(`^${studioName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[-:•|]?\\s*`, "i"), "")
      .trim();

    const neighborhood =
      ev.location && ev.location.length <= 28
        ? ev.location
        : matchedStudio?.defaultNeighborhood ?? "NYC";

    classes.push({
      id: `ics-${(ev.uid ?? `ev-${i}`).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32)}`,
      studioName,
      neighborhood,
      className: summaryClean || ev.summary || "Studio Class",
      timeLabel: formatEventTimeLabel(dt),
      source,
    });
  }

  return {
    classes: classes.slice(0, 20),
    totalEventsScanned: events.length,
    privateEventsDiscarded: discarded,
  };
}
