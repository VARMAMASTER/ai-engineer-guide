# Profile, Dashboard Identity & Syllabus HTML Parity Design

2026-12-12

## Intent

1. **Account & Profile visibility:** Users can sign in and sign up, but after signing in their name does not appear in the top bar or on Today, there is no `/profile` page with editable identity and 180-day study summary, and Log out is tucked inside `/account`.
2. **Syllabus HTML UI & content parity:** The repository's Syllabus workspace omitted several content blocks and interactive UI patterns from `ai-engineer-fde-syllabus.html` (the 5-step overview stepper, finish-line milestone, priority & Core/Advanced legends, chapter project callouts on the timeline, inline topic search/level filter/expandable modules, slide-over reading drawer with Quick Revision mode, Question Bank subheadings and full instructions, and the methodology footer).

## Decisions

1. **Dedicated `/profile` route, `/account` preserved:** Keep `/account` focused on export, sign-out, and account deletion so existing auth flows remain intact; add `/profile` as a protected personal route (`ALWAYS_PROTECTED`, excluded from service-worker caching, included in standalone Back navigation).
2. **Profile data in `public.learn_profile`:** Store `display_name`, `target_role`, `bio`, `github_url`, `linkedin_url`, and `website_url` on `public.learn_profile` behind existing owner-only RLS policies rather than reading authorization/display truth from `auth.users.user_metadata`. Capture an optional name on `/sign-up`, pass it as signup metadata solely to seed `learn_profile.display_name` on initial confirmation/session creation, and treat `learn_profile` as authoritative thereafter.
3. **Client-hydrated signed-in dashboard & header chrome:** Keep `/today`, `/dsa`, and other learning pages static/cacheable when signed out (`Set-Cookie` and `no-store` free). `TopBar`, `TodayAccountBar`, and `AccountSection` hydrate the user's profile on the client only when `DB_CONFIGURED && user` is present, and always provide a clear **Log out** action (`signOutAction`) on `/profile`, `/today`, `/settings`, `/account`, and desktop `TopBar`.
4. **Syllabus UI adapted to Unyfide's glass theme:** Bring the layout and interactive tools from `ai-engineer-fde-syllabus.html` onto Unyfide's `--ground` / `--panel` / `--raised` / `--accent` tokens so both dark and light themes preserve contrast and accessibility.
5. **On-demand article loading for the timeline drawer:** Keep the 4.5MB syllabus articles out of the `/syllabus` client bundle by fetching a single topic's prerendered/server-rendered payload from `/api/syllabus/topic/[slug]` when a topic is opened in the slide-over drawer.

## Architecture

### Part 1: Profile, Dashboard Identity & Logout

- **Database migration:** `supabase/migrations/20261212180000_profile_fields.sql` adds nullable `display_name`, `target_role`, `bio`, `github_url`, `linkedin_url`, and `website_url` columns to `public.learn_profile` with length check constraints (`<= 80` for name/role, `<= 400` for bio, `<= 300` for URLs).
- **Export:** `app/api/account/export/route.ts` adds the new `learn_profile` columns (and optionally includes `resume_question_bank` if present).
- **Profile schema & actions:**
  - `lib/profile/schema.ts`: Zod schema validating trimmed inputs and requiring `http:`/`https:` URLs when links are non-empty.
  - `lib/profile/actions.ts`: `updateProfileAction` Server Action requiring a verified user (`getCurrentUser()`), validating input, upserting into `public.learn_profile` via request-scoped `createClient()`, and revalidating `/profile` and `/account`.
  - `lib/profile/useProfile.ts`: Client hook subscribed to auth state and a local refresh bus (`notifyProfileUpdated()`) so saving `/profile` updates `TopBar` and `TodayAccountBar` immediately.
- **UI surfaces:**
  - `components/AuthForm.tsx` + `lib/auth/actions.ts` + `app/auth/confirm/route.ts`: Optional `Name` field on `/sign-up`, seeded into `learn_profile.display_name` when confirmed or when a session is returned immediately.
  - `app/profile/page.tsx` + `components/ProfileView.tsx`: Identity header (initials, display name, target role, email, start date, bio, safe external links, **Account & export** link, **Log out** button), live study summary (Day/180, Week/26, streak, logged hours, completed count, section meters), and Edit Profile form.
  - `components/TodayAccountBar.tsx` on `app/today/page.tsx`: Signed-in banner above `TodayTasks` (no `<h1>`, renders `null` signed out) showing initials, name, target role/email, **Profile** link, and **Log out** button.
  - `components/TopBar.tsx` + `components/AccountSection.tsx`: Signed-in profile chip (initials + name on desktop, compact initials on `<768px`) linking to `/profile`, desktop TopBar **Log out** button, and Settings `AccountSection` showing name, **Profile**, **Manage account**, and **Log out**.

### Part 2: Missing Syllabus Content & HTML-Style UI

- **Importer & content (`scripts/import-syllabus.py`, `lib/syllabus/data.ts`, `content/syllabus/syllabus.json`):**
  - Extract `#ov` stepper items (`overview.stepper`), `.key` priority legend (`overview.priorityKey`), `.lvnote` (`overview.levelNote`), and `<footer>` disclaimer (`overview.footerNote`).
  - Fix `parse_question_bank` to capture all `<p class="qp">` intro paragraphs (`intros: string[]` alongside `intro: string`) and all `<h4 class="qsub">` subheadings (`section?: string` on each `BankQuestion`). Re-extract `question-bank.json` from `C:\Users\nampa\Downloads\ai-engineer-fde-syllabus.html` and reload `public.resume_question_bank` for the owner account.
- **Sectioned article rendering (`lib/syllabus/articles.ts`, `components/syllabus/QuickRevisionProse.tsx`, `app/globals.css`):**
  - Wrap each `<h2>` section in `<section data-h="<lowercase-heading>">...</section>` (avoiding bare `<div>` elements so existing HTML escaping unit checks remain valid).
  - Add `.quick-rev` CSS rules hiding non-revision sections (keeping `tl;dr`, `key points`, `interview questions`, and `resources`) and surface callouts for `tl;dr` and `interview questions`.
  - Expose a **Quick revision** toggle on topic pages (`/syllabus/[chapter]/[topic]`), module notes pages (`/syllabus/[chapter]/notes/[module]`), and the Timeline Reading Drawer.
- **On-demand topic API (`app/api/syllabus/topic/[slug]/route.ts`):**
  - Returns prerendered-style `CourseBlock[]`, resources (`own`, `module`), topic/module/chapter metadata, and `prev`/`next` neighbours for one topic id so the drawer never ships 4.5MB of markdown to `/syllabus`.
- **Syllabus Timeline, Drawer, Capstones & Question Bank UI:**
  - `app/syllabus/page.tsx` + `components/syllabus/SyllabusTimeline.tsx` + `components/syllabus/TopicDrawer.tsx`: Hero link to `/question-bank`, 5-step horizontal stepper (`data-step-track`), timeline controls (Track pills, **Expand all**, Level pills `All / Core / Advanced`, inline search across all 1,273 topics), priority & level key, vertical timeline rail with part milestone badges (`1`–`4B`, `★`) and numbered chapter nodes (`01`–`22`), expandable chapters with 2-column modules, `"Read all N as notes"`, `Build` project box, clickable topics opening the slide-over drawer, and methodology footer.
  - `app/capstones/page.tsx`: Track-accented Capstone cards and horizontal timelines on desktop for the Interview Loop and YouTube series plan.
  - `components/syllabus/QuestionBank.tsx`: Renders multi-paragraph guidance, `<h4 class="qsub">` subheadings, 2-column question grid, and interactive checkboxes for resume fixes persisted in `localStorage`.

## Verification

- Unit tests covering `lib/profile/schema.ts`, `lib/auth/routes.ts` (`/profile` protected, SW `isPrivatePath('/profile')`, `Breadcrumb` standalone `/profile`), `tests/unit/nav.test.ts`, `tests/unit/syllabus.test.ts`, `tests/unit/question-bank.test.tsx`, and `tests/unit/profile.test.tsx`.
- E2E updates in `tests/e2e/helpers.ts` / `tests/e2e/auth.spec.ts` / `tests/e2e/syllabus.spec.ts` verifying `/profile` redirect when signed out, stepper/search/expand/drawer/Quick Revision on `/syllabus`, and `h1`/overflow/axe invariants.
- Full suite (`pnpm validate`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and targeted Playwright E2E checks) before committing, pushing to `main`, and verifying on live Vercel.
