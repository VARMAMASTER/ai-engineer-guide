-- resume_question_bank — the owner's personal interview-question bank.
--
-- Why a table and not a content file: the questions are about one person's
-- resume (employers, revenue figures, side ventures) and this repository is
-- public. Content files ship in the repo; this row never does. The schema is
-- the only part that lives here.
--
-- One row per user holding the whole bank as JSONB: it is written in one piece
-- by `scripts/load-question-bank.py` (with the database owner's connection) and
-- only ever read by the app, so there is no per-question write to race.
--
-- Read-only to the app on purpose: the owner can SELECT their own row and
-- nothing else. There is no insert, update or delete policy, so no browser
-- session can write or remove it; only the loader can.

create table if not exists public.resume_question_bank (
  user_id uuid primary key references auth.users (id) on delete cascade,
  bank jsonb not null,
  updated_at timestamptz not null default now()
);

comment on table public.resume_question_bank is
  'Personal resume question bank, one JSONB document per user. Owner-read-only; loaded out of band.';

alter table public.resume_question_bank enable row level security;

create policy "resume_question_bank: owner reads" on public.resume_question_bank
  for select to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.resume_question_bank from anon, authenticated;
grant select on public.resume_question_bank to authenticated;
