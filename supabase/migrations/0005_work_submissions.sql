-- Public work submissions for Horns & Halos / Project SiXXX review.
-- Apply in the Supabase SQL editor or CLI.
-- Service role bypasses RLS. Anon may insert only. No select policy, so notes stay unreadable.

create table if not exists work_submissions (
  id uuid primary key default gen_random_uuid(),
  creator text not null,
  email text not null,
  portfolio_url text,
  title text not null,
  category text not null,
  description text not null,
  work_links jsonb not null default '[]'::jsonb,
  rights_confirmed boolean not null default false,
  created_at timestamptz not null default now(),
  constraint work_submissions_email_check check (char_length(email) between 3 and 320 and position('@' in email) > 1),
  constraint work_submissions_rights_check check (rights_confirmed = true)
);

alter table work_submissions enable row level security;

drop policy if exists work_submissions_insert on work_submissions;
create policy work_submissions_insert on work_submissions
  for insert
  to anon, authenticated
  with check (
    rights_confirmed = true
    and char_length(email) between 3 and 320
    and position('@' in email) > 1
    and char_length(title) between 1 and 200
    and char_length(creator) between 1 and 120
  );
