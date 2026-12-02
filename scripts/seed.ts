import dotenv from "dotenv";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import {
  createInitialSeedData,
  DEMO_OWNER_EMAIL,
  writeDemoDb,
} from "../lib/demo-store";
import type { Database } from "../lib/types/database";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";

  const hasRemoteSupabase =
    Boolean(supabaseUrl) &&
    Boolean(serviceRoleKey) &&
    !supabaseUrl.includes("your-project-id.supabase.co") &&
    serviceRoleKey !== "your-supabase-service-role-key";

  const seed = createInitialSeedData();

  if (!hasRemoteSupabase) {
    writeDemoDb(seed);
    console.log(
      "✓ Seeded local demo database (.local-demo-db.json) with studio 'Aarmy', 5 members with avatars, and 1 active off-peak drop with interested buddies."
    );
    console.log(
      "  Tip: Add NEXT_PUBLIC_SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY in .env.local to seed a live Supabase project."
    );
    return;
  }

  console.log(`Seeding Supabase project at ${supabaseUrl}...`);
  const supabase = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  // 1. Ensure demo studio manager auth user exists
  const { data: usersList, error: listError } =
    await supabase.auth.admin.listUsers();
  if (listError) {
    throw listError;
  }

  let ownerId = usersList.users.find(
    (u) => u.email?.toLowerCase() === DEMO_OWNER_EMAIL
  )?.id;

  if (!ownerId) {
    const { data: createdUser, error: createError } =
      await supabase.auth.admin.createUser({
        email: DEMO_OWNER_EMAIL,
        email_confirm: true,
      });
    if (createError || !createdUser.user) {
      throw createError ?? new Error("Failed to create demo auth user");
    }
    ownerId = createdUser.user.id;
    console.log(`✓ Created demo studio owner: ${DEMO_OWNER_EMAIL} (${ownerId})`);
  } else {
    console.log(`✓ Found existing studio owner: ${DEMO_OWNER_EMAIL} (${ownerId})`);
  }

  // 2. Upsert 1 demo studio: Aarmy
  const demoStudio = seed.studios[0];
  const { data: studio, error: studioError } = await supabase
    .from("studios")
    .upsert(
      {
        owner_id: ownerId,
        name: demoStudio.name,
        slug: demoStudio.slug,
        avg_dropin_price: demoStudio.avg_dropin_price,
        default_checkout_url: demoStudio.default_checkout_url,
      },
      { onConflict: "slug" }
    )
    .select("*")
    .single();

  if (studioError || !studio) {
    throw studioError ?? new Error("Failed to upsert demo studio");
  }
  console.log(`✓ Upserted studio: ${studio.name} (/join/${studio.slug})`);

  // 3. Upsert 5 demo members
  const memberPayloads = seed.members.map((m) => ({
    studio_id: studio.id,
    first_name: m.first_name,
    phone_e164: m.phone_e164,
    experience_level: m.experience_level,
    vibe_tag: m.vibe_tag,
    avatar_color: m.avatar_color,
    sms_opt_in: m.sms_opt_in,
  }));

  const { data: members, error: membersError } = await supabase
    .from("members")
    .upsert(memberPayloads, { onConflict: "studio_id,phone_e164" })
    .select("*");

  if (membersError) {
    throw membersError;
  }

  console.log(`✓ Upserted ${members?.length ?? 0} demo members.`);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
