import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";
import { getStudioBySlug } from "@/lib/data";
import { JoinForm } from "./join-form";

export default async function JoinStudioPage({
  params,
}: {
  params: Promise<{ studioSlug: string }>;
}) {
  const { studioSlug } = await params;
  const studio = await getStudioBySlug(studioSlug);

  if (!studio) {
    return (
      <main className="flex-1 mx-auto w-full max-w-md px-5 py-12 flex flex-col justify-center">
        <div className="rounded-3xl bg-surface-low border border-outline-variant p-6 space-y-4 text-center">
          <h1 className="font-display text-2xl font-semibold text-on-surface">
            Studio list not found
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Double-check the QR code at your studio&apos;s front desk or ask an
            instructor for the latest Buddy Drop link.
          </p>
          <Link
            href="/"
            className="min-h-12 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary"
          >
            Return Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 mx-auto w-full max-w-md sm:max-w-lg px-5 py-7 sm:py-10 flex flex-col justify-between gap-6">
      <div className="space-y-5">
        <header className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3.5 py-1 text-xs font-semibold text-on-primary-container">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{studio.name}</span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface leading-[1.15]">
            Off-Peak Buddy Drop
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Get occasional texts when midday or quiet classes have open spots—bring
            a friend 2-for-1 or get paired with a member at your level.
          </p>
        </header>

        <section className="pt-1">
          <JoinForm
            studioId={studio.id}
            studioSlug={studio.slug}
            studioName={studio.name}
          />
        </section>
      </div>

      <footer className="flex items-center justify-center gap-2 text-xs text-on-surface-variant text-center pb-2">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
        <span>
          Your phone number is never shared with other members—only your first
          name &amp; class vibe.
        </span>
      </footer>
    </main>
  );
}
