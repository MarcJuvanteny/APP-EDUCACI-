-- ═══════════════════════════════════════════════════════════════
-- Projecte de DEMOSTRACIÓ (demo.sejusedu.com) — NOMÉS per a aquest projecte.
--
-- La demo viu en un projecte de Supabase separat del de producció: cap fila
-- real de professors ni d'alumnes (menors) hi és mai, així que el compte
-- públic demo@sejusedu.com no pot veure-les ni per un error de RLS.
--
-- Ordre: schema.sql → migrations/ (en ordre) → crear l'usuari demo
-- (Authentication → Add user, Auto Confirm) → AQUEST fitxer.
-- Idempotent: es pot tornar a executar.
-- ═══════════════════════════════════════════════════════════════

begin;

-- ─── Marca de projecte demo ───
-- scripts/seed-demo.mjs la crida abans d'escriure res: si no existeix (és a
-- dir, si per error apunta al projecte de producció), s'atura sense tocar res.
create or replace function public.es_projecte_demo()
returns boolean language sql stable as $$ select true $$;
revoke all on function public.es_projecte_demo() from public;
grant execute on function public.es_projecte_demo() to authenticated;

-- ─── Límit diari de generacions IA del compte demo ───
-- RLS activat i cap política: el compte demo no pot llegir, esborrar ni
-- editar el seu comptador. Només hi entra a través de la funció de sota.
create table if not exists demo_generacions_ia (
  id bigserial primary key,
  professor_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table demo_generacions_ia enable row level security;
create index if not exists idx_demo_generacions_ia on demo_generacions_ia(professor_id, created_at);

-- Compta les generacions d'avui (dia de Barcelona) i, si n'hi queden, en gasta
-- una. El bloqueig per usuari evita que dues peticions alhora passin totes
-- dues amb l'última plaça. El límit el posa el servidor (app/lib/demo.js);
-- cridar-la directament amb un límit més alt només gasta més places, mai
-- en dona de noves.
create or replace function public.consumir_generacio_ia_demo(p_limit integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  usades integer;
  inici_dia timestamptz := date_trunc('day', now() at time zone 'Europe/Madrid') at time zone 'Europe/Madrid';
begin
  if auth.uid() is null then return false; end if;
  perform pg_advisory_xact_lock(hashtext('demo_ia:' || auth.uid()::text));
  select count(*) into usades from demo_generacions_ia
    where professor_id = auth.uid() and created_at >= inici_dia;
  if usades >= p_limit then return false; end if;
  insert into demo_generacions_ia(professor_id) values (auth.uid());
  return true;
end $$;
revoke all on function public.consumir_generacio_ia_demo(integer) from public, anon;
grant execute on function public.consumir_generacio_ia_demo(integer) to authenticated;

-- ─── Credencials del compte demo bloquejades ───
-- Tothom coneix la contrasenya de la demo: sense això, un visitant la podria
-- canviar (o canviar el correu) i deixar fora la resta. El bloqueig és a la
-- base de dades, així que també val per a crides directes a l'API d'Auth,
-- no només per a la pantalla de l'app. Afecta només els canvis que fa Auth
-- (supabase_auth_admin); iniciar sessió no toca cap d'aquests camps.
-- Per canviar-la tu: drop trigger → canvia-la al Dashboard → torna a executar aquest fitxer.
create or replace function public.bloquejar_credencials_demo()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(old.email) = 'demo@sejusedu.com' and (
       new.encrypted_password is distinct from old.encrypted_password
    or new.email is distinct from old.email
    or (coalesce(new.email_change, '') <> '' and new.email_change is distinct from old.email_change)
  ) then
    raise exception 'El compte de demostració no es pot modificar';
  end if;
  return new;
end $$;
drop trigger if exists trg_bloquejar_credencials_demo on auth.users;
create trigger trg_bloquejar_credencials_demo
  before update on auth.users
  for each row execute function public.bloquejar_credencials_demo();

-- ─── Cap correu des del projecte demo ───
-- Hook "Send Email" de Supabase Auth: substitueix l'enviament de TOTS els
-- correus del projecte (confirmació, recuperació, canvi de correu) per res.
-- Activar-lo a mà: Dashboard → Authentication → Hooks → Send Email hook →
-- Postgres → public.hook_no_enviar_correus.
create or replace function public.hook_no_enviar_correus(event jsonb)
returns jsonb language sql as $$ select '{}'::jsonb $$;
revoke all on function public.hook_no_enviar_correus(jsonb) from public, anon, authenticated;
grant execute on function public.hook_no_enviar_correus(jsonb) to supabase_auth_admin;

commit;
