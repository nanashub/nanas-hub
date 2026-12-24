-- Nana's Hub: Founding pro badge (24 December 2026)
-- Run in Supabase: SQL Editor -> New query -> paste -> Run.
-- Run this BEFORE uploading the matching code. Safe to run twice.
-- Everything is inside one transaction: if any line fails, nothing changes.
--
-- Rules:
--  * The first 50 pros to create a profile become Founding pros #1 to #50.
--  * Pros who already have a profile are numbered in the order they joined.
--  * The number is theirs for good: nobody can give themselves one or change it.
--  * If a founding pro deletes their account, their number isn't handed out again.

begin;

-- 1. The founding number (empty for everyone after the first 50).
alter table public.professional_profiles add column if not exists founding_number integer;
create unique index if not exists professional_profiles_founding_number_key
  on public.professional_profiles (founding_number) where founding_number is not null;
alter table public.professional_profiles drop constraint if exists founding_number_range;
alter table public.professional_profiles add constraint founding_number_range
  check (founding_number is null or founding_number between 1 and 50);

-- 2. Number the pros who already have a profile, oldest first.
with ranked as (
  select id, row_number() over (order by created_at, id) as n
    from public.professional_profiles
   where founding_number is null
),
start as (
  select coalesce(max(founding_number), 0) as base from public.professional_profiles
)
update public.professional_profiles pp
   set founding_number = start.base + ranked.n
  from ranked, start
 where pp.id = ranked.id
   and start.base + ranked.n <= 50;

-- 3. Give new pros the next number automatically, until all 50 are taken.
create or replace function public.assign_founding_number()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  last_number integer;
begin
  -- One sign-up at a time, so two pros can never get the same number.
  perform pg_advisory_xact_lock(hashtext('nanas-hub-founding-number'));
  select coalesce(max(founding_number), 0) into last_number from public.professional_profiles;
  if last_number < 50 then
    new.founding_number := last_number + 1;
  else
    new.founding_number := null;
  end if;
  return new;
end;
$$;

drop trigger if exists assign_founding_number on public.professional_profiles;
create trigger assign_founding_number
  before insert on public.professional_profiles
  for each row execute function public.assign_founding_number();

revoke all on function public.assign_founding_number() from public, anon, authenticated;

-- 4. Pros can't change their number (same protection as ratings and plans).
create or replace function public.protect_pro_profile_fields()
returns trigger language plpgsql as $$
begin
  if current_user in ('anon', 'authenticated') then
    new.user_id                  := old.user_id;
    new.is_verified              := old.is_verified;
    new.average_rating           := old.average_rating;
    new.total_reviews            := old.total_reviews;
    new.total_completed_bookings := old.total_completed_bookings;
    new.subscription_tier        := old.subscription_tier;
    new.founding_number          := old.founding_number;
  end if;
  return new;
end;
$$;

commit;

-- 5. Check: shows the result so it can be confirmed.
select 'FOUNDING PROS' as kind, count(founding_number)::text as detail
  from public.professional_profiles
union all
select 'SPOTS LEFT', (50 - coalesce(max(founding_number), 0))::text
  from public.professional_profiles
union all
select 'TRIGGER', tgname
  from pg_trigger where tgname in ('assign_founding_number', 'protect_pro_profile_fields')
order by 1, 2;
