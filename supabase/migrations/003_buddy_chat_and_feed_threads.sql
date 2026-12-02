-- Off-Peak Buddy Drop: 1-on-1 Matched Buddy Chat, Feed Reactions & Thread Comments
-- Migration: 003_buddy_chat_and_feed_threads.sql

-- 1. buddy_messages: 1-on-1 chat scoped to a matched pair on a drop
create table if not exists public.buddy_messages (
  id uuid primary key default gen_random_uuid(),
  drop_id uuid not null references public.drops(id) on delete cascade,
  pair_key text not null,
  sender_member_id uuid not null references public.members(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);

create index if not exists idx_buddy_messages_pair
  on public.buddy_messages(drop_id, pair_key, created_at asc);

alter table public.buddy_messages enable row level security;

-- 2. feed_reactions: Emoji reactions on a classmate's thread in the Connect feed
create table if not exists public.feed_reactions (
  id uuid primary key default gen_random_uuid(),
  drop_id uuid not null references public.drops(id) on delete cascade,
  target_member_id uuid not null references public.members(id) on delete cascade,
  reactor_member_id uuid not null references public.members(id) on delete cascade,
  emoji text not null check (emoji in ('wave', 'fire', 'flex', 'matcha')),
  created_at timestamptz not null default now(),
  constraint feed_reactions_unique unique (drop_id, target_member_id, reactor_member_id, emoji)
);

create index if not exists idx_feed_reactions_drop
  on public.feed_reactions(drop_id, target_member_id);

alter table public.feed_reactions enable row level security;

-- 3. feed_comments: Threaded comments on a classmate's post in the Connect feed
create table if not exists public.feed_comments (
  id uuid primary key default gen_random_uuid(),
  drop_id uuid not null references public.drops(id) on delete cascade,
  target_member_id uuid not null references public.members(id) on delete cascade,
  author_member_id uuid not null references public.members(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 240),
  created_at timestamptz not null default now()
);

create index if not exists idx_feed_comments_drop
  on public.feed_comments(drop_id, target_member_id, created_at asc);

alter table public.feed_comments enable row level security;
