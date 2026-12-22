<p align="center">
  <img src=".github/sejus-thumbnail.png" alt="SeJus: You teach. SeJus does the rest." width="100%">
</p>

<!-- [GIF: 10–15 s, from the generate-report shot to the finished report. Save as .github/sejus-demo.gif] -->

# SeJus

**You teach. SeJus does the rest.**

SeJus is a gradebook for primary teachers that drafts each student's report comment with Claude, without ever sending Claude a student's name. Teachers grade by competency during the term. At report time, SeJus writes a comment for every student and one for the class, and the teacher edits and prints them.

Used by **30+ teachers** in three schools · 🔗 **[sejusedu.com](https://sejusedu.com)**

**Try it, no sign-up:** [sejusedu.com/demo](https://sejusedu.com/demo) (sample data, nothing is saved) · [Sample report (PDF)]

## Features

- **Gradebook by competency.** Class, subject and term, graded criterion by criterion against the Catalan primary curriculum (Decree 175/2022). Achievement levels shown by colour, arrow-key navigation like a spreadsheet.
- **AI report comments.** One personal comment per student and one for the class. Short (100–130 words) or long (~500), per term or for the whole year. Editable on screen before printing.
- **Joint reports.** The tutor adds colleagues' subjects (exported files) and SeJus matches students by list number.
- **Class overview.** Average per competency, with bars and a spider chart.
- **Lesson planning** on a weekly calendar.
- **Class lists from Excel or CSV.**
- **Print-ready reports**, with space for families to reply by hand.
- **Schools and levels.** Teachers join their school with an invite code. The database already separates primary, secondary and early-years data; the secondary and early-years versions are in progress.

## How the AI part works

```
browser                                   server (/api/generar-comentaris)           Claude
───────                                   ────────────────────────────────           ──────
students → { numero: 4, grades,      ──▶  session check · Zod validation       ──▶  Haiku 4.5
            observations }                rate limit per teacher                    one request per student,
(names stay here)                         8 students in parallel, retries           system prompt = report spec
comments[4] → "Marc Roca"            ◀──  { comentaris: { "4": "…" } }         ◀──
```

- **No names leave the browser.** Students travel as their list number, and the reply is matched back to names on the client.
- **All or nothing.** If one comment fails, the request returns an error rather than a report with gaps, and the teacher retries.
- **The prompt is a spec.** It chooses 3 strengths and 3 areas to work on across all subjects, gives teacher observations priority over grades, must mention behaviour noted by two or more teachers, and never mentions marks or curriculum codes. Plain text only, because it goes straight into the printed report.

## Technical decisions

| Decision | Why |
|---|---|
| Row-level security on every table (`professor_id = auth.uid()`) | Each teacher only ever reads their own rows, enforced by Postgres and not by the client |
| Level (`primaria` / `eso` / `infantil`) stamped by a trigger, checked again by RLS | Three apps share one database. Neither a client bug nor a direct API call can write or read another level |
| Invite codes used up in one `UPDATE … RETURNING` | Two sign-ups in the same second can't go over a school's seat limit |
| Rate limit per teacher, not per IP | A whole school goes online through one public IP |
| At most 8 Claude calls at once per request, SDK retries ×3, `maxDuration` 60 s | Report week means many large classes at once. This keeps the peak down and fits Vercel's limit |
| Students matched across teachers by list position; never deleted, only marked inactive | Names aren't reliable keys across files; deleting would shift everyone after |
| Indexes on the columns that queries and RLS policies filter by | Without them, each read scans every teacher's rows |
| Migrations as dated, idempotent SQL files | Clear history of what's applied to production |

## Demo

The demo runs entirely in your browser, with a fictional class of 12 students and grades by competency. It has **no connection to the database and makes no calls to Claude**: the AI comments in the report are pre-generated, which the banner says. Anything you change stays in memory and disappears when you reload. Because it shares nothing with the real app, it can't touch real teacher or student data. Details and how it was checked: [docs/portfolio/2-demo-account.md](docs/portfolio/2-demo-account.md).

## Stack

| Layer | Technology |
|---|---|
| Front end | Next.js 16 (App Router), React 18. The gradebook itself is vanilla JS (`public/quadern.js`) mounted in a Next page |
| Database & auth | Supabase (PostgreSQL, row-level security) |
| AI | Claude API (Anthropic), `claude-haiku-4-5` |
| Validation | Zod |
| Testing | Vitest, jsdom (tests run the real `quadern.js` the users get) |
| Hosting | Vercel |

## Project structure

```
app/
  api/generar-comentaris/   AI comments: route (prompts, concurrency) and Zod schema
  inici/                    Main screen (gradebook)
  competencies/             Competency tracking
  programacio/              Weekly planning calendar
  nova-activitat/           Create assessment activities
  configuracio/             Settings
  demo/                     Browser-only demo (/demo)
  lib/                      Supabase clients, rate limiting
public/                     Gradebook UI (quadern.html / .js / .css), demo data and sample report files
supabase/
  schema.sql                Base schema and RLS policies
  migrations/               Dated, idempotent migrations
scripts/                    Supabase backup, regenerate the demo's AI comments
tests/                      Vitest suite
```

## Running locally

**Requirements:** Node.js 20+, a Supabase project and an Anthropic API key.

```bash
git clone https://github.com/MarcJuvanteny/APP-EDUCACI-.git
cd APP-EDUCACI-
npm install
cp .env.example .env.local   # then fill in your keys
```

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public (anon) key |
| `ANTHROPIC_API_KEY` | Anthropic API key, server-side only |

Set up the database by running `supabase/schema.sql`, then the files in `supabase/migrations/` in date order, in the Supabase SQL editor.

```bash
npm run dev     # http://localhost:3000
npm test        # Vitest
npm run lint
npm run build
```

The demo needs no setup: it's served at `/demo` by `npm run dev`. To regenerate its pre-generated AI comments with your own key, see [docs/portfolio/2-demo-account.md](docs/portfolio/2-demo-account.md#the-ai-comments).

## Privacy

SeJus handles student data. Row-level security isolates every teacher's data, the Anthropic key never reaches the browser, Claude receives list numbers instead of names, and the app includes a privacy policy, terms of use and legal notice in line with GDPR.

## Author

Built by **Marc Juvanteny**. © 2026 Marc Juvanteny. All rights reserved.
