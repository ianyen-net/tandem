-- Off-Peak Buddy Drop: Initial Schema, RLS Policies & Atomic Matching RPC
-- Migration: 001_initial_schema.sql

create extension if not exists "pgcrypto";

-- 1. studios
create table if not exists public.studios (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  avg_dropin_price integer not null default 35,
  default_checkout_url text not null,
  created_at timestamptz not null default now()
);

-- 2. members
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  first_name text not null,
  phone_e164 text not null,
  experience_level text not null check (experience_level in ('beginner', 'intermediate', 'advanced')),
  vibe_tag text not null check (vibe_tag in ('quiet_focus', 'friendly_chat', 'push_me')),
  sms_opt_in boolean not null default true,
  created_at timestamptz not null default now(),
  constraint members_studio_phone_unique unique (studio_id, phone_e164)
);

-- 3. drops
create table if not exists public.drops (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  class_name text not null,
  instructor_name text not null,
  starts_at timestamptz not null,
  spots_total integer not null check (spots_total > 0),
  spots_claimed integer not null default 0 check (spots_claimed >= 0),
  checkout_url text not null,
  status text not null default 'active' check (status in ('active', 'filled', 'expired')),
  created_at timestamptz not null default now()
);

-- 4. claims
create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  drop_id uuid not null references public.drops(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  mode text not null check (mode in ('bring_friend', 'match_buddy')),
  status text not null check (status in ('pending_match', 'matched', 'confirmed')),
  buddy_claim_id uuid references public.claims(id) on delete set null,
  checkout_clicked_at timestamptz,
  created_at timestamptz not null default now(),
  constraint claims_drop_member_unique unique (drop_id, member_id)
);

-- 5. sms_logs
create table if not exists public.sms_logs (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid references public.studios(id) on delete set null,
  to_phone text not null,
  body text not null,
  is_dry_run boolean not null default true,
  created_at timestamptz not null default now()
);

-- Helpful indexes for lookup & matching performance
create index if not exists idx_studios_owner_id on public.studios(owner_id);
create index if not exists idx_members_studio_id on public.members(studio_id);
create index if not exists idx_drops_studio_id on public.drops(studio_id);
create index if not exists idx_claims_drop_status on public.claims(drop_id, status, created_at);
create index if not exists idx_sms_logs_studio_created on public.sms_logs(studio_id, created_at desc);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.studios enable row level security;
alter table public.members enable row level security;
alter table public.drops enable row level security;
alter table public.claims enable row level security;
alter table public.sms_logs enable row level security;

-- studios: Public read by slug; owners can read/insert/update their own studio
create policy "Public can read studios"
  on public.studios
  for select
  to anon, authenticated
  using (true);

create policy "Owners can insert their own studio"
  on public.studios
  for insert
  to authenticated
  with check (auth.uid() = owner_id);

create policy "Owners can update their own studio"
  on public.studios
  for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- members: Public insert allowed for /join/[studioSlug] onboarding; studio owners can read their studio's members
create policy "Public can insert members during onboarding"
  on public.members
  for insert
  to anon, authenticated
  with check (sms_opt_in = true);

create policy "Studio owners can read their studio members"
  on public.members
  for select
  to authenticated
  using (
    exists (
      select 1 from public.studios s
      where s.id = members.studio_id
        and s.owner_id = auth.uid()
    )
  );

-- drops: Public read by id; studio owners can insert/update their own studio's drops
create policy "Public can read drops"
  on public.drops
  for select
  to anon, authenticated
  using (true);

create policy "Studio owners can insert drops"
  on public.drops
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.studios s
      where s.id = drops.studio_id
        and s.owner_id = auth.uid()
    )
  );

create policy "Studio owners can update their drops"
  on public.drops
  for update
  to authenticated
  using (
    exists (
      select 1 from public.studios s
      where s.id = drops.studio_id
        and s.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.studios s
      where s.id = drops.studio_id
        and s.owner_id = auth.uid()
    )
  );

-- claims: Managed through validated Next.js Server Actions / Route Handlers using SUPABASE_SERVICE_ROLE_KEY
create policy "Studio owners can read claims for their drops"
  on public.claims
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.drops d
      join public.studios s on s.id = d.studio_id
      where d.id = claims.drop_id
        and s.owner_id = auth.uid()
    )
  );

-- sms_logs: Studio owners can inspect SMS logs for their studio
create policy "Studio owners can read their studio sms logs"
  on public.sms_logs
  for select
  to authenticated
  using (
    exists (
      select 1 from public.studios s
      where s.id = sms_logs.studio_id
        and s.owner_id = auth.uid()
    )
  );

-- ============================================================================
-- Atomic Buddy Matching RPC: claim_and_match_drop
-- ============================================================================
create or replace function public.claim_and_match_drop(
  p_drop_id uuid,
  p_member_id uuid,
  p_mode text
)
returns setof public.claims
language plpgsql
security definer
set search_path = public
as $$
declare
  v_drop public.drops%rowtype;
  v_member public.members%rowtype;
  v_existing_claim public.claims%rowtype;
  v_waiting_claim public.claims%rowtype;
  v_new_claim public.claims%rowtype;
  v_updated_waiting_claim public.claims%rowtype;
  v_spots_needed integer;
  v_new_spots_claimed integer;
  v_new_drop_status text;
begin
  if p_mode not in ('bring_friend', 'match_buddy') then
    raise exception 'INVALID_MODE';
  end if;

  v_spots_needed := case when p_mode = 'bring_friend' then 2 else 1 end;

  -- 1. Lock the drops row FOR UPDATE to prevent race conditions
  select *
  into v_drop
  from public.drops
  where id = p_drop_id
  for update;

  if not found then
    raise exception 'DROP_NOT_FOUND';
  end if;

  -- Verify member belongs to this drop's studio
  select *
  into v_member
  from public.members
  where id = p_member_id
    and studio_id = v_drop.studio_id;

  if not found then
    raise exception 'MEMBER_NOT_FOUND';
  end if;

  -- 2. Prevent duplicate claims for (p_drop_id, p_member_id)
  select *
  into v_existing_claim
  from public.claims
  where drop_id = p_drop_id
    and member_id = p_member_id;

  if found then
    raise exception 'ALREADY_CLAIMED:%', v_existing_claim.id;
  end if;

  -- Verify drop is active and enough spots remain
  if v_drop.status <> 'active' or v_drop.spots_claimed >= v_drop.spots_total then
    raise exception 'DROP_FULL_OR_INACTIVE';
  end if;

  if (v_drop.spots_total - v_drop.spots_claimed) < v_spots_needed then
    raise exception 'INSUFFICIENT_SPOTS';
  end if;

  -- 3. Increment spots_claimed; if spots_claimed >= spots_total, mark filled
  v_new_spots_claimed := v_drop.spots_claimed + v_spots_needed;
  v_new_drop_status := case
    when v_new_spots_claimed >= v_drop.spots_total then 'filled'
    else v_drop.status
  end;

  update public.drops
  set spots_claimed = v_new_spots_claimed,
      status = v_new_drop_status
  where id = p_drop_id;

  -- 4. Branch by mode
  if p_mode = 'bring_friend' then
    insert into public.claims (drop_id, member_id, mode, status)
    values (p_drop_id, p_member_id, 'bring_friend', 'confirmed')
    returning * into v_new_claim;

    return next v_new_claim;
    return;
  end if;

  -- p_mode = 'match_buddy': Query pending_match ordered by same experience_level first, then earliest created_at
  select c.*
  into v_waiting_claim
  from public.claims c
  join public.members m on m.id = c.member_id
  where c.drop_id = p_drop_id
    and c.status = 'pending_match'
    and c.member_id <> p_member_id
  order by
    case when m.experience_level = v_member.experience_level then 0 else 1 end asc,
    c.created_at asc
  limit 1
  for update of c;

  if v_waiting_claim.id is not null then
    insert into public.claims (drop_id, member_id, mode, status, buddy_claim_id)
    values (p_drop_id, p_member_id, 'match_buddy', 'matched', v_waiting_claim.id)
    returning * into v_new_claim;

    update public.claims
    set status = 'matched',
        buddy_claim_id = v_new_claim.id
    where id = v_waiting_claim.id
    returning * into v_updated_waiting_claim;

    return next v_new_claim;
    return next v_updated_waiting_claim;
    return;
  else
    insert into public.claims (drop_id, member_id, mode, status)
    values (p_drop_id, p_member_id, 'match_buddy', 'pending_match')
    returning * into v_new_claim;

    return next v_new_claim;
    return;
  end if;
end;
$$;

revoke execute on function public.claim_and_match_drop(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.claim_and_match_drop(uuid, uuid, text) to service_role;
