import { NextResponse, type NextRequest } from "next/server";
import {
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createAdminClient } from "@/lib/supabase/admin";
import { demoMarkCheckoutClicked, readDemoDb } from "@/lib/demo-store";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ claimId: string }> }
) {
  const { claimId } = await context.params;
  const fallbackUrl = new URL(`/claim/${claimId}`, request.url);

  if (!isSupabaseConfigured()) {
    const updated = await demoMarkCheckoutClicked(claimId);
    if (!updated) {
      return NextResponse.redirect(fallbackUrl);
    }
    const db = readDemoDb();
    const drop = db.drops.find((d) => d.id === updated.drop_id);
    if (!drop?.checkout_url) {
      return NextResponse.redirect(fallbackUrl);
    }
    return NextResponse.redirect(drop.checkout_url, { status: 307 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.redirect(fallbackUrl);
  }

  const admin = createAdminClient();
  const { data: claim } = await admin
    .from("claims")
    .update({ checkout_clicked_at: new Date().toISOString() })
    .eq("id", claimId)
    .select("drop_id")
    .maybeSingle();

  if (!claim) {
    return NextResponse.redirect(fallbackUrl);
  }

  const { data: drop } = await admin
    .from("drops")
    .select("checkout_url")
    .eq("id", claim.drop_id)
    .maybeSingle();

  if (!drop?.checkout_url) {
    return NextResponse.redirect(fallbackUrl);
  }

  return NextResponse.redirect(drop.checkout_url, { status: 307 });
}
