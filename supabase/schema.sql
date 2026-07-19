-- Run this once in your Supabase project's SQL Editor (Supabase dashboard ->
-- SQL Editor -> New query -> paste this whole file -> Run).
-- It's safe to re-run: the "if not exists" / "or replace" guards mean
-- running it twice won't create duplicates or error out.

-- 1. The reviews table itself.
-- `owner_id` links each review to the business owner (a row in Supabase's
-- built-in `auth.users` table) who it belongs to — this is how we'll keep
-- one business owner from ever seeing another's reviews.
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(), -- auto-generated unique id
  owner_id uuid not null references auth.users(id) on delete cascade, -- which business owner this review belongs to; delete their reviews if they delete their account
  platform text not null check (platform in ('google', 'yelp')), -- only allow these two values, mirrors our Platform type
  author_name text not null,
  rating int not null check (rating >= 1 and rating <= 5), -- enforce 1-5 at the database level, not just in the UI
  review_text text not null,
  created_at timestamptz not null default now(), -- when the review was posted (we'll set this ourselves when seeding/importing)
  replied boolean not null default false,
  reply_text text
);

-- 2. Row Level Security — this is the actual security boundary, not just
-- the UI. Without RLS enabled, ANY logged-in user could query ALL rows in
-- this table via the public API, regardless of what the app's UI shows.
alter table reviews enable row level security;

-- Policy: an owner can only SELECT their own reviews.
drop policy if exists "Owners can view their own reviews" on reviews;
create policy "Owners can view their own reviews"
  on reviews for select
  using (auth.uid() = owner_id);

-- Policy: an owner can only UPDATE their own reviews (this is what powers
-- the "reply" feature — writing reply_text and setting replied = true).
drop policy if exists "Owners can update their own reviews" on reviews;
create policy "Owners can update their own reviews"
  on reviews for update
  using (auth.uid() = owner_id);

-- Policy: an owner can only INSERT reviews under their own owner_id (used
-- by the seed function below, and later by the real API-import job).
drop policy if exists "Owners can insert their own reviews" on reviews;
create policy "Owners can insert their own reviews"
  on reviews for insert
  with check (auth.uid() = owner_id);

-- 3. Seed function — runs automatically every time someone signs up, and
-- inserts a handful of realistic sample reviews so a brand-new account
-- doesn't open to an empty, confusing dashboard. Later, once the real
-- Google/Yelp API integration is live, we'll remove or repurpose this.
create or replace function seed_sample_reviews()
returns trigger as $$
begin
  insert into reviews (owner_id, platform, author_name, rating, review_text, created_at, replied, reply_text)
  values
    (new.id, 'google', 'Maria Chen', 5, 'Best haircut I''ve had in years. The stylist actually listened to what I wanted instead of doing their own thing.', now() - interval '5 days', true, 'Thank you so much Maria! We''re so glad you loved it — see you next time!'),
    (new.id, 'google', 'Devon Marsh', 2, 'Waited 40 minutes past my appointment time with no explanation. Result was fine but the wait was frustrating.', now() - interval '7 days', false, null),
    (new.id, 'google', 'Aisha Bello', 5, 'Clean space, friendly staff, fair prices. My new go-to spot.', now() - interval '10 days', false, null),
    (new.id, 'yelp', 'Tom R.', 4, 'Solid service overall. Parking is a bit tricky but that''s not really their fault.', now() - interval '8 days', true, 'Thanks Tom! Street parking on the side street is usually easier if that helps next time.'),
    (new.id, 'yelp', 'Priya K.', 1, 'Booked online, showed up, and they had no record of my appointment. Very disorganized.', now() - interval '11 days', false, null),
    (new.id, 'yelp', 'Sam O.', 5, 'Been coming here for a year. Consistently great, never had a bad visit.', now() - interval '14 days', false, null);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger: call the function above right after a new user finishes signing up.
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function seed_sample_reviews();
