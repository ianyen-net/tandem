import Link from "next/link";
import { ArrowUpRight, MessageSquareDashed, Terminal } from "lucide-react";
import { formatDropDateTime, formatPhoneDisplay } from "@/lib/utils/format";
import type { SmsLogRow } from "@/lib/types/database";

function extractInternalPath(body: string): string | null {
  const match = body.match(/https?:\/\/[^\s]+?(\/(?:drop|claim|join)\/[^\s]+)/i);
  if (match?.[1]) {
    return match[1];
  }
  const relMatch = body.match(/(\/(?:drop|claim|join)\/[^\s]+)/i);
  return relMatch?.[1] ?? null;
}

export function SmsLogList({ logs }: { logs: SmsLogRow[] }) {
  if (logs.length === 0) {
    return (
      <div className="rounded-3xl bg-surface-low border border-dashed border-outline p-8 text-center space-y-2.5">
        <div className="mx-auto h-11 w-11 rounded-2xl bg-surface-container text-on-surface-variant flex items-center justify-center">
          <MessageSquareDashed className="h-5 w-5" />
        </div>
        <h3 className="font-display text-lg font-semibold text-on-surface">
          No SMS messages logged yet
        </h3>
        <p className="text-sm text-on-surface-variant max-w-xs mx-auto leading-relaxed">
          Trigger a new Buddy Drop from your dashboard to inspect outgoing
          member texts here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {logs.map((log) => {
        const internalPath = extractInternalPath(log.body);
        return (
          <article
            key={log.id}
            className="rounded-3xl bg-surface-bright border border-outline-variant p-4 sm:p-5 space-y-3 shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-xs font-semibold text-on-surface">
                  {formatPhoneDisplay(log.to_phone)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    log.is_dry_run
                      ? "bg-tertiary-container text-on-tertiary-container"
                      : "bg-primary-container text-on-primary-container"
                  }`}
                >
                  <Terminal className="h-3 w-3" />
                  <span>{log.is_dry_run ? "DRY RUN" : "TWILIO LIVE"}</span>
                </span>
              </div>

              <time className="text-[11px] text-on-surface-variant">
                {formatDropDateTime(log.created_at)}
              </time>
            </div>

            <p className="rounded-2xl bg-surface-low p-3.5 text-xs sm:text-sm text-on-surface leading-relaxed break-words">
              {log.body}
            </p>

            {internalPath && (
              <div className="flex justify-end">
                <Link
                  href={internalPath}
                  className="min-h-12 inline-flex items-center gap-1.5 rounded-full bg-primary-container px-4 py-2.5 text-xs font-semibold text-on-primary-container hover:brightness-95 transition"
                >
                  <span>Tap Simulated SMS Link</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
