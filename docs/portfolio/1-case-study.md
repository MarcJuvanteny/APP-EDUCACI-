# SeJus: AI-drafted student reports for primary teachers

## The problem

Every term, primary teachers in Catalonia assess each student against the curriculum's competencies, then write a personal comment for every family. Teachers told us that takes an hour to an hour and a half per student: 25 to 37 hours a term for a class of 25. I designed SeJus with my brother, a teacher for over 15 years. Grades go in by competency during the term; at report time, the app drafts every comment for the teacher to review and print.

## Key decisions

- **Claude never sees a name.** The browser sends each student as a list number, with grades and observations. Comments come back keyed by number, and names are re-attached only in the browser.
- **Claude Haiku 4.5, one call per student.** The task is short, tightly specified writing from structured data, repeated up to 80 times per report. It has to finish within Vercel's 60-second limit and stay affordable for every class, every term. Teachers review every comment, so speed and cost mattered more than extra reasoning depth. At most 8 calls run at once, with retries, and if any fails the whole batch fails: a teacher would rather retry than print a report with gaps.
- **The prompt is a spec.** It picks 3 strengths and 3 areas to work on across all subjects, weighs teacher comments above grades, must include behaviour that two or more teachers mention, and never shows grades or jargon.
- **Isolation in the database.** Row-level security on every table. For the secondary and early-years versions now being built on the same database, a trigger stamps each row's level and a second RLS check verifies it.
- **Invite codes per school**, used up in one atomic `UPDATE … RETURNING`.

## What I ruled out

- **Rate limiting by IP.** A whole school shares one public IP, so the limit is per teacher.
- **Matching students across teachers' files by name.** They match by list position, so students are marked inactive, never deleted.
- **Partial reports and Markdown output.** The text goes straight into the printed report.

## Result

30+ teachers in three schools use it. Built in two months (July–September 2026), with Vitest tests on the AI route's concurrency and limits, database writes and per-subject comments.

## What I'd do next

- Move the in-memory rate limiter to a shared store.
- Strip names from teachers' free-text observations before sending them.
- Port the 3,600-line vanilla JS gradebook to React components.
