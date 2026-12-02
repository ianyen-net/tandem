"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, MessageSquareText, Terminal, X } from "lucide-react";
import { SmsLogList } from "@/components/sms-log-list";
import type { SmsLogRow } from "@/lib/types/database";

export function SmsDebugDrawer({
  smsLogs,
  isDryRun,
}: {
  smsLogs: SmsLogRow[];
  isDryRun: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-12 inline-flex items-center gap-1.5 rounded-full border border-outline bg-surface-bright px-4 py-2.5 text-xs font-semibold text-on-surface hover:bg-surface-low transition cursor-pointer"
      >
        <MessageSquareText className="h-3.5 w-3.5 text-primary" />
        <span>SMS Logs ({smsLogs.length})</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sms-drawer-title"
        >
          <div className="w-full max-w-md bg-surface h-full flex flex-col border-l border-outline-variant shadow-2xl">
            <header className="px-5 py-4 border-b border-outline-variant flex items-center justify-between gap-3 bg-surface-low">
              <div className="space-y-0.5 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-tertiary">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>
                    {isDryRun
                      ? "DRY_RUN_SMS=true • Local QA"
                      : "Live Twilio Delivery"}
                  </span>
                </div>
                <h2
                  id="sms-drawer-title"
                  className="font-display text-lg sm:text-xl font-semibold text-on-surface"
                >
                  SMS Logs
                </h2>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Link
                  href="/admin/sms-logs"
                  onClick={() => setOpen(false)}
                  aria-label="Open full SMS logs page"
                  className="min-h-12 px-3.5 inline-flex items-center gap-1 rounded-full bg-surface-bright border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container"
                >
                  <span>Full View</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close SMS debug drawer"
                  className="h-12 w-12 inline-flex items-center justify-center rounded-full bg-surface-container text-on-surface hover:bg-surface-high cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Inspect outgoing Buddy Drop blasts and matched notifications.
                Tap <strong className="text-on-surface">Simulated SMS Link</strong>{" "}
                on any message to walk through that member&apos;s exact mobile
                flow.
              </p>

              <SmsLogList logs={smsLogs} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
