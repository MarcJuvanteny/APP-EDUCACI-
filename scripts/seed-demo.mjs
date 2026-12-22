// Seed (or reset) the public demo account so a recruiter can open SeJus already filled in.
//
// What it creates, all owned by the demo user (so RLS and the nivell triggers apply as normal):
//   - profile: name, school, school year
//   - class "3r A" with the same 12 fictional students, in the same list order, as the sample files in
//     public/demo-informe/ (Maths and PE from "other teachers"), so the joint report lines up by list number
//   - the tutor's own subjects: Català, Medi, Anglès
//   - for 1r and 2n Trimestre: activities for every competency, a grade (0-10) per criterion per student,
//     a few activity observations and one general comment per student and subject
//
// Re-runnable: it deletes the demo user's classes first (cascade), so it also works as a nightly reset.
//
// Usage:
//   DEMO_SUPABASE_URL=... DEMO_SUPABASE_ANON_KEY=... DEMO_PASSWORD=... node scripts/seed-demo.mjs
//   node scripts/seed-demo.mjs --dry-run      # build everything and print a summary, write nothing
//
// It only runs against the separate DEMO Supabase project: the env names are not the app's ones on purpose,
// and before writing anything it checks for public.es_projecte_demo(), which only supabase/demo/setup.sql creates.
// The demo user must already exist (Supabase dashboard > Authentication > Add user, auto-confirm).

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { JSDOM } from "jsdom";

const DRY = process.argv.includes("--dry-run");
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// ── Competencies and criteria: read from the real quadern.js, never copied by hand ──
// Same approach as tests/_load-quadern.js: run the file the users get, in a DOM, with no Supabase.
function loadCurriculum() {
  const dom = new JSDOM(readFileSync(join(ROOT, "public/quadern.html"), "utf8"), { runScripts: "outside-only" });
  const w = dom.window;
  w.__QUADERN_SUPABASE__ = undefined;
  const ctx = new Proxy({ measureText: () => ({ width: 0 }) }, { get: (t, p) => (p in t ? t[p] : () => {}) });
  w.HTMLCanvasElement.prototype.getContext = () => ctx;
  w.eval(readFileSync(join(ROOT, "public/quadern.js"), "utf8"));
  return { compsFor: (subj) => w.getCompetenciesForSubject(subj), ini2: (nom) => w.ini2(nom) };
}

// ── Fictional data ──
const PROFILE = { nom: "Anna Demo", centre: "Escola Demo", any_escolar: "2025-2026" };
const CLASS = "3r A";
const SUBJECTS = ["Català", "Medi", "Anglès"];
const TERMS = [
  { nom: "1r Trimestre", dates: ["2025-10-08", "2025-11-12", "2025-12-03"] },
  { nom: "2n Trimestre", dates: ["2026-01-21", "2026-02-18", "2026-03-11"] },
];

// Same names and order as public/demo-informe/*.json. `base` = usual level, `trend` = change from term 1 to 2.
const STUDENTS = [
  { nom: "Marc Roca Bosch", base: 5.6, trend: +0.6 },
  { nom: "Sofia Vila Torrent", base: 6.8, trend: +0.3 },
  { nom: "Laia Esteve Mas", base: 8.6, trend: 0 },
  { nom: "Joan Puig Serra", base: 6.2, trend: -0.4 },
  { nom: "Arnau Oms Ferrer", base: 7.4, trend: +0.2 },
  { nom: "Marta Font Giro", base: 4.8, trend: +1.1 },
  { nom: "Pol Llopis Camps", base: 8.1, trend: +0.2 },
  { nom: "Neus Carbonell Costa", base: 5.4, trend: +0.4 },
  { nom: "Jordi Badia Valls", base: 8.4, trend: -0.2 },
  { nom: "Alba Trias Nadal", base: 6.0, trend: +0.5 },
  { nom: "Roger Torres Vila", base: 7.0, trend: 0 },
  { nom: "Irene Comas Prat", base: 8.8, trend: +0.1 },
];

// Activity observations (never a name: this text is sent to Claude as written).
// Students 4 and 8 get the same behaviour note in two subjects, which the prompt must pick up
// ("behaviour comments repeated by 2 or more teachers").
const OBSERVATIONS = {
  "Català": { 1: "Ha millorat molt la lletra i la presentació.", 4: "Li costa respectar el torn de paraula.", 6: "Llegeix amb més seguretat que a l'inici.", 8: "Es distreu amb facilitat durant el treball individual." },
  "Medi": { 3: "Fa preguntes molt bones durant els experiments.", 4: "Interromp sovint les explicacions.", 8: "Es distreu quan treballa en grup." },
  "Anglès": { 2: "Participa amb ganes en les activitats orals.", 6: "Encara té vergonya de parlar en veu alta.", 12: "Molt bona pronunciació." },
};
const GENERAL_COMMENTS = {
  "Català": { 1: "Bon trimestre, amb un progrés clar en l'escriptura.", 6: "Cal continuar reforçant la comprensió lectora a casa.", 10: "Treballa amb constància." },
  "Medi": { 3: "Mostra molta curiositat pel món natural.", 9: "Molt autònom en els projectes." },
  "Anglès": { 7: "Molt bon nivell de comprensió oral." },
};

// Deterministic pseudo-random, so every reset gives the same demo.
let seed = 20260101;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const grade = (x) => Math.round(Math.min(10, Math.max(1, x)) * 10) / 10;

function build({ compsFor, ini2 }) {
  const initials = STUDENTS.map((s) => ini2(s.nom));
  if (new Set(initials).size !== initials.length) {
    // Grades are stored keyed by initials (quadern.js: act.notes[ini2(nom)]), so they must be unique.
    throw new Error("Two demo students share initials: " + initials.join(", "));
  }
  const activities = [];
  for (const subj of SUBJECTS) {
    const comps = compsFor(subj);
    comps.forEach((comp, ci) => {
      const compBias = (rnd() - 0.5) * 1.6; // some competencies are harder than others for the whole class
      TERMS.forEach((term, ti) => {
        const name = `${comp.nom} · tasca ${ti + 1}`;
        const notes = {};
        const comentaris = {};
        STUDENTS.forEach((s, si) => {
          const ini = initials[si];
          const level = s.base + ti * s.trend + compBias * 0.5;
          notes[ini] = Object.fromEntries(comp.criteris.map((crit) => [crit, grade(level + (rnd() - 0.5) * 1.8)]));
          const obs = OBSERVATIONS[subj]?.[si + 1];
          if (obs && ci === 0) comentaris[ini] = obs; // one observation per subject and term, on the first competency
        });
        activities.push({ subj, competencia_id: comp.id, trimestre: term.nom, nom: name, data: term.dates[ci % term.dates.length], notes, comentaris });
      });
    });
  }
  const students = STUDENTS.map((s, i) => ({
    nom: s.nom,
    ordre: i + 1,
    comentaris: Object.fromEntries(SUBJECTS.filter((subj) => GENERAL_COMMENTS[subj]?.[i + 1]).map((subj) => [subj, GENERAL_COMMENTS[subj][i + 1]])),
  }));
  return { students, activities };
}

async function main() {
  const curriculum = loadCurriculum();
  const { students, activities } = build(curriculum);

  const perSubject = SUBJECTS.map((s) => `${s}: ${activities.filter((a) => a.subj === s).length}`).join(", ");
  console.log(`${CLASS}: ${students.length} students, ${activities.length} activities (${perSubject})`);
  if (DRY) {
    const a = activities[0];
    console.log("Sample activity:", JSON.stringify({ ...a, notes: Object.fromEntries(Object.entries(a.notes).slice(0, 2)) }, null, 1));
    return;
  }

  const { createClient } = await import("@supabase/supabase-js");
  const { DEMO_SUPABASE_URL: url, DEMO_SUPABASE_ANON_KEY: anon, DEMO_PASSWORD: password } = process.env;
  const email = process.env.DEMO_EMAIL || "demo@sejusedu.com";
  if (!url || !anon || !password) throw new Error("Missing env: DEMO_SUPABASE_URL, DEMO_SUPABASE_ANON_KEY, DEMO_PASSWORD");
  const sb = createClient(url, anon, { auth: { persistSession: false } });
  const { data: auth, error: authErr } = await sb.auth.signInWithPassword({ email, password });
  if (authErr) throw authErr;
  const uid = auth.user.id;

  // Never write outside the demo project.
  const { data: isDemo, error: demoErr } = await sb.rpc("es_projecte_demo");
  if (demoErr || isDemo !== true) throw new Error("This is not the demo project (public.es_projecte_demo() missing). Nothing written.");
  const ok = ({ data, error }) => {
    if (error) throw error;
    return data;
  };

  // Reset: classes cascade to subjects, students and activities.
  ok(await sb.from("cursos").delete().eq("professor_id", uid));
  ok(await sb.from("informes_generats").delete().eq("professor_id", uid));
  ok(await sb.from("profiles").update(PROFILE).eq("id", uid));

  const curs = ok(await sb.from("cursos").insert({ professor_id: uid, nom: CLASS }).select().single());
  const assigs = ok(await sb.from("assignatures").insert(SUBJECTS.map((nom) => ({ curs_id: curs.id, professor_id: uid, nom }))).select());
  const assigId = Object.fromEntries(assigs.map((a) => [a.nom, a.id]));
  ok(await sb.from("alumnes").insert(students.map((s) => ({ ...s, curs_id: curs.id, professor_id: uid }))));
  ok(
    await sb.from("activitats").insert(
      activities.map(({ subj, ...a }) => ({ ...a, curs_id: curs.id, assignatura_id: assigId[subj], professor_id: uid }))
    )
  );
  console.log("Demo account ready.");
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
