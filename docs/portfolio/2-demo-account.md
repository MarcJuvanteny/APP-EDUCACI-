# Demo account: setup and safeguards

A public login, `demo@sejusedu.com`, that opens SeJus already filled with a fictional class, so a recruiter can generate a report in two clicks without signing up.

## Isolation: the demo never touches real data

SeJus holds data about minors, so the demo **doesn't share a database with production**. It runs as its own deployment on its own Supabase project:

| | Production | Demo |
|---|---|---|
| URL | sejusedu.com | demo.sejusedu.com |
| Supabase project | the current one | a **new, separate** project |
| Who's in it | real teachers and students | only `demo@sejusedu.com` and 12 fictional students |
| Sign-ups | with an invite code | **off** |
| Anthropic key | the current one | its own key, in a workspace with a **monthly spend limit** |

A bug in RLS, the app or the demo code can't expose a real student, because no real student exists in that database. Several things keep each side in its lane:
- The seed script uses its own variable names (`DEMO_SUPABASE_URL`, not the app's).
- Before writing anything, it checks for a function that only exists in the demo project, and refuses if it doesn't find it.
- The demo-only SQL lives in its own file, `supabase/demo/setup.sql`, and never goes to production.

## Safeguards (in the code)

| Risk | Safeguard | Where |
|---|---|---|
| Someone burns the API budget | **5 AI reports a day** for the demo account, counted in Postgres, so it holds across server restarts and parallel instances. The demo account can't read or delete its counter. If the counter can't be checked, generation is refused | `supabase/demo/setup.sql`, `app/lib/demo.js`, `route.js` |
| Huge classes multiply the cost | **15 students** at most per demo report | `route.js` |
| Anything slips past the code | Hard monthly spend limit on the demo's Anthropic workspace | Anthropic Console |
| A visitor changes the password or the email and locks everyone out | **Blocked in the database**: a trigger on `auth.users` rejects any password or email change for the demo account, including direct calls to the Auth API. The app also hides the option and explains why | `setup.sql`, `quadern.js` |
| The account is used to send emails | The app itself sends no email; only Supabase Auth does (confirmation and recovery). In the demo project, a **Send Email hook that drops every email**. The app also doesn't offer "forgot password" for the demo email | `setup.sql` + dashboard, `quadern.js` |
| Visitors leave a mess | **Nightly reset** at 03:00 UTC restores the same class | `.github/workflows/reset-demo.yml` |

Cost ceiling, at Haiku 4.5 prices ($1 / $5 per million tokens): a demo report makes at most 16 calls (15 students + the class). The worst case, long mode at its maximum output of about $0.01 per call, comes to under $0.20 per report and **under $1 a day** at 5 reports. A short report costs a few cents.

## What's in it (all fictional)

Teacher **Anna Demo**, Escola Demo, 2025-2026. Class **3r A** with the 12 students from the sample files already in the repo, in the same order. Subjects: Català, Medi, Anglès, for the 1r and 2n Trimestre: 58 activities, every criterion graded. Some students have a story the report should pick up:
- Nº 6 improves clearly.
- Nº 4 drops a little, and two subjects note the same behaviour.
- Nº 3 and nº 12 are strong.

Maths and PE come from "other teachers" through the two JSON files in `public/demo-informe/`.

## Setup (once, about 30 minutes)

1. **Supabase.** Create a new project, `sejus-demo`. In the SQL editor, run `supabase/schema.sql`, then `supabase/migrations/` in date order.
2. **Demo user.** Authentication → Users → Add user → `demo@sejusedu.com`, a password, Auto Confirm.
3. **Safeguards.** Run `supabase/demo/setup.sql`.
4. **Auth settings.** Authentication → Sign In / Providers: turn off "Allow new users to sign up". Authentication → Hooks → Send Email hook → Postgres → `public.hook_no_enviar_correus`.
5. **Anthropic.** In the Console, create a `sejus-demo` workspace with a monthly spend limit (for example $10) and an API key in it.
6. **Vercel.** Create a second project from the same repo, with the domain `demo.sejusedu.com` and the demo project's `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `ANTHROPIC_API_KEY`.
7. **First seed**, from the repo root:
   ```bash
   node scripts/seed-demo.mjs --dry-run      # builds everything, writes nothing
   DEMO_SUPABASE_URL=... DEMO_SUPABASE_ANON_KEY=... DEMO_PASSWORD=... node scripts/seed-demo.mjs
   ```
8. **GitHub secrets** for the nightly reset: `DEMO_SUPABASE_URL`, `DEMO_SUPABASE_ANON_KEY`, `DEMO_PASSWORD`.
9. **Calendar** by hand: 4–5 sessions in Programació. The seed skips it because I haven't confirmed how the weekly slots are encoded.
10. **Sample PDF.** Generate one report, Print → Save as PDF, and link it next to the login for anyone who won't click. Reports aren't stored in the database.

## Before publishing the login, check

- Log in and change the password in Editar perfil: the option shouldn't be there. Then try `supabase.auth.updateUser({ password })` from the console: it should fail.
- "Forgot password?" with the demo email: no email arrives.
- Generate 6 reports: the 6th gets the "5 a day" message.
- In the Supabase dashboard, `demo_generacions_ia` gains one row per report.
