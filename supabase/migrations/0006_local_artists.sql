-- Local Artists Gallery + Custom Art listings.
-- Apply in the Supabase SQL editor or CLI after 0005_work_submissions.sql.
-- Keep published = false until the real artist approves.
-- Do not insert sample names, fake pieces, or placeholder prices.
-- Service role bypasses RLS. Public reads use the published flag in app code.

create table if not exists local_artists (
  slug text primary key,
  name text not null,
  lane text not null check (lane in ('local', 'custom')),
  published boolean not null default false,
  locale text,
  bio text not null default '',
  portfolio_url text,
  updated_at timestamptz not null default now()
);

create table if not exists local_artist_works (
  id uuid primary key default gen_random_uuid(),
  artist_slug text not null references local_artists(slug) on delete cascade,
  title text not null,
  medium text not null default '',
  year text,
  caption text,
  media_url text,
  href text,
  price_note text,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table local_artists enable row level security;
alter table local_artist_works enable row level security;

drop policy if exists local_artists_public_read on local_artists;
create policy local_artists_public_read on local_artists
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists local_artist_works_public_read on local_artist_works;
create policy local_artist_works_public_read on local_artist_works
  for select
  to anon, authenticated
  using (
    exists (
      select 1 from local_artists
      where local_artists.slug = local_artist_works.artist_slug
        and local_artists.published = true
    )
  );
