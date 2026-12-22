import { beforeEach, describe, expect, it, vi } from "vitest";

// El compte de demostració és públic: abans de cridar Claude, la ruta ha de
// comptar la generació (i denegar-la si no queden, o si el comptador falla)
// i limitar el nombre d'alumnes. Un professor normal no passa per aquí.

let usuari;
vi.mock("../app/lib/supabaseServer.js", () => ({
  getAuthedUser: vi.fn(async () => usuari),
}));

let quedenGeneracions;
const consumir = vi.fn(async () => quedenGeneracions);
vi.mock("../app/lib/demo.js", async (importOriginal) => ({
  ...(await importOriginal()),
  consumirGeneracioDemo: (...args) => consumir(...args),
}));

const crearMissatge = vi.fn(async () => ({ content: [{ type: "text", text: "comentari" }] }));
vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    messages = { create: crearMissatge };
  },
}));

const { POST } = await import("../app/api/generar-comentaris/route.js");

let ip = 0;
const req = (n) =>
  new Request("http://localhost/api/generar-comentaris", {
    method: "POST",
    // IP diferent a cada test perquè el rate limit general no interfereixi
    headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${++ip}` },
    body: JSON.stringify({
      etapa: "trimestre",
      alumnes: Array.from({ length: n }, (_, i) => ({ numero: i + 1, assignatures: [] })),
    }),
  });

describe("límits del compte de demostració", () => {
  beforeEach(() => {
    process.env.ANTHROPIC_API_KEY = "test-key";
    usuari = { id: `demo-${ip}`, email: "Demo@SeJusEdu.com" };
    quedenGeneracions = true;
    consumir.mockClear();
    crearMissatge.mockClear();
  });

  it("compta la generació i deixa generar si en queden", async () => {
    const res = await POST(req(12));
    expect(res.status).toBe(200);
    expect(consumir).toHaveBeenCalledTimes(1);
    expect(crearMissatge).toHaveBeenCalledTimes(12);
  });

  it("sense generacions disponibles (o comptador caigut): 429 i cap crida a Claude", async () => {
    quedenGeneracions = false;
    const res = await POST(req(12));
    expect(res.status).toBe(429);
    expect(crearMissatge).not.toHaveBeenCalled();
  });

  it("més de 15 alumnes: 400, sense gastar cap generació ni cridar Claude", async () => {
    const res = await POST(req(16));
    expect(res.status).toBe(400);
    expect(consumir).not.toHaveBeenCalled();
    expect(crearMissatge).not.toHaveBeenCalled();
  });

  it("un professor normal no passa pel comptador de la demo", async () => {
    usuari = { id: `prof-${ip}`, email: "mestra@escola.cat" };
    const res = await POST(req(16));
    expect(res.status).toBe(200);
    expect(consumir).not.toHaveBeenCalled();
  });
});
