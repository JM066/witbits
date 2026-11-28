-- Cards table. Run this first in the Supabase SQL editor, then run seed.sql.
create table if not exists public.cards (
  id text primary key,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null,
  description text,
  alt_description text,
  categories text[] not null default '{}',
  -- Maintained by the card_likes trigger below; never written by the app.
  likes integer not null default 0 check (likes >= 0),
  url text not null
);

-- Row Level Security: anyone with the public anon key may read cards, nobody may write.
alter table public.cards enable row level security;

drop policy if exists "Cards are publicly readable" on public.cards;
create policy "Cards are publicly readable"
  on public.cards for select
  to anon, authenticated
  using (true);

-- Likes: one row per user per card. Users are identified by Supabase Auth
-- (anonymous sign-in counts), so each person can like a card at most once.
create table if not exists public.card_likes (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  card_id text not null references public.cards (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, card_id)
);

-- The primary key covers lookups by user; this covers lookups/cascades by card.
create index if not exists card_likes_card_id_idx on public.card_likes (card_id);

-- Users can see, add and remove only their own likes. No update policy, so likes can't be edited.
alter table public.card_likes enable row level security;

drop policy if exists "Users can read their own likes" on public.card_likes;
create policy "Users can read their own likes"
  on public.card_likes for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users can like as themselves" on public.card_likes;
create policy "Users can like as themselves"
  on public.card_likes for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Users can remove their own likes" on public.card_likes;
create policy "Users can remove their own likes"
  on public.card_likes for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- Keep cards.likes in sync. Runs as the table owner (security definer) because
-- users have no permission to update cards themselves.
create or replace function public.sync_card_likes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.cards set likes = likes + 1 where id = new.card_id;
  elsif tg_op = 'DELETE' then
    update public.cards set likes = greatest(likes - 1, 0) where id = old.card_id;
  end if;
  return null;
end;
$$;

-- Only the trigger should run this, never a direct API call (/rest/v1/rpc/...).
revoke execute on function public.sync_card_likes() from public, anon, authenticated;

drop trigger if exists card_likes_sync on public.card_likes;
create trigger card_likes_sync
  after insert or delete on public.card_likes
  for each row execute function public.sync_card_likes();
