import { NextRequest, NextResponse } from "next/server";
import { parseIcsToFitnessClasses } from "@/lib/ics-parser";
import {
  getActiveViewerMember,
  getViewerPreferences,
  saveViewerPreferences,
} from "@/lib/viewer-session";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      icsUrl?: string;
      icsContent?: string;
      provider?: "google_calendar" | "apple_calendar";
    };

    const provider =
      body.provider === "apple_calendar" ? "apple_calendar" : "google_calendar";

    let rawIcs = body.icsContent ?? "";

    if (!rawIcs && body.icsUrl) {
      const normalizedUrl = body.icsUrl
        .trim()
        .replace(/^webcal:\/\//i, "https://");

      let parsedUrl: URL;
      try {
        parsedUrl = new URL(normalizedUrl);
      } catch {
        return NextResponse.json(
          { ok: false, error: "Please enter a valid https:// or webcal:// calendar URL." },
          { status: 400 }
        );
      }

      if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
        return NextResponse.json(
          { ok: false, error: "Calendar URL must use https:// or webcal://." },
          { status: 400 }
        );
      }

      const res = await fetch(parsedUrl.toString(), {
        headers: { "User-Agent": "TandemCalendarSync/1.0" },
      });

      if (!res.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: `Calendar feed returned HTTP ${res.status}. Make sure the iCal URL is public/secret-address accessible.`,
          },
          { status: 400 }
        );
      }

      rawIcs = await res.text();
    }

    if (!rawIcs || !rawIcs.includes("BEGIN:VCALENDAR")) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid iCalendar (.ics) data — expected a BEGIN:VCALENDAR feed.",
        },
        { status: 400 }
      );
    }

    const parsed = parseIcsToFitnessClasses(rawIcs, provider);

    // Persist matched fitness classes to Cloudflare D1 (private events are discarded in memory!)
    const viewer = await getActiveViewerMember();
    const prefs = await getViewerPreferences(viewer.id);
    const existingById = new Map(prefs.syncedClasses.map((c) => [c.id, c]));
    for (const item of parsed.classes) {
      existingById.set(item.id, item);
    }
    const merged = Array.from(existingById.values());

    await saveViewerPreferences(viewer.id, {
      syncedClasses: merged,
      calendarProvider: provider === "apple_calendar" ? "apple" : "google",
    });

    return NextResponse.json({
      ok: true,
      syncedClasses: merged,
      newlyMatched: parsed.classes.length,
      totalEventsScanned: parsed.totalEventsScanned,
      privateEventsDiscarded: parsed.privateEventsDiscarded,
    });
  } catch (err) {
    console.error("[sync-calendar] error:", err);
    return NextResponse.json(
      { ok: false, error: "Could not sync calendar right now. Please try again." },
      { status: 500 }
    );
  }
}
