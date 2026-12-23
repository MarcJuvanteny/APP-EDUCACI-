#!/usr/bin/env node
// Fills (or resets) the DEMO account with fictitious data for recruiters.
//
//   node scripts/seed-demo.mjs            dry run: prints what it would write
//   node scripts/seed-demo.mjs --apply    deletes the demo account's data and writes it again
//
// Safety: the script signs in AS the demo user with the public anon key, so
// every read, delete and insert goes through row-level security
// (professor_id = auth.uid()). It cannot see or touch any other account.
//
// Needs in .env (or the environment): NEXT_PUBLIC_SUPABASE_URL,
// NEXT_PUBLIC_SUPABASE_ANON_KEY, DEMO_PASSWORD. DEMO_EMAIL defaults to
// demo@sejusedu.com.
//
// Grades are generated from a fixed seed, so every run writes the same data.
// Competencies and criteria are read from public/quadern.js: the gradebook
// stores grades as {initials: {criterion text: value}}, so the texts must match.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APPLY = process.argv.includes('--apply');

// ── Env ──
for (const line of (fs.existsSync(path.join(ROOT, '.env')) ? fs.readFileSync(path.join(ROOT, '.env'), 'utf8') : '').split('\n')) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
}
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const EMAIL = process.env.DEMO_EMAIL || 'demo@sejusedu.com';
const PASSWORD = process.env.DEMO_PASSWORD;
if (!URL || !KEY || !PASSWORD) {
  console.error('Falten variables: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY i DEMO_PASSWORD.');
  process.exit(1);
}

// ── Competencies from the app itself ──
const src = fs.readFileSync(path.join(ROOT, 'public/quadern.js'), 'utf8');
const start = src.indexOf('function normTxt(');
const endMark = 'function getCompetenciesForSubject(subj){';
const end = src.indexOf('}', src.indexOf(endMark) + endMark.length) + 1;
if (start < 0 || end <= 0) throw new Error('No trobo les competències a public/quadern.js');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(start, end), ctx);
const compsFor = (subj) => ctx.getCompetenciesForSubject(subj);
const ini2 = (nom) => { const p = nom.trim().split(' ').filter(Boolean); return p.length >= 2 ? (p[0][0] + p[p.length - 1][0]).toUpperCase() : nom.slice(0, 2).toUpperCase(); };

// ── Fictitious data ──
const PROFILE = { nom: 'Laura Demo', centre: 'Escola Demo SeJus', any_escolar: '2026-2027' };

// [name, base level]. Initials (first + last word) must be unique per course.
const COURSES = [
  {
    nom: '4t A', promocio: 2017,
    assigns: ['Català', 'Castellà', 'Anglès', 'Matemàtiques'],
    alumnes: [
      ['Martina Soler Vidal', 8.6], ['Pau Ferrer Costa', 7.1], ['Júlia Puig Serra', 6.2],
      ['Arnau Roca Martí', 4.1], ['Laia Mas Font', 9.1], ['Biel Sala Pons', 5.4],
      ['Noa Vila Riera', 7.8], ['Marc Camps Bosch', 6.7], ['Ona Prat Gil', 3.8],
      ['Èric Torres Llop', 7.4], ['Carla Rius Nadal', 8.2], ['Hugo Pérez Ortiz', 5.9],
    ],
  },
  {
    nom: '5è B', promocio: 2016,
    assigns: ['Matemàtiques', 'Medi'],
    alumnes: [
      ['Aina Valls Moreno', 7.9], ['Jan Comas Rubio', 6.0], ['Mia Planas Duran', 8.8],
      ['Leo Bonet Sanz', 4.4], ['Abril Coll Navarro', 7.2], ['Nil Soto Herrera', 5.6],
      ['Emma Gómez Ibáñez', 9.2], ['Pol Castells Ruiz', 6.5], ['Iris Mora Lozano', 7.6],
      ['Àlex Vives Esteve', 5.1],
    ],
  },
];

const ACTIVITY_NAMES = {
  'Català': ['Comprensió lectora: El Petit Príncep', 'Redacció: la meva família', 'Dictat setmana 6', 'Exposició oral: un animal', 'Debat a classe', 'Poema de tardor'],
  'Castellà': ['Texto narrativo', 'Dictado semana 5', 'Exposición oral', 'Comprensión lectora', 'Carta a un amigo', 'Cómic en grupo'],
  'Anglès': ['Oral presentation: my house', 'Writing: my weekend', 'Reading comprehension', 'Listening: at the zoo', 'Role play: shopping', 'Vocabulary quiz'],
  'Matemàtiques': ['Fraccions', 'Geometria: polígons', 'Càlcul mental', 'Problemes de la vida diària', 'Estadística: gràfics', 'Mesures i unitats'],
  'Medi': ['Els ecosistemes', 'El cicle de l\'aigua', 'Projecte: el meu poble', 'Les màquines simples', 'Mapa de Catalunya', 'Experiment: plantes'],
};

const COMMENTS = [
  'Molt bona actitud i constància a classe.', 'Participa amb ganes; cal reforçar l\'expressió escrita.',
  'Ha millorat molt aquest trimestre.', 'Necessita suport en la comprensió; té pla de reforç.',
  'Alumne/a molt autònom/a i curiós/a.', 'Treballa bé en grup; ha de revisar més els deures.',
];

// Weekly timetable: [day 0-4, slot (0 = 8:00, 30 min each), course, note].
const TIMETABLE = [
  [0, 2, '4t A', 'Català: comprensió lectora'], [0, 6, '5è B', 'Matemàtiques: fraccions'],
  [1, 2, '4t A', 'Matemàtiques: càlcul mental'], [1, 8, '5è B', 'Medi: els ecosistemes'],
  [2, 2, '4t A', 'Anglès: oral presentation'], [2, 6, '4t A', 'Castellà: texto narrativo'],
  [3, 4, '5è B', 'Matemàtiques: geometria'], [3, 8, '4t A', 'Català: redacció'],
  [4, 2, '4t A', 'Matemàtiques: problemes'], [4, 6, '5è B', 'Medi: projecte del poble'],
];
const MANUAL_EVENTS = [[2, 14, '', 'Reunió de cicle'], [4, 12, '', 'Tutoria amb famílies']];

// ── Deterministic random ──
let seed = 20262027;
const rand = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const grade = (base) => Math.round(Math.min(10, Math.max(1, base + (rand() - 0.5) * 2.6)) * 10) / 10;

// School days for activity dates.
const schoolDays = (from, to) => {
  const out = []; const d = new Date(from + 'T12:00:00Z'); const e = new Date(to + 'T12:00:00Z');
  for (; d <= e; d.setUTCDate(d.getUTCDate() + 1)) if (d.getUTCDay() % 6) out.push(d.toISOString().slice(0, 10));
  return out;
};
const T1 = schoolDays('2026-09-21', '2026-12-18');
const T2 = schoolDays('2027-01-11', '2027-01-29');

// Plan: 1r trimestre = 2 graded activities per competency; 2n trimestre = 1
// activity for the first two competencies, graded for most of the class (in progress).
function planActivities(course) {
  const out = [];
  course.assigns.forEach((subj, si) => {
    const names = ACTIVITY_NAMES[subj] || ['Activitat 1', 'Activitat 2', 'Activitat 3'];
    compsFor(subj).forEach((comp, ci) => {
      // The class is stronger in some competencies than others, so the
      // radar chart and the bars have a real shape instead of a flat circle.
      const shift = Math.round((rand() * 2.6 - 1.4) * 10) / 10;
      const plan = [['1r Trimestre', 0], ['1r Trimestre', 1]];
      if (ci < 2) plan.push(['2n Trimestre', 2]);
      plan.forEach(([trim, k]) => {
        const days = trim === '1r Trimestre' ? T1 : T2;
        const idx = (ci * 7 + si * 3 + k * 23) % days.length;
        const partial = trim === '2n Trimestre';
        const notes = {};
        course.alumnes.forEach(([nom, base], ai) => {
          if (partial && ai % 4 === 3) return; // not graded yet
          const ini = ini2(nom); notes[ini] = {};
          comp.criteris.forEach((crit) => { notes[ini][crit] = grade(base + shift); });
        });
        out.push({ subj, competencia_id: comp.id, trimestre: trim, nom: names[(ci + k) % names.length], data: days[idx], notes });
      });
    });
  });
  return out;
}

// ── Check initials are unique per course ──
for (const c of COURSES) {
  const seen = new Set();
  for (const [n] of c.alumnes) { const i = ini2(n); if (seen.has(i)) throw new Error(`Inicials repetides a ${c.nom}: ${i}`); seen.add(i); }
}

const plans = COURSES.map(planActivities);
console.log(`Compte: ${EMAIL}`);
COURSES.forEach((c, i) => console.log(`  ${c.nom}: ${c.assigns.join(', ')} · ${c.alumnes.length} alumnes · ${plans[i].length} activitats`));
console.log(`  Calendari: ${TIMETABLE.length + MANUAL_EVENTS.length} esdeveniments setmanals`);
if (!APPLY) { console.log('\nDry run. Afegeix --apply per esborrar les dades del compte demo i escriure-les de nou.'); process.exit(0); }

// ── Write, as the demo user ──
const sb = createClient(URL, KEY, { auth: { persistSession: false } });
const { data: auth, error: authErr } = await sb.auth.signInWithPassword({ email: EMAIL, password: PASSWORD });
if (authErr) throw new Error('No puc iniciar sessió com a demo: ' + authErr.message);
const uid = auth.user.id;
const must = async (label, p) => { const { data, error } = await p; if (error) throw new Error(`${label}: ${error.message}`); return data; };

// Reset. Deleting courses cascades to their subjects, students and activities.
await must('esborrar events', sb.from('cal_events').delete().eq('professor_id', uid));
await must('esborrar informes', sb.from('informes_generats').delete().eq('professor_id', uid));
await must('esborrar rúbrica', sb.from('rubrica_custom').delete().eq('professor_id', uid));
await must('esborrar cursos', sb.from('cursos').delete().eq('professor_id', uid));
await must('perfil', sb.from('profiles').update(PROFILE).eq('id', uid));

for (const [i, c] of COURSES.entries()) {
  const curs = await must('curs', sb.from('cursos').insert({ professor_id: uid, nom: c.nom, promocio: c.promocio }).select().single());
  const assigs = await must('assignatures', sb.from('assignatures').insert(c.assigns.map((nom) => ({ curs_id: curs.id, professor_id: uid, nom }))).select());
  const assigId = Object.fromEntries(assigs.map((a) => [a.nom, a.id]));
  await must('alumnes', sb.from('alumnes').insert(c.alumnes.map(([nom], ai) => ({
    curs_id: curs.id, professor_id: uid, nom, ordre: ai + 1,
    comentaris: { [c.assigns[0]]: COMMENTS[ai % COMMENTS.length] },
  }))));
  await must('activitats', sb.from('activitats').insert(plans[i].map((a) => ({
    curs_id: curs.id, assignatura_id: assigId[a.subj], professor_id: uid,
    competencia_id: a.competencia_id, trimestre: a.trimestre, nom: a.nom, data: a.data,
    notes: a.notes, comentaris: {},
  }))));
}
await must('calendari', sb.from('cal_events').insert([
  ...TIMETABLE.map(([dia, hora, curs, nota]) => ({ professor_id: uid, dia_setmana: dia, franja_hora: hora, curs_nom: curs, tipus: 'clay', origen: 'horari', nota })),
  ...MANUAL_EVENTS.map(([dia, hora, curs, nota]) => ({ professor_id: uid, dia_setmana: dia, franja_hora: hora, curs_nom: curs, tipus: 'clay', origen: 'manual', nota })),
]));

// ── Verify ──
const count = async (t) => (await sb.from(t).select('id', { count: 'exact', head: true })).count;
console.log('\nFet. Ara el compte demo té:');
for (const t of ['cursos', 'assignatures', 'alumnes', 'activitats', 'cal_events']) console.log(`  ${t}: ${await count(t)}`);
await sb.auth.signOut();
