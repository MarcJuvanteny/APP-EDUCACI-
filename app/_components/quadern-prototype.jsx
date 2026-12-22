"use client";

import { useEffect, useRef } from "react";
import { createSupabaseClient } from "../lib/supabaseClient";

const ROUTE_MAP = {
  home: "/inici",
  competencies: "/competencies",
  nova: "/nova-activitat",
  config: "/configuracio",
};

// Versió dels fitxers estàtics del "quadern" — puja aquest número cada cop
// que es desplegui un canvi a public/quadern.{html,css,js}. Així el navegador
// pot fer servir la seva caché normal (cada usuari no torna a descarregar
// aquests fitxers sencers a cada pantalla, important amb molts usuaris a la
// vegada) i només demana la versió nova quan aquest número canvia — en lloc
// de desactivar la caché sempre amb "cache: no-store".
const QUADERN_ASSET_VERSION = "2026-12-22.1";

// Alçada de la franja "Demo" (nomes a /demo).
const DEMO_BANNER_PX = 36;

// demo: true nomes a /demo (app/demo/page.jsx). Sense Supabase ni Anthropic: carrega
// public/quadern-demo.js abans de quadern.js i res es desa al navegador.
export default function QuadernPrototype({ initialScreen, demo = false }) {
  const containerRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    let injectedStyle = null;
    let injectedScript = null;
    let injectedDemoScript = null;

    async function loadPrototype() {
      const [htmlRes, cssRes, jsRes, demoRes] = await Promise.all([
        fetch(`/quadern.html?v=${QUADERN_ASSET_VERSION}`),
        fetch(`/quadern.css?v=${QUADERN_ASSET_VERSION}`),
        fetch(`/quadern.js?v=${QUADERN_ASSET_VERSION}`),
        demo ? fetch(`/quadern-demo.js?v=${QUADERN_ASSET_VERSION}`) : null,
      ]);

      const [html, css, js, demoJs] = await Promise.all([
        htmlRes.text(),
        cssRes.text(),
        jsRes.text(),
        demoRes ? demoRes.text() : "",
      ]);

      if (!mounted || !containerRef.current) return;

      window.__QUADERN_INITIAL_SCREEN__ = initialScreen;
      window.__QUADERN_ROUTE_MODE__ = true;
      window.__QUADERN_ROUTE_MAP__ = ROUTE_MAP;
      window.__QUADERN_ASSET_VERSION__ = QUADERN_ASSET_VERSION;
      // A la demo no es crea cap client: cap connexió amb la base de dades real.
      window.__QUADERN_SUPABASE__ = demo ? null : createSupabaseClient();
      // Nomes true en "npm run dev" / build de desenvolupament — mai en el
      // desplegament de producció — perquè el límit d'informes IA no molesti
      // durant les proves pero es respecti sempre pels usuaris reals.
      window.__QUADERN_DEV_MODE__ = process.env.NODE_ENV !== "production";

      const hasFonts = document.querySelector(
        'link[data-quadern-fonts="1"]'
      );
      if (!hasFonts) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href =
          "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Karla:wght@400;500;600;700&display=swap";
        link.setAttribute("data-quadern-fonts", "1");
        document.head.appendChild(link);
      }

      injectedStyle = document.createElement("style");
      injectedStyle.setAttribute("data-quadern-style", "1");
      injectedStyle.textContent = demo
        ? css + `\n.gate{top:${DEMO_BANNER_PX}px;}`
        : css;
      document.head.appendChild(injectedStyle);

      // A la demo, el calendari de l'iframe és la variant sense base de dades.
      containerRef.current.innerHTML = demo
        ? html.replace('src="/programacio"', 'src="/demo/programacio"')
        : html;

      if (demo) {
        injectedDemoScript = document.createElement("script");
        injectedDemoScript.setAttribute("data-quadern-demo", "1");
        injectedDemoScript.textContent = demoJs;
        containerRef.current.appendChild(injectedDemoScript);
      }

      injectedScript = document.createElement("script");
      injectedScript.setAttribute("data-quadern-script", "1");
      injectedScript.textContent = js;
      containerRef.current.appendChild(injectedScript);
    }

    loadPrototype();

    return () => {
      mounted = false;
      delete window.__QUADERN_INITIAL_SCREEN__;
      delete window.__QUADERN_ROUTE_MODE__;
      delete window.__QUADERN_ROUTE_MAP__;
      delete window.__QUADERN_ASSET_VERSION__;
      delete window.__QUADERN_SUPABASE__;
      delete window.__QUADERN_DEV_MODE__;
      delete window.__QUADERN_DEMO__;
      if (injectedDemoScript && injectedDemoScript.parentNode) {
        injectedDemoScript.parentNode.removeChild(injectedDemoScript);
      }
      if (injectedScript && injectedScript.parentNode) {
        injectedScript.parentNode.removeChild(injectedScript);
      }
      if (injectedStyle && injectedStyle.parentNode) {
        injectedStyle.parentNode.removeChild(injectedStyle);
      }
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, [initialScreen, demo]);

  return (
    <>
      {demo && (
        <div
          role="status"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            height: DEMO_BANNER_PX,
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            background: "#262220",
            color: "#F6F2EA",
            fontFamily: "Karla, sans-serif",
            fontSize: 13,
          }}
        >
          <span>Demo with sample data. AI reports are pre-generated.</span>
          <a href="/inici" style={{ color: "#F6F2EA", textDecoration: "underline" }}>
            Exit demo
          </a>
        </div>
      )}
      <div
        ref={containerRef}
        style={{
          height: demo ? `calc(100vh - ${DEMO_BANNER_PX}px)` : "100vh",
          marginTop: demo ? DEMO_BANNER_PX : 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      />
    </>
  );
}