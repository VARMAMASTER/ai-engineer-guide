# Profile, Dashboard Identity & Syllabus HTML Parity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a full `/profile` page, name display & visible Log out controls across TopBar / Today / Settings / Profile, bring Syllabus & Question Bank UI/content into parity with `ai-engineer-fde-syllabus.html`, and deploy to production.

**Architecture:** Profile data lives in `public.learn_profile` behind owner-only RLS, synced to `TopBar` and `TodayAccountBar` client-side only when signed in so public study pages remain static and cacheable. Syllabus timeline interactivity (5-step stepper, vertical rail, inline module expand, level filter, 1,273-topic search) runs on the outline JSON while the reading drawer fetches individual topic HTML blocks on demand from `/api/syllabus/topic/[slug]`.

**Tech Stack:** Next.js 16.3.4 (App Router), React 19, TypeScript, Tailwind CSS v4 (dark/light glass tokens, `md:` breakpoint only), Zod, Zustand, Supabase (`@supabase/ssr`), Vitest, Playwright, Python (`BeautifulSoup`).

## Global Constraints

- Only `md:` responsive prefix exists in Tailwind (`sm:` and `lg:` are cleared in `app/globals.css`).
- Never stack blurred `.panel`/`.raised` inside another `.panel`/`.raised` (nest `tier="solid"` inside).
- Every route must ship a single visible `<h1>` in initial server HTML and have zero horizontal overflow at 390px and 1280px.
- Signed-out study pages (`/today`, `/dsa`, `/syllabus`, etc.) must stay public, static/cacheable, and unchanged when signed out.
- Never write personal resume question bank text into `content/syllabus/`.
- Never emit bare `<div>` elements inside `lib/syllabus/articles.ts` (keep `<section>` for section wrappers).
- In `SyllabusTimeline.tsx`, keep `data-track` strictly on the 22 chapter elements so `[data-track="core"]` assertions stay exact; use `data-step-track` on stepper/milestone items.

---

### Task 1: Import Missing Syllabus/Question-Bank Content & Apply DB Migrations

**Files:**
- Modify: `scripts/import-syllabus.py`
- Regenerate: `content/syllabus/syllabus.json` (and outside-repo `question-bank.json`)
- Create: `supabase/migrations/20261212180000_profile_fields.sql`

- [ ] **Step 1: Update `scripts/import-syllabus.py` to extract stepper, priorityKey, levelNote, footerNote, all `qp` intros, and `h4.qsub` headings**
- [ ] **Step 2: Run `scripts/import-syllabus.py` on `C:\Users\nampa\Downloads\ai-engineer-fde-syllabus.html` and re-upload `question-bank.json` to `public.resume_question_bank` for `nsaikiranvarma@gmail.com`**
- [ ] **Step 3: Create `supabase/migrations/20261212180000_profile_fields.sql` and apply via Supabase MCP `apply_migration`**

---

### Task 2: Profile Schema, Actions, Route Guards & Sign-up Name Capture (TDD)

**Files:**
- Create: `lib/profile/schema.ts`, `lib/profile/actions.ts`, `lib/profile/useProfile.ts`
- Modify: `lib/auth/routes.ts`, `public/sw.js`, `components/Breadcrumb.tsx`, `lib/auth/actions.ts`, `app/auth/confirm/route.ts`, `components/AuthForm.tsx`, `app/api/account/export/route.ts`
- Test: `tests/unit/profile-schema.test.ts`, `tests/unit/auth-routes.test.ts`, `tests/unit/breadcrumb.test.tsx`

- [ ] **Step 1: Add failing unit tests for profile schema validation, `/profile` protection & SW parity, and `/profile` standalone Back button**
- [ ] **Step 2: Run unit tests to verify RED**
- [ ] **Step 3: Implement `lib/profile/*`, update `routes.ts`, `sw.js`, `Breadcrumb.tsx`, `AuthForm.tsx`, `actions.ts`, `confirm/route.ts`, `export/route.ts`**
- [ ] **Step 4: Run unit tests to verify GREEN**

---

### Task 3: Profile Page, Today Dashboard Bar, TopBar Chip & Settings Logout (TDD)

**Files:**
- Create: `app/profile/page.tsx`, `components/ProfileView.tsx`, `components/TodayAccountBar.tsx`
- Modify: `app/today/page.tsx`, `components/TopBar.tsx`, `components/AccountSection.tsx`, `app/account/page.tsx`, `tests/unit/nav.test.ts`
- Test: `tests/unit/profile-view.test.tsx`

- [ ] **Step 1: Write failing component unit tests for `ProfileView`, `TodayAccountBar`, and `AccountSection` (name display, form validation error display, logout buttons)**
- [ ] **Step 2: Run unit tests to verify RED**
- [ ] **Step 3: Implement `ProfileView.tsx`, `app/profile/page.tsx`, `TodayAccountBar.tsx`, and update `TopBar.tsx`, `AccountSection.tsx`, `app/today/page.tsx`, `app/account/page.tsx`**
- [ ] **Step 4: Run unit tests to verify GREEN**

---

### Task 4: Syllabus HTML Parity UI, Quick Revision, Reading Drawer, Capstones & Question Bank (TDD)

**Files:**
- Create: `app/api/syllabus/topic/[slug]/route.ts`, `components/syllabus/QuickRevisionProse.tsx`, `components/syllabus/TopicDrawer.tsx`
- Modify: `lib/syllabus/data.ts`, `lib/syllabus/articles.ts`, `app/globals.css`, `components/syllabus/SyllabusTimeline.tsx`, `app/syllabus/page.tsx`, `app/syllabus/[chapter]/[topic]/page.tsx`, `app/syllabus/[chapter]/notes/[module]/page.tsx`, `app/capstones/page.tsx`, `app/job-market/page.tsx`, `components/syllabus/QuestionBank.tsx`
- Test: `tests/unit/syllabus.test.ts`, `tests/unit/question-bank.test.tsx`

- [ ] **Step 1: Add failing unit tests for new `overview` fields (`stepper`, `priorityKey`, `levelNote`, `footerNote`), sectioned `<section data-h="...">` article output, and `QuestionBank` multi-intro + `section` subheadings + interactive checklist**
- [ ] **Step 2: Run unit tests to verify RED**
- [ ] **Step 3: Implement `lib/syllabus/data.ts`, `lib/syllabus/articles.ts`, topic API route, CSS styles, `QuickRevisionProse`, `TopicDrawer`, `SyllabusTimeline`, `app/syllabus/page.tsx`, topic/notes Quick Revision toggle, `app/capstones/page.tsx`, `app/job-market/page.tsx`, and `QuestionBank.tsx`**
- [ ] **Step 4: Run unit tests to verify GREEN**

---

### Task 5: E2E Tests, Full Verification, Commit, Push & Live Smoke Check

**Files:**
- Modify: `tests/e2e/helpers.ts`, `tests/e2e/auth.spec.ts`, `tests/e2e/syllabus.spec.ts`

- [ ] **Step 1: Update E2E specs for `/profile` redirect, `/syllabus` stepper/search/expand/drawer/Quick Revision**
- [ ] **Step 2: Run `pnpm validate`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and `pnpm test:e2e`**
- [ ] **Step 3: Commit changes, push to `origin/main`, verify Vercel deployment builds `READY`, and smoke-test live URLs**
