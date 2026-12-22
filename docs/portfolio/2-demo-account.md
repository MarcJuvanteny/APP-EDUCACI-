# Demo mode: SeJus in the browser, no account

Anyone can try SeJus at **sejusedu.com/demo**, from the **Try the demo** button on the login screen. No email, no password, nothing to set up. A banner stays on top: *"Demo with sample data. AI reports are pre-generated."*

It runs entirely in the visitor's browser. There's no demo database, no demo account and no demo API key, so there's nothing to reset, rotate or pay for.

## What it guarantees

| Requirement | How it's done | Where |
|---|---|---|
| No connection to Supabase | The page never creates a Supabase client, not even to read a session already in the browser. The planning calendar, which is a separate page inside an iframe, has its own demo variant that doesn't create one either | `app/_components/quadern-prototype.jsx`, `app/demo/programacio/page.jsx` |
| No calls to Anthropic | Generating a report reads `/demo/comentaris-ia.json` instead of calling `/api/generar-comentaris`. The demo has no key, and the route refuses requests without a login anyway | `public/quadern-demo.js`, `public/quadern.js` |
| Realistic fictional data | One class, 12 invented students, grades by competency for two terms, teacher observations | `public/quadern-demo.js` |
| Changes stay in the visitor's browser and vanish on reload | The data lives in memory only. `localStorage` is never written, so a reload restores the initial state | `public/quadern.js` (`lsGet`/`lsSet`) |
| No sign-in | The demo starts already "logged in" as a fictional teacher. "Exit demo" and "Tancar sessió" return to the real login | `public/quadern.js` |
| Visible notice | Fixed banner above the app | `app/_components/quadern-prototype.jsx` |
| Isolated from real data | Nothing in the demo can reach the real database. A real teacher logged in elsewhere in the same browser sees none of their own data in the demo | tested below |

## What's in it

- **Teacher:** Anna Demo, Escola Demo, 2025-2026. **Class:** 3r A, with 12 invented students. Their names and order match the sample files in `public/demo-informe/`.
- **Subjects:** Català, Medi, Anglès. 1r Trimestre has one activity per competency and 2n Trimestre has two, every criterion graded 1–10. The grades are fixed (seeded), so every visit shows the same class.
- **Students with a story**, which the comments pick up: nº 6 improves clearly; nº 4 drops a little and two subjects note the same behaviour; nº 3 and nº 12 are strong. Each student has 3 strong and 3 weak competencies built into their grades.

## The AI comments

The report for **3r A · 2n Trimestre** (short mode) shows 12 student comments and one for the class, read from `public/demo/comentaris-ia.json`.

- Any other combination (another term, long mode, extra subjects) says clearly that the comments are only pre-generated for that one report, and builds the report without them.
- The comments don't change if the visitor edits grades, since nothing is generated live.
- **Who wrote them.** The comments currently in the file were **written by Claude following SeJus's report prompt**, and checked against the demo grades: a test confirms every student's strongest and weakest competencies match what their comment says. They were **not** produced by the app's own pipeline (Claude Haiku 4.5), because no API key was available when I built the demo. The file says so (`"font": "escrits-seguint-el-prompt"`).
- **To replace them with real output from SeJus's pipeline** (recommended before presenting the demo as evidence of the model's output quality):
  ```bash
  # terminal 1: app without Supabase variables, with your key
  ANTHROPIC_API_KEY=... npm run dev
  # terminal 2
  node scripts/generate-demo-comments.mjs
  ```
  The script builds the report data and the anonymised payload with the real code from `quadern.js`, calls `/api/generar-comentaris`, and rewrites the JSON. `--dry-run` skips the API call and checks that the payload contains no student name. One run costs about 13 calls to Haiku 4.5: a few cents.

## Checked

- **Tests** (`tests/demo-mode.test.js`): the payload has no student names; comments exist for all 12 students and match the grades; grades are realistic (no flat 10s); generating a report makes no API call and pairs comments by list number; nothing is written to `localStorage`; the planning calendar creates no Supabase client; extra subjects fall back to "no comments".
- **In a real browser** (headless Chromium against the dev server with a deliberately fake Supabase address, and a fake logged-in teacher planted in the same browser): the whole session made no request to Supabase, to Anthropic or to `/api/`. Only the page, its scripts and `/demo/comentaris-ia.json`. An edited grade was back to its original value after a reload, and the report opened with the class comment and the 12 student comments.
- `npm test`, `next build` and lint pass.

## What it replaces

The earlier plan used a separate Supabase project, a locked demo user, a daily AI quota, a no-email hook, a seed script and a nightly GitHub Action. None of it was needed once the demo moved into the browser, so it has been removed: `supabase/demo/setup.sql`, `scripts/seed-demo.mjs`, `.github/workflows/reset-demo.yml`, `app/lib/demo.js` and the demo-limits test. **No GitHub secrets, Supabase project, Vercel project or Anthropic workspace are needed**, and the pull request can merge without any setup.

## Files

| File | What it does |
|---|---|
| `app/demo/page.jsx` | The `/demo` route |
| `app/demo/programacio/page.jsx` | Planning calendar for the demo, without a database |
| `public/quadern-demo.js` | Demo data and the pre-generated comments loader. Loaded only on `/demo`, before `quadern.js` |
| `public/demo/comentaris-ia.json` | The pre-generated comments |
| `scripts/generate-demo-comments.mjs` | Regenerates that file with the production pipeline |
| `tests/demo-mode.test.js` | Tests |
