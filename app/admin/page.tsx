import Link from "next/link";
import QRCode from "qrcode";
import { ArrowLeft, LogOut } from "lucide-react";
import { requireAuthenticatedManager } from "@/lib/auth";
import { getManagerDashboardData } from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/config";
import { isDryRunSms } from "@/lib/sms";
import { signOutAction } from "@/app/actions/auth";
import { CreateStudioForm } from "./create-studio-form";
import { QrCodeDialog } from "./qr-code-dialog";
import { RevenueChartCard } from "./revenue-chart-card";
import { TriggerDropSheet } from "./trigger-drop-sheet";
import { DropsCalendar } from "./drops-calendar";
import { SmsDebugDrawer } from "./sms-debug-drawer";

export default async function AdminDashboardPage() {
  const manager = await requireAuthenticatedManager();
  const { studio, optedInMemberCount, drops, smsLogs } =
    await getManagerDashboardData(manager.id);

  if (!studio) {
    return (
      <main className="flex-1 mx-auto w-full max-w-xl px-5 py-8 sm:py-12 space-y-6">
        <header className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="min-h-11 inline-flex items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-on-surface-variant hover:bg-surface-low"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Member View</span>
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="min-h-11 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-on-surface-variant hover:bg-surface-low cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </form>
        </header>

        <CreateStudioForm />
      </main>
    );
  }

  const totalSpotsClaimed = drops.reduce(
    (sum, drop) => sum + drop.spots_claimed,
    0
  );
  const liveRecoveredRevenue = totalSpotsClaimed * studio.avg_dropin_price;

  const siteUrl = getSiteUrl();
  const joinUrl = `${siteUrl}/join/${studio.slug}`;
  const qrPngDataUrl = await QRCode.toDataURL(joinUrl, {
    width: 512,
    margin: 2,
    color: {
      dark: "#214436",
      light: "#FFFFFF",
    },
  });

  const dryRun = isDryRunSms();

  return (
    <main className="flex-1 mx-auto w-full max-w-md sm:max-w-2xl px-5 py-6 sm:py-10 space-y-6">
      {/* Top Bar: Back to Member View + QR Icon + SMS Logs + Sign Out */}
      <header className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="min-h-11 -ml-2 inline-flex items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-on-surface-variant hover:bg-surface-low hover:text-on-surface transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Member View</span>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <QrCodeDialog
              studioName={studio.name}
              studioSlug={studio.slug}
              joinUrl={joinUrl}
              qrPngDataUrl={qrPngDataUrl}
            />

            <SmsDebugDrawer smsLogs={smsLogs} isDryRun={dryRun} />

            <form action={signOutAction}>
              <button
                type="submit"
                aria-label="Sign out"
                title="Sign out"
                className="h-12 w-12 inline-flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-low hover:text-on-surface transition cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 flex-wrap">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Studio Manager
            </p>
            <h1 className="font-display text-3xl font-semibold text-on-surface">
              {studio.name}
            </h1>
          </div>

          <TriggerDropSheet
            studioId={studio.id}
            defaultCheckoutUrl={studio.default_checkout_url}
            optedInMemberCount={optedInMemberCount}
          />
        </div>
      </header>

      {/* Revenue Trend Chart Dashboard */}
      <RevenueChartCard
        liveRecoveredRevenue={liveRecoveredRevenue}
        totalSpotsClaimed={totalSpotsClaimed}
        avgDropinPrice={studio.avg_dropin_price}
        optedInMemberCount={optedInMemberCount}
      />

      {/* Interactive Drops Calendar View */}
      <DropsCalendar drops={drops} />
    </main>
  );
}
