# Syllabus workspace: design

2026-12-11

## Intent

The owner generated a single-file HTML syllabus, *AI Engineer & Forward
Deployed Engineer*. It has 22 chapters, 1,273 topics with a Markdown article
each, and 2,295 resources. Each topic is tagged Core or Advanced, from an
analysis of 129 job descriptions and 110 interview reports. It also contains a
resume question bank that is personal to the owner. The owner wants all of it
inside Unyfide, working like the rest of the app, rather than as a separate
file.

## Decisions (owner's)

- **A new Syllabus workspace**, the fourth in the switcher, rather than a tab
  inside AI Engineering. The syllabus spans DSA, LLMs, production and FDE, so it
  belongs to no single existing workspace.
- **The resume question bank is private.** The owner first chose "signed-in
  only". Then it turned out the GitHub repo is public, so a sign-in gate alone
  would still publish the bank through the repo. The owner then chose an
  owner-only database table, so nothing personal is committed.

## Approaches considered

1. **Native pages (chosen).** The importer turns the HTML into JSON, and the
   app renders it with its own components and progress store, and adds it to
   search.
2. **New tab in AI Engineering.** Rejected by the owner: it is too broad for
   one tab.
3. **Embed the HTML as-is.** This is the fastest. Rejected because it keeps its
   own look and separate ticks, can't be searched from the app, and is a 5.6MB
   page on a phone.

## What was built

- **Importer.** `scripts/import-syllabus.py` writes these files under
  `content/syllabus/`:
  - `syllabus.json`: outline, overview, capstones, interview loop, YouTube
    plan, postings and sources.
  - `resources.json`
  - `articles/NN.json`: one file per chapter.

  The question bank is written only to a path outside the repo, and the script
  refuses a path inside it.
- **Routes** (all prerendered, `dynamicParams = false`):
  - `/syllabus`, the Timeline tab: parts and chapter cards, a track filter,
    and progress.
  - `/syllabus/[n]`: a chapter's modules and topics, with a tick per topic, a
    Core/Advanced filter, and the chapter project.
  - `/syllabus/[n]/[topic]`: the article, rendered at build time with the
    course renderer starting at `h2` and with raw HTML escaped. Also its
    resources, a done tick, and previous/next links.
  - `/capstones`: capstone projects, the interview loop and the YouTube plan.
  - `/job-market`: findings, skill bars, interview themes, and searchable
    postings and sources.

  The two non-Timeline tabs sit at the top level, so no tab prefix-matches
  another. A unit test enforces this.
- **Progress.** Ticks are stored as `syl-<dotted id>` in the existing
  `completed` map, so they sync and export like every other tick.
- **Search.** Every chapter and topic is added to the command palette, through
  the existing lazy import.
- **Private bank.** The migration
  `20261211090000_resume_question_bank.sql` creates one JSONB row per user,
  readable only by its owner, with no write policies.
  `scripts/load-question-bank.py` applies the migration and loads the row.

## Follow-up, same day: the left-out parts and back navigation

The owner asked for everything that had been left out, plus back buttons on
phone and desktop.

- **Module notes.** `/syllabus/[n]/notes/[module]` puts every article of a
  module on one page, with a done tick per topic. Each module on the chapter
  page links to it with "Read as notes".
- **Today and Roadmap.**
  - Today and the Timeline show a "Continue the syllabus" card that points at
    the first unticked topic.
  - The Roadmap shows progress for each part.
  - Each article has a "Done, next topic" button.
- **Question bank** (`/question-bank`).
  - It is a nav tab, so it stays public by the existing rule that a tab never
    bounces to a login form. Signed out, it shows a sign-in prompt. The data
    is guarded by RLS, the service worker never caches the page, and no nav
    link prefetches it.
  - It renders the bank with Likelihood and Round filters.
- **Back navigation.**
  - Every page below a tab has a Back button that goes up one level: topic →
    chapter → Timeline, course part → contents. On desktop the full trail
    sits beside it.
  - On a phone, the pinned top bar swaps its wordmark for a back arrow on deep
    pages.
  - Settings, Account and the kit get a history Back, falling back to Today.

## Still blocked, waiting on the owner

The Supabase project in `.env.local` and in the deployed bundle no longer
exists: its host does not resolve on any public DNS. The table, the loader
and the page are ready. Once a database is reconnected, running the loader
fills the Question bank. Until then, sign-in is broken on the live site.
