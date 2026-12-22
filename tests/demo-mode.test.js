import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { construirPayload } from "../scripts/generate-demo-comments.mjs";

// El mode demo (/demo) ha de ser autosuficient: dades ficticies, cap Supabase, cap crida a
// Anthropic, res desat al navegador, i comentaris IA pregenerats que quadrin amb les notes.

const ROOT = join(__dirname, "..");
const comentaris = JSON.parse(readFileSync(join(ROOT, "public/demo/comentaris-ia.json"), "utf8"));

describe("mode demo", () => {
  it("el payload de la IA no conté cap nom d'alumne (només números de llista)", async () => {
    const { payload, demo } = await construirPayload({ dry: true });
    const text = JSON.stringify(payload);
    for (const p of demo.perfils) for (const part of p.nom.split(" ")) expect(text).not.toContain(part);
    expect(payload.alumnes.map((a) => a.numero)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it("hi ha un comentari pregenerat per a cada alumne, i un de classe", () => {
    expect(Object.keys(comentaris.alumnes)).toHaveLength(12);
    for (const c of Object.values(comentaris.alumnes)) expect(c.length).toBeGreaterThan(300);
    expect(comentaris.classe.length).toBeGreaterThan(100);
  });

  it("els comentaris parlen del que diuen les notes: els punts forts i fluixos dels perfils són a dalt i a baix", async () => {
    const { payload, demo } = await construirPayload({ dry: true });
    payload.alumnes.forEach((a, i) => {
      const perfil = demo.perfils[i];
      const mitjanes = {};
      for (const s of a.assignatures) for (const t of s.trimestres) for (const c of t.competencies) (mitjanes[c.nom] ||= []).push(c.mitjana);
      const ordenades = Object.entries(mitjanes)
        .map(([nom, v]) => [nom, v.reduce((x, y) => x + y, 0) / v.length])
        .sort((x, y) => y[1] - x[1])
        .map(([nom]) => nom);
      const noms = demo.nomsCompetencia();
      const nomsDe = (ids) => ids.map((id) => noms[id]);
      const forts = nomsDe(perfil.forts).filter((n) => ordenades.slice(0, 4).includes(n));
      const fluixos = nomsDe(perfil.fluixos).filter((n) => ordenades.slice(-4).includes(n));
      expect(forts.length, `alumne ${a.numero}: forts`).toBeGreaterThanOrEqual(2);
      expect(fluixos.length, `alumne ${a.numero}: fluixos`).toBeGreaterThanOrEqual(2);
    });
  });

  it("les notes són realistes: cap mitjana global de 10 ni per sota de 4", async () => {
    const { payload } = await construirPayload({ dry: true });
    for (const a of payload.alumnes) {
      expect(a.global).toBeLessThan(9.5);
      expect(a.global).toBeGreaterThan(4);
    }
  });

  it("generar l'informe a la demo no crida l'API: llegeix el JSON i empareja per número de llista", async () => {
    const { w, dades, demo } = await construirPayload({ dry: true });
    const crides = [];
    w.fetch = async (url) => {
      crides.push(url);
      return { ok: true, json: async () => comentaris };
    };
    w.__QUADERN_DEMO_GENERADOR__ = false;
    const resultat = await w.generarComentarisIAAmbLimit(dades, "curt");
    expect(crides).toEqual(["/demo/comentaris-ia.json"]);
    dades.ordres.forEach((uid) => expect(resultat.comentaris[uid]).toBe(comentaris.alumnes[String(dades.alumnesMap[uid].ordre)]));
    expect(resultat.comentariClasse).toBe(comentaris.classe);
    expect(demo.curs).toBe("3r A");
  });

  it("si el visitant afegeix altres assignatures, la demo no ensenya comentaris que no hi quadren", async () => {
    const { w, dades } = await construirPayload({ dry: true });
    const crides = [];
    w.fetch = async (url) => (crides.push(url), { ok: true, json: async () => comentaris });
    w.__QUADERN_DEMO_GENERADOR__ = false;
    const ambMates = { ...dades, totsSubjs: [...dades.totsSubjs, "Matemàtiques"] };
    expect(await w.generarComentarisIAAmbLimit(ambMates, "curt")).toBeNull();
    expect(crides).toEqual([]);
  });

  it("sense Supabase, i res es desa al navegador: els canvis viuen en memòria", async () => {
    const { w } = await construirPayload({ dry: true });
    expect(w.__QUADERN_SUPABASE__).toBeNull();
    const abans = w.localStorage.length;
    w.guardarPerfil();
    w.guardarDades();
    expect(w.localStorage.length).toBe(abans);
    expect(w.localStorage.getItem("arrel_dades_v1")).toBeNull();
  });

  it("l'iframe del calendari té un únic src=\"/programacio\", que la demo substitueix per la variant sense base de dades", () => {
    const html = readFileSync(join(ROOT, "public/quadern.html"), "utf8");
    expect(html.split('src="/programacio"')).toHaveLength(2);
    const wrapper = readFileSync(join(ROOT, "app/_components/quadern-prototype.jsx"), "utf8");
    expect(wrapper).toContain('src="/demo/programacio"');
  });

  it("el calendari de la demo no crea cap client de Supabase", () => {
    const cal = readFileSync(join(ROOT, "app/_components/weekly-calendar.jsx"), "utf8");
    expect(cal).toContain("demo ? null : createSupabaseClient()");
    expect(readFileSync(join(ROOT, "app/demo/programacio/page.jsx"), "utf8")).toContain("<WeeklyCalendar demo />");
  });
});
