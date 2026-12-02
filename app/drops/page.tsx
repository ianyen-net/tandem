import { ShieldCheck } from "lucide-react";
import { getAllActiveDropsForExplore, getDropPageData } from "@/lib/data";
import { DEMO_ACTIVE_MEMBER_ID, DEMO_DROP_ID } from "@/lib/demo-store";
import { MemberAccountMenu } from "@/components/member-account-menu";
import { FloatingBottomNav } from "@/components/floating-bottom-nav";
import { TandemMark } from "@/components/tandem-logo";
import { DropsExploreClient } from "./drops-explore-client";

export default async function SignUpExplorePage() {
  const [items, aarmyDropData] = await Promise.all([
    getAllActiveDropsForExplore(),
    getDropPageData(DEMO_DROP_ID, DEMO_ACTIVE_MEMBER_ID),
  ]);

  const viewer = aarmyDropData?.member ?? {
    id: DEMO_ACTIVE_MEMBER_ID,
    first_name: "Alex",
    experience_level: "intermediate" as const,
    vibe_tag: "push_me" as const,
    avatar_color: "terracotta" as const,
  };

  return (
    <main className="flex-1 mx-auto w-full max-w-md sm:max-w-lg px-5 pt-5 pb-28 sm:pt-8 flex flex-col justify-between gap-6">
      <div className="space-y-5">
        {/* App Top Bar */}
        <header className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 text-[11px] font-bold tracking-wide text-on-primary-container">
              <TandemMark className="h-3.5 w-3.5" />
              <span>Tandem</span>
            </span>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-on-surface pt-0.5">
              Sign Up
            </h1>
          </div>

          <MemberAccountMenu
            firstName={viewer.first_name}
            avatarColor={viewer.avatar_color}
            experienceLevel={viewer.experience_level}
            vibeTag={viewer.vibe_tag}
            studioName="Aarmy"
            studioSlug="aarmy"
            isStudioAdmin={true}
          />
        </header>

        <p className="text-sm text-on-surface-variant leading-relaxed">
          Explore studios with last-minute off-peak spots open right now. Tap
          any class to see details and claim a 2-for-1 or Studio Buddy spot.
        </p>

        <DropsExploreClient items={items} />
      </div>

      <footer className="flex items-center justify-center gap-2 text-xs text-on-surface-variant text-center pt-2">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
        <span>
          Direct checkout with each studio—no middleman fees.
        </span>
      </footer>

      <FloatingBottomNav
        active="signup"
        connectHref="/"
        signUpHref="/drops"
        signUpLabel="Sign Up"
      />
    </main>
  );
}
