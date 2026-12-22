# SeJus: v1 → teacher feedback → v2

I built SeJus with my brother, a teacher for over 15 years, so a teacher's judgement shaped it from day one. Other teachers at the school, such as Nuria, asked for changes too. The changes below are taken from the commit history, 20 July to 23 September 2026.

## v1: a gradebook that works (20–22 July)

Grades by competency and term, with Supabase login and RLS per teacher. A report designed for print. A weekly planning calendar. Password recovery.

## What changed, and why

**What teachers needed in class**
- **Calendar adjusted for a real school day**: half-hour slots from 8:00 to 17:00, a colour per class, assessment activities shown in the calendar. *Changes asked for by Nuria, a teacher at the school (23 July).*
- **Arrow-key navigation in the grade grid**, like a spreadsheet (7 August).
- **Class lists imported from Excel or CSV**, handling the ";" that Catalan and Spanish Excel uses (6 August).
- **"Català" and "Catala" treated as one subject**, so typos stop creating duplicates (5 August).

**What the report needed**
- **AI comments**, then a prompt rewrite: pick strengths and areas to work on across all subjects, in language families understand (23–24 July).
- **Long report** (~500 words) next to the short one (26 July).
- **Joint report**: the tutor adds colleagues' subjects, matched by list number. Students are marked "Inactive" instead of deleted, so the numbering never shifts (26 July).
- **Blank space for families** to write back by hand on the printed report (30 August).
- **Annual AI-report limit switched off** at the school's request (27 August). The code keeps it ready to switch back on.

**What growth needed**
- **Security pass**: the AI endpoint requires a session, input validated with Zod, rate limiting, security headers (1 August). Privacy policy, terms and consent at sign-up (5 August).
- **Ready for 500–600 teachers**: at most 8 parallel calls to Claude, a rate limit per teacher instead of per IP (schools share one IP), indexes on the columns RLS filters by, and database errors translated into Catalan (12 August).
- **Invite codes per school** with a seat limit (18 August). The curriculum's competencies and criteria updated for every subject.
- **Multi-level database**: the base for the secondary and early-years versions, now in progress (4 September).
- **Safer accounts**: changing the password requires the current one, and sign-up doesn't reveal which emails are registered (23 September).

## v2 in one line

> Built with a teacher and refined by his colleagues, SeJus went from a single-teacher gradebook to a multi-school tool used by 30+ teachers in three schools, with joint AI reports, spreadsheet-speed grading and a backend ready for three school levels.
