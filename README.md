# Tandem — Boutique Off-Peak Class Community

Zero-integration, mobile-first B2B2C web app that helps boutique fitness studios fill quiet off-peak classes using their own community instead of discounting on aggregators.

## Features
- **Front-Desk QR Onboarding (`/join/[studioSlug]`):** 15-second signup with E.164 US phone formatting, Experience Level chips, Class Vibe chips, and explicit TCPA SMS consent.
- **Studio Manager Dashboard (`/admin`):** Passwordless Supabase Magic Link auth, 1-step Studio Onboarding, Recovered Revenue KPI card, downloadable Front-Desk QR Code PNG, Trigger Drop sheet with SMS blast, and Active/Past Drops progress tracking.
- **Member Claim & Atomic Matching (`/drop/[dropId]` -> `/claim/[claimId]`):**
  - **Bring a Friend (2-for-1):** Atomically claims 2 spots and confirms pass.
  - **Match Me with a Studio Buddy:** Atomically claims 1 spot via Postgres `FOR UPDATE` RPC (`claim_and_match_drop`), pairing members by matching `experience_level` first and earliest `created_at` second, then texting both matched buddies.
  - **Privacy-First:** Never exposes another member's phone number or last name.
  - **External Checkout Handoff:** Logs `checkout_clicked_at` and deep-links straight to the studio's Mindbody / Mariana Tek booking page.
- **Dry-Run SMS QA (`/admin/sms-logs` + Debug Drawer):** Set `DRY_RUN_SMS=true` to log all outgoing SMS messages to `sms_logs` and server console for free end-to-end local testing.

## Quick Start

```bash
npm install
npm run seed
npm run dev
```

Open `http://localhost:3000`.
- Out of the box (before adding cloud keys), the app runs cleanly against a local seeded store (`.local-demo-db.json`) with **Kinfolk Reformer Club** (`/join/kinfolk-reformer`) and 5 opted-in members.
- To connect a live **Supabase** project + **Twilio**:
  1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
  2. Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor (or `supabase db push`).
  3. Run `npm run seed` to create the demo studio and 5 members in Supabase.
  4. Keep `DRY_RUN_SMS=true` for free SMS QA, or set `DRY_RUN_SMS=false` with `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_PHONE_NUMBER` for live SMS delivery.
