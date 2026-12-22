/* EFicaz · EVALUAR: instrumentos de evaluación (rúbrica, lista de cotejo, escala, diana, portfolio, proyecto, examen,
   prueba física con baremo y registro anecdótico), evaluaciones con nota automática, autoevaluación, registro diario,
   pruebas físicas (con la batería ALPHA-Fitness) y notas por criterio. Todo se puede editar e imprimir en PDF. */
(function () {
  "use strict";
  const { h, I, A, uid, iso, fmtCorto, round1 } = EF;
  const S = () => EF.S, U = EF.ui;
  const LV = {
    rubrica: [["En inicio", 2.5, "#C23B2E"], ["En proceso", 5, "#D08A1A"], ["Conseguido", 7.5, "#4F8A2B"], ["Excelente", 10, "#1E7A4F"]],
    escala: [["Nunca", 2.5, "#C23B2E"], ["A veces", 5, "#D08A1A"], ["Casi siempre", 7.5, "#4F8A2B"], ["Siempre", 10, "#1E7A4F"]],
    cotejo: [["No", 0, "#C23B2E"], ["Sí", 10, "#1E7A4F"]],
    diana: [["1 · Poco", 2.5, "#C23B2E"], ["2 · Algo", 5, "#D08A1A"], ["3 · Bastante", 7.5, "#4F8A2B"], ["4 · Mucho", 10, "#1E7A4F"]],
    portfolio: [["No entregado", 0, "#7D8C85"], ["Incompleto", 4, "#C23B2E"], ["Adecuado", 7, "#4F8A2B"], ["Excelente", 10, "#1E7A4F"]],
    proyecto: [["En inicio", 2.5, "#C23B2E"], ["En proceso", 5, "#D08A1A"], ["Conseguido", 7.5, "#4F8A2B"], ["Excelente", 10, "#1E7A4F"]]
  };
  /* [clave, nombre, para qué sirve, tipo de dato, icono, color] */
  const TYPES = [
    ["rubrica", "Rúbrica", "Niveles de logro descritos para cada criterio", "lv", "📊", "#1E7A4F"],
    ["cotejo", "Lista de cotejo", "Sí o no para cada indicador observable", "lv", "✅", "#2457A6"],
    ["escala", "Escala de valoración", "Frecuencia o grado: nunca, a veces, casi siempre, siempre", "lv", "📶", "#0E8C7F"],
    ["diana", "Diana", "Autoevaluación o coevaluación visual por ejes (1 a 4)", "lv", "🎯", "#C23B2E"],
    ["portfolio", "Portfolio o cuaderno", "Entregas, fichas y tareas con su calidad", "lv", "📒", "#8A6410"],
    ["proyecto", "Proyecto o producto final", "Fases del proyecto de la SdA con niveles", "lv", "🏗️", "#6E4AA8"],
    ["examen", "Examen o cuestionario", "Preguntas o partes con su puntuación", "num", "📝", "#5B6B80"],
    ["prueba", "Prueba física con baremo", "Marcas (tiempo, distancia, repeticiones) convertidas en nota", "num", "⏱️", "#E8792B"],
    ["anecdotico", "Registro anecdótico", "Anotaciones positivas y negativas con fecha", "notes", "🗒️", "#B5487A"]
  ];
  const T = k => TYPES.find(t => t[0] === k) || TYPES[0];
  const tName = k => T(k)[1];
  const kindOf = k => T(k)[3];
  EF.INST_TYPES = TYPES; EF.instTypeName = tName;
  EF.instKind = i => kindOf(i && i.type);
  const lvls = t => (LV[t] || LV.rubrica).map(l => ({ n: l[0], v: l[1], c: l[2] }));
  const FACES = { 4: ["😟", "🙂", "😀", "🤩"], 2: ["✖️", "✅"], 3: ["😟", "🙂", "😀"], 5: ["😟", "😐", "🙂", "😀", "🤩"] };
  const fmtN = EF.fmtNota;
  const num = v => v === "" || v == null || isNaN(+v) ? null : +v;

  /* ================= BAREMOS (ALPHA-Fitness y propios) ================= */
  /* Límites inferiores de Bajo, Medio, Alto y Muy alto (en 4×10 m, límites superiores: menos es mejor).
     Fuente: Batería ALPHA-Fitness (Ruiz et al., 2011), valores de referencia por edad y sexo. */
  const ALPHA = [
    { k: "pren", n: "Fuerza de prensión manual", u: "kg", hi: true, crit: "1.1",
      M: { 13: [21.5, 24.8, 27.9, 31.9], 14: [26.4, 30.5, 34.1, 38.6], 15: [31.4, 35.8, 39.8, 44.4], 16: [36, 40.1, 43.8, 48.2], 17: [40, 43.6, 46.8, 50.7] },
      F: { 13: [20, 22.6, 24.9, 27.7], 14: [21.6, 24.2, 26.5, 29.3], 15: [22.6, 25.2, 27.5, 30.4], 16: [23, 25.5, 27.9, 30.9], 17: [24, 26.5, 29, 32.2] } },
    { k: "salto", n: "Salto de longitud a pies juntos", u: "cm", hi: true, crit: "2.3",
      M: { 13: [136, 153, 168, 185], 14: [152, 170, 184, 201], 15: [166, 183, 197, 213], 16: [176, 193, 207, 222], 17: [185, 202, 216, 230] },
      F: { 13: [119, 134, 148, 164], 14: [122, 138, 152, 168], 15: [124, 139, 152, 168], 16: [127, 142, 155, 170], 17: [130, 145, 158, 173] } },
    { k: "navette", n: "Course Navette (20 m ida y vuelta)", u: "estadios", hi: true, crit: "1.1",
      M: { 13: [3.5, 5, 6.5, 8], 14: [4, 6, 7, 9], 15: [4.5, 6, 7.5, 9], 16: [4.5, 6, 7.5, 9], 17: [5, 6.5, 8, 9.5] },
      F: { 13: [2.5, 3, 4, 5], 14: [2.5, 3.5, 4.5, 5.5], 15: [2.5, 3.5, 4.5, 5.5], 16: [2.5, 3.5, 4.5, 5.5], 17: [2.5, 3.5, 4.5, 5.5] } },
    { k: "agil", n: "Velocidad-agilidad 4×10 m", u: "s", hi: false, crit: "2.3",
      M: { 13: [12.9, 12.2, 11.7, 11.1], 14: [12.5, 11.8, 11.3, 10.8], 15: [12, 11.4, 10.9, 10.4], 16: [11.7, 11, 10.6, 10.1], 17: [11.7, 11, 10.6, 10.1] },
      F: { 13: [13.8, 13, 12.4, 11.8], 14: [13.7, 12.9, 12.3, 11.7], 15: [13.6, 12.9, 12.3, 11.7], 16: [13.5, 12.8, 12.2, 11.6], 17: [13.4, 12.8, 12.3, 11.7] } }
  ];
  const ALPHA_LV = ["Muy bajo", "Bajo", "Medio", "Alto", "Muy alto"], ALPHA_COL = ["#C23B2E", "#D08A1A", "#B8A01A", "#4F8A2B", "#1E7A4F"];
  const ALPHA_NOTA = [3, 5, 6.5, 8, 10];
  EF.ALPHA = ALPHA; EF.ALPHA_LV = ALPHA_LV; EF.ALPHA_COL = ALPHA_COL;
  const clampAge = a => Math.max(13, Math.min(17, +a || 13));
  /* nivel ALPHA (0-4) de una marca */
  EF.alphaLevel = (k, val, g, age) => {
    const t = ALPHA.find(x => x.k === k); if (!t || val == null) return null;
    const tb = g === "F" ? t.F : g === "M" ? t.M : null, a = clampAge(age);
    const th = tb ? tb[a] : t.M[a].map((v, i) => (v + t.F[a][i]) / 2);
    let lv = 0; th.forEach((b, i) => { if (t.hi ? val >= b : val <= b) lv = i + 1; }); return lv;
  };
  /* baremo de un ítem de «prueba»: {mode: "general"|"sexo", low, g: [[marca, nota]…], M: […], F: […]} */
  const barFor = (r, g) => { const b = r.bar || {}; if (b.mode === "sexo") return g === "F" ? b.F : g === "M" ? b.M : null; return b.g; };
  EF.barNota = (r, val, g) => {
    if (val == null) return null; const b = r.bar || {};
    let L = barFor(r, g);
    if (!L && b.mode === "sexo" && b.M && b.F) { const n = Math.min(b.M.length, b.F.length); L = Array.from({ length: n }, (_, i) => [(b.M[i][0] + b.F[i][0]) / 2, b.M[i][1]]); }
    if (!L || !L.length) return null;
    let best = null; L.forEach(([m, n]) => { const ok = r.higher === false ? val <= m : val >= m; if (ok && (best == null || n > best)) best = n; });
    return best == null ? (b.low != null ? +b.low : 0) : best;
  };
  /* baremo lineal entre la marca del 5 y la del 10 */
  const linBar = (m5, m10) => { const st = (m10 - m5) / 5; return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [round1(m5 + (n - 5) * st), n]); };
  const alphaBar = (t, age) => { const a = clampAge(age); const mk = tb => tb[a].map((v, i) => [v, ALPHA_NOTA[i + 1]]); return { mode: "sexo", low: ALPHA_NOTA[0], M: mk(t.M), F: mk(t.F), alpha: t.k, age: a }; };

  /* ================= NOTAS ================= */
  EF.qual = g => g == null || g === "" ? "" : (g = EF.round2(+g)) < 5 ? "IN" : g < 6 ? "SU" : g < 7 ? "BI" : g < 9 ? "NT" : "SB";
  EF.QUAL = { IN: "Insuficiente", SU: "Suficiente", BI: "Bien", NT: "Notable", SB: "Sobresaliente" };
  const stuG = (ev, sid) => { const c = EF.cls(ev.classId), s = c && EF.stu(c, sid); return s ? s.g : ""; };
  /* nota (0-10) de un ítem para un alumno, o null si no está evaluado */
  EF.rowGrade = (ev, inst, r, sid, which) => {
    const k = kindOf(inst.type);
    if (k === "notes") {
      const L = ((ev.anec || {})[sid] || []).filter(x => (x.row || inst.rows[0].id) === r.id); if (!L.length) return null;
      const base = inst.base != null ? +inst.base : 5, step = inst.step != null ? +inst.step : 1;
      return Math.max(0, Math.min(10, base + L.reduce((s, x) => s + (x.val > 0 ? 1 : x.val < 0 ? -1 : 0), 0) * step));
    }
    const v = (((which === "self" ? ev.self : ev.scores) || {})[sid] || {})[r.id];
    if (k === "lv") { const l = v != null ? inst.levels[v] : null; return l ? l.v : null; }
    const n = num(v); if (n == null) return null;
    if (inst.type === "examen") { const mx = +r.max || 1; return Math.max(0, Math.min(10, n / mx * 10)); }
    return EF.barNota(r, n, stuG(ev, sid));
  };
  EF.gradeOf = (ev, sid, which) => {
    const inst = EF.inst(ev.instId); if (!inst) return null;
    if (inst.type === "examen") {
      const sc = (ev.scores || {})[sid] || {}; let any = false, sum = 0, max = 0;
      inst.rows.forEach(r => { const mx = +r.max || 1; max += mx; const n = num(sc[r.id]); if (n != null) { any = true; sum += Math.min(n, mx); } });
      return any && max ? sum / max * 10 : null;
    }
    let sw = 0, sv = 0;
    inst.rows.forEach(r => { const g = EF.rowGrade(ev, inst, r, sid, which); if (g != null) { sw += +r.w || 1; sv += (+r.w || 1) * g; } });
    return sw ? sv / sw : null;
  };
  /* texto corto de lo que tiene un alumno en un ítem (para tablas y PDF) */
  const cellTxt = (ev, inst, r, sid) => {
    const k = kindOf(inst.type);
    if (k === "notes") { const L = ((ev.anec || {})[sid] || []).filter(x => (x.row || inst.rows[0].id) === r.id); const p = L.filter(x => x.val > 0).length, n = L.filter(x => x.val < 0).length; return L.length ? `+${p} / −${n}` : ""; }
    const v = ((ev.scores || {})[sid] || {})[r.id];
    if (k === "lv") { const l = v != null ? inst.levels[v] : null; return l ? l.n : ""; }
    return v == null || v === "" ? "" : String(Math.round(+v * 100) / 100).replace(".", ",");
  };

  /* ================= CREAR INSTRUMENTOS ================= */
  /* descriptores a partir del propio criterio: «Le cuesta…», «Con ayuda…», «De forma habitual…», «Con autonomía…» */
  const clause = t => { t = String(t || "").replace(/\.$/, ""); let c = t.split(/, (?=[a-záéíóú]+ndo\b)|; /)[0]; /* si es largo, se corta en una coma (nunca a mitad de frase) */ if (c.length > 150) { const i = c.lastIndexOf(", ", 170); if (i > 60) c = c.slice(0, i); } return c.charAt(0).toLowerCase() + c.slice(1); };
  const autoDesc = (brief, t, txt) => {
    const b = txt ? clause(txt) : (brief || "este aspecto").replace(/^./, c => c.toLowerCase());
    if (t === "rubrica" || t === "proyecto") return txt
      ? [`Le cuesta ${b}; necesita ayuda constante y lo consigue en pocas ocasiones.`, `Empieza a ${b} con ayuda y de forma irregular.`, `Consigue ${b} de forma habitual y con progresiva autonomía.`, `Consigue ${b} con autonomía y precisión, y lo transfiere a situaciones nuevas ayudando a los demás.`]
      : [`Todavía no lo consigue: ${b}. Necesita ayuda constante.`, `Lo consigue a veces y con ayuda: ${b}.`, `Lo consigue de forma habitual: ${b}.`, `Lo consigue siempre, con autonomía, y ayuda a los demás: ${b}.`];
    return [];
  };
  const newRow = (t, text, crit, extra) => Object.assign({ id: uid(), text: text || "", crit: crit || "", w: 1, desc: autoDesc(text, t) }, t === "examen" ? { max: 1 } : {}, t === "prueba" ? { unit: "", higher: true, bar: { mode: "general", low: 0, g: linBar(5, 10) } } : {}, extra || {});
  const mkInst = (name, type, curso, rows, extra) => Object.assign({ id: uid(), name, type, levels: kindOf(type) === "lv" ? lvls(type) : [], region: EF.region(), curso: +curso || EF.defCurso(), created: iso(), rows }, extra || {});
  EF.makeRubric = (name, reg, curso, codes, type, extra) => {
    type = type || "rubrica";
    const crit = EF_CURR.criterios(reg, curso);
    const inst = mkInst(name, type, curso, codes.map(code => { const c = crit.find(x => x.id === code) || { brief: code }; return { id: uid(), text: c.brief, crit: code, w: 1, desc: autoDesc(c.brief, type, c.txt) }; }), Object.assign({ region: reg }, extra || {}));
    S().insts.push(inst); EF.save(); return inst;
  };
  /* plantillas: [nombre, tipo, [[ítem, criterio, extra]], opciones] */
  const TPL_PRI = [
    ["Juego limpio y cooperación", "rubrica", [["Respeta normas y reglas", "3.2"], ["Coopera y ayuda a los compañeros", "3.3"], ["Gestiona sus emociones al ganar y perder", "3.1"]]],
    ["Lanzar y recibir", "rubrica", [["Lanza con precisión", "2.3"], ["Recibe y controla el móvil", "2.3"], ["Elige bien a quién pasar", "2.2"], ["Colabora con su equipo", "3.3"]]],
    ["Hábitos de higiene y salud", "cotejo", [["Trae ropa y calzado deportivo", "1.2"], ["Se asea al terminar", "1.2"], ["Se hidrata", "1.2"], ["Participa en el calentamiento", "1.3"]]],
    ["Coreografía en grupo", "rubrica", [["Sigue el ritmo", "4.3"], ["Expresa con el cuerpo", "4.3"], ["Se coordina con el grupo", "3.3"], ["Aporta ideas creativas", "4.3"]]],
    ["¿Cómo he trabajado hoy?", "escala", [["Me he esforzado", "3.1"], ["He respetado las normas", "3.2"], ["He ayudado a alguien", "3.3"], ["He disfrutado moviéndome", "1.1"]]],
    ["Diana del trabajo en equipo", "diana", [["Escucho a los demás", "3.3"], ["Aporto ideas", "2.1"], ["Respeto los turnos", "3.2"], ["Animo a mi equipo", "3.1"], ["Cuido el material", "1.3"], ["Me esfuerzo", "3.1"]]],
    ["Cuaderno de Educación Física", "portfolio", [["Ficha de calentamiento", "1.3"], ["Diario de juegos", "4.1"], ["Reflexión sobre las emociones", "3.1"], ["Mapa de orientación", "5.1"]]],
    ["Pruebas físicas de Primaria", "prueba", [["Salto horizontal", "2.3", { unit: "cm", higher: true, bar: { mode: "general", low: 2, g: linBar(100, 160) } }], ["Velocidad 20 m", "2.3", { unit: "s", higher: false, bar: { mode: "general", low: 2, g: linBar(5.2, 3.8) } }], ["Abdominales en 30 s", "1.1", { unit: "rep.", higher: true, bar: { mode: "general", low: 2, g: linBar(12, 24) } }]]],
    ["Registro de actitud", "anecdotico", [["Participación y esfuerzo", "3.1"], ["Juego limpio y convivencia", "3.2"], ["Cuidado del material y del entorno", "1.3"]]]
  ];
  const TPL_SEC = [
    ["Batería ALPHA-Fitness", "prueba", null, { alpha: true }],
    ["Acrosport: montaje de figuras", "rubrica", [["Ejecuta las figuras con control y seguridad", "2.3"], ["Asume los roles de portor, ágil y ayudante", "3.2"], ["Aplica medidas de seguridad en montajes y desmontajes", "1.3"], ["Crea y representa la composición del grupo", "4.3"]]],
    ["Deportes colectivos: toma de decisiones", "rubrica", [["Elige la mejor opción en ataque (pasar, fijar, finalizar)", "2.2"], ["Ocupa espacios y se desmarca", "2.2"], ["Domina los gestos técnicos básicos", "2.3"], ["Actúa con deportividad y acepta el arbitraje", "3.1"]]],
    ["Coreografía grupal", "rubrica", [["Sigue el ritmo y la estructura musical", "4.3"], ["Expresa con intención y creatividad", "4.3"], ["Se coordina y colabora con el grupo", "3.2"], ["Comparte la composición con el resto", "4.3"]]],
    ["Programa personal de condición física", "proyecto", [["Valora su nivel inicial", "1.1"], ["Plantea objetivos y planifica (FITT)", "1.1"], ["Aplica el programa con regularidad y registra los datos", "1.6"], ["Evalúa los resultados y reajusta", "2.1"]]],
    ["Primeros auxilios: protocolo PAS", "cotejo", [["Protege la escena antes de actuar", "1.4"], ["Avisa al 112 con la información completa", "1.4"], ["Comprueba consciencia y respiración", "1.4"], ["Coloca en posición lateral de seguridad", "1.4"], ["Inicia la RCP con el ritmo correcto", "1.4"]]],
    ["Orientación: carrera por el centro", "rubrica", [["Orienta el mapa e interpreta su leyenda", "5.2"], ["Elige rutas eficaces", "2.2"], ["Aplica normas de seguridad", "5.2"], ["Respeta el entorno", "5.1"]]],
    ["Diana de coevaluación del equipo", "diana", [["Responsabilidad en su rol", "3.2"], ["Escucha y respeto", "3.3"], ["Aportación de ideas", "2.1"], ["Esfuerzo", "3.1"], ["Ayuda a los demás", "3.3"], ["Gestión de las emociones", "3.1"]]],
    ["Cuaderno o portfolio de EF", "portfolio", [["Fichas de calentamiento y sesiones", "1.2"], ["Registro de actividad física semanal", "1.6"], ["Análisis de una noticia deportiva", "4.2"], ["Reflexiones de final de SdA", "2.1"]]],
    ["Examen teórico: salud y condición física", "examen", [["Capacidades físicas básicas", "1.1", { max: 2 }], ["Frecuencia cardiaca y zonas de trabajo", "1.1", { max: 2 }], ["Calentamiento: fases y ejemplos", "1.3", { max: 2 }], ["Hábitos saludables y postura", "1.2", { max: 2 }], ["Primeros auxilios", "1.4", { max: 2 }]]],
    ["Registro anecdótico de actitud", "anecdotico", [["Participación y esfuerzo", "3.1"], ["Deportividad y convivencia", "3.3"], ["Higiene y seguridad", "1.2"]]]
  ];
  const TPL = () => EF.isSec() ? TPL_SEC : TPL_PRI;
  const alphaInst = (curso) => {
    const age = EF.edadCurso(curso) + 1;
    return mkInst("Batería ALPHA-Fitness", "prueba", curso, ALPHA.map(t => ({ id: uid(), text: t.n, crit: t.crit, w: 1, unit: t.u, higher: t.hi, alpha: t.k, bar: alphaBar(t, age) })), { alphaAge: clampAge(age) });
  };

  EF.V.evaluar = function (sub, arg) {
    if (sub === "evaluaciones") return arg[0] ? evaluacion(arg[0]) : evaluaciones();
    if (sub === "registro") return registro();
    if (sub === "pruebas") return pruebas();
    if (sub === "notas") return notasCrit();
    return arg[0] ? instEdit(arg[0]) : instrumentos();
  };

  /* ================= LISTA DE INSTRUMENTOS ================= */
  /* instrumentos creados por una programación: los de sus SdAs */
  const progOf = i => i.progId || (S().sdas.find(a => a.progId && a.instId === i.id) || {}).progId || "";
  function instrumentos() {
    const L = S().insts.slice().reverse(), sel = U.iSel, F = U.iFil || "";
    const shown = L.filter(i => !F || (F === "prog" ? progOf(i) : i.type === F));
    const nProg = L.filter(i => progOf(i)).length, types = [...new Set(L.map(i => i.type))];
    return `<div class="head"><h2>Instrumentos</h2>${L.length ? `<button class="btn" data-act="iSelMode">${sel ? "Listo" : "Seleccionar"}</button>` : ""}<button class="btn pri" data-act="instNew">${I("plus")}Nuevo</button></div>
      ${L.length ? `<div class="chips iv-fil">${[["", `Todos (${L.length})`]].concat(nProg ? [["prog", `De programaciones (${nProg})`]] : [], types.map(t => [t, tName(t)])).map(x => `<button class="chip" data-act="iFil" data-v="${x[0]}" aria-pressed="${F === x[0]}">${h(x[1])}</button>`).join("")}</div>` : ""}
      ${sel ? `<div class="bulk"><span><b>${sel.length}</b> seleccionados</span><button class="btn sm" data-act="iSelAll">Todos los visibles</button><button class="btn sm dan" data-act="iSelDel" ${sel.length ? "" : "disabled"}>${I("trash")}Borrar</button></div>` : ""}
      ${shown.length ? `<div class="iv-grid">${shown.map(i => { const t = T(i.type), n = S().evals.filter(e => e.instId === i.id).length, on = sel && sel.includes(i.id), pg = progOf(i);
        return `<div class="iv-card${on ? " on" : ""}" style="--tc:${t[5]}">${sel ? `<button class="iv-chk" data-act="iSelT" data-id="${i.id}" aria-pressed="${!!on}" aria-label="Seleccionar">${on ? I("check") : ""}</button>` : ""}
          <button class="iv-main" data-act="${sel ? "iSelT" : "go"}" data-id="${i.id}" data-to="evaluar/instrumentos/${i.id}"><span class="iv-ic">${t[4]}</span><span class="iv-tx"><b>${h(i.name)}</b><small>${h(t[1])} · ${i.rows.length} ${i.type === "examen" ? "partes" : i.type === "prueba" ? "pruebas" : "ítems"} · ${EF.cursoTxt(i.curso)}${n ? ` · ${n} evaluaciones` : ""}${pg ? " · programación" : ""}</small></span></button>
          ${sel ? "" : `<div class="iv-acts"><button class="ibtn" data-act="evNewFor" data-id="${i.id}" aria-label="Evaluar">${I("evaluar")}</button><button class="ibtn" data-act="instPdf" data-id="${i.id}" aria-label="PDF">${I("down")}</button><button class="ibtn" data-act="instMenu" data-id="${i.id}" aria-label="Más opciones de ${h(i.name)}">${I("mas")}</button></div>`}</div>`; }).join("")}</div>`
        : L.length ? `<p class="mut sm">No hay instrumentos de este tipo.</p>` : `<div class="panel">${EF.empty("evaluar", "Aún no tienes instrumentos. Elige un tipo y créalo desde los criterios de tu comunidad, desde una plantilla o en blanco.", `<button class="btn pri" data-act="instNew">Crear instrumento</button>`)}</div>`}`;
  }
  A.iFil = d => { U.iFil = d.v; EF.rerender(); };
  A.iSelMode = () => { U.iSel = U.iSel ? null : []; EF.rerender(); };
  A.iSelT = d => { if (!U.iSel) return; U.iSel = U.iSel.includes(d.id) ? U.iSel.filter(x => x !== d.id) : U.iSel.concat(d.id); EF.rerender(); };
  A.iSelAll = () => { const F = U.iFil || ""; U.iSel = S().insts.filter(i => !F || (F === "prog" ? progOf(i) : i.type === F)).map(i => i.id); EF.rerender(); };
  const delInsts = ids => {
    const n = S().evals.filter(e => ids.includes(e.instId)).length;
    EF.confirm(ids.length > 1 ? `Borrar ${ids.length} instrumentos` : "Borrar instrumento", (n ? `También se borrarán ${n} evaluaciones hechas con ${ids.length > 1 ? "ellos" : "él"}. ` : "") + "No se puede deshacer.", "Borrar", () => {
      S().insts = S().insts.filter(x => !ids.includes(x.id)); S().evals = S().evals.filter(e => !ids.includes(e.instId));
      S().sdas.forEach(a => { if (ids.includes(a.instId)) a.instId = ""; });
      U.iSel = null; EF.save(); EF.toast(ids.length > 1 ? `${ids.length} instrumentos borrados` : "Instrumento borrado"); EF.go("evaluar/instrumentos");
    }, true);
  };
  A.iSelDel = () => { if (U.iSel && U.iSel.length) delInsts(U.iSel.slice()); };
  A.instDelId = d => { EF.closeSheet(); delInsts([d.id]); };
  A.instMenu = d => { const i = EF.inst(d.id); if (!i) return; EF.sheet(i.name, `<ul class="list menu-list"><li class="tap" data-act="instOpen" data-id="${i.id}">${I("edit")}<div class="grow">Editar</div></li><li class="tap" data-act="evNewFor" data-id="${i.id}">${I("evaluar")}<div class="grow">Evaluar a una clase</div></li><li class="tap" data-act="instPdf" data-id="${i.id}">${I("down")}<div class="grow">Descargar PDF</div></li><li class="tap" data-act="instDelId" data-id="${i.id}" style="color:var(--rojo)">${I("trash")}<div class="grow">Borrar</div></li></ul>`); };
  A.instOpen = d => { EF.closeSheet(); EF.go("evaluar/instrumentos/" + d.id); };

  /* ================= ASISTENTE PARA CREAR ================= */
  A.instNew = () => { const c = EF.activeClass(); U.newInst = { type: "", mode: "crit", curso: c ? c.curso : EF.defCurso(), codes: [], name: "" }; instNewSheet(); };
  function instNewSheet() {
    const n = U.newInst, reg = EF.region();
    let body = n.type ? `<div class="it-sel" style="--tc:${T(n.type)[5]}"><span class="it-ic">${T(n.type)[4]}</span><div class="grow"><b>${T(n.type)[1]}</b><small>${T(n.type)[2]}</small></div><button class="btn sm" data-act="inType" data-v="">Cambiar</button></div>`
      : `<p class="sm mut" style="margin-top:0">1. Elige qué tipo de instrumento necesitas.</p><div class="it-grid">${TYPES.map(t => `<button class="it-opt" style="--tc:${t[5]}" data-act="inType" data-v="${t[0]}" aria-pressed="false"><span class="it-ic">${t[4]}</span><b>${t[1]}</b><small>${t[2]}</small></button>`).join("")}</div>`;
    const tpls = TPL().map((t, i) => [t, i]).filter(x => x[0][1] === n.type);
    if (n.type) {
      const kind = kindOf(n.type), modes = [["crit", "Desde criterios"]].concat(tpls.length ? [["tpl", `Plantillas (${tpls.length})`]] : [], [["blank", "En blanco"]]);
      if (!modes.some(m => m[0] === n.mode)) n.mode = modes[0][0];
      body += `<p class="sm mut" style="margin:14px 0 6px">2. ¿Cómo quieres empezar?</p><div class="seg" style="margin-bottom:12px">${modes.map(x => `<button data-act="inMode" data-v="${x[0]}" aria-pressed="${n.mode === x[0]}">${x[1]}</button>`).join("")}</div>`;
      if (n.mode === "tpl") body += `<ul class="list">${tpls.map(([t, i]) => `<li class="tap" data-act="inTpl" data-i="${i}"><span class="it-ic sm">${T(t[1])[4]}</span><div class="grow"><div class="t">${h(t[0])}</div><div class="s">${t[3] && t[3].alpha ? "Prensión manual, salto de longitud, Course Navette y 4×10 m con baremos por edad y sexo" : t[2].map(r => r[0]).join(" · ")}</div></div>${I("plus")}</li>`).join("")}</ul>`;
      else {
        body += `<label class="f"><span>Nombre</span><input class="in" id="in-n" placeholder="Ej.: ${h(tName(n.type))} de la SdA" value="${h(n.name || "")}"></label>
          <label class="f"><span>Curso</span><select class="in" data-ch="inCurso">${EF.cursoOpts(n.curso)}</select></label>`;
        if (n.mode === "crit") {
          const crit = EF_CURR.criterios(reg, n.curso);
          body += `<label class="f"><span>Criterios que quieres evaluar (${h(EF_CURR.REG[reg].nombre)})</span></label>
            <div class="row" style="margin:-4px 0 8px"><button class="btn sm" data-act="inAll">Marcar todos</button>${EF_CURR.COMPS.map(c => `<button class="btn sm" data-act="inComp" data-v="${c.n}">CE${c.n}</button>`).join("")}</div>
            <ul class="list">${crit.map(c => `<li><label class="check" style="align-items:flex-start"><input type="checkbox" data-ch="inCode" data-v="${c.id}" ${n.codes.includes(c.id) ? "checked" : ""}><span><span class="code">${c.id}</span> <b>${h(c.brief)}</b><br><span class="xs mut">${h(c.txt)}</span></span></label></li>`).join("")}</ul>`;
        } else if (kind === "num" || kind === "notes") body += `<p class="xs mut">Después podrás añadir ${n.type === "examen" ? "las preguntas y su puntuación" : n.type === "prueba" ? "las pruebas, su unidad y el baremo" : "las conductas que vas a observar"}.</p>`;
      }
    }
    EF.sheet("Nuevo instrumento", body, n.type && n.mode !== "tpl" ? [{ label: "Cancelar", act: "closeSheet" }, { label: "Crear", act: "inCreate", cls: "pri" }] : [{ label: "Cancelar", act: "closeSheet" }]);
  }
  const inKeep = () => { const e = document.getElementById("in-n"); if (e) U.newInst.name = e.value; };
  A.inType = d => { inKeep(); U.newInst.type = d.v; instNewSheet(); };
  A.inMode = d => { inKeep(); U.newInst.mode = d.v; instNewSheet(); };
  A.inCurso = (d, el) => { inKeep(); U.newInst.curso = +el.value; U.newInst.codes = []; instNewSheet(); };
  A.inCode = (d, el) => { const n = U.newInst; n.codes = el.checked ? n.codes.concat(d.v) : n.codes.filter(x => x !== d.v); };
  A.inAll = () => { inKeep(); U.newInst.codes = EF_CURR.criterios(EF.region(), U.newInst.curso).map(c => c.id); instNewSheet(); };
  A.inComp = d => { inKeep(); const n = U.newInst; n.codes = [...new Set(n.codes.concat(EF_CURR.criterios(EF.region(), n.curso).filter(c => c.comp === +d.v).map(c => c.id)))]; instNewSheet(); };
  A.inTpl = d => {
    const t = TPL()[+d.i], n = U.newInst;
    const inst = t[3] && t[3].alpha ? alphaInst(n.curso) : mkInst(t[0], t[1], n.curso, t[2].map(r => newRow(t[1], r[0], r[1], r[2])));
    S().insts.push(inst); EF.save(); EF.closeSheet(); EF.go("evaluar/instrumentos/" + inst.id); EF.toast("Instrumento creado: puedes editarlo todo");
  };
  A.inCreate = () => {
    inKeep(); const n = U.newInst, t = n.type;
    const name = (n.name || "").trim() || `${tName(t)} · ${EF.cursoTxt(n.curso)}`;
    let inst;
    if (n.mode === "crit") {
      if (!n.codes.length) { EF.toast("Marca al menos un criterio"); return; }
      const crit = EF_CURR.criterios(EF.region(), n.curso);
      inst = mkInst(name, t, n.curso, n.codes.map(code => { const c = crit.find(x => x.id === code) || { brief: code }; return newRow(t, c.brief, code, { desc: autoDesc(c.brief, t, c.txt) }); }));
    } else inst = mkInst(name, t, n.curso, [newRow(t, t === "examen" ? "Pregunta 1" : t === "prueba" ? "Prueba 1" : "Primer aspecto a valorar", "")]);
    S().insts.push(inst); EF.save(); EF.closeSheet(); EF.go("evaluar/instrumentos/" + inst.id);
  };

  /* ================= EDITAR UN INSTRUMENTO ================= */
  function instEdit(id) {
    const i = EF.inst(id); if (!i) return EF.empty("evaluar", "Este instrumento ya no existe.");
    U.instId = id;
    const crit = EF_CURR.criterios(i.region || EF.region(), i.curso || EF.defCurso()), t = T(i.type), kind = kindOf(i.type);
    const used = S().evals.filter(e => e.instId === i.id).length;
    const critSel = (r, k) => `<select class="in" data-ch="rowSet" data-k="${k}" data-f="crit" aria-label="Criterio vinculado"><option value="">Sin criterio</option>${crit.map(c => `<option value="${c.id}" ${c.id === r.crit ? "selected" : ""}>${c.id} · ${h(c.brief)}</option>`).join("")}</select>`;
    const wIn = (r, k) => `<label class="row nw"><span class="sm mut">Peso</span><input class="in" style="width:70px" type="number" min="0" step="0.5" value="${r.w}" data-ch="rowSet" data-k="${k}" data-f="w"></label>`;
    let rows = "";
    if (i.type === "prueba") rows = i.rows.map((r, k) => { const b = r.bar || { mode: "general", g: [] };
      const tbl = (L, g) => `<div class="bar-t"><div class="bar-h">${g ? `<b>${g === "M" ? "Chicos" : "Chicas"}</b>` : ""}<span>Marca ${r.higher ? "≥" : "≤"}</span><span>Nota</span></div>${(L || []).map((x, j) => `<div class="bar-r"><input class="in" type="number" step="any" value="${x[0]}" data-ch="barSet" data-k="${k}" data-g="${g || "g"}" data-j="${j}" data-f="0"><input class="in" type="number" step="0.5" value="${x[1]}" data-ch="barSet" data-k="${k}" data-g="${g || "g"}" data-j="${j}" data-f="1"><button class="ibtn" data-act="barDel" data-k="${k}" data-g="${g || "g"}" data-j="${j}" aria-label="Quitar">${I("x")}</button></div>`).join("")}<button class="btn sm" data-act="barAdd" data-k="${k}" data-g="${g || "g"}">${I("plus")}Fila</button></div>`;
      return `<div class="crit-row"><div class="row nw"><input class="in grow" value="${h(r.text)}" data-ch="rowSet" data-k="${k}" data-f="text" aria-label="Prueba"><button class="ibtn" data-act="rowDel" data-k="${k}" aria-label="Borrar">${I("trash")}</button></div>
        <div class="grid3" style="margin-top:6px"><input class="in" value="${h(r.unit || "")}" placeholder="Unidad" data-ch="rowSet" data-k="${k}" data-f="unit"><select class="in" data-ch="rowSet" data-k="${k}" data-f="higher"><option value="1" ${r.higher !== false ? "selected" : ""}>Mejor si es más alto</option><option value="0" ${r.higher === false ? "selected" : ""}>Mejor si es más bajo</option></select>${wIn(r, k)}</div>
        <div style="margin-top:6px">${critSel(r, k)}</div>
        <details class="bar-box" ${U.barOpen === r.id ? "open" : ""}><summary data-act="barOpen" data-id="${r.id}"><b>Baremo</b> · ${b.alpha ? `ALPHA-Fitness, ${b.age} años, por sexo` : b.mode === "sexo" ? "por sexo" : "general"} · por debajo: ${String(b.low != null ? b.low : 0).replace(".", ",")}</summary>
          <div class="row" style="margin:8px 0">${EF.chipsHtml([["general", "General"], ["sexo", "Por sexo"]], b.mode || "general", "barMode", `data-k="${k}"`)}</div>
          <div class="row nw" style="margin-bottom:8px"><span class="sm">Nota si no llega al baremo</span><input class="in" style="width:80px" type="number" step="0.5" value="${b.low != null ? b.low : 0}" data-ch="barLow" data-k="${k}"></div>
          ${b.mode === "sexo" ? `<div class="grid2">${tbl(b.M, "M")}${tbl(b.F, "F")}</div>` : tbl(b.g, "")}
          <div class="row" style="margin-top:8px"><button class="btn sm" data-act="barLin" data-k="${k}">Generar baremo lineal</button>${r.alpha ? `<button class="btn sm" data-act="barAlpha" data-k="${k}">Restaurar ALPHA por edad</button>` : ""}</div></details></div>`; }).join("");
    else if (i.type === "examen") rows = i.rows.map((r, k) => `<div class="crit-row"><div class="row nw"><span class="ex-n">${k + 1}</span><input class="in grow" value="${h(r.text)}" data-ch="rowSet" data-k="${k}" data-f="text" aria-label="Pregunta"><label class="row nw"><span class="sm mut">Puntos</span><input class="in" style="width:70px" type="number" min="0" step="0.25" value="${r.max || 1}" data-ch="rowSet" data-k="${k}" data-f="max"></label><button class="ibtn" data-act="rowDel" data-k="${k}" aria-label="Borrar">${I("trash")}</button></div><div style="margin-top:6px">${critSel(r, k)}</div></div>`).join("")
      + `<p class="sm" style="margin:8px 0 0">Total: <b>${String(i.rows.reduce((s, r) => s + (+r.max || 1), 0)).replace(".", ",")} puntos</b> · la nota se pasa a 10.</p>`;
    else rows = i.rows.map((r, k) => `<div class="crit-row"><div class="row nw"><input class="in grow" value="${h(r.text)}" data-ch="rowSet" data-k="${k}" data-f="text" aria-label="Texto del ítem"><button class="ibtn" data-act="rowUp" data-k="${k}" aria-label="Subir" ${k ? "" : "disabled"}>${I("up")}</button><button class="ibtn" data-act="rowDel" data-k="${k}" aria-label="Borrar">${I("trash")}</button></div>
        <div class="grid2" style="margin-top:6px">${critSel(r, k)}${wIn(r, k)}</div>
        ${i.type === "rubrica" || i.type === "proyecto" ? i.levels.map((l, j) => `<label class="f" style="margin:6px 0 0"><span><span class="dot" style="--dc:${l.c}"></span> ${h(l.n)}</span><textarea class="in" rows="2" data-ch="rowDesc" data-k="${k}" data-j="${j}">${h((r.desc || [])[j] || "")}</textarea></label>`).join("") : ""}</div>`).join("");
    return `<div class="head"><button class="ibtn" data-act="go" data-to="evaluar/instrumentos" aria-label="Volver">${I("left")}</button><span class="it-ic sm" style="--tc:${t[5]}">${t[4]}</span><h2 class="grow">${h(i.name)}</h2></div>
      <div class="row" style="margin-bottom:14px"><button class="btn pri" data-act="evNewFor" data-id="${i.id}">${I("evaluar")}Evaluar a una clase</button><button class="btn" data-act="instPdf" data-id="${i.id}">${I("down")}PDF</button>${kind === "lv" ? `<button class="btn" data-act="xlsBlank">${I("down")}Plantilla Excel</button>` : ""}<button class="btn" data-act="instDup">${I("copy")}Duplicar</button></div>
      <div class="panel"><label class="f"><span>Nombre</span><input class="in" value="${h(i.name)}" data-ch="instSet" data-k="name"></label>
      <div class="grid2"><label class="f"><span>Tipo</span><select class="in" data-ch="instType">${TYPES.map(x => `<option value="${x[0]}" ${x[0] === i.type ? "selected" : ""}>${x[1]}</option>`).join("")}</select></label>
      <label class="f"><span>Curso de referencia</span><select class="in" data-ch="instCurso">${EF.cursoOpts(i.curso)}</select></label></div>
      <label class="f"><span>Indicaciones para el alumnado (opcional, salen en el PDF)</span><textarea class="in" rows="2" data-ch="instSet" data-k="instr" placeholder="Ej.: Colorea la diana de 1 a 4 en cada eje">${h(i.instr || "")}</textarea></label></div>
      ${kind === "lv" ? `<div class="panel"><div class="head"><h3>Niveles y valor</h3>${i.levels.length < 6 && i.type !== "cotejo" ? `<button class="btn sm" data-act="lvAdd">${I("plus")}Nivel</button>` : ""}</div>
      <p class="xs mut">La nota de cada alumno es la media ponderada del valor de los niveles obtenidos (sobre 10).</p>
      ${i.levels.map((l, k) => `<div class="row nw" style="margin-bottom:8px"><input type="color" class="lv-col" value="${l.c}" data-ch="lvSet" data-k="${k}" data-f="c" aria-label="Color"><input class="in grow" value="${h(l.n)}" data-ch="lvSet" data-k="${k}" data-f="n" aria-label="Nombre del nivel"><input class="in" style="width:84px" type="number" step="0.5" value="${l.v}" data-ch="lvSet" data-k="${k}" data-f="v" aria-label="Valor">${i.levels.length > 2 ? `<button class="ibtn" data-act="lvDel" data-k="${k}" aria-label="Quitar nivel">${I("x")}</button>` : ""}</div>`).join("")}</div>` : ""}
      ${kind === "notes" ? `<div class="panel"><h3>Cómo se calcula la nota</h3><div class="grid2"><label class="f"><span>Nota de partida</span><input class="in" type="number" step="0.5" value="${i.base != null ? i.base : 5}" data-ch="instNum" data-k="base"></label><label class="f"><span>Cada positiva suma / negativa resta</span><input class="in" type="number" step="0.25" value="${i.step != null ? i.step : 1}" data-ch="instNum" data-k="step"></label></div><p class="xs mut">Ejemplo: con 5 de partida y 1 por anotación, 3 positivas y 1 negativa dan un 7.</p></div>` : ""}
      ${i.type === "prueba" && i.rows.some(r => r.alpha) ? `<div class="panel"><h3>Baremo ALPHA-Fitness</h3><label class="f"><span>Edad de referencia del grupo</span><select class="in" data-ch="alphaAge">${[13, 14, 15, 16, 17].map(a => `<option ${a === +i.alphaAge ? "selected" : ""}>${a}</option>`).join("")}</select></label><p class="xs mut">Niveles muy bajo, bajo, medio, alto y muy alto según la edad y el sexo (valores de referencia de la batería ALPHA-Fitness; para 12 años se usa el baremo de 13). Notas por nivel: ${ALPHA_NOTA.map((n, j) => `${ALPHA_LV[j].toLowerCase()} ${String(n).replace(".", ",")}`).join(", ")}. Puedes cambiar cualquier valor en el baremo de cada prueba.</p></div>` : ""}
      <div class="panel"><div class="head"><h3>${{ rubrica: "Criterios de la rúbrica", diana: "Ejes de la diana", portfolio: "Entregas", proyecto: "Fases y aspectos", examen: "Preguntas o partes", prueba: "Pruebas", anecdotico: "Conductas que se observan" }[i.type] || "Ítems"}</h3><button class="btn sm" data-act="rowAdd">${I("plus")}Añadir</button></div>
      ${i.type === "diana" ? `<div class="dn-prev">${dianaSvg(i.rows.map(r => r.text), null, i.levels.length, 260)}</div>` : ""}${rows}</div>
      ${used ? `<p class="xs mut">Usado en ${used} evaluaciones.</p>` : ""}
      <button class="btn dan" data-act="instDel">${I("trash")}Borrar instrumento</button>`;
  }
  const curI = () => EF.inst(U.instId);
  A.instSet = (d, el) => { curI()[d.k] = el.value; EF.save(); };
  A.instNum = (d, el) => { curI()[d.k] = +el.value; EF.save(); };
  A.instCurso = (d, el) => { curI().curso = +el.value; EF.save(); EF.rerender(); };
  A.instType = (d, el) => {
    const i = curI(), to = el.value;
    if (S().evals.some(e => e.instId === i.id) && kindOf(to) !== kindOf(i.type)) { EF.toast("Ya hay evaluaciones con este instrumento: duplícalo para cambiar a ese tipo"); el.value = i.type; return; }
    i.type = to; if (kindOf(to) === "lv") i.levels = lvls(to);
    i.rows.forEach(r => { if (to === "examen" && r.max == null) r.max = 1; if (to === "prueba" && !r.bar) Object.assign(r, { unit: "", higher: true, bar: { mode: "general", low: 0, g: linBar(5, 10) } }); });
    EF.save(); EF.rerender();
  };
  A.lvSet = (d, el) => { curI().levels[+d.k][d.f] = d.f === "v" ? +el.value : el.value; EF.save(); if (d.f === "c") EF.rerender(); };
  A.lvAdd = () => { const i = curI(); i.levels.push({ n: "Nivel " + (i.levels.length + 1), v: 10, c: "#0E5A8A" }); EF.save(); EF.rerender(); };
  A.lvDel = d => { const i = curI(); if (S().evals.some(e => e.instId === i.id)) { EF.toast("No se pueden quitar niveles de un instrumento ya usado"); return; } i.levels.splice(+d.k, 1); i.rows.forEach(r => r.desc && r.desc.splice(+d.k, 1)); EF.save(); EF.rerender(); };
  A.rowSet = (d, el) => {
    const r = curI().rows[+d.k];
    r[d.f] = d.f === "w" || d.f === "max" ? +el.value : d.f === "higher" ? el.value === "1" : el.value;
    if (d.f === "crit" && el.value && (!r.text || /^(Primer aspecto a valorar|Pregunta \d+|Prueba \d+)$/.test(r.text))) { r.text = EF_CURR.BRIEF[el.value] || r.text; EF.rerender(); }
    if (d.f === "max" || d.f === "higher") EF.rerender();
    EF.save();
  };
  A.rowDesc = (d, el) => { const r = curI().rows[+d.k]; r.desc = r.desc || []; r.desc[+d.j] = el.value; EF.save(); };
  A.rowAdd = () => { const i = curI(); i.rows.push(newRow(i.type, i.type === "examen" ? "Pregunta " + (i.rows.length + 1) : i.type === "prueba" ? "Prueba " + (i.rows.length + 1) : "", "")); EF.save(); EF.rerender(); };
  A.rowDel = d => { const i = curI(); if (i.rows.length < 2) { EF.toast("El instrumento necesita al menos un ítem"); return; } const id = i.id, r = i.rows[+d.k]; i.rows.splice(+d.k, 1); EF.save(); EF.rerender(); EF.toastUndo("Ítem borrado", () => { const j = EF.inst(id); if (j && !j.rows.includes(r)) j.rows.splice(Math.min(+d.k, j.rows.length), 0, r); }); };
  A.rowUp = d => { const L = curI().rows, k = +d.k; if (k > 0) { [L[k - 1], L[k]] = [L[k], L[k - 1]]; EF.save(); EF.rerender(); } };
  /* baremos */
  const barOf = d => { const r = curI().rows[+d.k]; r.bar = r.bar || { mode: "general", low: 0, g: [] }; return r; };
  A.barOpen = d => { U.barOpen = U.barOpen === d.id ? "" : d.id; };
  A.barMode = (d, el) => { const r = barOf({ k: el.dataset.k || d.k }); const b = r.bar; b.mode = d.v; if (d.v === "sexo") { b.M = b.M || (b.g || []).map(x => x.slice()); b.F = b.F || (b.g || []).map(x => x.slice()); } else b.g = b.g || (b.M || []).map(x => x.slice()); U.barOpen = r.id; EF.save(); EF.rerender(); };
  A.barSet = (d, el) => { const b = barOf(d).bar, L = b[d.g] = b[d.g] || []; L[+d.j][+d.f] = +String(el.value).replace(",", "."); delete b.alpha; EF.save(); };
  A.barAdd = d => { const r = barOf(d), L = r.bar[d.g] = r.bar[d.g] || []; L.push([L.length ? L[L.length - 1][0] : 0, L.length ? Math.min(10, L[L.length - 1][1] + 1) : 5]); U.barOpen = r.id; EF.save(); EF.rerender(); };
  A.barDel = d => { const r = barOf(d); r.bar[d.g].splice(+d.j, 1); U.barOpen = r.id; EF.save(); EF.rerender(); };
  A.barLow = (d, el) => { barOf(d).bar.low = +el.value; EF.save(); };
  A.barLin = d => { const r = barOf(d); U.barOpen = r.id;
    EF.sheet("Baremo lineal", `<p class="sm mut">Indica la marca que equivale a un 5 y la que equivale a un 10. Se crean las notas intermedias (y las de 1 a 4) de forma proporcional.</p><div class="grid2"><label class="f"><span>Marca para el 5 (${h(r.unit || "")})</span><input class="in" id="bl-5" type="number" step="any"></label><label class="f"><span>Marca para el 10</span><input class="in" id="bl-10" type="number" step="any"></label></div>${r.bar.mode === "sexo" ? `<label class="f"><span>Aplicar a</span><select class="in" id="bl-g"><option value="M">Chicos</option><option value="F">Chicas</option></select></label>` : ""}`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Crear baremo", act: "barLinOk", cls: "pri" }]); U.barK = +d.k; };
  A.barLinOk = () => { const r = curI().rows[U.barK], a = num(EF.fieldVal("bl-5")), b = num(EF.fieldVal("bl-10")); if (a == null || b == null || a === b) { EF.toast("Escribe dos marcas distintas"); return; }
    r.higher = b > a; const L = linBar(a, b); if (r.bar.mode === "sexo") r.bar[EF.fieldVal("bl-g") || "M"] = L; else r.bar.g = L; delete r.bar.alpha; EF.save(); EF.closeSheet(); EF.rerender(); };
  A.barAlpha = d => { const i = curI(), r = i.rows[+d.k], t = ALPHA.find(x => x.k === r.alpha); if (t) { r.bar = alphaBar(t, i.alphaAge); r.higher = t.hi; EF.save(); EF.rerender(); } };
  A.alphaAge = (d, el) => { const i = curI(); i.alphaAge = +el.value; i.rows.forEach(r => { const t = ALPHA.find(x => x.k === r.alpha); if (t) r.bar = alphaBar(t, i.alphaAge); }); EF.save(); EF.rerender(); EF.toast("Baremos actualizados a " + i.alphaAge + " años"); };
  A.instDup = () => { const i = JSON.parse(JSON.stringify(curI())); i.id = uid(); i.name += " (copia)"; delete i.progId; i.rows.forEach(r => r.id = uid()); S().insts.push(i); EF.save(); EF.go("evaluar/instrumentos/" + i.id); };
  A.instDel = () => delInsts([curI().id]);
  A.xlsBlank = () => {
    EF.sheet("Plantilla Excel", `<p class="sm mut">Descarga una hoja lista para rellenar en el ordenador: desplegables con los niveles en cada casilla y la nota calculada con fórmulas.</p><label class="f"><span>Con la lista de</span><select class="in" id="xb-c"><option value="">Sin alumnado (30 filas vacías)</option>${S().classes.map(c => `<option value="${c.id}">${h(c.name)}</option>`).join("")}</select></label>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Descargar", act: "xlsBlankOk", cls: "pri" }]);
  };
  A.xlsBlankOk = () => { const c = EF.cls(EF.fieldVal("xb-c")); EF.closeSheet(); EF.xlsTemplate(curI(), c); };

  /* ================= DIANA (SVG) ================= */
  function dianaSvg(labels, vals, nLv, size, colors) {
    const n = Math.max(3, labels.length), W = size, cx = W / 2, cy = W / 2, R = W * 0.33, out = [];
    const pt = (k, f) => { const a = -Math.PI / 2 + k * 2 * Math.PI / n; return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f]; };
    for (let j = nLv; j >= 1; j--) out.push(`<circle cx="${cx}" cy="${cy}" r="${R * j / nLv}" fill="${["#FBEDEA", "#FDF4E3", "#EEF6E8", "#E6F2EC", "#E7EFF8", "#F1ECF7"][(j - 1) % 6]}" stroke="#9AA7A0" stroke-width="1"/>`);
    for (let k = 0; k < n; k++) { const [x, y] = pt(k, 1); out.push(`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#9AA7A0" stroke-width="1"/>`); }
    for (let j = 1; j <= nLv; j++) out.push(`<text x="${cx + 3}" y="${cy - R * j / nLv + 11}" font-size="${W * 0.035}" fill="#6B7A73">${j}</text>`);
    labels.forEach((l, k) => { const [x, y] = pt(k, 1.17), anchor = Math.abs(x - cx) < 4 ? "middle" : x > cx ? "start" : "end"; const words = String(l).split(" "), lines = []; let cur = ""; words.forEach(w => { if ((cur + " " + w).trim().length > 18) { lines.push(cur.trim()); cur = w; } else cur += " " + w; }); lines.push(cur.trim());
      out.push(`<text x="${x}" y="${y - (lines.length - 1) * W * 0.022}" text-anchor="${anchor}" font-size="${W * 0.04}" font-weight="600" fill="#18322A">${lines.map((t, i) => `<tspan x="${x}" dy="${i ? W * 0.045 : 0}">${h(t)}</tspan>`).join("")}</text>`); });
    (vals || []).forEach((set, si) => { if (!set) return; const P = labels.map((_, k) => set[k] != null ? pt(k, (set[k] + 1) / nLv) : [cx, cy]); const col = (colors || ["#1E7A4F", "#2457A6", "#C23B2E"])[si];
      out.push(`<polygon points="${P.map(p => p.join(",")).join(" ")}" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="2.5"/>`); P.forEach(p => out.push(`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${col}"/>`)); });
    const m = W * 0.2;
    return `<svg viewBox="${-m} 0 ${W + 2 * m} ${W}" width="${W + 2 * m}" height="${W}" xmlns="http://www.w3.org/2000/svg" font-family="Barlow, Arial, sans-serif">${out.join("")}</svg>`;
  }
  EF.dianaSvg = dianaSvg;

  /* ================= EVALUACIONES ================= */
  function evaluaciones() {
    const L = S().evals.slice().sort((a, b) => b.date.localeCompare(a.date)), sel = U.eSel;
    return `<div class="head"><h2>Evaluaciones</h2>${L.length ? `<button class="btn" data-act="eSelMode">${sel ? "Listo" : "Seleccionar"}</button>` : ""}<button class="btn pri" data-act="evNewFor">${I("plus")}Nueva</button></div>
      ${sel ? `<div class="bulk"><span><b>${sel.length}</b> seleccionadas</span><button class="btn sm" data-act="eSelAll">Todas</button><button class="btn sm dan" data-act="eSelDel" ${sel.length ? "" : "disabled"}>${I("trash")}Borrar</button></div>` : ""}
      ${L.length ? `<div class="panel"><ul class="list">${L.map(e => { const c = EF.cls(e.classId), i = EF.inst(e.instId), on = sel && sel.includes(e.id); const n = c && i ? c.students.filter(s => EF.gradeOf(e, s.id) != null).length : 0;
        return `<li class="${sel ? "tap" : ""}${on ? " sel-on" : ""}">${sel ? `<button class="iv-chk" data-act="eSelT" data-id="${e.id}" aria-pressed="${!!on}" aria-label="Seleccionar">${on ? I("check") : ""}</button>` : `<span class="it-ic sm">${i ? T(i.type)[4] : "?"}</span>`}
          <div class="grow tap" data-act="${sel ? "eSelT" : "go"}" data-id="${e.id}" data-to="evaluar/evaluaciones/${e.id}"><div class="t">${h(e.title)}</div><div class="s">${c ? h(c.name) : "?"} · ${fmtCorto(e.date)} · ${i ? h(i.name) : "instrumento borrado"} · ${n}/${c ? c.students.length : 0} evaluados</div></div>
          ${sel ? "" : `<button class="ibtn" data-act="evPdfId" data-id="${e.id}" aria-label="PDF">${I("down")}</button><button class="ibtn dan" data-act="evDelId" data-id="${e.id}" aria-label="Borrar">${I("trash")}</button>`}</li>`; }).join("")}</ul></div>`
        : `<div class="panel">${EF.empty("evaluar", "Elige un instrumento y una clase para empezar a evaluar en el patio.", `<button class="btn pri" data-act="evNewFor">Nueva evaluación</button>`)}</div>`}`;
  }
  A.eSelMode = () => { U.eSel = U.eSel ? null : []; EF.rerender(); };
  A.eSelT = d => { if (!U.eSel) return; U.eSel = U.eSel.includes(d.id) ? U.eSel.filter(x => x !== d.id) : U.eSel.concat(d.id); EF.rerender(); };
  A.eSelAll = () => { U.eSel = S().evals.map(e => e.id); EF.rerender(); };
  const delEvals = ids => EF.confirm(ids.length > 1 ? `Borrar ${ids.length} evaluaciones` : "Borrar evaluación", "Se borrarán todas sus notas. No se puede deshacer.", "Borrar", () => { S().evals = S().evals.filter(x => !ids.includes(x.id)); U.eSel = null; EF.save(); EF.toast(ids.length > 1 ? `${ids.length} evaluaciones borradas` : "Evaluación borrada"); EF.go("evaluar/evaluaciones"); }, true);
  A.eSelDel = () => { if (U.eSel && U.eSel.length) delEvals(U.eSel.slice()); };
  A.evDelId = d => delEvals([d.id]);
  A.evNewFor = d => {
    if (!S().classes.length) { EF.toast("Primero crea una clase"); return; }
    if (!S().insts.length) { EF.toast("Primero crea un instrumento"); EF.go("evaluar/instrumentos"); return; }
    const inst = EF.inst(d.id) || S().insts[S().insts.length - 1], c = EF.activeClass();
    EF.sheet("Nueva evaluación", `<label class="f"><span>Instrumento</span><select class="in" id="en-i">${S().insts.map(i => `<option value="${i.id}" ${i.id === inst.id ? "selected" : ""}>${T(i.type)[4]} ${h(i.name)}</option>`).join("")}</select></label>
      <label class="f"><span>Clase</span>${EF.classSelect("noop", c.id, 'id="en-c"')}</label>
      <label class="f"><span>Título</span><input class="in" id="en-t" value="${h(inst.name)}"></label>
      <div class="grid2"><label class="f"><span>Fecha</span><input class="in" type="date" id="en-d" value="${iso()}"></label>
      <label class="f"><span>SdA (opcional)</span><select class="in" id="en-s"><option value="">Ninguna</option>${S().sdas.map(a => `<option value="${a.id}" ${a.id === d.sda ? "selected" : ""}>${h(a.title)}</option>`).join("")}</select></label></div>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Empezar", act: "evCreate", cls: "pri" }]);
  };
  A.evCreate = () => {
    const e = { id: uid(), instId: EF.fieldVal("en-i"), classId: EF.fieldVal("en-c"), title: EF.fieldVal("en-t").trim() || "Evaluación", date: EF.fieldVal("en-d") || iso(), sdaId: EF.fieldVal("en-s"), scores: {}, self: {}, notes: {}, anec: {} };
    S().evals.push(e); U.classId = e.classId; U.evMode = "alumno"; U.evStu = 0; EF.save(); EF.closeSheet(); EF.go("evaluar/evaluaciones/" + e.id);
  };

  /* --- casillas de un ítem para un alumno, según el tipo de instrumento --- */
  function rowInput(e, i, r, s, compact) {
    const k = kindOf(i.type), sc = (e.scores[s.id] = e.scores[s.id] || {});
    if (k === "lv") { const li = sc[r.id]; return `<div class="lvls" style="--n:${i.levels.length}${compact ? "" : ";margin-top:8px"}">${i.levels.map((l, j) => `<button class="lvl" style="--lc:${l.c === "#4F8A2B" ? "#467D26" : l.c};--lt:${EF.textOn(l.c)}${compact ? ";min-height:40px;padding:4px 2px" : ""}" data-act="evSet" data-s="${s.id}" data-r="${r.id}" data-k="${j}" aria-pressed="${li === j}" ${compact ? `aria-label="${h(l.n)}" title="${h(l.n)}"` : ""}>${h(compact && l.n.length > 9 ? l.n.slice(0, 8) + "." : l.n)}${compact ? "" : `<small>${String(l.v).replace(".", ",")}</small>`}</button>`).join("")}</div>`; }
    if (k === "num") {
      const v = sc[r.id], g = EF.rowGrade(e, i, r, s.id);
      const lvTxt = r.alpha && num(v) != null ? (() => { const L = EF.alphaLevel(r.alpha, num(v), s.g, i.alphaAge); return L == null ? "" : `<span class="tag" style="background:${ALPHA_COL[L]};color:#fff">${ALPHA_LV[L]}</span>`; })() : "";
      return `<div class="num-in"><input class="in" type="number" step="any" inputmode="decimal" value="${v == null ? "" : Math.round(+v * 100) / 100}" data-ch="evNum" data-s="${s.id}" data-r="${r.id}" placeholder="${i.type === "examen" ? "0–" + (r.max || 1) : h(r.unit || "marca")}"><span class="sm mut">${i.type === "examen" ? `/ ${String(r.max || 1).replace(".", ",")}` : h(r.unit || "")}</span>${g != null ? `<b class="n-${EF.qual(g)}">${fmtN(g)}</b>` : ""}${lvTxt}${i.type === "prueba" && r.bar && r.bar.mode === "sexo" && !s.g ? `<span class="xs" style="color:var(--rojo)">Indica chica o chico en su ficha</span>` : ""}</div>`;
    }
    const L = ((e.anec || {})[s.id] || []).filter(x => (x.row || i.rows[0].id) === r.id);
    return `<div class="an-row"><button class="btn sm an-p" data-act="anAdd" data-s="${s.id}" data-r="${r.id}" data-v="1">+ Positiva</button><button class="btn sm an-n" data-act="anAdd" data-s="${s.id}" data-r="${r.id}" data-v="-1">− Negativa</button><button class="btn sm" data-act="anAdd" data-s="${s.id}" data-r="${r.id}" data-v="0">• Nota</button>${L.length ? `<span class="sm"><b style="color:var(--verde)">+${L.filter(x => x.val > 0).length}</b> <b style="color:var(--rojo)">−${L.filter(x => x.val < 0).length}</b></span>` : ""}</div>
      ${!compact && L.length ? `<ul class="an-list">${L.slice().reverse().map(x => `<li><span class="dot" style="--dc:${x.val > 0 ? "var(--verde)" : x.val < 0 ? "var(--rojo)" : "var(--tinta-3)"}"></span><span class="xs mut">${fmtCorto(x.day)}</span> <span class="sm">${h(x.text || (x.val > 0 ? "Positiva" : x.val < 0 ? "Negativa" : "Nota"))}</span><button class="ibtn" data-act="anDel" data-s="${s.id}" data-id="${x.id}" aria-label="Borrar">${I("x")}</button></li>`).join("")}</ul>` : ""}`;
  }
  function evaluacion(id) {
    const e = S().evals.find(x => x.id === id); if (!e) return EF.empty("evaluar", "Esta evaluación ya no existe.");
    const i = EF.inst(e.instId), c = EF.cls(e.classId); if (!i || !c) return EF.empty("evaluar", "Falta el instrumento o la clase de esta evaluación.");
    U.evId = id; U.classId = c.id; e.anec = e.anec || {};
    const mode = U.evMode || "alumno", kind = kindOf(i.type);
    let out = `<div class="head"><button class="ibtn" data-act="go" data-to="evaluar/evaluaciones" aria-label="Volver">${I("left")}</button><h2 class="grow">${h(e.title)}</h2><button class="ibtn" data-act="evPdf" aria-label="PDF">${I("down")}</button><button class="ibtn" data-act="evMenu" aria-label="Opciones">${I("mas")}</button></div>
      <p class="mut sm" style="margin-top:-6px">${T(i.type)[4]} ${h(c.name)} · ${h(i.name)} · ${fmtCorto(e.date)}</p>
      <div class="row" style="margin-bottom:12px"><div class="seg">${[["alumno", "Por alumno"], ["rapida", "Rápida"], ["resultados", "Resultados"]].map(x => `<button data-act="evMode" data-v="${x[0]}" aria-pressed="${mode === x[0]}">${x[1]}</button>`).join("")}</div></div>`;
    const L = EF.sortStu(c);
    if (!L.length) return out + EF.empty("clases", "Esta clase no tiene alumnado.");
    if (mode === "alumno") {
      U.evStu = Math.min(U.evStu || 0, L.length - 1);
      const s = L[U.evStu], g = EF.gradeOf(e, s.id), q = EF.qual(g);
      out += `<div class="stu-pager"><button class="ibtn" data-act="evStu" data-n="-1" aria-label="Anterior">${I("left")}</button><select class="in grow" data-ch="evStuSel" aria-label="Alumno">${L.map((x, k) => `<option value="${k}" ${k === U.evStu ? "selected" : ""}>${EF.gradeOf(e, x.id) != null ? "✓ " : ""}${h(x.name)}</option>`).join("")}</select><button class="ibtn" data-act="evStu" data-n="1" aria-label="Siguiente">${I("right")}</button></div>
        <div class="panel"><div class="row nw"><div class="grow"><b>${h(s.name)}</b></div>${EF.medBtn(c, s)}<div class="grade n-${q}">${fmtN(g)}<small>${q}</small></div></div>
        ${i.type === "diana" ? `<div class="dn-prev">${dianaSvg(i.rows.map(r => r.text), [i.rows.map(r => (e.scores[s.id] || {})[r.id]), Object.keys((e.self || {})[s.id] || {}).length ? i.rows.map(r => ((e.self || {})[s.id] || {})[r.id]) : null], i.levels.length, 240)}</div>${Object.keys((e.self || {})[s.id] || {}).length ? `<p class="xs mut" style="text-align:center"><span class="dot" style="--dc:#1E7A4F"></span> Docente · <span class="dot" style="--dc:#2457A6"></span> Autoevaluación</p>` : ""}` : ""}
        ${i.rows.map(r => { const li = (e.scores[s.id] || {})[r.id]; return `<div class="crit-row"><div class="row nw"><b class="grow">${h(r.text)}</b>${r.crit ? `<span class="code">${r.crit}</span>` : ""}</div>
          ${rowInput(e, i, r, s)}${(i.type === "rubrica" || i.type === "proyecto") && li != null ? `<p class="desc">${h((r.desc || [])[li] || "")}</p>` : ""}</div>`; }).join("")}
        <label class="f" style="margin-top:10px"><span>Comentario</span><input class="in" value="${h(e.notes[s.id] || "")}" data-ch="evNote" data-s="${s.id}" placeholder="Opcional: qué debe mejorar"></label></div>
        <button class="btn pri blk" data-act="evStu" data-n="1" ${U.evStu >= L.length - 1 ? "disabled" : ""}>Siguiente alumno ${I("right")}</button>`;
    } else if (mode === "rapida") {
      U.evRow = i.rows.some(r => r.id === U.evRow) ? U.evRow : i.rows[0].id;
      const r = i.rows.find(x => x.id === U.evRow);
      out += `<div class="panel"><p class="sm mut">Elige un ${i.type === "prueba" ? "prueba" : i.type === "examen" ? "pregunta" : "ítem"} y valora a toda la clase de un vistazo.</p>${EF.chipsHtml(i.rows.map(x => [x.id, (x.crit ? x.crit + " " : "") + x.text]), U.evRow, "evRow")}</div>
        <div class="panel">${i.type === "rubrica" || i.type === "proyecto" ? `<details style="margin-bottom:8px"><summary class="sm"><b>Ver descriptores</b></summary>${i.levels.map((l, k) => `<p class="xs" style="margin:6px 0"><span class="dot" style="--dc:${l.c}"></span> <b>${h(l.n)}:</b> ${h((r.desc || [])[k] || "")}</p>`).join("")}</details>` : ""}
        ${L.map(s => `<div class="qrow"><div class="sm"><b>${h(s.name)}</b></div>${rowInput(e, i, r, s, true)}</div>`).join("")}</div>`;
    } else out += resultados(e, i, c, L);
    return out;
  }
  function resultados(e, i, c, L) {
    const hasSelf = kindOf(i.type) === "lv" && Object.keys(e.self || {}).length > 0;
    const grades = L.map(s => EF.gradeOf(e, s.id)).filter(g => g != null);
    const avg = grades.length ? grades.reduce((a, b) => a + b, 0) / grades.length : null;
    const dist = { IN: 0, SU: 0, BI: 0, NT: 0, SB: 0 }; grades.forEach(g => dist[EF.qual(g)]++);
    const cell = (s, r) => { if (kindOf(i.type) === "lv") { const l = i.levels[(e.scores[s.id] || {})[r.id]]; return l ? `<span class="dot" style="--dc:${l.c}" title="${h(l.n)}"></span>` : "·"; } const t = cellTxt(e, i, r, s.id); const g = EF.rowGrade(e, i, r, s.id); return t ? `${h(t)}${i.type === "prueba" && g != null ? `<br><small class="n-${EF.qual(g)}">${fmtN(g)}</small>` : ""}` : "·"; };
    return `<div class="panel"><div class="row"><div class="grow"><div class="sm mut">Media de la clase</div><div class="grade n-${EF.qual(avg)}">${fmtN(avg)}<small>${grades.length} de ${L.length} evaluados</small></div></div></div>
      <div class="chips" style="margin-top:10px">${Object.keys(dist).map(k => `<span class="tag n-${k}">${EF.QUAL[k]}: ${dist[k]}</span>`).join("")}</div>
      <div class="row" style="margin-top:12px"><button class="btn pri" data-act="evPdf">${I("down")}PDF</button><button class="btn" data-act="xlsEval">${I("down")}Excel</button><button class="btn" data-act="xlsEvalShare">${I("share")}Compartir</button>${kindOf(i.type) === "lv" ? `<button class="btn" data-act="selfStart">${I("clases")}Autoevaluación</button>` : ""}</div></div>
      <div class="panel tbl-wrap"><table class="tbl"><thead><tr><th>Alumno</th>${i.rows.map(r => `<th title="${h(r.text)}">${r.crit || h(r.text.slice(0, 10))}</th>`).join("")}<th>Nota</th>${hasSelf ? "<th>Auto</th>" : ""}</tr></thead><tbody>
      ${L.map(s => { const g = EF.gradeOf(e, s.id), q = EF.qual(g), sg = hasSelf ? EF.gradeOf(e, s.id, "self") : null; return `<tr><td>${h(s.name)}</td>${i.rows.map(r => `<td>${cell(s, r)}</td>`).join("")}<td><b class="n-${q}">${fmtN(g)} ${q}</b></td>${hasSelf ? `<td class="mut">${fmtN(sg)}</td>` : ""}</tr>`; }).join("")}
      <tr><td><b>Media</b></td>${i.rows.map(r => { const v = L.map(s => EF.rowGrade(e, i, r, s.id)).filter(x => x != null); return `<td><b>${v.length ? fmtN(v.reduce((a, b) => a + b, 0) / v.length) : "—"}</b></td>`; }).join("")}<td><b>${fmtN(avg)}</b></td>${hasSelf ? "<td></td>" : ""}</tr></tbody></table></div>
      ${kindOf(i.type) === "lv" ? `<p class="xs mut">Leyenda: ${i.levels.map(l => `<span class="dot" style="--dc:${l.c}"></span> ${h(l.n)} (${String(l.v).replace(".", ",")})`).join(" · ")}</p>` : ""}`;
  }
  const curE = () => S().evals.find(x => x.id === U.evId);
  A.evMode = d => { U.evMode = d.v; EF.rerender(); };
  A.evStu = d => { const c = EF.cls(curE().classId); U.evStu = Math.max(0, Math.min(c.students.length - 1, (U.evStu || 0) + +d.n)); EF.render(); };
  A.evStuSel = (d, el) => { U.evStu = +el.value; EF.render(); };
  A.evRow = d => { U.evRow = d.v; EF.rerender(); };
  A.evSet = d => { const e = curE(); const sc = e.scores[d.s] = e.scores[d.s] || {}; if (sc[d.r] === +d.k) delete sc[d.r]; else sc[d.r] = +d.k; EF.vibrate(20); EF.save(); EF.rerender(); };
  A.evNum = (d, el) => { const e = curE(), sc = e.scores[d.s] = e.scores[d.s] || {}, v = num(String(el.value).replace(",", ".")); if (v == null) delete sc[d.r]; else sc[d.r] = v; EF.save(); EF.rerender(); };
  A.anAdd = d => {
    const e = curE(), v = +d.v;
    EF.sheet(v > 0 ? "Anotación positiva" : v < 0 ? "Anotación negativa" : "Anotación", `<label class="f"><span>Qué ha pasado (opcional)</span><input class="in" id="an-t" placeholder="Ej.: ayuda a un compañero lesionado"></label><label class="f"><span>Fecha</span><input class="in" type="date" id="an-d" value="${iso()}"></label>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Anotar", act: "anOk", cls: "pri" }]);
    U.anNew = { s: d.s, r: d.r, v };
  };
  A.anOk = () => { const e = curE(), n = U.anNew; e.anec = e.anec || {}; (e.anec[n.s] = e.anec[n.s] || []).push({ id: uid(), row: n.r, val: n.v, text: EF.fieldVal("an-t").trim(), day: EF.fieldVal("an-d") || iso() }); EF.vibrate(20); EF.save(); EF.closeSheet(); EF.rerender(); };
  A.anDel = d => { const e = curE(), x = (e.anec[d.s] || []).find(y => y.id === d.id); e.anec[d.s] = (e.anec[d.s] || []).filter(y => y.id !== d.id); EF.save(); EF.rerender(); EF.toastUndo("Anotación borrada", () => { const f = S().evals.find(y => y.id === e.id); if (f && x) (f.anec[d.s] = f.anec[d.s] || []).push(x); }); };
  A.evNote = (d, el) => { curE().notes[d.s] = el.value; EF.save(); };
  A.evMenu = () => EF.sheet("Opciones", `<ul class="list menu-list"><li class="tap" data-act="evPdf">${I("down")}<div class="grow">PDF de la evaluación</div></li><li class="tap" data-act="xlsEval">${I("down")}<div class="grow">Descargar en Excel</div></li>${kindOf((EF.inst(curE().instId) || {}).type) === "lv" ? `<li class="tap" data-act="selfStart">${I("clases")}<div class="grow">Autoevaluación del alumnado</div></li>` : ""}<li class="tap" data-act="evRename">${I("edit")}<div class="grow">Cambiar título o fecha</div></li><li class="tap" data-act="evDel" style="color:var(--rojo)">${I("trash")}<div class="grow">Borrar evaluación</div></li></ul>`);
  A.evRename = () => { const e = curE(); EF.sheet("Editar evaluación", `<label class="f"><span>Título</span><input class="in" id="er-t" value="${h(e.title)}"></label><label class="f"><span>Fecha</span><input class="in" type="date" id="er-d" value="${e.date}"></label>`, [{ label: "Cancelar", act: "closeSheet" }, { label: "Guardar", act: "evRenameOk", cls: "pri" }]); };
  A.evRenameOk = () => { const e = curE(); e.title = EF.fieldVal("er-t").trim() || e.title; e.date = EF.fieldVal("er-d") || e.date; EF.save(); EF.closeSheet(); EF.rerender(); };
  A.evDel = () => { EF.closeSheet(); delEvals([U.evId]); };
  A.xlsEval = () => { EF.closeSheet(); EF.xlsEval(curE()); };
  A.xlsEvalShare = () => EF.xlsEval(curE(), true);

  /* ---------- autoevaluación: se pasa el móvil al alumnado ---------- */
  A.selfStart = () => { EF.closeSheet(); EF.guardSetup(() => { U.selfStu = null; EF.selfFlag(U.evId); selfDraw(); }); };
  /* si la app se cierra a mitad, al volver sigue la autoevaluación */
  EF.selfFlag = id => { try { id ? localStorage.setItem("eficaz_auto", id) : localStorage.removeItem("eficaz_auto"); } catch (e) { } };
  EF.selfResume = () => { let id = ""; try { id = localStorage.getItem("eficaz_auto") || ""; } catch (e) { } const e = id && S().evals.find(x => x.id === id); if (!e || !EF.inst(e.instId) || !EF.cls(e.classId)) { EF.selfFlag(""); return false; } U.evId = id; U.selfStu = null; selfDraw(); return true; };
  A.selfBack = () => { if (U.selfStu) { U.selfStu = null; selfDraw(); } else A.selfExit(); };
  function selfDraw() {
    const e = curE(), i = EF.inst(e.instId), c = EF.cls(e.classId);
    let d = document.querySelector(".self-mode"); if (!d) { d = document.createElement("div"); d.className = "self-mode"; document.getElementById("layer").appendChild(d); }
    if (!U.selfStu) {
      d.innerHTML = `<h1 style="text-align:center">¿Quién eres?</h1><p class="mut" style="text-align:center">Toca tu nombre para autoevaluarte.</p>
        <div class="obs-grid" style="margin:14px 0">${EF.sortStu(c).map(s => `<button class="obs-stu" data-act="selfPick" data-s="${s.id}">${h(s.name)}${Object.keys((e.self || {})[s.id] || {}).length ? `<span class="cnt" style="color:var(--verde)">hecha ✓</span>` : ""}</button>`).join("")}</div>
        <button class="btn" style="margin-top:auto" data-act="selfExit">${I("x")}Terminar autoevaluación (profe)</button>`;
      return;
    }
    const s = EF.stu(c, U.selfStu), sc = (e.self[s.id] = e.self[s.id] || {}), faces = FACES[i.levels.length] || FACES[4];
    d.innerHTML = `<h1>Hola, ${h(EF.nomPila(s.name))}</h1><p class="mut">Piensa en cómo lo has hecho y elige una cara en cada frase.</p>
      ${i.rows.map(r => `<div style="margin:16px 0"><h3 style="margin-bottom:8px">${h(r.text)}</h3><div class="faces" style="--n:${i.levels.length}">${i.levels.map((l, k) => `<button class="face" data-act="selfSet" data-r="${r.id}" data-k="${k}" aria-pressed="${sc[r.id] === k}">${faces[k] || "•"}<small>${h(l.n)}</small></button>`).join("")}</div></div>`).join("")}
      <button class="btn pri blk" style="min-height:58px;font-size:20px;margin-top:10px" data-act="selfDone">${I("check")}He terminado</button>`;
    d.scrollTop = 0;
  }
  A.selfPick = d => { U.selfStu = d.s; selfDraw(); };
  A.selfSet = d => { const e = curE(); e.self[U.selfStu][d.r] = +d.k; EF.save(); selfDraw(); };
  A.selfDone = () => { U.selfStu = null; EF.whistle(); selfDraw(); };
  A.selfExit = () => EF.guard("Terminar la autoevaluación", () => { const d = document.querySelector(".self-mode"); if (d) d.remove(); EF.selfFlag(""); U.evMode = "resultados"; EF.go("evaluar/evaluaciones/" + U.evId); });

  /* ================= PDF de instrumentos y evaluaciones ================= */
  const PCSS = `@page{size:A4;margin:14mm}#print-root{font-family:Barlow,Arial,sans-serif;color:#18322A;font-size:10.5pt}
    .ep-h{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #1E7A4F;padding-bottom:6px;margin-bottom:10px}
    .ep-h h1{font-family:"Barlow Condensed",Arial,sans-serif;font-size:20pt;margin:0;line-height:1.1}.ep-h small{color:#55665E}
    .ep-meta{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:9.5pt;color:#33443C;margin-bottom:10px}
    .ep-t{width:100%;border-collapse:collapse;margin:6px 0 12px;font-size:9.5pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .ep-t th,.ep-t td{border:1px solid #9AA7A0;padding:4px 6px;vertical-align:top;text-align:left}.ep-t th{background:#E6F0EA;font-weight:700}
    .ep-t td.c{text-align:center}.ep-t .bx{display:inline-block;width:14px;height:14px;border:1.5px solid #33443C;border-radius:3px}
    .ep-crit{font-size:8.5pt;color:#55665E}.ep-sign{display:flex;gap:24px;margin-top:18px;font-size:9.5pt}.ep-sign span{flex:1;border-top:1px solid #33443C;padding-top:4px}
    .ep-page{page-break-after:always;break-after:page}.ep-page:last-child{page-break-after:auto;break-after:auto}
    .ep-dn{display:flex;flex-direction:column;align-items:center}.ep-dn svg{max-width:100%;height:auto}
    .ep-name{display:flex;gap:16px;margin:4px 0 10px;font-size:10.5pt}.ep-name span{flex:1;border-bottom:1px solid #33443C;padding-bottom:2px}
    .ep-lines{height:90px;border-bottom:1px dotted #9AA7A0;background:repeating-linear-gradient(#fff 0 21px,#C9D2CD 21px 22px)}
    .ep-small{font-size:8.5pt;color:#55665E}.n-IN{color:#C23B2E}.n-SB,.n-NT{color:#1E7A4F}`;
  const head = (title, sub, meta) => `<div class="ep-h"><div><h1>${h(title)}</h1><small>${h(sub)}</small></div><small>${h(S().settings.centro || "")}${S().settings.nombre ? " · " + h(S().settings.nombre) : ""}</small></div>${meta ? `<div class="ep-meta">${meta}</div>` : ""}`;
  const critList = i => { const L = EF_CURR.criterios(i.region || EF.region(), i.curso || EF.defCurso()), cs = [...new Set(i.rows.map(r => r.crit).filter(Boolean))]; return cs.length ? `<p class="ep-crit"><b>Criterios de evaluación:</b> ${cs.map(k => { const c = L.find(x => x.id === k); return `<b>${k}</b> ${c ? h(c.txt) : ""}`; }).join(" · ")}</p>` : ""; };
  function instDoc(i, c) {
    const kind = kindOf(i.type), sub = `${tName(i.type)} · ${EF.cursoTxt(i.curso, true)} · ${EF_CURR.REG[i.region || EF.region()].nombre}`;
    const L = c ? EF.sortStu(c) : [];
    const instr = i.instr ? `<p>${h(i.instr)}</p>` : "";
    if (i.type === "diana") {
      const pages = (L.length ? L : [null]).map(s => `<div class="ep-page">${head(i.name, sub)}${instr || `<p>Colorea cada eje de 1 (poco) a ${i.levels.length} (mucho) según cómo lo has hecho.</p>`}
        <div class="ep-name"><span>Nombre: ${s ? h(s.name) : ""}</span><span>Evaluado por: ☐ yo mismo/a ☐ compañero/a: ________</span><span>Fecha:</span></div>
        <div class="ep-dn">${dianaSvg(i.rows.map(r => r.text), null, i.levels.length, 520)}</div>${critList(i)}</div>`);
      return pages.join("");
    }
    let body = "";
    if (i.type === "rubrica" || i.type === "proyecto") body = `<table class="ep-t"><thead><tr><th style="width:22%">Aspecto</th>${i.levels.map(l => `<th style="border-top:4px solid ${l.c}">${h(l.n)} (${String(l.v).replace(".", ",")})</th>`).join("")}</tr></thead><tbody>${i.rows.map(r => `<tr><td><b>${h(r.text)}</b>${r.crit ? `<br><span class="ep-crit">${r.crit}${+r.w !== 1 ? ` · peso ${r.w}` : ""}</span>` : ""}</td>${i.levels.map((l, j) => `<td>${h((r.desc || [])[j] || "")}</td>`).join("")}</tr>`).join("")}</tbody></table>`
      + (L.length ? `<table class="ep-t"><thead><tr><th>Alumno/a</th>${i.rows.map(r => `<th class="c">${h(r.crit || r.text.slice(0, 14))}</th>`).join("")}<th class="c">Nota</th></tr></thead><tbody>${L.map(s => `<tr><td>${h(s.name)}</td>${i.rows.map(() => `<td></td>`).join("")}<td></td></tr>`).join("")}</tbody></table>` : "");
    else if (kind === "lv") body = L.length
      ? `<table class="ep-t"><thead><tr><th>Alumno/a</th>${i.rows.map(r => `<th class="c" style="font-size:8pt">${h(r.text)}${r.crit ? `<br><span class="ep-crit">${r.crit}</span>` : ""}</th>`).join("")}</tr></thead><tbody>${L.map(s => `<tr><td>${h(s.name)}</td>${i.rows.map(() => `<td class="c">${i.type === "cotejo" ? `<span class="bx"></span>` : ""}</td>`).join("")}</tr>`).join("")}</tbody></table><p class="ep-small">Niveles: ${i.levels.map(l => `${h(l.n)} = ${String(l.v).replace(".", ",")}`).join(" · ")}</p>`
      : `<div class="ep-name"><span>Nombre:</span><span>Curso:</span><span>Fecha:</span></div><table class="ep-t"><thead><tr><th>${i.type === "portfolio" ? "Entrega" : "Indicador"}</th>${i.levels.map(l => `<th class="c" style="width:${Math.round(50 / i.levels.length)}%">${h(l.n)}</th>`).join("")}</tr></thead><tbody>${i.rows.map(r => `<tr><td>${h(r.text)}${r.crit ? ` <span class="ep-crit">(${r.crit})</span>` : ""}</td>${i.levels.map(() => `<td class="c"><span class="bx"></span></td>`).join("")}</tr>`).join("")}</tbody></table>`;
    else if (i.type === "examen") body = `<div class="ep-name"><span>Nombre:</span><span>Curso:</span><span>Fecha:</span><span>Nota: ____ / 10</span></div>${i.rows.map((r, k) => `<p><b>${k + 1}. ${h(r.text)}</b> <span class="ep-small">(${String(r.max || 1).replace(".", ",")} ${+r.max === 1 ? "punto" : "puntos"}${r.crit ? " · " + r.crit : ""})</span></p><div class="ep-lines"></div>`).join("")}`;
    else if (i.type === "prueba") {
      const bt = (r, L2, lbl) => `<table class="ep-t" style="width:auto;display:inline-table;margin-right:8px"><thead><tr><th colspan="2">${lbl}</th></tr><tr><th>Marca ${r.higher === false ? "≤" : "≥"}</th><th>Nota</th></tr></thead><tbody>${(L2 || []).map(x => `<tr><td class="c">${String(x[0]).replace(".", ",")}</td><td class="c">${String(x[1]).replace(".", ",")}</td></tr>`).join("")}<tr><td class="c">Por debajo</td><td class="c">${String((r.bar || {}).low || 0).replace(".", ",")}</td></tr></tbody></table>`;
      body = `<table class="ep-t"><thead><tr><th>Alumno/a</th>${i.rows.map(r => `<th class="c">${h(r.text)}<br><span class="ep-crit">${h(r.unit || "")}</span></th>`).join("")}<th class="c">Nota</th></tr></thead><tbody>${(L.length ? L : Array.from({ length: 25 }, () => null)).map(s => `<tr><td style="height:20px">${s ? h(s.name) : ""}</td>${i.rows.map(() => "<td></td>").join("")}<td></td></tr>`).join("")}</tbody></table>
        <h3 style="margin:8px 0 4px">Baremos</h3>${i.rows.map(r => `<div style="break-inside:avoid;margin-bottom:6px"><b>${h(r.text)}</b> (${h(r.unit || "")}${r.alpha ? `, ALPHA-Fitness ${i.alphaAge} años` : ""})<br>${(r.bar || {}).mode === "sexo" ? bt(r, r.bar.M, "Chicos") + bt(r, r.bar.F, "Chicas") : bt(r, (r.bar || {}).g, "General")}</div>`).join("")}`;
    } else body = `<table class="ep-t"><thead><tr><th style="width:12%">Fecha</th><th style="width:24%">Alumno/a</th><th>Qué ha pasado</th><th style="width:16%">Conducta</th><th class="c" style="width:7%">+ / −</th></tr></thead><tbody>${Array.from({ length: 22 }, () => `<tr><td style="height:24px"></td><td></td><td></td><td></td><td></td></tr>`).join("")}</tbody></table><p class="ep-small">Conductas: ${i.rows.map(r => h(r.text) + (r.crit ? ` (${r.crit})` : "")).join(" · ")}</p>`;
    return `<div class="ep-page">${head(i.name, sub, c ? `<span><b>Clase:</b> ${h(c.name)}</span>` : "")}${instr}${body}${critList(i)}</div>`;
  }
  A.instPdf = d => {
    const i = EF.inst(d.id || U.instId); if (!i) return;
    U.pdfInst = i.id;
    EF.sheet("PDF del instrumento", `<p class="sm mut">${i.type === "diana" ? "Con una clase, sale una diana por alumno para que la rellenen." : i.type === "examen" ? "Sale el examen listo para imprimir." : "Con una clase, sale además la tabla con su alumnado para rellenar a mano."}</p>
      <label class="f"><span>Clase (opcional)</span><select class="in" id="ip-c"><option value="">Sin alumnado</option>${S().classes.map(c => `<option value="${c.id}" ${c.id === U.classId ? "selected" : ""}>${h(c.name)}</option>`).join("")}</select></label>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Crear PDF", act: "instPdfOk", cls: "pri" }]);
  };
  A.instPdfOk = () => { const i = EF.inst(U.pdfInst), c = EF.cls(EF.fieldVal("ip-c")); EF.closeSheet(); EF.printDoc(PCSS, instDoc(i, c), i.name + (c ? "_" + c.name : "")); };
  function evalDoc(e, perStu) {
    const i = EF.inst(e.instId), c = EF.cls(e.classId), L = EF.sortStu(c);
    const sub = `${tName(i.type)} · ${c.name} · ${EF.fmtLargo(e.date)}`;
    const grades = L.map(s => EF.gradeOf(e, s.id)), val = grades.filter(g => g != null), avg = val.length ? val.reduce((a, b) => a + b, 0) / val.length : null;
    const sda = e.sdaId ? EF.sda(e.sdaId) : null;
    const meta = `<span><b>Instrumento:</b> ${h(i.name)}</span>${sda ? `<span><b>SdA:</b> ${h(sda.title)}</span>` : ""}<span><b>Media:</b> ${fmtN(avg)}</span><span><b>Evaluados:</b> ${val.length}/${L.length}</span>`;
    let html = `<div class="ep-page">${head(e.title, sub, meta)}<table class="ep-t"><thead><tr><th>Alumno/a</th>${i.rows.map(r => `<th class="c" style="font-size:8pt">${h(r.crit || "")}<br>${h(r.text.length > 28 ? r.text.slice(0, 26) + "…" : r.text)}</th>`).join("")}<th class="c">Nota</th><th class="c">Calif.</th></tr></thead><tbody>
      ${L.map((s, k) => { const g = grades[k], q = EF.qual(g); return `<tr><td>${h(s.name)}</td>${i.rows.map(r => { const t = cellTxt(e, i, r, s.id), lv = kindOf(i.type) === "lv" ? i.levels[(e.scores[s.id] || {})[r.id]] : null; return `<td class="c" style="${lv ? `background:${lv.c}22` : ""}">${h(t)}</td>`; }).join("")}<td class="c"><b>${fmtN(g)}</b></td><td class="c n-${q}">${q}</td></tr>`; }).join("")}
      <tr><td><b>Media</b></td>${i.rows.map(r => { const v = L.map(s => EF.rowGrade(e, i, r, s.id)).filter(x => x != null); return `<td class="c"><b>${v.length ? fmtN(v.reduce((a, b) => a + b, 0) / v.length) : "—"}</b></td>`; }).join("")}<td class="c"><b>${fmtN(avg)}</b></td><td></td></tr></tbody></table>
      ${kindOf(i.type) === "lv" ? `<p class="ep-small">Niveles: ${i.levels.map(l => `${h(l.n)} = ${String(l.v).replace(".", ",")}`).join(" · ")}</p>` : ""}${critList(i)}</div>`;
    if (perStu) html += L.map((s, k) => { const g = grades[k];
      return `<div class="ep-page">${head(e.title, `${s.name} · ${c.name} · ${EF.fmtLargo(e.date)}`, `<span><b>Nota:</b> ${fmtN(g)} ${g != null ? EF.QUAL[EF.qual(g)] : ""}</span>`)}
        ${i.type === "diana" ? `<div class="ep-dn">${dianaSvg(i.rows.map(r => r.text), [i.rows.map(r => (e.scores[s.id] || {})[r.id]), Object.keys((e.self || {})[s.id] || {}).length ? i.rows.map(r => ((e.self || {})[s.id] || {})[r.id]) : null], i.levels.length, 380)}</div>` : ""}
        <table class="ep-t"><thead><tr><th>Aspecto</th><th>Resultado</th>${i.type === "rubrica" || i.type === "proyecto" ? "<th>Descripción del nivel</th>" : ""}</tr></thead><tbody>${i.rows.map(r => { const li = (e.scores[s.id] || {})[r.id], rg = EF.rowGrade(e, i, r, s.id); return `<tr><td><b>${h(r.text)}</b>${r.crit ? ` <span class="ep-crit">${r.crit}</span>` : ""}</td><td>${h(cellTxt(e, i, r, s.id) || "—")}${rg != null && kindOf(i.type) !== "lv" ? ` (${fmtN(rg)})` : ""}</td>${i.type === "rubrica" || i.type === "proyecto" ? `<td>${li != null ? h((r.desc || [])[li] || "") : ""}</td>` : ""}</tr>`; }).join("")}</tbody></table>
        ${kindOf(i.type) === "notes" ? `<table class="ep-t"><thead><tr><th>Fecha</th><th>Anotación</th></tr></thead><tbody>${((e.anec || {})[s.id] || []).map(x => `<tr><td>${fmtCorto(x.day)}</td><td>${x.val > 0 ? "＋" : x.val < 0 ? "－" : "•"} ${h(x.text || "")}</td></tr>`).join("") || `<tr><td colspan="2">Sin anotaciones</td></tr>`}</tbody></table>` : ""}
        ${e.notes[s.id] ? `<p><b>Comentario:</b> ${h(e.notes[s.id])}</p>` : ""}<div class="ep-sign"><span>Firma del docente</span><span>Enterado/a (familia)</span></div></div>`; }).join("");
    return html;
  }
  A.evPdf = () => { EF.closeSheet(); U.pdfEv = U.evId; pdfEvSheet(); };
  A.evPdfId = d => { U.pdfEv = d.id; pdfEvSheet(); };
  const pdfEvSheet = () => EF.sheet("PDF de la evaluación", `<p class="sm mut">La primera página tiene la tabla de toda la clase con las notas. Puedes añadir una hoja por alumno con su resultado y comentario (útil para entregar a las familias).</p><label class="check"><input type="checkbox" id="ep-s"> Añadir una hoja por alumno</label>`,
    [{ label: "Cancelar", act: "closeSheet" }, { label: "Crear PDF", act: "evPdfOk", cls: "pri" }]);
  A.evPdfOk = () => { const e = S().evals.find(x => x.id === U.pdfEv); if (!e) return; const per = !!EF.fieldVal("ep-s"); EF.closeSheet(); EF.printDoc(PCSS, evalDoc(e, per), e.title + "_" + ((EF.cls(e.classId) || {}).name || "")); };
  EF.EVAL_PCSS = PCSS;

  /* ================= REGISTRO DIARIO (observación rápida) ================= */
  const OBS = [["Esfuerzo", 1], ["Juego limpio", 1], ["Ayuda a compañeros", 1], ["Mejora", 1], ["Lidera bien", 1], ["No respeta normas", -1], ["Conflicto", -1], ["No participa", -1], ["Mal uso del material", -1], ["Sin ropa deportiva", 0], ["Lesión / molestia", 0], ["Nota", 0]];
  function registro() {
    const need = EF.needClass(); if (need) return `<div class="panel">${need}</div>`;
    const c = EF.activeClass(); U.classId = c.id;
    const day = U.obsDay || iso();
    const today = S().obs.filter(o => o.classId === c.id && EF.obsDay(o) === day).sort((a, b) => b.at.localeCompare(a.at));
    const older = S().obs.filter(o => o.classId === c.id && EF.obsDay(o) !== day).sort((a, b) => b.at.localeCompare(a.at));
    const cnt = sid => { const L = today.filter(o => o.stuId === sid); const p = L.filter(o => o.val > 0).length, n = L.filter(o => o.val < 0).length; return (p ? `<span style="color:var(--verde)">+${p}</span> ` : "") + (n ? `<span style="color:var(--rojo)">−${n}</span>` : "") + (L.some(o => !o.val) ? " •" : ""); };
    return `<div class="panel"><div class="grid2"><label class="f"><span>Clase</span>${EF.classSelect("obsCls", c.id)}</label><label class="f"><span>Día</span><input class="in" type="date" value="${day}" data-ch="obsDay"></label></div>
      <p class="sm mut" style="margin:0">Toca a un alumno para anotar lo que ves: esfuerzo, conflictos, ropa, lesiones… También puedes grabar una nota de voz.</p></div>
      <div class="obs-grid">${EF.sortStu(c).map(s => `<button class="obs-stu" data-act="obsStu" data-s="${s.id}">${h(s.name)}<span class="cnt">${cnt(s.id) || "&nbsp;"}</span></button>`).join("")}<button class="obs-stu" data-act="obsStu" data-s="" style="border-style:dashed">Toda la clase</button></div>
      <div class="panel" style="margin-top:14px"><h3>Anotaciones del día (${today.length})</h3>${today.length ? `<ul class="list">${today.map(o => EF.obsLi(o, c)).join("")}</ul>` : `<p class="mut sm">Nada anotado este día.</p>`}</div>
      ${older.length ? `<details class="panel"><summary><b>Anotaciones de otros días (${older.length})</b></summary><ul class="list">${older.slice(0, 60).map(o => EF.obsLi(o, c, true)).join("")}</ul></details>` : ""}`;
  }
  EF.obsLi = (o, c, withDate) => `<li><span class="dot" style="--dc:${o.val > 0 ? "var(--verde)" : o.val < 0 ? "var(--rojo)" : "var(--tinta-3)"}"></span><div class="grow"><div class="sm"><b>${h(o.stuId ? (EF.stu(c, o.stuId) || {}).name || "?" : "Toda la clase")}</b> · ${h(o.cat)}${o.crit ? ` <span class="code">${o.crit}</span>` : ""}</div>${o.note ? `<div class="s">${h(o.note)}</div>` : ""}${withDate ? `<div class="xs mut">${EF.fmtCorto(EF.obsDay(o))}${o.audio ? " · nota de voz" : ""}</div>` : ""}</div>${o.audio ? `<button class="ibtn" data-act="obsPlay" data-id="${o.id}" aria-label="Escuchar nota de voz">${I("play")}</button>` : ""}<button class="ibtn" data-act="obsDel" data-id="${o.id}" aria-label="Borrar">${I("trash")}</button></li>`;
  A.obsCls = (d, el) => { U.classId = el.value; EF.rerender(); };
  A.obsDay = (d, el) => { U.obsDay = el.value; EF.rerender(); };
  A.obsStu = d => {
    const c = EF.activeClass(), s = d.s ? EF.stu(c, d.s) : null;
    U.obsNew = { stuId: d.s, cats: [], crit: "", audio: null };
    const crit = EF_CURR.criterios(EF.region(), c.curso || 1);
    EF.sheet(s ? s.name : "Toda la clase", `${s && (s.med || s.alerg) ? `<details class="med-d"><summary>${I("alert", "alert-ico")} Aviso de salud</summary><p class="sm">${h([s.med, s.alerg ? "Alergias: " + s.alerg : ""].filter(Boolean).join(". "))}</p></details>` : ""}
      <div class="chips">${OBS.map(o => `<button class="chip" data-act="obsCat" data-v="${h(o[0])}" aria-pressed="false" style="${o[1] > 0 ? "border-color:#9CCBB1" : o[1] < 0 ? "border-color:#E7B7B2" : ""}">${o[1] > 0 ? "+ " : o[1] < 0 ? "− " : ""}${h(o[0])}</button>`).join("")}</div>
      <label class="f" style="margin-top:12px"><span>Criterio relacionado (opcional)</span><select class="in" id="ob-c"><option value="">Ninguno</option>${crit.map(x => `<option value="${x.id}">${x.id} · ${h(x.brief)}</option>`).join("")}</select></label>
      <label class="f"><span>Nota</span><input class="in" id="ob-n" placeholder="Opcional"></label>
      <button class="btn" id="ob-rec" data-act="obsRec">${I("mic")}Grabar nota de voz</button> <span class="sm mut" id="ob-rs"></span>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Anotar", act: "obsSave", cls: "pri" }], { onClose: () => { if (U.rec && U.rec.state === "recording") U.rec.stop(); } });
  };
  A.obsCat = (d, el) => { const n = U.obsNew; const on = el.getAttribute("aria-pressed") !== "true"; el.setAttribute("aria-pressed", on); n.cats = on ? n.cats.concat(d.v) : n.cats.filter(x => x !== d.v); };
  A.obsRec = () => {
    const btn = document.getElementById("ob-rec"), st = document.getElementById("ob-rs");
    if (U.rec && U.rec.state === "recording") { U.rec.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { EF.toast("Este dispositivo no permite grabar"); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      const chunks = [], r = new MediaRecorder(stream); U.rec = r;
      r.ondataavailable = e => chunks.push(e.data);
      r.onstop = () => { stream.getTracks().forEach(t => t.stop()); U.obsNew.audio = new Blob(chunks, { type: r.mimeType || "audio/webm" }); if (st) st.textContent = "Nota de voz lista"; if (btn) btn.innerHTML = I("mic") + "Volver a grabar"; };
      r.start(); if (btn) btn.innerHTML = I("pause") + "Parar grabación"; if (st) st.textContent = "Grabando…";
      setTimeout(() => { if (r.state === "recording") r.stop(); }, 60000);
    }).catch(() => EF.toast("Sin permiso de micrófono"));
  };
  A.obsSave = async () => {
    const n = U.obsNew, c = EF.activeClass(), note = EF.fieldVal("ob-n").trim(), crit = EF.fieldVal("ob-c");
    if (U.rec && U.rec.state === "recording") { U.rec.stop(); await new Promise(r => setTimeout(r, 300)); }
    if (!n.cats.length && !note && !n.audio) { EF.toast("Elige una categoría, escribe una nota o graba audio"); return; }
    const day = U.obsDay || iso(), at = day === iso() ? new Date().toISOString() : day + "T12:00:00.000Z";
    const cats = n.cats.length ? n.cats : ["Nota"];
    for (const cat of cats) {
      const o = { id: uid(), classId: c.id, stuId: n.stuId || "", day, at, cat, val: (OBS.find(x => x[0] === cat) || [0, 0])[1], crit, note, audio: false };
      if (n.audio && cat === cats[0]) { try { await EF.idb.put(o.id, n.audio); o.audio = true; } catch (e) { EF.toast("No se pudo guardar el audio"); } }
      S().obs.push(o);
      if (cat === "Sin ropa deportiva" && n.stuId) { S().att[c.id] = S().att[c.id] || {}; const reg = S().att[c.id][day] = S().att[c.id][day] || {}; if (!reg[n.stuId]) reg[n.stuId] = "S"; }
    }
    EF.save(); EF.closeSheet(); EF.toast("Anotado"); EF.rerender();
  };
  A.obsPlay = async d => {
    try {
      if (U.player) { U.player.pause(); URL.revokeObjectURL(U.player.src); U.player = null; }
      const b = await EF.idb.get(d.id); if (!b || !b.size) { EF.toast("Audio no encontrado"); return; }
      const a = new Audio(URL.createObjectURL(b)); U.player = a;
      a.onended = () => { URL.revokeObjectURL(a.src); if (U.player === a) U.player = null; };
      await a.play(); EF.toast("Reproduciendo nota de voz");
    } catch (e) { EF.toast("No se pudo reproducir el audio"); }
  };
  A.obsDel = d => EF.dropUndo("obs", d.id, "Anotación borrada");

  /* ================= PRUEBAS FÍSICAS ================= */
  const TPRE = [["Batería ALPHA-Fitness (4 pruebas con baremo)", "", true, "alpha"], ["Course Navette", "periodos", true], ["Velocidad 30 m", "s", false], ["Salto horizontal a pies juntos", "cm", true], ["Flexibilidad (sit and reach)", "cm", true], ["Abdominales en 30 s", "rep.", true], ["Lanzamiento de balón medicinal", "m", true], ["Agilidad 4×10 m", "s", false], ["Carrera de 600 m", "s", false]];
  function pruebas() {
    const need = EF.needClass(); if (need) return `<div class="panel">${need}</div>`;
    const c = EF.activeClass(); U.classId = c.id;
    const T = S().tests;
    if (!T.length) return `<div class="panel">${EF.empty("chart", "Registra pruebas de condición física y compara cada alumno consigo mismo a lo largo del curso.", `<button class="btn pri" data-act="testNew">Añadir prueba</button>`)}</div>`;
    U.testId = T.some(t => t.id === U.testId) ? U.testId : T[0].id;
    const t = T.find(x => x.id === U.testId);
    const res = S().testRes.filter(r => r.testId === t.id && r.classId === c.id);
    const dates = [...new Set(res.map(r => r.date))].sort();
    const L = EF.sortStu(c);
    const last = (sid, k) => { const r = res.filter(x => x.stuId === sid).sort((a, b) => a.date.localeCompare(b.date)); return r[r.length - 1 - (k || 0)]; };
    const vals = L.map(s => last(s.id)).filter(Boolean).map(r => r.val);
    const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
    return `<div class="panel"><div class="grid2"><label class="f"><span>Clase</span>${EF.classSelect("ptCls", c.id)}</label><label class="f"><span>Prueba</span><select class="in" data-ch="ptSel">${T.map(x => `<option value="${x.id}" ${x.id === t.id ? "selected" : ""}>${h(x.name)}</option>`).join("")}</select></label></div>
      <div class="row"><button class="btn pri" data-act="ptRec">${I("edit")}Registrar resultados</button><button class="btn" data-act="testNew">${I("plus")}Otra prueba</button><button class="btn" data-act="xlsTest">${I("down")}Excel</button><button class="btn ghost dan" data-act="testDel">${I("trash")}</button></div></div>
      <div class="panel"><div class="head"><h3>${h(t.name)}</h3><span class="tag">${t.higher ? "Mejor cuanto más alto" : "Mejor cuanto más bajo"}</span></div>
      <p class="sm mut">${dates.length} tomas · media del último registro: <b>${avg == null ? "—" : String(round1(avg)).replace(".", ",")} ${h(t.unit)}</b></p>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Alumno</th><th>Último</th><th>Anterior</th><th>Cambio</th>${t.alpha ? "<th>Nivel</th>" : ""}<th></th></tr></thead><tbody>${L.map(s => {
        const a = last(s.id), b = last(s.id, 1); const diff = a && b ? a.val - b.val : null; const good = diff == null ? null : (t.higher ? diff > 0 : diff < 0);
        const lv = t.alpha && a ? EF.alphaLevel(t.alpha, a.val, s.g, EF.edadCurso(c.curso) + 1) : null;
        return `<tr><td>${h(s.name)}</td><td><b>${a ? String(a.val).replace(".", ",") : "—"}</b></td><td class="mut">${b ? String(b.val).replace(".", ",") : "—"}</td><td>${diff == null ? "" : `<span style="color:${good ? "var(--verde)" : diff === 0 ? "inherit" : "var(--rojo)"}">${diff > 0 ? "+" : ""}${String(round1(diff)).replace(".", ",")}</span>`}</td>${t.alpha ? `<td>${lv != null ? `<span class="tag" style="background:${EF.ALPHA_COL[lv]};color:#fff">${EF.ALPHA_LV[lv]}</span>` : s.g ? "" : `<span class="xs mut">indica sexo</span>`}</td>` : ""}<td><button class="ibtn" data-act="ptEvo" data-s="${s.id}" aria-label="Evolución">${I("chart")}</button></td></tr>`;
      }).join("")}</tbody></table></div>
      <p class="xs mut" style="margin-top:8px">${t.alpha ? `Nivel según los valores de referencia de la batería ALPHA-Fitness para la edad del curso (${EF.edadCurso(c.curso) + 1 > 17 ? 17 : Math.max(13, EF.edadCurso(c.curso) + 1)} años) y el sexo indicado en la ficha. ` : "La comparación es con el propio alumno. "}Toca ${I("chart")} para ver su evolución en todos sus cursos.</p></div>`;
  }
  A.ptCls = (d, el) => { U.classId = el.value; EF.rerender(); };
  A.ptSel = (d, el) => { U.testId = el.value; EF.rerender(); };
  A.testNew = () => EF.sheet("Añadir prueba", `<p class="sm mut">Elige una prueba habitual o crea la tuya.</p><div class="chips">${TPRE.map((p, i) => `<button class="chip" data-act="testPre" data-i="${i}">${h(p[0])}</button>`).join("")}</div><hr class="hr">
    <label class="f"><span>Nombre</span><input class="in" id="tn-n"></label><div class="grid2"><label class="f"><span>Unidad</span><input class="in" id="tn-u" placeholder="s, cm, rep…"></label><label class="f"><span>Es mejor un valor…</span><select class="in" id="tn-h"><option value="1">Más alto</option><option value="0">Más bajo</option></select></label></div>`,
    [{ label: "Cancelar", act: "closeSheet" }, { label: "Añadir", act: "testAdd", cls: "pri" }]);
  A.testPre = d => {
    const p = TPRE[+d.i];
    if (p[3] === "alpha") { let first = null; EF.ALPHA.forEach(a => { let t = S().tests.find(x => x.alpha === a.k); if (!t) { t = { id: uid(), name: a.n, unit: a.u, higher: a.hi, alpha: a.k }; S().tests.push(t); } first = first || t; }); U.testId = first.id; EF.save(); EF.closeSheet(); EF.go("evaluar/pruebas"); EF.toast("Batería ALPHA-Fitness añadida: 4 pruebas con baremo"); return; }
    const t = { id: uid(), name: p[0], unit: p[1], higher: p[2] }; S().tests.push(t); U.testId = t.id; EF.save(); EF.closeSheet(); EF.go("evaluar/pruebas");
  };
  /* evolución de un alumno en una prueba a lo largo de los cursos (se busca por su nombre en todas las clases) */
  const normN = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
  A.ptEvo = d => {
    const t = S().tests.find(x => x.id === U.testId), c = EF.activeClass(), s = EF.stu(c, d.s); if (!t || !s) return;
    const same = S().tests.filter(x => x.id === t.id || (t.alpha && x.alpha === t.alpha) || normN(x.name) === normN(t.name)).map(x => x.id);
    const R = S().testRes.filter(r => same.includes(r.testId)).map(r => { const cc = EF.cls(r.classId), st = cc && EF.stu(cc, r.stuId); return st && normN(st.name) === normN(s.name) ? { r, cc, st } : null; }).filter(Boolean).sort((a, b) => a.r.date.localeCompare(b.r.date));
    const vals = R.map(x => x.r.val), mn = Math.min(...vals), mx = Math.max(...vals), W = 300, H = 120;
    const pts = R.map((x, k) => [R.length > 1 ? 20 + k * (W - 40) / (R.length - 1) : W / 2, mx === mn ? H / 2 : H - 18 - (x.r.val - mn) / (mx - mn) * (H - 36)]);
    const lvOf = x => t.alpha ? EF.alphaLevel(t.alpha, x.r.val, x.st.g, EF.edadCurso(x.cc.curso) + 1) : null;
    EF.sheet(`Evolución · ${s.name}`, `<p class="sm mut">${h(t.name)}${t.unit ? " (" + h(t.unit) + ")" : ""} · ${t.higher ? "mejor cuanto más alto" : "mejor cuanto más bajo"}. Se juntan los registros de todas sus clases y cursos.</p>
      ${R.length > 1 ? `<svg viewBox="0 0 ${W} ${H}" width="100%" class="evo-svg"><polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="#1E7A4F" stroke-width="3"/>${pts.map((p, k) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${t.alpha && lvOf(R[k]) != null ? EF.ALPHA_COL[lvOf(R[k])] : "#1E7A4F"}"/><text x="${p[0]}" y="${p[1] - 9}" text-anchor="middle" font-size="11" font-weight="700">${String(R[k].r.val).replace(".", ",")}</text>`).join("")}</svg>` : ""}
      <ul class="list">${R.map(x => { const L = lvOf(x); return `<li><div class="grow"><b>${String(x.r.val).replace(".", ",")} ${h(t.unit || "")}</b><div class="s">${EF.fmtCorto(x.r.date)} ${x.r.date.slice(0, 4)} · ${h(x.cc.name)} (${EF.cursoTxt(x.cc.curso)})</div></div>${L != null ? `<span class="tag" style="background:${EF.ALPHA_COL[L]};color:#fff">${EF.ALPHA_LV[L]}</span>` : ""}</li>`; }).join("") || `<li class="mut">Sin registros.</li>`}</ul>`);
  };
  A.testAdd = () => { const n = EF.fieldVal("tn-n").trim(); if (!n) { EF.toast("Escribe un nombre"); return; } const t = { id: uid(), name: n, unit: EF.fieldVal("tn-u").trim(), higher: EF.fieldVal("tn-h") === "1" }; S().tests.push(t); U.testId = t.id; EF.save(); EF.closeSheet(); EF.go("evaluar/pruebas"); };
  A.testDel = () => { const t = S().tests.find(x => x.id === U.testId); EF.confirm("Borrar prueba", `Se borrará «${h(t.name)}» y todos sus registros.`, "Borrar", () => { S().tests = S().tests.filter(x => x.id !== t.id); S().testRes = S().testRes.filter(r => r.testId !== t.id); EF.save(); EF.rerender(); }, true); };
  A.ptRec = () => {
    const c = EF.activeClass(), t = S().tests.find(x => x.id === U.testId);
    EF.sheet(t.name, `<label class="f"><span>Fecha</span><input class="in" type="date" id="pr-d" value="${iso()}"></label>
      ${EF.presentes(c).map(s => `<div class="qrow"><div class="sm"><b>${h(s.name)}</b></div><input class="in" type="number" step="any" inputmode="decimal" data-s="${s.id}" placeholder="${h(t.unit)}"></div>`).join("")}`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Guardar", act: "ptSave", cls: "pri" }]);
  };
  A.ptSave = () => {
    const c = EF.activeClass(), day = EF.fieldVal("pr-d") || iso(); let n = 0;
    document.querySelectorAll("#sheet input[data-s]").forEach(inp => { if (inp.value !== "") { S().testRes = S().testRes.filter(r => !(r.testId === U.testId && r.stuId === inp.dataset.s && r.date === day)); S().testRes.push({ id: uid(), testId: U.testId, stuId: inp.dataset.s, classId: c.id, date: day, val: +String(inp.value).replace(",", ".") }); n++; } });
    EF.save(); EF.closeSheet(); EF.toast(`Guardados ${n} resultados`); EF.rerender();
  };
  A.xlsTest = () => EF.xlsTest(S().tests.find(x => x.id === U.testId), EF.activeClass());

  /* ================= NOTAS POR CRITERIO ================= */
  /* Media de cada criterio a partir de todos los ítems vinculados en todas las evaluaciones de la clase */
  EF.critGrades = c => {
    const out = {}, codes = new Set();
    S().evals.filter(e => e.classId === c.id).forEach(e => {
      const i = EF.inst(e.instId); if (!i) return;
      c.students.forEach(s => {
        i.rows.forEach(r => { if (!r.crit) return; const g = EF.rowGrade(e, i, r, s.id); if (g == null) return; codes.add(r.crit); const o = (out[s.id] = out[s.id] || {}); const x = (o[r.crit] = o[r.crit] || { sum: 0, w: 0, n: 0 }); x.sum += g * (+r.w || 1); x.w += +r.w || 1; x.n++; });
      });
    });
    const sorted = [...codes].sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
    return { codes: sorted, val: (sid, code) => { const x = (out[sid] || {})[code]; return x ? EF.round2(x.sum / x.w) : null; } };
  };
  function notasCrit() {
    const need = EF.needClass(); if (need) return `<div class="panel">${need}</div>`;
    const c = EF.activeClass(); U.classId = c.id;
    const G = EF.critGrades(c), L = EF.sortStu(c), reg = EF_CURR.REG[EF.region()];
    const fin = sid => { const v = G.codes.map(k => G.val(sid, k)).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    return `<div class="panel"><label class="f"><span>Clase</span>${EF.classSelect("ncCls", c.id)}</label>
      <p class="sm mut">Cada criterio recoge la media de todos los ítems vinculados a él en las evaluaciones de esta clase. La nota final es la media de los criterios. Exporta la tabla para pasarla a ${reg.plataforma}.</p>
      <div class="row"><button class="btn pri" data-act="xlsCrit" ${G.codes.length ? "" : "disabled"}>${I("down")}Descargar Excel</button><button class="btn" data-act="csvCrit" ${G.codes.length ? "" : "disabled"}>${I("down")}CSV</button></div></div>
      ${G.codes.length ? `<div class="panel tbl-wrap"><table class="tbl"><thead><tr><th>Alumno</th>${G.codes.map(k => `<th title="${h(EF_CURR.BRIEF[k] || "")}">${k}</th>`).join("")}<th>Final</th></tr></thead><tbody>${L.map(s => { const f = fin(s.id), q = EF.qual(f); return `<tr><td>${h(s.name)}</td>${G.codes.map(k => { const v = G.val(s.id, k); return `<td class="n-${EF.qual(v)}">${fmtN(v)}</td>`; }).join("")}<td><b class="n-${q}">${fmtN(f)} ${q}</b></td></tr>`; }).join("")}</tbody></table></div>`
        : `<div class="panel">${EF.empty("chart", "Cuando evalúes con instrumentos vinculados a criterios, aquí verás la nota de cada criterio.")}</div>`}`;
  }
  A.ncCls = (d, el) => { U.classId = el.value; EF.rerender(); };
  A.xlsCrit = () => EF.xlsCrit(EF.activeClass());
  A.csvCrit = () => {
    const c = EF.activeClass(), G = EF.critGrades(c);
    const rows = [["Alumno"].concat(G.codes, ["Nota final", "Calificación"])];
    EF.sortStu(c).forEach(s => { const v = G.codes.map(k => G.val(s.id, k)); const f = v.filter(x => x != null); const fn = f.length ? f.reduce((a, b) => a + b, 0) / f.length : null; rows.push([s.name].concat(v.map(x => x == null ? "" : EF.fmtNota(x)), [fn == null ? "" : EF.fmtNota(fn), EF.qual(fn)])); });
    const csv = "﻿" + rows.map(r => r.map(x => /[;"\n]/.test(x) ? `"${String(x).replace(/"/g, '""')}"` : x).join(";")).join("\r\n");
    EF.saveBlob(new Blob([csv], { type: "text/csv" }), EF.fname("Notas_por_criterio_" + c.name, "csv"));
  };
})();
