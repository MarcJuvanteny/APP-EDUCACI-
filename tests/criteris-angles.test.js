import { beforeEach, describe, expect, it } from "vitest";
import { carregarQuadern } from "./_load-quadern.js";

// Regressió: a Anglès el nom de la competència es manté en anglès, però els
// criteris d'avaluació i la rúbrica han de ser en català (2026-08-04).
describe("competències d'Anglès", () => {
  beforeEach(() => {
    carregarQuadern();
  });

  it("el nom de les competències es manté en anglès", () => {
    const noms = window.competenciesByArea.anglesLleng.map((c) => c.nom);
    expect(noms).toContain("Listening");
    expect(noms).toContain("Speaking");
    expect(noms).toContain("Reading");
  });

  it("cada competència té criteris amb rúbrica completa (en català)", () => {
    const angles = window.competenciesByArea.anglesLleng;
    expect(angles.length).toBeGreaterThan(0);
    angles.forEach((c) => {
      expect(c.criteris.length).toBeGreaterThan(0);
      expect(c.rubriques.length).toBe(c.criteris.length);
      c.criteris.forEach((cr) => expect(cr).toMatch(/\S/));
      c.rubriques.forEach((r) => {
        ["1-4", "5-6", "7-8", "9-10"].forEach((nivell) => expect(r[nivell]).toMatch(/\S/));
      });
    });
  });
});
