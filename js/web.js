/* EFicaz · VERSIÓN WEB (navegador del ordenador): portada de presentación y menú lateral.
   En la app de Android no hace nada. */
(function () {
  "use strict";
  if (window.AndroidEF) return;
  const { h, I, A } = EF;
  document.body.classList.add("web");

  /* ---------- menú lateral ---------- */
  const MAS = [["horario", "Mi horario"], ["material", "Material"], ["curriculo", "Currículo"], ["copias", "Copias de seguridad"], ["ajustes", "Ajustes"]];
  const side = document.createElement("nav");
  side.className = "side"; side.id = "side"; side.setAttribute("aria-label", "Secciones");
  document.body.insertBefore(side, document.getElementById("main"));
  function paintSide() {
    const r = EF.route(), top = document.querySelector(".top");
    if (top) document.documentElement.style.setProperty("--top-h", top.offsetHeight + "px");
    const items = EF.MAIN.concat([["mas", "Más", "gear", "var(--tinta-2)"]]);
    side.innerHTML = `<div class="side-in">${items.map(m => {
      const subs = m[0] === "mas" ? MAS : EF.SECS[m[0]].tabs;
      const on = m[0] === r.sec;
      return `<div class="side-it${on ? " on" : ""}" style="--c:${m[3]}">
        <button class="side-btn" data-act="go" data-to="${m[0]}" ${on ? 'aria-current="page"' : ""}>${I(m[2])}<span>${m[1]}</span></button>
        ${subs.length ? `<div class="side-fly" role="menu" aria-label="${h(m[1])}"><b>${m[1]}</b>${subs.map(t => `<button role="menuitem" data-act="go" data-to="${m[0]}/${t[0]}" ${on && r.sub === t[0] || (m[0] === "mas" && r.sub === t[0]) ? 'aria-current="page"' : ""}>${h(t[1])}</button>`).join("")}</div>` : ""}
      </div>`;
    }).join("")}
    <button class="side-about" data-act="webLanding">Qué es EFicaz</button></div>`;
  }
  const _render = EF.render;
  EF.render = function (keep) { _render(keep); paintSide(); };
  /* al elegir un apartado del menú flotante, se cierra */
  side.addEventListener("click", e => { if (e.target.closest(".side-fly button")) { const f = e.target.closest(".side-it"); f.classList.add("shut"); setTimeout(() => f.classList.remove("shut"), 400); } });

  /* ---------- filas con desplazamiento horizontal: rueda del ratón y arrastrar ---------- */
  const hScroller = el => { for (let n = el; n && n !== document.body; n = n.parentElement) { if (n.scrollWidth > n.clientWidth + 2) { const o = getComputedStyle(n).overflowX; if (o === "auto" || o === "scroll") return n; } } return null; };
  document.addEventListener("wheel", e => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const n = hScroller(e.target); if (!n || n.scrollHeight > n.clientHeight + 2) return;
    const max = n.scrollWidth - n.clientWidth;
    if ((e.deltaY < 0 && n.scrollLeft <= 0) || (e.deltaY > 0 && n.scrollLeft >= max - 1)) return; /* en el borde, deja bajar la página */
    n.scrollLeft += e.deltaY; e.preventDefault();
  }, { passive: false });
  let drag = null;
  document.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("input,textarea,select,canvas,.pz-board")) return;
    const n = hScroller(e.target); if (!n) return;
    drag = { n, x: e.clientX, left: n.scrollLeft, moved: false };
  });
  document.addEventListener("pointermove", e => {
    if (!drag) return; const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 6) return;
    drag.moved = true; drag.n.classList.add("hscroll-drag", "dragging"); drag.n.scrollLeft = drag.left - dx;
  });
  document.addEventListener("pointerup", () => {
    if (!drag) return; const d = drag; drag = null; d.n.classList.remove("dragging");
    if (d.moved) { const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener("click", stop, true), 50); }
  });
  document.addEventListener("mouseover", e => { const n = hScroller(e.target); if (n) n.classList.add("hscroll-drag"); });

  /* ---------- portada ---------- */
  const LANES = [
    ["agenda", "Agenda", "var(--azul)", "Planifica el curso entero",
      ["Semana y calendario con tu horario real, festivos y eventos del centro.", "Programaciones didácticas completas, listas para descargar en PDF o Word.", "Situaciones de aprendizaje con sesiones, juegos, material, metodología y actividades complementarias.", "Notas rápidas y notas de voz para no olvidar nada."]],
    ["clases", "Clases", "var(--verde)", "Conoce a tu alumnado",
      ["Tus grupos con su alumnado, nivel y observaciones.", "Pase de lista en segundos.", "Equipos equilibrados por nivel o mixtos, y su historial para no repetir."]],
    ["patio", "Patio", "var(--rojo)", "Lleva la clase a la pista",
      ["Cronómetro, intervalos, multicrono y circuitos.", "Marcador, ruleta, alumno al azar y sorteo de equipos.", "Pizarra táctica, semáforo de ruido y modo proyector.", "Torneos con cuadro, resultados y clasificación."]],
    ["evaluar", "Evaluar", "var(--amarillo)", "Evalúa por criterios, sin papeleo",
      ["Rúbricas, listas de cotejo, dianas, exámenes, portfolios y pruebas físicas con baremo.", "Registro diario y registro anecdótico desde el móvil.", "Notas por criterio de evaluación, exportables a PDF y Excel.", "Informes para las familias."]],
    ["juegos", "Juegos", "var(--violeta)", "Nunca te quedes sin actividad",
      ["Cientos de juegos con su esquema gráfico, filtrables por curso, contenido y material.", "Generador de sesiones completas y plan B para los días de lluvia.", "Banco de retos con ficha imprimible de autoevaluación, coevaluación y heteroevaluación."]]
  ];
  const court = `<svg class="ld-court" viewBox="0 0 1200 640" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <g fill="none" stroke-linecap="round">
      <line x1="690" y1="-10" x2="690" y2="650" stroke="#2E9A66" stroke-width="6"/>
      <line x1="690" y1="46" x2="1210" y2="46" stroke="#8B67C7" stroke-width="6"/>
      <g stroke="rgba(255,255,255,.85)" stroke-width="7"><line x1="840" y1="-10" x2="840" y2="650"/><circle cx="840" cy="320" r="118"/><circle cx="840" cy="320" r="10" fill="rgba(255,255,255,.85)"/></g>
      <path d="M1210 90 H1040 A230 230 0 0 0 1040 550 H1210" stroke="#2F6BC4" stroke-width="7"/>
      <rect x="1080" y="215" width="140" height="210" stroke="#D94A3C" stroke-width="7"/>
      <line x1="-10" y1="616" x2="1210" y2="616" stroke="#F0C04A" stroke-width="6"/>
    </g></svg>`;
  function landingHtml() {
    return `<div class="ld" id="landing" role="dialog" aria-modal="true" aria-label="Presentación de EFicaz" tabindex="-1">
      <header class="ld-hero">${court}
        <div class="ld-bar"><img src="img/icono-160.png" alt=""><span>EFicaz</span><div class="sp"></div><button class="ld-btn ghost" data-act="webEnter">Entrar</button></div>
        <div class="ld-hero-tx">
          <h1>Tu Educación Física, de la programación al patio</h1>
          <p>EFicaz reúne en un solo sitio lo que preparas, haces y evalúas cada semana: la agenda, las programaciones y SdAs, tus clases, las herramientas para la pista, la evaluación por criterios y un banco de juegos.</p>
          <div class="ld-cta"><button class="ld-btn" data-act="webEnter">Entrar en EFicaz</button><a class="ld-link" href="#ld-calles" data-act="webScroll">Ver qué incluye</a></div>
          <p class="ld-for">Para Primaria, ESO y 1.º de Bachillerato, con el currículo de Andalucía, Madrid, Extremadura y Castilla-La Mancha.</p>
        </div>
      </header>
      <section class="ld-calles" id="ld-calles" aria-label="Qué puedes hacer">
        ${LANES.map(l => `<article class="ld-calle" style="--c:${l[2]}"><div class="ld-calle-h"><span class="ld-ic">${I(l[0])}</span><h2>${l[1]}</h2><p>${l[3]}</p></div>
          <ul>${l[4].map(t => `<li>${h(t)}</li>`).join("")}</ul></article>`).join("")}
      </section>
      <section class="ld-sync">
        <div><h2>En el móvil y en el ordenador, con los mismos datos</h2>
        <p>Usa la app de Android en el gimnasio y el ordenador para preparar con calma. Conecta tu cuenta de Google y lo que hagas en un sitio aparece en el otro. Tus datos se guardan en una carpeta privada de tu Google Drive.</p></div>
        <ul><li><b>Sin conexión.</b> En la pista funciona aunque no haya wifi.</li><li><b>Sin cuentas nuevas.</b> Basta con tu cuenta de Google.</li><li><b>Sin borrar nada.</b> Si cambias algo en los dos sitios, se juntan los cambios.</li></ul>
      </section>
      <footer class="ld-end"><h2>Prepara tu próxima sesión</h2><button class="ld-btn" data-act="webEnter">Entrar en EFicaz</button><p>EFicaz ${h(EF.VERSION || "")} · <a href="privacidad.html" style="color:inherit">Política de privacidad</a></p></footer>
    </div>`;
  }
  const KEY = "efz_in";
  function showLanding() {
    if (document.getElementById("landing")) return;
    document.body.insertAdjacentHTML("beforeend", landingHtml());
    document.body.classList.add("ld-on");
    const l = document.getElementById("landing"); l.scrollTop = 0; l.focus({ preventScroll: true });
  }
  A.webEnter = () => {
    try { sessionStorage.setItem(KEY, "1"); } catch (e) { }
    const l = document.getElementById("landing"); if (!l) return;
    l.classList.add("out"); document.body.classList.remove("ld-on");
    setTimeout(() => l.remove(), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380);
    if (location.hash === "#/inicio") EF.go("agenda");
    document.getElementById("main").focus({ preventScroll: true });
  };
  A.webLanding = () => showLanding();
  A.webScroll = () => { const t = document.getElementById("ld-calles"); if (t) t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  document.addEventListener("keydown", e => { if (e.key === "Escape" && document.getElementById("landing")) A.webEnter(); });
  let seen = false; try { seen = sessionStorage.getItem(KEY) === "1"; } catch (e) { }
  if (!seen || location.hash === "#/inicio") showLanding();
  window.addEventListener("hashchange", () => { if (location.hash === "#/inicio") showLanding(); });
})();
