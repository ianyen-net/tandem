-- Seed script for local Supabase CLI (`supabase db reset`) or SQL Editor
-- Creates 1 demo auth user, 1 demo studio ("Aarmy"), 5 demo members with avatars,
-- 1 active off-peak class drop, and initial social class interests.

do $$
declare
  v_owner_id uuid := '00000000-0000-0000-0000-000000000001';
  v_studio_id uuid := '11111111-1111-4111-8111-111111111111';
  v_drop_id uuid := '33333333-3333-4333-8333-333333333301';
begin
  -- Insert demo Studio Manager user into auth.users if not present
  insert into auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
  )
  values (
    v_owner_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'manager@aarmy.com',
    crypt('demo-password-not-used', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"studio_role":"manager"}'::jsonb,
    now(),
    now()
  )
  on conflict (id) do nothing;

  -- Insert 1 demo studio: Aarmy
  insert into public.studios (
    id,
    owner_id,
    name,
    slug,
    avg_dropin_price,
    default_checkout_url
  )
  values (
    v_studio_id,
    v_owner_id,
    'Aarmy',
    'aarmy',
    38,
    'https://www.aarmy.com/schedule'
  )
  on conflict (slug) do update
  set name = excluded.name,
      avg_dropin_price = excluded.avg_dropin_price,
      default_checkout_url = excluded.default_checkout_url
  returning id into v_studio_id;

  -- Insert 5 demo members
  insert into public.members (id, studio_id, first_name, phone_e164, experience_level, vibe_tag, avatar_color, sms_opt_in)
  values
    ('22222222-2222-4222-8222-222222222201', v_studio_id, 'Maya',   '+14155550101', 'intermediate', 'friendly_chat', 'eucalyptus', true),
    ('22222222-2222-4222-8222-222222222202', v_studio_id, 'Alex',   '+14155550102', 'intermediate', 'push_me',       'terracotta', true),
    ('22222222-2222-4222-8222-222222222203', v_studio_id, 'Elena',  '+14155550103', 'beginner',     'quiet_focus',   'sage',       true),
    ('22222222-2222-4222-8222-222222222204', v_studio_id, 'Jordan', '+14155550104', 'beginner',     'friendly_chat', 'sand',       true),
    ('22222222-2222-4222-8222-222222222205', v_studio_id, 'Priya',  '+14155550105', 'advanced',     'push_me',       'plum',       true)
  on conflict (studio_id, phone_e164) do update
  set first_name = excluded.first_name,
      experience_level = excluded.experience_level,
      vibe_tag = excluded.vibe_tag,
      avatar_color = excluded.avatar_color,
      sms_opt_in = excluded.sms_opt_in;

  -- Insert 1 active off-peak drop with interested buddies
  insert into public.drops (id, studio_id, class_name, instructor_name, starts_at, spots_total, spots_claimed, checkout_url, status)
  values (
    v_drop_id,
    v_studio_id,
    'Aarmy Cycle • Midday Burn',
    'Coach Akin',
    now() + interval '1 day',
    6,
    1,
    'https://www.aarmy.com/schedule',
    'active'
  )
  on conflict (id) do nothing;

  insert into public.claims (drop_id, member_id, mode, status)
  values (v_drop_id, '22222222-2222-4222-8222-222222222201', 'match_buddy', 'pending_match')
  on conflict (drop_id, member_id) do nothing;

  insert into public.drop_interests (drop_id, member_id, note)
  values
    (v_drop_id, '22222222-2222-4222-8222-222222222203', 'First midday ride this week—happy to meet by the front desk!'),
    (v_drop_id, '22222222-2222-4222-8222-222222222204', 'Looking for a friendly face to grab a bike next to.')
  on conflict (drop_id, member_id) do nothing;
end $$;
