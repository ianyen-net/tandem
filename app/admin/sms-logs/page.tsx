import Link from "next/link";
import { ArrowLeft, Terminal } from "lucide-react";
import { requireAuthenticatedManager } from "@/lib/auth";
import { getManagerDashboardData } from "@/lib/data";
import { isDryRunSms } from "@/lib/sms";
import { SmsLogList } from "@/components/sms-log-list";

export default async function AdminSmsLogsPage() {
  const manager = await requireAuthenticatedManager();
  const { studio, smsLogs } = await getManagerDashboardData(manager.id);
  const dryRun = isDryRunSms();

  return (
    <main className="flex-1 mx-auto w-full max-w-md sm:max-w-2xl px-5 py-7 sm:py-10 space-y-6">
      <header className="space-y-3">
        <Link
          href="/admin"
          className="min-h-12 -ml-2 inline-flex items-center gap-2 rounded-full px-3 text-sm font-medium text-on-surface-variant hover:bg-surface-low hover:text-on-surface transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to {studio?.name ?? "Dashboard"}</span>
        </Link>

        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-tertiary-container px-3 py-1 text-xs font-semibold text-on-tertiary-container">
              <Terminal className="h-3.5 w-3.5" />
              <span>
                {dryRun
                  ? "DRY_RUN_SMS=true (Logged Locally)"
                  : "DRY_RUN_SMS=false (Live Twilio)"}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-on-surface pt-1">
              SMS Logs &amp; QA Inspector
            </h1>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Every outgoing Buddy Drop blast and match alert is logged below.
              Tap any simulated SMS link to test claiming and pairing as that
              member.
            </p>
          </div>
        </div>
      </header>

      <SmsLogList logs={smsLogs} />
    </main>
  );
}
