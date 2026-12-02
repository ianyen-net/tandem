-- Off-Peak Buddy Drop: Social Buddies, Avatars & Class Interest Roster
-- Migration: 002_social_buddies.sql

-- 1. Optional avatar color palette for members
alter table public.members
  add column if not exists avatar_color text not null default 'eucalyptus'
  check (avatar_color in ('eucalyptus', 'terracotta', 'sage', 'sand', 'plum', 'espresso'));

-- 2. drop_interests: Lets solo members signal interest in a class & connect with a buddy
create table if not exists public.drop_interests (
  id uuid primary key default gen_random_uuid(),
  drop_id uuid not null references public.drops(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  note text,
  created_at timestamptz not null default now(),
  constraint drop_interests_drop_member_unique unique (drop_id, member_id)
);

create index if not exists idx_drop_interests_drop_created
  on public.drop_interests(drop_id, created_at desc);

-- 3. class_connections: Social buddy connections between signed-up members taking the same class
create table if not exists public.class_connections (
  id uuid primary key default gen_random_uuid(),
  drop_id uuid not null references public.drops(id) on delete cascade,
  from_member_id uuid not null references public.members(id) on delete cascade,
  to_member_id uuid not null references public.members(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint class_connections_unique unique (drop_id, from_member_id, to_member_id)
);

create index if not exists idx_class_connections_drop
  on public.class_connections(drop_id, from_member_id);

alter table public.class_connections enable row level security;

alter table public.drop_interests enable row level security;

create policy "Studio owners can read drop interests for their drops"
  on public.drop_interests
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.drops d
      join public.studios s on s.id = d.studio_id
      where d.id = drop_interests.drop_id
        and s.owner_id = auth.uid()
    )
  );

-- ============================================================================
-- Atomic Connect-with-Buddy RPC: connect_with_buddy_on_drop
-- Pairs caller directly with a chosen waiting or interested member on a drop.
-- ============================================================================
create or replace function public.connect_with_buddy_on_drop(
  p_drop_id uuid,
  p_member_id uuid,
  p_target_member_id uuid
)
returns setof public.claims
language plpgsql
security definer
set search_path = public
as $$
declare
  v_drop public.drops%rowtype;
  v_caller public.members%rowtype;
  v_target public.members%rowtype;
  v_existing_caller_claim public.claims%rowtype;
  v_target_claim public.claims%rowtype;
  v_new_caller_claim public.claims%rowtype;
  v_updated_target_claim public.claims%rowtype;
  v_new_spots_claimed integer;
  v_new_drop_status text;
begin
  if p_member_id = p_target_member_id then
    raise exception 'CANNOT_CONNECT_SELF';
  end if;

  -- 1. Lock the drop row FOR UPDATE
  select * into v_drop
  from public.drops
  where id = p_drop_id
  for update;

  if not found then
    raise exception 'DROP_NOT_FOUND';
  end if;

  -- Verify both members belong to this drop's studio
  select * into v_caller
  from public.members
  where id = p_member_id and studio_id = v_drop.studio_id;

  if not found then
    raise exception 'MEMBER_NOT_FOUND';
  end if;

  select * into v_target
  from public.members
  where id = p_target_member_id and studio_id = v_drop.studio_id;

  if not found then
    raise exception 'TARGET_MEMBER_NOT_FOUND';
  end if;

  -- Prevent duplicate claim by caller
  select * into v_existing_caller_claim
  from public.claims
  where drop_id = p_drop_id and member_id = p_member_id;

  if found then
    raise exception 'ALREADY_CLAIMED:%', v_existing_caller_claim.id;
  end if;

  if v_drop.status <> 'active' or v_drop.spots_claimed >= v_drop.spots_total then
    raise exception 'DROP_FULL_OR_INACTIVE';
  end if;

  -- Check if target already has a claim on this drop
  select * into v_target_claim
  from public.claims
  where drop_id = p_drop_id and member_id = p_target_member_id
  for update;

  if found then
    if v_target_claim.status <> 'pending_match' then
      raise exception 'BUDDY_ALREADY_PAIRED';
    end if;

    -- Target already claimed 1 spot; we only need 1 spot for caller
    v_new_spots_claimed := v_drop.spots_claimed + 1;
    v_new_drop_status := case
      when v_new_spots_claimed >= v_drop.spots_total then 'filled'
      else v_drop.status
    end;

    update public.drops
    set spots_claimed = v_new_spots_claimed,
        status = v_new_drop_status
    where id = p_drop_id;

    insert into public.claims (drop_id, member_id, mode, status, buddy_claim_id)
    values (p_drop_id, p_member_id, 'match_buddy', 'matched', v_target_claim.id)
    returning * into v_new_caller_claim;

    update public.claims
    set status = 'matched',
        buddy_claim_id = v_new_caller_claim.id
    where id = v_target_claim.id
    returning * into v_updated_target_claim;

    delete from public.drop_interests
    where drop_id = p_drop_id and member_id in (p_member_id, p_target_member_id);

    return next v_new_caller_claim;
    return next v_updated_target_claim;
    return;
  end if;

  -- Target is in drop_interests (not yet claimed): reserve 2 spots so both are paired!
  if (v_drop.spots_total - v_drop.spots_claimed) < 2 then
    raise exception 'INSUFFICIENT_SPOTS';
  end if;

  v_new_spots_claimed := v_drop.spots_claimed + 2;
  v_new_drop_status := case
    when v_new_spots_claimed >= v_drop.spots_total then 'filled'
    else v_drop.status
  end;

  update public.drops
  set spots_claimed = v_new_spots_claimed,
      status = v_new_drop_status
  where id = p_drop_id;

  insert into public.claims (drop_id, member_id, mode, status)
  values (p_drop_id, p_target_member_id, 'match_buddy', 'matched')
  returning * into v_updated_target_claim;

  insert into public.claims (drop_id, member_id, mode, status, buddy_claim_id)
  values (p_drop_id, p_member_id, 'match_buddy', 'matched', v_updated_target_claim.id)
  returning * into v_new_caller_claim;

  update public.claims
  set buddy_claim_id = v_new_caller_claim.id
  where id = v_updated_target_claim.id
  returning * into v_updated_target_claim;

  delete from public.drop_interests
  where drop_id = p_drop_id and member_id in (p_member_id, p_target_member_id);

  return next v_new_caller_claim;
  return next v_updated_target_claim;
  return;
end;
$$;

revoke execute on function public.connect_with_buddy_on_drop(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.connect_with_buddy_on_drop(uuid, uuid, uuid) to service_role;
