/* EFicaz · núcleo: estado, guardado, rutas, interfaz común, puente con Android */
window.EF = (function () {
  "use strict";
  /* Especialidad: Primaria («pri») o Secundaria («sec»). Cada una guarda sus datos aparte. */
  const META = "eficaz_meta";
  const readMeta = () => { try { return JSON.parse(localStorage.getItem(META) || "{}") || {}; } catch (e) { return {}; } };
  const ESP = readMeta().esp === "sec" ? "sec" : "pri";
  const KEYS = { pri: "eficaz_v1", sec: "eficaz_sec_v1" };
  const KEY = KEYS[ESP];
  const EF = { A: {}, V: {}, ui: {}, afters: [], ESP, KEYS };
  EF.isSec = () => ESP === "sec";
  EF.ESP_N = { pri: "Educación Primaria", sec: "Educación Secundaria y Bachillerato" };
  EF.ESP_S = { pri: "Primaria", sec: "Secundaria" };

  /* ---------- utilidades ---------- */
  const h = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad = n => String(n).padStart(2, "0");
  /* día local de una anotación (las antiguas solo guardaban la hora en UTC) */
  EF.obsDay = o => o.day || iso(new Date(o.at));
  const iso = d => { d = d ? new Date(d) : new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const monday = s => { const d = parse(s || iso()); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return iso(d); };
  const dow = s => { const w = parse(s).getDay(); return w === 0 ? 7 : w; }; /* 1 = lunes … 7 = domingo */
  const DIAS = ["", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  const DIAS3 = ["", "lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const fmtLargo = s => { const d = parse(s); return DIAS[dow(s)] + " " + d.getDate() + " de " + MESES[d.getMonth()]; };
  const fmtCorto = s => { const d = parse(s); return d.getDate() + " " + MESES[d.getMonth()].slice(0, 3); };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const round1 = n => Math.round(n * 10) / 10;
  /* notas: siempre con dos decimales y la calificación sale de esa misma nota (un 4,96 se ve 4,96 y es IN). Igual que en Excel. */
  const round2 = n => Math.round(n * 100 + 1e-7) / 100;
  const fmtNota = g => g == null || g === "" ? "—" : String(round2(+g)).replace(".", ",");
  EF.round2 = round2; EF.fmtNota = fmtNota;
  /* nombre de pila: entiende «Ana García López» y «García López, Ana» (como sale de Séneca, Raíces…) */
  EF.nomPila = n => { n = String(n || "").trim(); const i = n.indexOf(","); if (i >= 0) return n.slice(i + 1).trim() || n.slice(0, i).trim(); return n.split(/\s+/)[0] || ""; };
  EF.nomCorto = n => { n = String(n || "").trim(); const i = n.indexOf(","), ap = i >= 0 ? n.slice(0, i).trim() : n.split(/\s+/).slice(1).join(" "); return EF.nomPila(n) + (ap ? " " + ap[0].toUpperCase() + "." : ""); };
  const initials = n => { n = String(n || "?").trim(); if (n.includes(",")) { const p = EF.nomPila(n); return ((p[0] || "") + (n[0] || "")).toUpperCase(); } return n.split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase(); };
  /* clave de una sesión de la agenda: día + tramo */
  EF.sesKey = (day, slotId) => day + "|" + slotId;
  EF.sesSplit = k => { const i = k.indexOf("|"); return [k.slice(0, i), k.slice(i + 1)]; };
  /* días festivos (eventos de tipo «Festivo», también los de varios días) */
  EF.festSet = () => { const out = new Set(); (EF.S.events || []).forEach(e => { if (e.type !== "festivo" || !e.date) return; const end = e.to || e.end || e.date; let d = e.date, g = 0; do { out.add(d); d = addDays(d, 1); g++; } while (d <= end && g < 400); }); return out; };
  /* primer día de clase desde una fecha: en fin de semana, el lunes siguiente */
  EF.workDay = s => { s = s || iso(); const w = dow(s); return w > 5 ? addDays(s, 8 - w) : s; };
  const textOn = hex => { const c = hex.replace("#", ""); const r = parseInt(c.substr(0, 2), 16), g = parseInt(c.substr(2, 2), 16), b = parseInt(c.substr(4, 2), 16); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }, L = .2126 * f(r) + .7152 * f(g) + .0722 * f(b); return (L + .05) / .0585 > 1.05 / (L + .05) && L > .22 ? "#0C1B15" : "#FFFFFF"; };
  const fmtTime = (ms, dec) => { ms = Math.max(0, ms); const t = Math.floor(ms / 1000), m = Math.floor(t / 60), s = t % 60; return (m < 10 ? m : m) + ":" + pad(s) + (dec ? "," + Math.floor((ms % 1000) / 100) : ""); };
  Object.assign(EF, { h, uid, pad, iso, parse, addDays, monday, dow, DIAS, DIAS3, MESES, fmtLargo, fmtCorto, shuffle, pick, round1, initials, textOn, fmtTime });

  /* colores de petos / clases */
  EF.COLORS = [["Rojo", "#D2392B"], ["Azul", "#2457A6"], ["Verde", "#1E8A52"], ["Amarillo", "#F2C230"], ["Naranja", "#E8792B"], ["Violeta", "#7A4FB5"], ["Rosa", "#D9579A"], ["Blanco", "#F4F4F0"], ["Negro", "#2B2B2B"], ["Celeste", "#46A6D8"]];

  /* ---------- iconos (trazos 24×24) ---------- */
  const IC = {
    agenda: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    clases: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.6-3.3 3-5 6-5s5.4 1.7 6 5"/><circle cx="17" cy="9.5" r="2.5"/><path d="M16.5 14.2c2.5.2 4 1.7 4.5 4.3"/>',
    patio: '<path d="M14.5 7.5a5 5 0 1 0 0 9h5v-9z"/><circle cx="9.5" cy="12" r="1.4"/><path d="M19.5 7.5 22 5"/>',
    evaluar: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M8.5 11l2 2 4-4M8.5 17h7"/>',
    juegos: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5c-2.5 2.6-2.5 14.4 0 17M3.6 10.5c5.3 1.8 11.5 1.8 16.8 0"/>',
    mas: '<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>', play: '<path d="M7 4.5v15l12-7.5z"/>', pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>',
    cloud: '<path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.75 4.75 0 0 0 7 18.5z"/>',
    reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4v4h4"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    trophy: '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0zM7.5 6H4.5c0 3 1.5 4.5 3.5 4.5M16.5 6h3c0 3-1.5 4.5-3.5 4.5M12 13.5V17M8.5 20.5h7l-.8-3.5H9.3z"/>',
    timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V9.5M9.5 2.8h5M18.5 7l1.5-1.5"/>',
    interval: '<path d="M3 17h4V9h4v8h4V6h4v11h2"/>', run: '<circle cx="14.5" cy="4.5" r="2"/><path d="m6 20 3.5-5 3 2.5L14 13l3 3h3.5M9 10.5l3.5-3 3.5 2.5 2 3.5"/>',
    circuit: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8.5 6h7M18 8.5v7M15.5 18h-7M6 15.5v-7"/>',
    wheel: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6 6 18"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1.2"/><circle cx="15.5" cy="15.5" r="1.2"/><circle cx="12" cy="12" r="1.2"/>',
    pen: '<path d="M4 20c4-1 5-6 9-9l3 3c-3 4-8 5-9 9zM14.5 9.5l3-3 3 3-3 3"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    down: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>', up: '<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>', share: '<circle cx="6" cy="12" r="2.5"/><circle cx="17.5" cy="6" r="2.5"/><circle cx="17.5" cy="18" r="2.5"/><path d="m8.3 10.8 7-3.6M8.3 13.2l7 3.6"/>',
    box: '<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4zM3.5 7.5 12 11.5l8.5-4M12 11.5v9"/>', book: '<path d="M4 5c3-1.5 5.5-1.5 8 0v15c-2.5-1.5-5-1.5-8 0zM20 5c-3-1.5-5.5-1.5-8 0v15c2.5-1.5 5-1.5 8 0z"/>',
    gear: '<circle cx="12" cy="12" r="3.1"/><path d="M10.3 3.2h3.4l.5 2.5 1.7 1 2.4-.9 1.7 3-1.9 1.6v2l1.9 1.6-1.7 3-2.4-.9-1.7 1-.5 2.5h-3.4l-.5-2.5-1.7-1-2.4.9-1.7-3 1.9-1.6v-2L4 8.8l1.7-3 2.4.9 1.7-1z"/>',
    alert: '<path d="M12 3.5 2.5 20h19zM12 10v4.5M12 17.2v.3"/>', heart: '<path d="M12 20s-8-4.8-8-10.2A4.3 4.3 0 0 1 12 7.5a4.3 4.3 0 0 1 8 2.3C20 15.2 12 20 12 20z"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.5M4.5 12h.5M4.5 18h.5"/>', star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    noise: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>', rain: '<path d="M7 15.5a4.5 4.5 0 1 1 1.3-8.8A5.5 5.5 0 0 1 18.5 9a3.3 3.3 0 0 1-.5 6.5zM8 18.5l-1 2M12 18.5l-1 2M16 18.5l-1 2"/>',
    sparkle: '<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    team: '<path d="M7.5 4.5 4 7v3.5h2.5V20h11v-9.5H20V7l-3.5-2.5c-.5 1.5-2 2.5-4.5 2.5S8 6 7.5 4.5z"/>',
    clip: '<path d="M8 4.5h8M6.5 6.5h11V21h-11zM9.5 11h5M9.5 15h5"/>', chart: '<path d="M4 20V4M4 20h16M8 16l3.5-4.5 3 2.5L19 8"/>',
    whistle: '<path d="M14.5 7.5a5 5 0 1 0 0 9h5v-9z"/><circle cx="9.5" cy="12" r="1.4"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', undo: '<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  EF.I = (n, cls) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${cls ? ` class="${cls}"` : ""}>${IC[n] || IC.mas}</svg>`;

  /* ---------- estado ---------- */
  const DEFAULT_SLOTS = [
    ["09:00", "09:45", "Sesión 1"], ["09:45", "10:30", "Sesión 2"], ["10:30", "11:15", "Sesión 3"],
    ["11:15", "11:45", "Recreo", true], ["11:45", "12:30", "Sesión 4"], ["12:30", "13:15", "Sesión 5"], ["13:15", "14:00", "Sesión 6"]
  ];
  const SEC_SLOTS = [
    ["08:30", "09:25", "1.ª hora"], ["09:25", "10:20", "2.ª hora"], ["10:20", "11:15", "3.ª hora"],
    ["11:15", "11:45", "Recreo", true], ["11:45", "12:40", "4.ª hora"], ["12:40", "13:35", "5.ª hora"], ["13:35", "14:30", "6.ª hora"]
  ];
  function fresh(esp) {
    esp = esp || ESP;
    return {
      version: 1,
      settings: {
        nombre: "", centro: "", region: "AND", sol: false, recOn: true, recMin: 10, primerUso: true,
        slots: (esp === "sec" ? SEC_SLOTS : DEFAULT_SLOTS).map(s => ({ id: uid(), start: s[0], end: s[1], label: s[2], recreo: !!s[3] })),
        horario: { 1: {}, 2: {}, 3: {}, 4: {}, 5: {} }
      },
      classes: [], att: {}, teamHist: [], sessions: {}, events: [], sdas: [], notes: [],
      insts: [], evals: [], obs: [], tests: [], testRes: [],
      games: [], material: [], prest: [], circuits: [], progs: [], retos: [], fichas: [], esp
    };
  }
  /* Juegos iniciales. En Secundaria: el banco de ESO y Bachillerato más los juegos de Primaria que sirven para 5.º-6.º
     (se ofrecen como juegos para 1.º y 2.º de ESO: calentamientos, alternativos, invasión…). */
  function baseGames(esp) {
    const seen = new Set(), all = [];
    const add = (L, map) => (L || []).forEach(g => { const k = g[0].toLowerCase(); if (!seen.has(k)) { seen.add(k); all.push(map ? map(g) : g); } });
    if ((esp || ESP) === "sec") {
      add(window.EF_JUEGOS_ESO);
      const okCat = /Calentamiento|Vuelta a la calma|Alternativo|Invasión|Cancha dividida|Red y muro|Campo y bate|Blanco y diana|Orientación|Expresión corporal|Juegos tradicionales/;
      add((window.EF_JUEGOS_EXTRA || []).concat(window.EF_JUEGOS_BASE || []).filter(g => +g[2].split("-")[1] >= 6 && okCat.test(g[1])), g => [g[0], g[1], "1-2"].concat(g.slice(3)));
    } else add((window.EF_JUEGOS_EXTRA || []).concat(window.EF_JUEGOS_BASE || []));
    return all;
  }
  EF.baseGames = baseGames;
  function seedGames(s, esp) {
    s.games = baseGames(esp || s.esp).map(g => {
      const [a, b] = g[2].split("-").map(Number);
      return { id: uid(), name: g[0], cat: g[1], cursos: Array.from({ length: b - a + 1 }, (_, i) => a + i), dur: g[3], int: g[4], mat: g[5], esp: g[6], desc: g[7], own: false };
    });
    seedRetos(s, esp || s.esp);
  }
  /* banco de retos inicial (Primaria o Secundaria) */
  function seedRetos(s, esp) {
    const sec = (esp || ESP) === "sec";
    const L = ((sec ? window.EF_RETOS_SEC : window.EF_RETOS_PRI) || []).concat((sec ? window.EF_RETOS_SEC2 : window.EF_RETOS_PRI2) || []);
    s.retos = L.map(retoOf);
    s.retosV = 2;
  }
  const retoOf = r => ({ id: uid(), title: r[0], cat: r[1], lvl: r[2], cursos: r[3], desc: r[4], crit: r[5] || "", own: false });
  EF.seedRetos = seedRetos;
  function load() {
    let s = null;
    const raw = localStorage.getItem(KEY);
    try { s = JSON.parse(raw); } catch (e) { s = null; }
    if (raw && (!s || typeof s !== "object")) {
      /* datos dañados: se guarda el original aparte y no se deja que un estado vacío borre lo que hay en Drive */
      EF.damaged = raw;
      try { localStorage.setItem(KEY + "_danado", raw); } catch (e) { }
      try { const mk = "eficaz_sync_" + ESP, m = JSON.parse(localStorage.getItem(mk) || "{}"); if (m.on) localStorage.setItem(mk, JSON.stringify({ on: true, first: true, h: {}, t: {}, tomb: {}, rmod: "", fileId: m.fileId || "" })); } catch (e) { }
    }
    if (!s || typeof s !== "object") { s = fresh(); seedGames(s); if (raw) s.settings.primerUso = false; }
    else EF.rawStart = raw;
    if (!s.esp) s.esp = ESP;
    /* banco de juegos v2: textos y nombres nuevos para los juegos de serie (los propios no se tocan) */
    if ((s.bankV || 1) < 2 && Array.isArray(s.games)) {
      const hz = t => { let x = 0; for (const ch of String(t).toLowerCase()) x = (x * 31 + ch.charCodeAt(0)) % 4294967296; return String(x); };
      const REN = window.EF_JUEGOS_REN || {}, byName = {};
      baseGames(s.esp || ESP).forEach(g => { byName[g[0].toLowerCase()] = g; });
      s.games.forEach(g => { if (g.own) return; const nn = REN[hz(g.name)]; if (nn) g.name = nn; const b = byName[String(g.name).toLowerCase()]; if (b) g.desc = b[7]; });
      s.bankV = 2;
    }
    if (!Array.isArray(s.retos) || (!s.retos.length && !s.retosSeeded)) { seedRetos(s, ESP); s.retosSeeded = true; }
    /* banco de retos v2: se añaden los retos nuevos (por título) sin tocar los del usuario */
    if (Array.isArray(s.retos) && (s.retosV || 1) < 2) {
      const have = new Set(s.retos.map(r => String(r.title).toLowerCase()));
      ((ESP === "sec" ? window.EF_RETOS_SEC2 : window.EF_RETOS_PRI2) || []).forEach(r => { if (!have.has(r[0].toLowerCase())) s.retos.push(retoOf(r)); });
      s.retosV = 2;
    }
    const f = fresh();
    for (const k of Object.keys(f)) if (s[k] == null) s[k] = f[k];
    for (const k of Object.keys(f.settings)) if (s.settings[k] == null) s.settings[k] = f.settings[k];
    return s;
  }
  EF.S = load();
  let saveT = null, syncT = null;
  EF.save = () => {
    clearTimeout(saveT);
    saveT = setTimeout(EF.flush, 250);
    clearTimeout(syncT);
    syncT = setTimeout(EF.syncNative, 1500);
  };
  EF.flush = () => {
    clearTimeout(saveT);
    try { localStorage.setItem(KEY, JSON.stringify(EF.S)); }
    catch (e) { EF.toast("No queda espacio para guardar los últimos cambios. Haz una copia de seguridad y usa «Empezar curso nuevo» en Más › Copias."); }
  };
  EF.replaceState = s => { EF.adoptState(s); EF.flush(); EF.syncNative(); };
  /* usa un estado ya guardado (por la sincronización, una copia u otra pestaña) */
  EF.adoptState = s => { clearTimeout(saveT); EF.S = s; const f = fresh(); for (const k of Object.keys(f)) if (s[k] == null) s[k] = f[k]; for (const k of Object.keys(f.settings)) if (s.settings[k] == null) s.settings[k] = f.settings[k]; };
  EF.fresh = fresh;
  EF.seedGames = seedGames;

  /* consultas frecuentes */
  EF.cls = id => EF.S.classes.find(c => c.id === id);
  EF.stu = (c, id) => c && c.students.find(s => s.id === id);
  EF.slot = id => EF.S.settings.slots.find(s => s.id === id);
  EF.game = id => EF.S.games.find(g => g.id === id);
  /* juego o descanso («rest:1» = 1 minuto de descanso entre juegos) */
  EF.isRest = id => typeof id === "string" && id.startsWith("rest:");
  EF.restMin = id => +id.slice(5) || 1;
  EF.restLabel = m => m < 1 ? Math.round(m * 60) + " s" : m + " min";
  EF.gameOrRest = id => EF.isRest(id) ? { id, rest: true, name: "Descanso", cat: "Descanso", dur: EF.restMin(id), desc: "", mat: "" } : EF.game(id);
  EF.inst = id => EF.S.insts.find(i => i.id === id);
  EF.sda = id => EF.S.sdas.find(i => i.id === id);
  EF.activeClass = () => EF.cls(EF.ui.classId) || EF.S.classes[0] || null;
  EF.region = () => EF.S.settings.region || "AND";
  /* cursos de la especialidad: Primaria 1-6; Secundaria 1-4 = ESO y 5 = 1.º de Bachillerato */
  EF.CURSOS = ESP === "sec" ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6];
  EF.cursoTxt = (n, largo) => { n = +n; if (!n) return ""; if (ESP !== "sec") return largo ? n + ".º de Primaria" : n + ".º"; if (n >= 5) return largo ? "1.º de Bachillerato" : "1.º Bach."; return largo ? n + ".º de ESO" : n + ".º ESO"; };
  EF.cursoOpts = sel => EF.CURSOS.map(k => `<option value="${k}" ${k === +sel ? "selected" : ""}>${EF.cursoTxt(k, true)}</option>`).join("");
  /* edad orientativa del alumnado de un curso (para baremos) */
  EF.edadCurso = n => ESP === "sec" ? 11 + (+n || 1) : 5 + (+n || 1);
  EF.defCurso = () => ESP === "sec" ? 1 : 3;
  EF.etapaTxt = () => ESP === "sec" ? "Educación Secundaria" : "Educación Primaria";
  /* cambiar de especialidad: guarda la actual y abre la otra (se crea con tu perfil si aún no existe) */
  EF.switchEsp = (to, prof) => {
    if (to !== "sec") to = "pri";
    EF.flush();
    const k = KEYS[to]; let t = null;
    try { t = JSON.parse(localStorage.getItem(k)); } catch (e) { t = null; }
    const st = EF.S.settings, carry = Object.assign({ nombre: st.nombre, centro: st.centro, region: st.region, sol: st.sol, recOn: st.recOn, recMin: st.recMin }, prof || {});
    if (!t || typeof t !== "object") { t = fresh(to); seedGames(t, to); t.esp = to; Object.assign(t.settings, carry, { primerUso: false }); }
    else { ["nombre", "centro"].forEach(x => { if (!t.settings[x] && carry[x]) t.settings[x] = carry[x]; }); if (prof) Object.assign(t.settings, prof); t.settings.primerUso = false; t.settings.seenBuild = st.seenBuild; }
    try { localStorage.setItem(k, JSON.stringify(t)); localStorage.setItem(META, JSON.stringify(Object.assign(readMeta(), { esp: to }))); } catch (e) { EF.toast("No hay espacio para cambiar de especialidad"); return; }
    location.hash = "#/agenda"; location.reload();
  };
  /* datos de la otra especialidad (para las copias de seguridad) */
  EF.otherEsp = () => { const o = ESP === "sec" ? "pri" : "sec"; try { const d = JSON.parse(localStorage.getItem(KEYS[o])); return d ? { esp: o, data: d } : null; } catch (e) { return null; } };
  EF.putEsp = (esp, data) => { try { localStorage.setItem(KEYS[esp === "sec" ? "sec" : "pri"], JSON.stringify(data)); return true; } catch (e) { return false; } };
  EF.sortStu = c => (c ? c.students.slice().sort((a, b) => a.name.localeCompare(b.name, "es")) : []);
  /* alumnado presente hoy según el pase de lista */
  EF.presentes = (c, day) => {
    if (!c) return [];
    const a = (EF.S.att[c.id] || {})[day || iso()] || {};
    return EF.sortStu(c).filter(s => !["F", "J"].includes(a[s.id]));
  };

  /* ---------- carga perezosa de scripts (Excel) ---------- */
  const loaded = {};
  EF.loadScript = src => loaded[src] || (loaded[src] = new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("No se pudo cargar " + src)); document.head.appendChild(s); }));

  /* ---------- puente con Android ---------- */
  EF.native = () => window.AndroidEF || null;
  EF.blobToB64 = blob => new Promise(res => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.readAsDataURL(blob); });
  EF.saveBlob = async (blob, name, share) => {
    const N = EF.native();
    if (N) {
      const b64 = await EF.blobToB64(blob);
      const r = share && N.shareFile ? N.shareFile(name, blob.type || "application/octet-stream", b64) : N.saveFile(name, blob.type || "application/octet-stream", b64);
      EF.toast(r || "Guardado en Descargas");
      return;
    }
    if (share && navigator.canShare) {
      const f = new File([blob], name, { type: blob.type });
      if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: name }); return; } catch (e) { /* cancelado */ } }
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    EF.toast("Descargado: " + name);
  };
  EF.fname = (base, ext) => (base.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "_") || "EFicaz") + "_" + iso() + "." + ext;
  EF.vibrate = ms => { const N = EF.native(); if (N && N.vibrate) N.vibrate(ms); else if (navigator.vibrate) navigator.vibrate(ms); };
  EF.keepAwake = on => {
    const N = EF.native();
    if (N && N.keepScreenOn) { N.keepScreenOn(!!on); return; }
    try { if (on && navigator.wakeLock) navigator.wakeLock.request("screen").then(l => EF.ui.lock = l).catch(() => {}); else if (EF.ui.lock) { EF.ui.lock.release(); EF.ui.lock = null; } } catch (e) { }
  };
  let actx = null;
  EF.beep = (freq = 880, dur = 0.18, vol = 0.5) => {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = "square"; o.frequency.value = freq; g.gain.value = vol;
      o.connect(g); g.connect(actx.destination);
      const t = actx.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { }
  };
  EF.whistle = () => { EF.beep(1900, 0.35, 0.6); setTimeout(() => EF.beep(2100, 0.5, 0.6), 120); EF.vibrate(400); };

  /* recordatorios y widget: se recalculan tras cada cambio */
  EF.upcoming = (days = 14, conCurso) => {
    const S = EF.S, out = [], now = new Date(), fest = EF.festSet();
    for (let i = 0; i < days; i++) {
      const day = addDays(iso(), i), w = dow(day);
      if (w > 5 || fest.has(day)) continue;
      for (const sl of S.settings.slots) {
        if (sl.recreo) continue;
        const ses = S.sessions[EF.sesKey(day, sl.id)] || {};
        const cid = ses.classId || (S.settings.horario[w] || {})[sl.id];
        if (!cid && !ses.title) continue;
        const [hh, mm] = sl.start.split(":").map(Number);
        const when = parse(day); when.setHours(hh, mm, 0, 0);
        const [h2, m2] = String(sl.end || sl.start).split(":").map(Number), fin = parse(day); fin.setHours(h2, m2, 0, 0);
        if (when < now && !(conCurso && fin > now)) continue;
        const c = EF.cls(cid);
        out.push({ day, slot: sl, when: when.getTime(), end: Math.max(fin.getTime(), when.getTime() + 60000), cls: c, ses, title: (c ? c.name : "Sesión") + (ses.title ? " · " + ses.title : "") });
      }
    }
    return out.sort((a, b) => a.when - b.when);
  };
  EF.syncNative = () => {
    const N = EF.native(); if (!N) return;
    const up = EF.upcoming(60);
    try {
      if (N.setReminders) {
        const min = +EF.S.settings.recMin || 10;
        const list = EF.S.settings.recOn ? up.slice(0, 400).map((u, i) => ({ id: i + 1, at: u.when - min * 60000, title: u.title, text: u.slot.start + " · " + (u.slot.label || "") + (u.ses.games && u.ses.games.length ? " · " + u.ses.games.map(id => (EF.game(id) || {}).name).filter(Boolean).slice(0, 3).join(", ") : "") })) : [];
        N.setReminders(JSON.stringify(list));
      }
      if (N.updateWidget) {
        const today = iso();
        const hoy = up.filter(u => u.day === today);
        const nx = up[0];
        N.updateWidget(JSON.stringify({
          title: nx ? nx.title : "Sin sesiones próximas",
          sub: nx ? (nx.day === today ? "Hoy" : fmtLargo(nx.day)) + " · " + nx.slot.start + "–" + nx.slot.end : "Añade tu horario en EFicaz",
          today: hoy.slice(0, 4).map(u => u.slot.start + "  " + u.title).join("\n"),
          /* lista con horas: el widget pasa solo a la siguiente aunque no se abra la app */
          list: EF.upcoming(60, true).slice(0, 400).map(u => ({ s: u.when, e: u.end, t: u.title, d: fmtLargo(u.day), h: u.slot.start + "–" + u.slot.end }))
        }));
      }
    } catch (e) { console.warn(e); }
  };

  /* ---------- IndexedDB para notas de voz ---------- */
  EF.idb = (function () {
    let dbp = null;
    const db = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open("eficaz_media", 1); r.onupgradeneeded = () => r.result.createObjectStore("m"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
    const tx = (mode, fn) => db().then(d => new Promise((res, rej) => { const t = d.transaction("m", mode); const st = t.objectStore("m"); const q = fn(st); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
    return { put: (k, v) => tx("readwrite", s => s.put(v, k)), get: k => tx("readonly", s => s.get(k)), del: k => tx("readwrite", s => s.delete(k)), keys: () => tx("readonly", s => s.getAllKeys()) };
  })();

  /* ---------- interfaz: toast, hoja, pantalla completa ---------- */
  let toastT = null;
  EF.toast = msg => {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.style.display = "block";
    t.classList.remove("undo");
    clearTimeout(toastT); toastT = setTimeout(() => { t.style.display = "none"; }, Math.min(6000, 2600 + Math.max(0, String(msg).length - 40) * 45));
  };
  /* aviso con «Deshacer» durante unos segundos */
  EF.toastUndo = (msg, fn) => {
    EF.toast(msg);
    const t = document.querySelector(".toast"), b = document.createElement("button");
    t.classList.add("undo"); b.textContent = "Deshacer"; b.type = "button";
    b.addEventListener("click", () => { t.style.display = "none"; fn(); EF.save(); EF.rerender(); EF.toast("Recuperado"); });
    t.appendChild(b); clearTimeout(toastT); toastT = setTimeout(() => { t.style.display = "none"; t.classList.remove("undo"); }, 7000);
  };
  /* quita de una lista del estado el elemento con ese id y ofrece deshacer (vuelve a su sitio) */
  EF.dropUndo = (key, id, msg) => {
    const L = EF.S[key], i = L.findIndex(x => x.id === id); if (i < 0) return;
    const x = L[i]; L.splice(i, 1); if (x.audio) EF.audioDrop(x.id); EF.save(); EF.rerender();
    EF.toastUndo(msg, () => { const M = EF.S[key]; if (!M.some(y => y.id === id)) M.splice(Math.min(i, M.length), 0, x); if (x.audio) EF.audioKeep(x.id); });
  };
  /* los audios borrados se eliminan de verdad al volver a abrir la app, para poder deshacer */
  const ADEL = "eficaz_audio_del", aRead = () => { try { return JSON.parse(localStorage.getItem(ADEL)) || []; } catch (e) { return []; } }, aSave = L => { try { localStorage.setItem(ADEL, JSON.stringify(L)); } catch (e) { } };
  EF.audioDrop = id => aSave([...new Set(aRead().concat(id))]);
  EF.audioKeep = id => aSave(aRead().filter(x => x !== id));
  EF.audioPurge = () => { const L = aRead(); aSave([]); return Promise.all(L.map(id => EF.idb.del(id).catch(() => { }))); };
  EF.sheet = (title, body, acts, opts = {}) => {
    EF.closeSheet();
    const L = document.getElementById("layer");
    const d = document.createElement("div");
    d.className = "scrim"; d.id = "sheet";
    d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${h(title)}"><div class="grab"></div>
      <div class="head"><h2>${h(title)}</h2><button class="ibtn" data-act="closeSheet" aria-label="Cerrar">${EF.I("x")}</button></div>
      <div class="sheet-body">${body}</div>
      ${acts && acts.length ? `<div class="acts">${acts.map(a => `<button class="btn ${a.cls || ""}" data-act="${a.act}" ${a.data || ""}>${a.label}</button>`).join("")}</div>` : ""}</div>`;
    d.addEventListener("click", e => { if (e.target === d) EF.closeSheet(); });
    L.appendChild(d);
    EF.ui.sheetClose = opts.onClose || null;
    const f = d.querySelector("[autofocus]"); if (f) setTimeout(() => f.focus(), 60);
    else { const sh = d.querySelector(".sheet"); sh.tabIndex = -1; sh.focus({ preventScroll: true }); }
    return d;
  };
  EF.closeSheet = () => { const d = document.getElementById("sheet"); if (d) { d.remove(); const f = EF.ui.sheetClose; EF.ui.sheetClose = null; if (f) f(); } };
  EF.A.closeSheet = () => EF.closeSheet();
  EF.confirm = (title, text, okLabel, fn, danger, extra) => {
    EF.ui.confirmFn = fn;
    EF.sheet(title, `<p>${text}</p>${extra || ""}`, [{ label: "Cancelar", act: "closeSheet" }, { label: okLabel, act: "confirmOk", cls: danger ? "dan fill" : "pri" }]);
  };
  EF.A.confirmOk = () => {
    const f = EF.ui.confirmFn, v = {}; EF.ui.confirmFn = null;
    document.querySelectorAll("#layer .sheet input[id]").forEach(i => { v[i.id] = i.type === "checkbox" ? i.checked : i.value; });
    EF.ui.confirmVals = v; EF.closeSheet(); if (f) f(v);
  };
  /* formulario rápido de un campo */
  EF.ask = (title, label, value, fn, placeholder) => {
    EF.ui.askFn = fn;
    EF.sheet(title, `<label class="f"><span>${h(label)}</span><input class="in" id="ask-in" value="${h(value || "")}" placeholder="${h(placeholder || "")}" autofocus></label>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Guardar", act: "askOk", cls: "pri" }]);
    const i = document.getElementById("ask-in"); i.addEventListener("keydown", e => { if (e.key === "Enter") EF.A.askOk(); });
  };
  EF.A.askOk = () => { const v = (document.getElementById("ask-in") || {}).value; const f = EF.ui.askFn; EF.ui.askFn = null; EF.closeSheet(); if (f && v != null) f(v.trim()); };

  EF.stage = (title, html, cls) => {
    EF.closeStage(true);
    const d = document.createElement("div");
    d.className = "stage " + (cls || ""); d.id = "stage";
    d.innerHTML = `<div class="bar"><button class="ibtn" data-act="closeStage" aria-label="Cerrar">${EF.I("left")}</button><h2>${h(title)}</h2><div id="stage-tools" class="row nw"></div></div><div class="body" id="stage-body">${html}</div>`;
    document.getElementById("layer").appendChild(d);
    document.body.style.overflow = "hidden";
    EF.keepAwake(true);
    return d;
  };
  EF.closeStage = silent => {
    const d = document.getElementById("stage");
    if (EF.ui.stageStop) { try { EF.ui.stageStop(); } catch (e) { } EF.ui.stageStop = null; }
    if (d) d.remove();
    document.body.style.overflow = "";
    EF.keepAwake(false);
    if (!silent) EF.render();
  };
  EF.A.closeStage = () => EF.closeStage();
  EF.stageBody = html => { const b = document.getElementById("stage-body"); if (b) b.innerHTML = html; };

  /* ---------- rutas ---------- */
  EF.SECS = {
    agenda: { t: "Agenda", tabs: [["semana", "Semana"], ["mes", "Calendario"], ["prog", "Programación"], ["sdas", "SdAs"], ["notas", "Notas"]] },
    clases: { t: "Clases", tabs: [["lista", "Mis clases"], ["asistencia", "Pase de lista"], ["equipos", "Equipos"], ["historial", "Historial"]] },
    patio: { t: "Patio", tabs: [] },
    evaluar: { t: "Evaluar", tabs: [["instrumentos", "Instrumentos"], ["evaluaciones", "Evaluaciones"], ["registro", "Registro diario"], ["pruebas", "Pruebas físicas"], ["notas", "Notas por criterio"]] },
    juegos: { t: "Juegos", tabs: [["sorpresa", "Sorpréndeme"], ["banco", "Banco"], ["sesion", "Generar sesión"], ["lluvia", "Plan B"], ["retos", "Retos"]] },
    mas: { t: "Más", tabs: [] }
  };
  EF.MAIN = [["agenda", "Agenda", "agenda", "var(--azul)"], ["clases", "Clases", "clases", "var(--verde)"], ["patio", "Patio", "patio", "var(--rojo)"], ["evaluar", "Evaluar", "evaluar", "var(--amarillo)"], ["juegos", "Juegos", "juegos", "var(--violeta)"]];
  EF.route = () => {
    const p = (location.hash || "#/agenda").replace(/^#\/?/, "").split("/");
    const sec = EF.SECS[p[0]] ? p[0] : "agenda";
    const tabs = EF.SECS[sec].tabs;
    const sub = p[1] && (tabs.length === 0 || tabs.some(t => t[0] === p[1])) ? p[1] : (tabs[0] ? tabs[0][0] : "");
    return { sec, sub, arg: p.slice(2).map(decodeURIComponent) };
  };
  EF.go = path => { if (("#/" + path) === location.hash) EF.render(); else location.hash = "#/" + path; };
  EF.A.go = d => EF.go(d.to);
  EF.after = fn => EF.afters.push(fn);
  EF.render = (keepScroll) => {
    const r = EF.route(), S = EF.SECS[r.sec];
    document.body.dataset.sec = r.sec;
    document.getElementById("top-sub").textContent = S.t + (EF.isSec() ? " · Secundaria" : "") + (EF.S.settings.centro ? " · " + EF.S.settings.centro : "");
    document.getElementById("tabbar").innerHTML = EF.MAIN.map(m => `<button data-act="go" data-to="${m[0]}" style="--c:${m[3]}" ${m[0] === r.sec ? 'aria-current="page"' : ""}>${EF.I(m[2])}<span>${m[1]}</span></button>`).join("");
    const sub = S.tabs.length ? `<nav class="subnav" aria-label="${h(S.t)}">${S.tabs.map(t => `<button data-act="go" data-to="${r.sec}/${t[0]}" ${t[0] === r.sub ? 'aria-current="page"' : ""}>${t[1]}</button>`).join("")}<span class="subnav-go" data-act="subnavGo" aria-hidden="true">${EF.I("right")}</span></nav>` : "";
    EF.afters = [];
    const view = EF.V[r.sec];
    let html = "";
    try { html = view ? view(r.sub, r.arg) : ""; }
    catch (e) { console.error(e); html = `<div class="panel"><h3>Algo ha fallado en esta pantalla</h3><p class="mut sm">${h(e.message)}</p><button class="btn" data-act="go" data-to="agenda">Volver a la agenda</button></div>`; }
    const m = document.getElementById("main");
    const y = window.scrollY;
    const foc = keepScroll && document.activeElement && m.contains(document.activeElement) ? EF.focusSig(document.activeElement) : null;
    const tabT = (S.tabs.find(t => t[0] === r.sub) || ["", ""])[1];
    m.innerHTML = `<h1 class="sr">${h(S.t)}${tabT ? " · " + h(tabT) : ""}</h1>` + sub + html;
    if (foc) { const e = EF.focusFind(m, foc); if (e) e.focus({ preventScroll: true }); }
    window.scrollTo(0, keepScroll ? y : 0);
    const nav = m.querySelector(".subnav"), cur = nav && nav.querySelector("[aria-current]");
    if (cur) { nav.scrollLeft = Math.max(0, cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2); nav.classList.toggle("more", nav.scrollWidth > nav.clientWidth + nav.scrollLeft + 4); nav.onscroll = () => nav.classList.toggle("more", nav.scrollWidth > nav.clientWidth + nav.scrollLeft + 4); }
    EF.afters.forEach(f => { try { f(); } catch (e) { console.error(e); } });
  };
  EF.rerender = () => EF.render(true);
  /* repinta cuando no se está escribiendo: así una sincronización no borra el texto a medias */
  EF.rerenderSafe = () => {
    const a = document.activeElement, m = document.getElementById("main");
    if (document.getElementById("stage") || document.querySelector(".self-mode")) return;
    if (a && m.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { if (!EF.ui.rrWait) { EF.ui.rrWait = true; a.addEventListener("blur", () => setTimeout(() => { EF.ui.rrWait = false; EF.rerender(); }, 0), { once: true }); } return; }
    EF.rerender();
  };
  /* tras repintar, el foco del teclado vuelve al mismo botón */
  EF.focusSig = e => { const b = e.closest("[data-act],[data-ch]"); return b ? JSON.stringify(Object.assign({}, b.dataset)) : null; };
  EF.focusFind = (m, sig) => [...m.querySelectorAll("[data-act],[data-ch]")].map(b => [b, JSON.stringify(Object.assign({}, b.dataset))]).filter(x => x[1] === sig).map(x => x[0].matches("button,a,input,select,textarea,[tabindex]") ? x[0] : x[0].querySelector("[tabindex]") || x[0])[0];
  EF.A.subnavGo = (d, el) => { const n = el.closest(".subnav"); n.scrollBy({ left: n.clientWidth * .7, behavior: "smooth" }); };
  /* las listas y tarjetas que se tocan también se manejan con teclado y lector de pantalla */
  const NATIVE = "button,a[href],input,select,textarea,summary";
  EF.a11y = root => { root.querySelectorAll(".tbl-wrap").forEach(t => { if (t.scrollWidth > t.clientWidth + 1 && !t.hasAttribute("tabindex")) { t.tabIndex = 0; t.setAttribute("role", "region"); t.setAttribute("aria-label", "Tabla que se desplaza hacia los lados"); } }); root.querySelectorAll("[data-act]").forEach(el => {
    if (el.matches(NATIVE) || el.getAttribute("aria-hidden") === "true" || el.dataset.kb) return;
    const t = el.tagName === "LI" || el.querySelector(NATIVE) ? (el.querySelector(":scope > .grow") || (el.tagName === "LI" ? null : el)) : el;
    if (!t || t.dataset.kb) return; el.dataset.kb = t.dataset.kb = "1";
    t.tabIndex = 0; if (!t.querySelector(NATIVE)) t.setAttribute("role", "button");
  }); };
  new MutationObserver(() => { clearTimeout(EF.ui.a11yT); EF.ui.a11yT = setTimeout(() => EF.a11y(document.body), 30); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("keydown", e => {
    const t = e.target; if (!(t instanceof Element)) return;
    if ((e.key === "Enter" || e.key === " ") && t.dataset.kb && !t.matches(NATIVE)) { e.preventDefault(); t.click(); }
    /* en una hoja abierta, el tabulador no se sale de ella */
    if (e.key === "Tab") { const s = document.querySelector("#sheet .sheet"); if (!s) return; const F = [...s.querySelectorAll(NATIVE + ",[tabindex='0']")].filter(x => !x.disabled && x.offsetParent); if (!F.length) return; const a = F[0], z = F[F.length - 1]; if (!s.contains(t)) { e.preventDefault(); a.focus(); } else if (e.shiftKey && t === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && t === z) { e.preventDefault(); a.focus(); } }
  });

  /* ---------- eventos delegados ---------- */
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-act]");
    if (!el || el.disabled) return;
    const fn = EF.A[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el.dataset, el, e); }
  });
  document.addEventListener("change", e => {
    const el = e.target.closest("[data-ch]");
    if (el && EF.A[el.dataset.ch]) EF.A[el.dataset.ch](el.dataset, el, e);
  });
  document.addEventListener("input", e => {
    const el = e.target.closest("[data-in]");
    if (el && EF.A[el.dataset.in]) EF.A[el.dataset.in](el.dataset, el, e);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { if (document.querySelector(".lock-mode")) return; if (document.getElementById("sheet")) EF.closeSheet(); else if (document.getElementById("stage")) EF.closeStage(); }
  });
  /* botón atrás de Android: primero cierra hojas y pantallas completas */
  EF.back = () => {
    if (document.getElementById("sheet")) { EF.closeSheet(); return true; }
    if (document.querySelector(".lock-mode")) return true;
    if (document.querySelector(".self-mode")) { EF.A.selfBack ? EF.A.selfBack() : 0; return true; }
    if (document.getElementById("stage")) { EF.closeStage(); return true; }
    return false;
  };

  /* piezas de interfaz reutilizables */
  EF.empty = (icon, text, btn) => `<div class="empty">${EF.I(icon)}<p>${text}</p>${btn || ""}</div>`;
  EF.classSelect = (act, sel, extra) => `<select class="in" data-ch="${act}" ${extra || ""}>${EF.S.classes.map(c => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${h(c.name)}</option>`).join("")}</select>`;
  EF.chipsHtml = (opts, val, act, extra) => `<div class="chips">${opts.map(o => `<button class="chip" data-act="${act}" data-v="${h(o[0])}" ${extra || ""} aria-pressed="${String(o[0]) === String(val)}">${h(o[1])}</button>`).join("")}</div>`;
  EF.fieldVal = id => { const e = document.getElementById(id); return e ? (e.type === "checkbox" ? e.checked : e.value) : ""; };
  EF.needClass = () => EF.S.classes.length ? "" : EF.empty("clases", "Primero crea una clase con su alumnado.", `<button class="btn pri" data-act="go" data-to="clases/lista">Crear una clase</button>`);

  return EF;
})();
