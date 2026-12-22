import { createClient } from "@supabase/supabase-js";

// Compte de demostració públic (portfolio / recruiters). Viu en un projecte de
// Supabase propi, sense cap dada real (veure supabase/demo/setup.sql), i aqui
// se li apliquen limits extra perque ningu pugui gastar l'API d'Anthropic:
//   - maxim DEMO_LIMIT_DIARI generacions d'informe al dia (comptades a Postgres,
//     no en memoria: aguanta reinicis i instancies serverless en paral·lel)
//   - maxim DEMO_MAX_ALUMNES alumnes per generacio
// Si el comptador no es pot consultar, es denega (falla tancat): mai es crida
// Claude per al compte demo sense haver comptat la generacio abans.
export const DEMO_EMAIL = (process.env.DEMO_EMAIL || "demo@sejusedu.com").trim().toLowerCase();
export const DEMO_LIMIT_DIARI = parseInt(process.env.DEMO_LIMIT_DIARI_IA || "5", 10);
export const DEMO_MAX_ALUMNES = 15;

export function esCompteDemo(user) {
  return !!(user && user.email && user.email.trim().toLowerCase() === DEMO_EMAIL);
}

// Gasta una generacio del dia per a l'usuari del token. Retorna true si encara
// en quedaven. La funcio SQL fa servir auth.uid(), aixi que s'ha de cridar amb
// el JWT del propi usuari (mai amb la service role).
export async function consumirGeneracioDemo(req) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const auth = req.headers.get("authorization") || "";
  if (!url || !anon || !auth.startsWith("Bearer ")) return false;
  const sb = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: auth } },
  });
  const { data, error } = await sb.rpc("consumir_generacio_ia_demo", { p_limit: DEMO_LIMIT_DIARI });
  if (error) {
    console.error("[demo] No s'ha pogut comptar la generació IA:", error.message);
    return false;
  }
  return data === true;
}
