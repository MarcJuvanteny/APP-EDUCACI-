<p align="center">
  <img src=".github/sejus-thumbnail.png" alt="SeJus — You teach. SeJus does the rest." width="100%">
</p>

# SeJus

**You teach. SeJus does the rest.**

SeJus is a web app that takes the admin work of student assessment off teachers' plates, so they can focus on teaching. It is currently used by three schools.

🔗 **[sejusedu.com](https://sejusedu.com)**

## Try the demo

Log in at **[sejusedu.com](https://sejusedu.com)** with the demo account. No sign-up needed.

| | |
|---|---|
| Email | `demo@sejusedu.com` |
| Password | `SejusDemo2026` |

It opens as a primary-school teacher with two classes (4t A and 5è B), 22 students, graded activities for the first term and a weekly timetable. All names and grades are fictitious.

The account is shared, so other visitors may have changed things, and it is reset from time to time. AI reports are limited to 4 per school year per account, so they may already be used up.

## Features

- **Gradebook** by class, subject and term, using achievement levels
- **Competency tracking** for each student
- **Lesson planning** on a weekly calendar
- **AI-powered individual student tracking**: personalised comments for each student, drafted by Anthropic's Claude from their grades
- **Reports** ready to print or export
- **Multi-school, multi-level accounts**: teachers join their school with an invite code, and each school's data is kept separate

## Tech stack

| Layer | Technology |
|---|---|
| Front end | [Next.js](https://nextjs.org) (App Router), React |
| Database & auth | [Supabase](https://supabase.com) (PostgreSQL, row-level security) |
| AI | [Claude API](https://docs.anthropic.com) (Anthropic) |
| Validation | Zod |
| Testing | Vitest, jsdom |
| Hosting | Vercel |

## Project structure

```
app/
  api/generar-comentaris/   Server route that generates AI comments (Claude)
  inici/                    Main screen (gradebook)
  competencies/             Competency tracking
  programacio/              Lesson planning calendar
  nova-activitat/           Create assessment activities
  configuracio/             Settings
  lib/                      Supabase clients and rate limiting
public/                     Gradebook UI (quadern.html / .js / .css)
supabase/
  schema.sql                Database schema and RLS policies
  migrations/               Incremental migrations
tests/                      Vitest test suite
```

## Running locally

**Requirements:** Node.js 20+, a Supabase project and an Anthropic API key.

```bash
git clone https://github.com/MarcJuvanteny/APP-EDUCACI-.git
cd APP-EDUCACI-
npm install
cp .env.example .env.local   # then fill in your keys
```

Environment variables:

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public (anon) key |
| `ANTHROPIC_API_KEY` | Anthropic API key, server-side only |

Set up the database by running `supabase/schema.sql` and then the files in `supabase/migrations/` (in date order) in the Supabase SQL editor.

```bash
npm run dev     # start the dev server at http://localhost:3000
npm test        # run the test suite
npm run lint    # lint the code
npm run build   # production build
npm run seed:demo -- --apply   # reset the demo account's data (needs DEMO_PASSWORD)
```

## Privacy

SeJus handles student data, so privacy is built in: row-level security isolates each school's data, the Anthropic key never reaches the browser, and the app includes a privacy policy, terms of use and legal notice in line with GDPR.

## Author

Built by **Marc Juvanteny**.

© 2026 Marc Juvanteny. All rights reserved.
