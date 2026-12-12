-- Extend learn_profile with editable user profile fields.
-- Kept in public.learn_profile behind existing owner-only RLS policies rather
-- than auth.users.user_metadata so profile data stays queryable, exportable,
-- and separate from JWT auth claims.

alter table public.learn_profile
  add column if not exists display_name text check (display_name is null or char_length(display_name) <= 80),
  add column if not exists target_role text check (target_role is null or char_length(target_role) <= 80),
  add column if not exists bio text check (bio is null or char_length(bio) <= 400),
  add column if not exists github_url text check (github_url is null or char_length(github_url) <= 300),
  add column if not exists linkedin_url text check (linkedin_url is null or char_length(linkedin_url) <= 300),
  add column if not exists website_url text check (website_url is null or char_length(website_url) <= 300);
