/* EFicaz · PATIO: herramientas para usar con una mano en clase */
(function () {
  "use strict";
  const { h, I, A, uid, fmtTime, pad } = EF;
  const S = () => EF.S, U = EF.ui;
  const T = {}; /* estado de la herramienta abierta */
  const tick = (fn, ms) => { const id = setInterval(fn, ms); const prev = EF.ui.stageStop; EF.ui.stageStop = () => { clearInterval(id); if (prev) prev(); }; return id; };
  const tools = id => document.getElementById("stage-tools");

  const LIST = [
    ["Marcar y competir", [["marcador", "trophy", "Marcador", "Puntos de 2 a 4 equipos, en grande"], ["torneos", "flag", "Torneos", "Liga, eliminatoria, grupos, suizo, rey de la pista…"]]],
    ["Tiempo", [["crono", "timer", "Cronómetro", "Cronómetro con vueltas y cuenta atrás"], ["intervalos", "interval", "Intervalos", "Tabata, HIIT y series con avisos"], ["multicrono", "run", "Multicrono", "Tiempos y vueltas de cada alumno"], ["circuito", "circuit", "Circuito", "Estaciones con rotación automática"]]],
    ["Sortear", [["ruleta", "wheel", "Ruleta", "Nombres o retos al azar"], ["azar", "dice", "Alumno al azar", "Sorteo sin repetir"], ["equipos", "team", "Equipos", "Equilibrados por nivel o mixtos"]]],
    ["Explicar y ordenar", [["proyector", "full", "Modo proyector", "La sesión de hoy en grande para la pizarra digital"], ["pizarra", "pen", "Pizarra táctica", "Campos, fichas y dibujo con el dedo"], ["ruido", "noise", "Semáforo de ruido", "Usa el micrófono para medir el ruido"]]]
  ];
  EF.V.patio = function (sub, arg) {
    if (!S().tours) S().tours = [];
    if (sub === "torneo" && arg[0]) return EF.torneoView(arg[0]);
    if (sub === "torneos") return EF.torneosView();
    return LIST.map(g => `<div class="toolgroup">${g[0]}</div><div class="tools">${g[1].map(t => `<button class="tool" data-act="tool" data-t="${t[0]}">${I(t[1])}<b>${t[2]}</b><span>${t[3]}</span></button>`).join("")}</div>`).join("")
      + `<div class="panel" style="margin-top:18px"><label class="check"><input type="checkbox" data-ch="solToggle" ${S().settings.sol ? "checked" : ""}> <span><b>Modo sol</b><br><span class="sm mut">Más contraste y letra más grande para leer la pantalla al aire libre.</span></span></label></div>`;
  };
  A.solToggle = (d, el) => { S().settings.sol = el.checked; document.documentElement.classList.toggle("sol", el.checked); EF.save(); };
  A.tool = d => {
    const fn = { marcador, crono, intervalos, multicrono, circuito, ruleta, azar, pizarra, ruido }[d.t];
    if (d.t === "torneos") return EF.go("patio/torneos");
    if (d.t === "proyector") return A.pjPick();
    if (d.t === "equipos") return EF.go("clases/equipos");
    if (fn) fn();
  };

  /* ================= MARCADOR ================= */
  function marcador() {
    if (!T.sc || U.scoreTeams) {
      const base = U.scoreTeams || [{ name: "Rojo", color: "#D2392B" }, { name: "Azul", color: "#2457A6" }];
      T.sc = base.slice(0, 4).map(t => ({ name: t.name, color: t.color, pts: 0 })); U.scoreTeams = null;
    }
    EF.stage("Marcador", "");
    tools().innerHTML = `<button class="ibtn" data-act="scN" aria-label="Número de equipos">${I("clases")}</button><button class="ibtn" data-act="scReset" aria-label="Poner a cero">${I("reset")}</button>`;
    scDraw();
  }
  function scDraw() {
    const n = T.sc.length;
    EF.stageBody(`<div class="score" style="grid-template-columns:repeat(${n > 2 ? 2 : n},1fr)">${T.sc.map((t, i) => `<div class="side" style="--tc:${t.color};--tt:${EF.textOn(t.color)}">
      <input value="${h(t.name)}" data-ch="scName" data-i="${i}" aria-label="Nombre del equipo">
      <div class="big num" data-act="scAdd" data-i="${i}" data-v="1" role="button" aria-label="Sumar un punto">${t.pts}</div>
      <div class="row"><button class="btn" data-act="scAdd" data-i="${i}" data-v="-1">−1</button><button class="btn" data-act="scAdd" data-i="${i}" data-v="2">+2</button><button class="btn" data-act="scAdd" data-i="${i}" data-v="3">+3</button></div></div>`).join("")}</div>
      <p class="mut sm" style="text-align:center;margin-top:10px">Toca el número para sumar un punto.</p>`);
  }
  A.scAdd = d => { const t = T.sc[+d.i]; t.pts = Math.max(0, t.pts + +d.v); EF.vibrate(30); scDraw(); };
  A.scName = (d, el) => { T.sc[+d.i].name = el.value; };
  A.scReset = () => { T.sc.forEach(t => t.pts = 0); scDraw(); };
  A.scN = () => { const n = T.sc.length % 4 + 1 < 2 ? 2 : T.sc.length % 4 + 1; while (T.sc.length < n) { const c = EF.COLORS[T.sc.length]; T.sc.push({ name: c[0], color: c[1], pts: 0 }); } T.sc = T.sc.slice(0, n); scDraw(); };

  /* ================= CRONÓMETRO Y CUENTA ATRÁS ================= */
  function crono() {
    T.cr = T.cr || { mode: "crono", run: false, start: 0, acc: 0, laps: [], cd: 60000, cdLeft: 60000, cdRun: false, cdEnd: 0, beeped: {} };
    EF.stage("Cronómetro", "");
    tools().innerHTML = "";
    crDraw();
    tick(crTick, 100);
  }
  const crNow = () => T.cr.acc + (T.cr.run ? Date.now() - T.cr.start : 0);
  function crDraw() {
    const c = T.cr;
    const seg = `<div class="row" style="justify-content:center"><div class="seg">${[["crono", "Cronómetro"], ["cd", "Cuenta atrás"]].map(x => `<button data-act="crMode" data-v="${x[0]}" aria-pressed="${c.mode === x[0]}">${x[1]}</button>`).join("")}</div></div>`;
    if (c.mode === "crono") {
      EF.stageBody(`${seg}<div class="big clock" id="cr-t">${fmtTime(crNow(), true)}</div>
        <div class="row" style="justify-content:center"><button class="btn pri" style="min-width:130px;min-height:60px;font-size:20px" data-act="crGo">${I(c.run ? "pause" : "play")}${c.run ? "Pausa" : "Empezar"}</button>
        <button class="btn" style="min-height:60px" data-act="crLap" ${c.run ? "" : "disabled"}>${I("flag")}Vuelta</button><button class="btn" style="min-height:60px" data-act="crReset">${I("reset")}</button></div>
        <ul class="list laps" style="margin-top:16px">${c.laps.map((l, i) => `<li><span class="grow">Vuelta ${c.laps.length - i}</span><span class="mut">+${fmtTime(l.d, true)}</span><b style="margin-left:14px">${fmtTime(l.t, true)}</b></li>`).join("")}</ul>`);
    } else {
      EF.stageBody(`${seg}<div class="big clock" id="cr-t">${fmtTime(c.cdRun ? c.cdEnd - Date.now() : c.cdLeft)}</div>
        <div class="chips" style="justify-content:center;margin-bottom:14px">${[30, 60, 120, 180, 300, 600].map(s => `<button class="chip" data-act="cdSet" data-v="${s}" aria-pressed="${c.cd === s * 1000}">${s < 60 ? s + " s" : s / 60 + " min"}</button>`).join("")}<button class="chip" data-act="cdPlus" data-v="-30">−30 s</button><button class="chip" data-act="cdPlus" data-v="30">+30 s</button></div>
        <div class="row" style="justify-content:center"><button class="btn pri" style="min-width:150px;min-height:60px;font-size:20px" data-act="cdGo">${I(c.cdRun ? "pause" : "play")}${c.cdRun ? "Pausa" : "Empezar"}</button><button class="btn" style="min-height:60px" data-act="cdReset">${I("reset")}</button></div>`);
    }
  }
  function crTick() {
    const c = T.cr, el = document.getElementById("cr-t"); if (!el) return;
    if (c.mode === "crono") { el.textContent = fmtTime(crNow(), true); return; }
    if (!c.cdRun) return;
    const left = c.cdEnd - Date.now(), s = Math.ceil(left / 1000);
    el.textContent = fmtTime(left + 999);
    if (s <= 3 && s > 0 && !c.beeped[s]) { c.beeped[s] = 1; EF.beep(880, 0.15); }
    if (left <= 0) { c.cdRun = false; c.cdLeft = 0; EF.whistle(); const st = document.getElementById("stage"); st.classList.add("rest"); setTimeout(() => st && st.classList.remove("rest"), 2500); crDraw(); }
  }
  A.crMode = d => { T.cr.mode = d.v; crDraw(); };
  A.crGo = () => { const c = T.cr; if (c.run) { c.acc += Date.now() - c.start; c.run = false; } else { c.start = Date.now(); c.run = true; EF.beep(1200, 0.08); } crDraw(); };
  A.crLap = () => { const t = crNow(), prev = T.cr.laps[0] ? T.cr.laps[0].t : 0; T.cr.laps.unshift({ t, d: t - prev }); EF.vibrate(40); crDraw(); };
  A.crReset = () => { Object.assign(T.cr, { run: false, acc: 0, laps: [] }); crDraw(); };
  A.cdSet = d => { Object.assign(T.cr, { cd: +d.v * 1000, cdLeft: +d.v * 1000, cdRun: false, beeped: {} }); crDraw(); };
  A.cdPlus = d => { const c = T.cr; if (c.cdRun) c.cdEnd += +d.v * 1000; else c.cdLeft = Math.max(5000, c.cdLeft + +d.v * 1000); crDraw(); };
  A.cdGo = () => { const c = T.cr; if (c.cdRun) { c.cdLeft = c.cdEnd - Date.now(); c.cdRun = false; } else { if (c.cdLeft <= 0) c.cdLeft = c.cd; c.cdEnd = Date.now() + c.cdLeft; c.cdRun = true; c.beeped = {}; EF.beep(1200, 0.08); } crDraw(); };
  A.cdReset = () => { Object.assign(T.cr, { cdRun: false, cdLeft: T.cr.cd, beeped: {} }); crDraw(); };

  /* ================= INTERVALOS ================= */
  const PRE = [["Tabata", 20, 10, 8, 1], ["HIIT 40/20", 40, 20, 6, 1], ["30/30", 30, 30, 10, 1], ["Series 3×5", 45, 15, 5, 3]];
  function intervalos() {
    T.iv = T.iv || { work: 20, rest: 10, rounds: 8, sets: 1, setRest: 60, prep: 10, run: false };
    EF.stage("Intervalos", "");
    tools().innerHTML = "";
    ivConfig();
  }
  function ivConfig() {
    const v = T.iv;
    const num = (k, l, step) => `<label class="f"><span>${l}</span><div class="row nw"><button class="btn stp" data-act="ivPlus" data-k="${k}" data-v="-${step}">−</button><input class="in grow" style="text-align:center;font-size:22px;font-weight:700;padding:6px 2px;min-width:0" type="number" value="${v[k]}" data-ch="ivSet" data-k="${k}"><button class="btn stp" data-act="ivPlus" data-k="${k}" data-v="${step}">+</button></div></label>`;
    const total = v.prep + v.sets * (v.rounds * v.work + (v.rounds - 1) * v.rest) + (v.sets - 1) * v.setRest;
    EF.stageBody(`<div class="chips" style="margin-bottom:14px">${PRE.map((p, i) => `<button class="chip" data-act="ivPre" data-i="${i}">${p[0]}</button>`).join("")}</div>
      <div class="grid2">${num("work", "Trabajo (s)", 5)}${num("rest", "Descanso (s)", 5)}${num("rounds", "Repeticiones", 1)}${num("sets", "Series", 1)}${num("setRest", "Descanso entre series (s)", 15)}${num("prep", "Preparación (s)", 5)}</div>
      <p class="mut" style="text-align:center">Duración total: <b>${fmtTime(total * 1000)}</b></p>
      <button class="btn pri blk" style="min-height:62px;font-size:22px;margin-top:auto" data-act="ivStart">${I("play")}Empezar</button>`);
  }
  A.ivPre = d => { const p = PRE[+d.i]; Object.assign(T.iv, { work: p[1], rest: p[2], rounds: p[3], sets: p[4] }); ivConfig(); };
  A.ivPlus = d => { T.iv[d.k] = Math.max(d.k === "rounds" || d.k === "sets" ? 1 : 0, T.iv[d.k] + +d.v); ivConfig(); };
  A.ivSet = (d, el) => { T.iv[d.k] = Math.max(0, +el.value || 0); };
  A.ivStart = () => {
    const v = T.iv, seq = [];
    if (v.prep) seq.push(["prep", "Preparados", v.prep, 0, 0]);
    for (let s = 1; s <= v.sets; s++) {
      for (let r = 1; r <= v.rounds; r++) { seq.push(["work", "¡Trabajo!", v.work, r, s]); if (r < v.rounds && v.rest) seq.push(["rest", "Descanso", v.rest, r, s]); }
      if (s < v.sets && v.setRest) seq.push(["rest", "Descanso entre series", v.setRest, v.rounds, s]);
    }
    T.ivRun = { seq, i: 0, end: Date.now() + seq[0][2] * 1000, paused: 0, beeped: {} };
    ivPhase();
    tick(ivTick, 100);
  };
  function ivPhase(silent) {
    const R = T.ivRun, p = R.seq[R.i], v = T.iv, nx = R.seq[R.i + 1];
    const st = document.getElementById("stage"); st.className = "stage " + p[0];
    EF.stageBody(`<div class="phase">${p[1]}</div><div class="big clock" id="iv-t">${R.paused ? Math.ceil(R.paused / 1000) : silent ? Math.max(0, Math.ceil((R.end - Date.now()) / 1000)) : p[2]}</div>
      <p class="phase" style="font-size:24px">${p[3] ? `Repetición ${p[3]} de ${v.rounds}${v.sets > 1 ? ` · serie ${p[4]} de ${v.sets}` : ""}` : "&nbsp;"}</p>
      <p class="mut" style="text-align:center">${nx ? "Después: " + nx[1].toLowerCase() + " " + nx[2] + " s" : "Último intervalo"}</p>
      <div class="row" style="justify-content:center;margin-top:auto"><button class="btn pri" style="min-width:150px;min-height:60px;font-size:20px" data-act="ivPause">${I(R.paused ? "play" : "pause")}${R.paused ? "Seguir" : "Pausa"}</button><button class="btn" style="min-height:60px" data-act="ivSkip">Saltar</button><button class="btn" style="min-height:60px" data-act="ivStop">${I("x")}Parar</button></div>`);
    if (silent) return;
    if (p[0] === "work") { EF.beep(1500, 0.3); EF.vibrate(250); } else EF.beep(600, 0.3);
  }
  function ivTick() {
    const R = T.ivRun; if (!R || R.paused) return;
    const el = document.getElementById("iv-t"); if (!el) return;
    const left = R.end - Date.now(), s = Math.ceil(left / 1000);
    el.textContent = Math.max(0, s);
    if (s <= 3 && s > 0 && !R.beeped[R.i + "_" + s]) { R.beeped[R.i + "_" + s] = 1; EF.beep(900, 0.1); }
    if (left <= 0) {
      R.i++;
      if (R.i >= R.seq.length) { EF.whistle(); T.ivRun = null; document.getElementById("stage").className = "stage"; EF.stageBody(`<div class="phase" style="margin-top:20vh">¡Terminado!</div><button class="btn pri" style="margin:30px auto 0;min-width:180px" data-act="ivBack">Volver</button>`); return; }
      R.end = Date.now() + R.seq[R.i][2] * 1000; ivPhase();
    }
  }
  A.ivPause = () => { const R = T.ivRun; if (R.paused) { R.end = Date.now() + R.paused; R.paused = 0; } else R.paused = Math.max(1, R.end - Date.now()); ivPhase(true); };
  A.ivSkip = () => { T.ivRun.end = Date.now(); T.ivRun.paused = 0; ivTick(); };
  A.ivStop = () => { T.ivRun = null; document.getElementById("stage").className = "stage"; ivConfig(); };
  A.ivBack = () => ivConfig();

  /* ================= MULTICRONO ================= */
  function multicrono() {
    if (!S().classes.length) { EF.toast("Primero crea una clase"); return; }
    const c = EF.activeClass();
    T.mc = T.mc && T.mc.classId === c.id ? T.mc : { classId: c.id, mode: "vueltas", target: 0, run: false, start: 0, rec: {}, done: false };
    EF.stage("Multicrono", "");
    tools().innerHTML = `<button class="ibtn" data-act="mcReset" aria-label="Reiniciar">${I("reset")}</button>`;
    mcDraw(); tick(mcTick, 100);
  }
  function mcDraw() {
    const m = T.mc, c = EF.cls(m.classId), L = EF.presentes(c);
    const head = m.run || m.done ? "" : `<div class="grid2"><label class="f"><span>Clase</span><select class="in" data-ch="mcCls">${S().classes.map(x => `<option value="${x.id}" ${x.id === m.classId ? "selected" : ""}>${h(x.name)}</option>`).join("")}</select></label>
      <label class="f"><span>Vueltas para terminar (0 = sin límite)</span><input class="in" type="number" min="0" value="${m.target}" data-ch="mcTarget"></label></div>`;
    EF.stageBody(`${head}<div class="big clock" style="font-size:clamp(64px,18vw,130px);margin:8px 0" id="mc-t">${fmtTime(m.run ? Date.now() - m.start : (m.stop || 0), true)}</div>
      <div class="row" style="justify-content:center;margin-bottom:12px">${m.run ? `<button class="btn" data-act="mcStop">${I("pause")}Terminar</button>` : (m.done ? `<button class="btn pri" data-act="mcSave">${I("check")}Guardar como prueba física</button>` : `<button class="btn pri" style="min-width:160px;min-height:56px;font-size:20px" data-act="mcGo">${I("play")}Salida</button>`)}</div>
      <p class="mut sm" style="text-align:center;margin:0 0 10px">${m.run ? "Toca a cada alumno cuando pase por meta." : m.done ? "Resultados: último tiempo de cada alumno." : "Pulsa «Salida» y toca a cada alumno al cruzar la línea."}</p>
      <div class="runners">${L.map(s => { const r = m.rec[s.id] || []; const fin = m.target && r.length >= m.target; return `<button class="runner ${fin ? "fin" : ""}" data-act="mcHit" data-s="${s.id}" ${m.run && !fin ? "" : "disabled"}>${h(EF.nomPila(s.name))}<small>${r.length ? fmtTime(r[r.length - 1], true) : "—"}</small>${r.length ? `<span class="xs">${r.length} v.</span>` : ""}</button>`; }).join("")}</div>`);
  }
  function mcTick() { const el = document.getElementById("mc-t"); if (el && T.mc.run) el.textContent = fmtTime(Date.now() - T.mc.start, true); }
  A.mcCls = (d, el) => { U.classId = el.value; T.mc = { classId: el.value, mode: "vueltas", target: T.mc.target, run: false, rec: {} }; mcDraw(); };
  A.mcTarget = (d, el) => { T.mc.target = Math.max(0, +el.value || 0); };
  A.mcGo = () => { Object.assign(T.mc, { run: true, start: Date.now(), rec: {}, done: false }); EF.whistle(); mcDraw(); };
  A.mcHit = d => { const m = T.mc; (m.rec[d.s] = m.rec[d.s] || []).push(Date.now() - m.start); EF.vibrate(35); const L = EF.presentes(EF.cls(m.classId)); if (m.target && L.every(s => (m.rec[s.id] || []).length >= m.target)) A.mcStop(); else mcDraw(); };
  A.mcStop = () => { Object.assign(T.mc, { run: false, done: true, stop: Date.now() - T.mc.start }); EF.beep(700, .3); mcDraw(); };
  A.mcReset = () => { Object.assign(T.mc, { run: false, done: false, rec: {}, stop: 0 }); mcDraw(); };
  A.mcSave = () => {
    EF.sheet("Guardar tiempos", `<p class="sm mut">Se guarda el último tiempo de cada alumno (en segundos) en Pruebas físicas.</p>
      <label class="f"><span>Prueba</span><select class="in" id="mc-test"><option value="">Nueva prueba…</option>${S().tests.map(t => `<option value="${t.id}">${h(t.name)} (${h(t.unit)})</option>`).join("")}</select></label>
      <label class="f"><span>Nombre si es nueva</span><input class="in" id="mc-name" placeholder="Ej.: Carrera de 600 m"></label>`, [{ label: "Cancelar", act: "closeSheet" }, { label: "Guardar", act: "mcSaveOk", cls: "pri" }]);
  };
  A.mcSaveOk = () => {
    let tid = EF.fieldVal("mc-test");
    if (!tid) { const t = { id: uid(), name: EF.fieldVal("mc-name").trim() || "Carrera", unit: "s", higher: false }; S().tests.push(t); tid = t.id; }
    let n = 0; const day = EF.iso();
    Object.entries(T.mc.rec).forEach(([sid, r]) => { if (r.length) { S().testRes.push({ id: uid(), testId: tid, stuId: sid, classId: T.mc.classId, date: day, val: Math.round(r[r.length - 1] / 100) / 10 }); n++; } });
    EF.save(); EF.closeSheet(); EF.toast(`Guardados ${n} tiempos`);
  };

  /* ================= CIRCUITO ================= */
  function circuito() {
    T.ci = T.ci || { st: ["Saltos a la comba", "Lanzamientos a canasta", "Equilibrio en banco", "Zigzag con balón", "Abdominales", "Skipping"], work: 60, change: 15, laps: 1 };
    EF.stage("Circuito por estaciones", "");
    tools().innerHTML = "";
    ciConfig();
  }
  function ciConfig() {
    const c = T.ci, L = S().circuits || (S().circuits = []);
    const cur = L.find(x => x.id === c.savedId);
    EF.stageBody(`<div class="ci-saved">${L.length ? `<label class="f" style="margin:0"><span>Mis circuitos</span><select class="in" data-ch="ciLoad"><option value="">${cur ? "— Circuito nuevo —" : "Elige uno guardado…"}</option>${L.map(x => `<option value="${x.id}" ${x.id === c.savedId ? "selected" : ""}>${h(x.name)} (${x.st.length} estaciones)</option>`).join("")}</select></label>` : `<p class="mut sm" style="margin:0">Guarda este circuito para usarlo otro día sin volver a escribirlo.</p>`}
        <div class="row" style="margin-top:8px"><button class="btn sm" data-act="ciSave">${I("down")}${cur ? "Guardar cambios" : "Guardar circuito"}</button>${cur ? `<button class="btn sm" data-act="ciSaveAs">${I("copy")}Guardar como nuevo</button><button class="btn sm" data-act="ciDel">${I("trash")}Borrar</button>` : ""}</div></div>
      <label class="f"><span>Estaciones (una por línea; habrá un grupo por estación)</span><textarea class="in" rows="6" data-ch="ciSt">${h(c.st.join("\n"))}</textarea></label>
      <div class="grid3"><label class="f"><span>Trabajo (s)</span><input class="in" type="number" value="${c.work}" data-ch="ciN" data-k="work"></label><label class="f"><span>Cambio (s)</span><input class="in" type="number" value="${c.change}" data-ch="ciN" data-k="change"></label><label class="f"><span>Vueltas</span><input class="in" type="number" min="1" value="${c.laps}" data-ch="ciN" data-k="laps"></label></div>
      <p class="mut sm">Coloca las estaciones en la pista en este orden, formando un círculo en sentido contrario a las agujas del reloj. Al sonar el silbato, cada grupo pasa a la estación siguiente, que es la que tiene al lado.</p>
      ${c.st.length >= 2 ? ciRing(null, '<small>Sentido ↺</small>') : ""}
      <button class="btn pri blk" style="min-height:60px;font-size:21px;margin-top:auto" data-act="ciStart">${I("play")}Empezar circuito</button>`);
  }
  A.ciSt = (d, el) => { T.ci.st = el.value.split("\n").map(x => x.trim()).filter(Boolean); ciConfig(); };
  const ciSnap = () => ({ st: T.ci.st.slice(), work: T.ci.work, change: T.ci.change, laps: T.ci.laps });
  const ciAskSave = (asNew) => {
    const L = S().circuits, cur = !asNew && L.find(x => x.id === T.ci.savedId);
    if (T.ci.st.length < 2) { EF.toast("Pon al menos dos estaciones"); return; }
    if (cur) { Object.assign(cur, ciSnap()); EF.save(); EF.toast("Circuito actualizado"); ciConfig(); return; }
    EF.ask("Guardar circuito", "Nombre del circuito", "", name => {
      name = name || "Circuito " + (L.length + 1);
      const ex = L.find(x => x.name.toLowerCase() === name.toLowerCase());
      if (ex) { Object.assign(ex, ciSnap()); T.ci.savedId = ex.id; } else { const n = Object.assign({ id: uid(), name }, ciSnap()); L.push(n); T.ci.savedId = n.id; }
      EF.save(); EF.toast("Circuito guardado"); ciConfig();
    }, "Ej.: Circuito de saltos 3.º");
  };
  A.ciSave = () => ciAskSave(false);
  A.ciSaveAs = () => ciAskSave(true);
  A.ciLoad = (d, el) => {
    const x = S().circuits.find(c => c.id === el.value);
    if (x) T.ci = Object.assign({ savedId: x.id }, JSON.parse(JSON.stringify({ st: x.st, work: x.work, change: x.change, laps: x.laps })));
    else T.ci.savedId = null;
    ciConfig();
  };
  A.ciDel = () => { const x = S().circuits.find(c => c.id === T.ci.savedId); if (!x) return;
    EF.confirm("Borrar circuito", `¿Borrar «${h(x.name)}» de tus circuitos?`, "Borrar", () => { S().circuits = S().circuits.filter(c => c.id !== x.id); T.ci.savedId = null; EF.save(); ciConfig(); }, true); };
  A.ciN = (d, el) => { T.ci[d.k] = Math.max(d.k === "laps" ? 1 : 0, +el.value || 0); };
  A.ciStart = () => {
    const c = T.ci, n = c.st.length; if (n < 2) { EF.toast("Pon al menos dos estaciones"); return; }
    const seq = []; const rots = n * c.laps;
    for (let r = 0; r < rots; r++) { seq.push(["work", r]); if (r < rots - 1 && c.change) seq.push(["change", r]); }
    T.ciRun = { seq, i: 0, end: Date.now() + c.work * 1000, beeped: {} };
    EF.whistle(); ciDraw(); tick(ciTick, 200);
  };
  /* Estaciones colocadas en círculo en el orden escrito, en sentido contrario a las agujas del reloj.
     Cada grupo pasa siempre a la estación siguiente de la lista, que es la que tiene al lado. */
  function ciRing(rot, center) {
    const c = T.ci, n = c.st.length;
    const pos = k => { const a = (90 + k * 360 / n) * Math.PI / 180; return [50 + 38 * Math.cos(a), 50 - 38 * Math.sin(a)]; };
    const arcs = c.st.map((_, k) => { const a1 = (90 + k * 360 / n + 360 / n * .3) * Math.PI / 180, a2 = (90 + (k + 1) * 360 / n - 360 / n * .3) * Math.PI / 180, r = 38;
      return `<path d="M${50 + r * Math.cos(a1)} ${50 - r * Math.sin(a1)} A${r} ${r} 0 0 0 ${50 + r * Math.cos(a2)} ${50 - r * Math.sin(a2)}" marker-end="url(#ci-ah)"/>`; }).join("");
    const w = n <= 4 ? 34 : n <= 6 ? 30 : n <= 8 ? 26 : 22;
    return `<div class="ci-ring" style="--w:${w}%">
      <svg viewBox="0 0 100 100" aria-hidden="true"><defs><marker id="ci-ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 10 5 0 10z" fill="rgba(255,255,255,.75)"/></marker></defs><g fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1" stroke-dasharray="2 2">${arcs}</g></svg>
      ${c.st.map((name, k) => { const [x, y] = pos(k); const g = rot == null ? k : ((k - rot) % n + n) % n; const col = EF.COLORS[g % EF.COLORS.length];
        return `<div class="ci-st" style="left:${x}%;top:${y}%;--gc:${col[1]};--gt:${EF.textOn(col[1])}"><i>${k + 1}</i><b>${h(name)}</b>${rot == null ? "" : `<span>${col[0]}</span>`}</div>`; }).join("")}
      <div class="ci-center">${center || ""}</div></div>`;
  }
  function ciDraw() {
    const c = T.ci, R = T.ciRun, p = R.seq[R.i], n = c.st.length, rot = p[1] + (p[0] === "change" ? 1 : 0);
    document.getElementById("stage").className = "stage " + (p[0] === "work" ? "work" : "prep");
    EF.stageBody(`<div class="phase">${p[0] === "work" ? "¡A trabajar!" : "Cambio: a la estación siguiente ↺"}</div>
      ${ciRing(rot % n, `<div class="big" id="ci-t" style="font-size:clamp(40px,13vw,72px)"></div><small>Rotación ${Math.min(rot, n * c.laps - 1) + 1}/${n * c.laps}</small>`)}
      <div class="row" style="justify-content:center;margin-top:auto"><button class="btn" data-act="ciSkip">Saltar</button><button class="btn" data-act="ciStop">${I("x")}Parar</button></div>`);
  }
  function ciTick() {
    const R = T.ciRun; if (!R) return; const el = document.getElementById("ci-t"); if (!el) return;
    const left = R.end - Date.now(), s = Math.ceil(left / 1000); el.textContent = fmtTime(Math.max(0, left) + 999);
    if (s <= 3 && s > 0 && !R.beeped[R.i + "_" + s]) { R.beeped[R.i + "_" + s] = 1; EF.beep(900, .1); }
    if (left <= 0) { R.i++; if (R.i >= R.seq.length) { EF.whistle(); T.ciRun = null; document.getElementById("stage").className = "stage"; EF.stageBody(`<div class="phase" style="margin-top:20vh">Circuito terminado</div><button class="btn pri" style="margin:30px auto 0" data-act="ciStop">Volver</button>`); return; }
      const p = R.seq[R.i]; R.end = Date.now() + (p[0] === "work" ? T.ci.work : T.ci.change) * 1000; EF.whistle(); ciDraw(); }
  }
  A.ciSkip = () => { T.ciRun.end = Date.now(); };
  A.ciStop = () => { T.ciRun = null; document.getElementById("stage").className = "stage"; ciConfig(); };

  /* temporizador de una sesión de la agenda: encadena los juegos con su duración */
  EF.patioSessionTimer = games => {
    if (!games.length) return;
    T.ses = { games, i: 0, end: Date.now() + games[0].dur * 60000, paused: 0 };
    EF.stage("Sesión en marcha", "");
    tools().innerHTML = "";
    sesDraw(); EF.whistle();
    tick(() => {
      const R = T.ses; if (!R || R.paused) return; const el = document.getElementById("ses-t"); if (!el) return;
      const left = R.end - Date.now(); el.textContent = fmtTime(Math.max(0, left) + 999);
      if (left <= 0) { R.i++; EF.whistle(); if (R.i >= R.games.length) { EF.stageBody(`<div class="phase" style="margin-top:20vh">Sesión terminada</div>`); T.ses = null; return; } R.end = Date.now() + R.games[R.i].dur * 60000; sesDraw(); }
    }, 250);
  };
  function sesDraw() {
    const R = T.ses, g = R.games[R.i], nx = R.games[R.i + 1];
    EF.stageBody(`<p class="mut" style="text-align:center;margin:0">Juego ${R.i + 1} de ${R.games.length} · ${h(g.cat)}</p><div class="phase" style="font-size:36px;margin-top:6px">${h(g.name)}</div>
      <div class="big clock" id="ses-t" style="font-size:clamp(80px,22vw,170px)">${fmtTime((R.paused || Math.max(0, R.end - Date.now())) + 999)}</div><p style="text-align:center;max-width:60ch;margin:0 auto">${h(g.desc)}</p>
      <p class="mut" style="text-align:center;margin-top:14px">${nx ? "Después: " + h(nx.name) : "Último juego"}</p>
      <div class="row" style="justify-content:center;margin-top:auto"><button class="btn pri" data-act="sesTPause">${I(R.paused ? "play" : "pause")}${R.paused ? "Seguir" : "Pausa"}</button><button class="btn" data-act="sesTNext">Siguiente juego</button></div>`);
  }
  A.sesTPause = () => { const R = T.ses; if (R.paused) { R.end = Date.now() + R.paused; R.paused = 0; } else R.paused = Math.max(1, R.end - Date.now()); sesDraw(); };
  A.sesTNext = () => { T.ses.end = Date.now(); T.ses.paused = 0; };

  /* ================= RULETA ================= */
  function ruleta() {
    const c = EF.activeClass();
    T.ru = T.ru || { src: c ? "clase" : "texto", txt: "Calentamiento libre\nReto de equilibrio\n10 saltos\nPase de pecho\nBaile de 20 segundos\nCarrera hacia atrás", items: [], rot: 0, res: "" };
    EF.stage("Ruleta", "");
    tools().innerHTML = "";
    ruItems(); ruDraw();
  }
  function ruItems() { const r = T.ru, c = EF.activeClass(); r.items = r.src === "clase" && c ? EF.presentes(c).map(s => EF.nomCorto(s.name)) : r.txt.split("\n").map(x => x.trim()).filter(Boolean); }
  function ruDraw() {
    const r = T.ru;
    EF.stageBody(`<div class="row" style="justify-content:center"><div class="seg">${[["clase", "Alumnado"], ["texto", "Mi lista"]].map(x => `<button data-act="ruSrc" data-v="${x[0]}" aria-pressed="${r.src === x[0]}">${x[1]}</button>`).join("")}</div>${r.src === "clase" && S().classes.length ? `<select class="in" style="width:auto" data-ch="ruCls">${S().classes.map(x => `<option value="${x.id}" ${x.id === (EF.activeClass() || {}).id ? "selected" : ""}>${h(x.name)}</option>`).join("")}</select>` : ""}</div>
      ${r.src === "texto" ? `<textarea class="in" rows="3" style="margin-top:8px" data-ch="ruTxt">${h(r.txt)}</textarea>` : ""}
      <div class="wheel-wrap"><div class="pin"></div><canvas id="ru-c" width="600" height="600"></canvas></div>
      <div class="pick big" style="font-size:clamp(34px,9vw,64px);margin:0 0 10px" id="ru-res">${h(r.res || "")}</div>
      <div class="row" style="justify-content:center"><button class="btn pri" style="min-width:170px;min-height:58px;font-size:20px" data-act="ruSpin">${I("wheel")}Girar</button>${r.res && r.src === "texto" ? `<button class="btn" data-act="ruDrop">Quitar «${h(r.res)}»</button>` : ""}</div>`);
    ruPaint();
  }
  function ruPaint() {
    const cv = document.getElementById("ru-c"); if (!cv) return; const x = cv.getContext("2d"), r = T.ru, n = Math.max(1, r.items.length), R = 290;
    const cols = ["#1E7A4F", "#C98E4E", "#2457A6", "#C23B2E", "#E3B23C", "#6E4AA8", "#0E7C86", "#B5487A"];
    x.clearRect(0, 0, 600, 600); x.save(); x.translate(300, 300); x.rotate(r.rot);
    for (let i = 0; i < n; i++) {
      const a0 = i * 2 * Math.PI / n, a1 = (i + 1) * 2 * Math.PI / n;
      x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, a0, a1); x.closePath(); x.fillStyle = cols[i % cols.length]; if (n % cols.length === 1 && i === n - 1) x.fillStyle = cols[1]; x.fill();
      x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 2; x.stroke();
      x.save(); x.rotate((a0 + a1) / 2); x.fillStyle = "#fff"; x.font = `600 ${n > 24 ? 16 : n > 14 ? 20 : 26}px Barlow, sans-serif`; x.textAlign = "right"; x.textBaseline = "middle";
      const t = (r.items[i] || "").slice(0, 22); x.fillText(t, R - 16, 0); x.restore();
    }
    x.restore(); x.beginPath(); x.arc(300, 300, 34, 0, 7); x.fillStyle = "#0F3B2A"; x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.stroke();
  }
  A.ruSrc = d => { T.ru.src = d.v; T.ru.res = ""; ruItems(); ruDraw(); };
  A.ruCls = (d, el) => { U.classId = el.value; ruItems(); ruDraw(); };
  A.ruTxt = (d, el) => { T.ru.txt = el.value; ruItems(); ruPaint(); };
  A.ruDrop = () => { const r = T.ru; r.txt = r.txt.split("\n").filter(x => x.trim() !== r.res).join("\n"); r.res = ""; ruItems(); ruDraw(); };
  A.ruSpin = () => {
    const r = T.ru, n = r.items.length; if (!n || r.spinning) return;
    const win = Math.floor(Math.random() * n), seg = 2 * Math.PI / n;
    /* el puntero está arriba (−90°): colocamos el centro del sector ganador ahí */
    const target = -Math.PI / 2 - (win + 0.5) * seg + (Math.random() - .5) * seg * .6;
    const from = r.rot, to = target - 2 * Math.PI * (6 + Math.floor(Math.random() * 3)) + Math.ceil((from - target) / (2 * Math.PI)) * 2 * Math.PI;
    const t0 = performance.now(), D = 4200; r.spinning = true; document.getElementById("ru-res").textContent = "";
    let lastSeg = -1;
    const step = now => {
      const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      r.rot = from + (to - from) * e; ruPaint();
      const sg = Math.floor(((-Math.PI / 2 - r.rot) % (2 * Math.PI) + 4 * Math.PI) % (2 * Math.PI) / seg); if (sg !== lastSeg) { lastSeg = sg; EF.beep(1400, .02, .15); }
      if (k < 1 && document.getElementById("ru-c")) requestAnimationFrame(step); else { r.spinning = false; r.res = r.items[win]; EF.whistle(); ruDraw(); }
    };
    requestAnimationFrame(step);
  };

  /* ================= ALUMNO AL AZAR ================= */
  function azar() {
    if (!S().classes.length) { EF.toast("Primero crea una clase"); return; }
    EF.stage("Alumno al azar", ""); tools().innerHTML = ""; azDraw();
  }
  function azDraw() {
    const c = EF.activeClass(); U.az = U.az || {}; const st = U.az[c.id] = U.az[c.id] || { used: [], cur: "" };
    const L = EF.presentes(c), left = L.filter(s => !st.used.includes(s.id));
    EF.stageBody(`<div class="row" style="justify-content:center"><select class="in" style="width:auto" data-ch="azCls">${S().classes.map(x => `<option value="${x.id}" ${x.id === c.id ? "selected" : ""}>${h(x.name)}</option>`).join("")}</select><span class="mut">Quedan ${left.length} de ${L.length}</span></div>
      <div class="pick big" id="az-n">${h(st.cur ? (EF.stu(c, st.cur) || {}).name || "" : "¿Quién será?")}</div>
      <div class="row" style="justify-content:center"><button class="btn pri" style="min-width:180px;min-height:60px;font-size:21px" data-act="azGo">${I("dice")}${st.cur ? "Otro" : "Sortear"}</button><button class="btn" data-act="azTwo">Dos capitanes</button><button class="btn" data-act="azReset">${I("reset")}Empezar de nuevo</button></div>
      ${st.used.length ? `<p class="mut sm" style="text-align:center;margin-top:18px">Ya han salido: ${st.used.map(id => h((EF.stu(c, id) || {}).name || "")).join(", ")}</p>` : ""}`);
  }
  A.azCls = (d, el) => { U.classId = el.value; azDraw(); };
  A.azReset = () => { U.az[EF.activeClass().id] = { used: [], cur: "" }; azDraw(); };
  const azPick = () => { const c = EF.activeClass(), st = U.az[c.id]; let left = EF.presentes(c).filter(s => !st.used.includes(s.id)); if (!left.length) { st.used = []; left = EF.presentes(c); EF.toast("Ya habían salido todos: empezamos otra ronda"); } const s = EF.pick(left); if (!s) return null; st.used.push(s.id); st.cur = s.id; return s; };
  A.azGo = () => {
    const c = EF.activeClass(), L = EF.presentes(c); if (!L.length) return;
    const el = document.getElementById("az-n"); let k = 0;
    const roll = setInterval(() => { el.textContent = EF.pick(L).name; EF.beep(1200, .02, .1); if (++k > 14) { clearInterval(roll); azPick(); EF.beep(1700, .25); azDraw(); } }, 70);
  };
  A.azTwo = () => { const a = azPick(), b = azPick(); if (a && b) { azDraw(); document.getElementById("az-n").innerHTML = `${h(a.name)}<br><span style="font-size:.5em">y</span><br>${h(b.name)}`; } };

  /* ================= PIZARRA TÁCTICA ================= */
  const COURTS = [["liso", "Lisa"], ["futbol", "Fútbol"], ["basket", "Baloncesto"], ["voley", "Voleibol"], ["balonmano", "Balonmano"]];
  /* objetos de la pizarra: [etiqueta, ancho, alto, svg (viewBox 0 0 ancho alto), se puede girar] */
  const PZ_TEAMS = [["A", "Rojo", "#D2392B"], ["B", "Azul", "#2457A6"], ["C", "Amarillo", "#F2C230"], ["D", "Verde", "#1E8A52"], ["P", "Profe", "#18322A"], ["W", "Comodín", "#FFFFFF"]];
  const PZ_OBJ = {
    ball: ["Balón", 22, 22, '<circle cx="11" cy="11" r="9.5" fill="#fff" stroke="#222" stroke-width="1.5"/><path d="M11 6.5 14.5 9l-1.3 4h-4.4L7.5 9z" fill="#222"/>'],
    tenis: ["Pelota", 16, 16, '<circle cx="8" cy="8" r="7" fill="#D7E84A" stroke="#6B7A12" stroke-width="1"/><path d="M2.5 5c3 1.5 3 4.5 0 6M13.5 5c-3 1.5-3 4.5 0 6" stroke="#fff" fill="none" stroke-width="1"/>'],
    cone: ["Cono", 30, 30, '<path d="M15 3 6 26h18z" fill="#F07C1E" stroke="#fff" stroke-width="1.5"/><path d="M10 17h10" stroke="#fff" stroke-width="2"/>'],
    seta: ["Seta", 22, 22, '<circle cx="11" cy="11" r="9" fill="#FFD23F" stroke="#9A6B00" stroke-width="1.2"/><circle cx="11" cy="11" r="3" fill="#9A6B00" opacity=".5"/>'],
    pica: ["Pica", 10, 44, '<rect x="3" y="1" width="4" height="42" rx="2" fill="#FF5A4E" stroke="#fff" stroke-width="1"/><path d="M3 11h4M3 22h4M3 33h4" stroke="#fff" stroke-width="2"/>', 1],
    aro: ["Aro", 36, 36, '<circle cx="18" cy="18" r="15" fill="none" stroke="#2F9BFF" stroke-width="4"/>'],
    valla: ["Valla", 44, 16, '<rect x="2" y="2" width="40" height="5" rx="1.5" fill="#fff" stroke="#C23B2E" stroke-width="1"/><path d="M5 7v8M39 7v8" stroke="#fff" stroke-width="2.5"/>', 1],
    banco: ["Banco", 64, 14, '<rect x="1" y="2" width="62" height="10" rx="2" fill="#B07A3F" stroke="#fff" stroke-width="1.2"/>', 1],
    colch: ["Colchoneta", 54, 34, '<rect x="1" y="1" width="52" height="32" rx="4" fill="#2457A6" stroke="#fff" stroke-width="1.5"/><path d="M18 1v32M36 1v32" stroke="rgba(255,255,255,.5)"/>', 1],
    porteria: ["Portería", 50, 18, '<path d="M3 16V3h44v13" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="3"/><path d="M10 3v13M17 3v13M24 3v13M31 3v13M38 3v13" stroke="rgba(255,255,255,.6)"/>', 1],
    canasta: ["Canasta", 30, 24, '<path d="M2 3h26" stroke="#fff" stroke-width="3"/><circle cx="15" cy="13" r="7" fill="none" stroke="#FF7A1A" stroke-width="3"/>', 1],
    cuerda: ["Comba", 52, 20, '<path d="M4 10c8-10 14 10 22 0s14-10 22 0" fill="none" stroke="#FFD23F" stroke-width="3"/><rect x="0" y="7" width="6" height="6" rx="2" fill="#C23B2E"/><rect x="46" y="7" width="6" height="6" rx="2" fill="#C23B2E"/>', 1],
    escalera: ["Escalera", 26, 70, '<path d="M3 2v66M23 2v66" stroke="#FFD23F" stroke-width="2.5"/><path d="M3 10h20M3 22h20M3 34h20M3 46h20M3 58h20" stroke="#FFD23F" stroke-width="2"/>', 1],
    ladrillo: ["Ladrillo", 26, 14, '<rect x="1" y="1" width="24" height="12" rx="2" fill="#E8792B" stroke="#fff" stroke-width="1.2"/>', 1],
    frisbee: ["Frisbi", 26, 26, '<circle cx="13" cy="13" r="11" fill="#7A4FB5" stroke="#fff" stroke-width="1.5"/><circle cx="13" cy="13" r="6" fill="none" stroke="rgba(255,255,255,.6)"/>'],
    panuelo: ["Pañuelo", 22, 22, '<path d="M3 4h16l-3 7 3 7H3z" fill="#fff" stroke="#C23B2E" stroke-width="1.5"/>'],
    x: ["Marca X", 22, 22, '<path d="M4 4l14 14M18 4 4 18" stroke="#FFD23F" stroke-width="3.5" stroke-linecap="round"/>'],
    zona: ["Zona", 80, 60, '<rect x="2" y="2" width="76" height="56" rx="6" fill="rgba(255,255,255,.14)" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/>', 1]
  };
  const PZ_MODES = [["free", "Libre"], ["move", "Desplazamiento"], ["pass", "Pase"]];
  function pizarra() {
    T.pz = T.pz || { court: "futbol", color: "#FFFFFF", w: 5, mode: "free", strokes: [], tokens: [] };
    T.pz.mode = T.pz.mode || "free";
    EF.stage("Pizarra táctica", "");
    tools().innerHTML = `<button class="ibtn" data-act="pzUndo" aria-label="Deshacer">${I("undo")}</button><button class="ibtn" data-act="pzClear" aria-label="Borrar todo">${I("trash")}</button>`;
    const p = T.pz;
    EF.stageBody(`<div class="pz-tray" style="margin-bottom:8px">${EF.chipsHtml(COURTS, p.court, "pzCourt")}</div>
      <div class="board-wrap" id="pz-w"><canvas id="pz-bg"></canvas><canvas id="pz-c"></canvas></div>
      <div class="pz-sel" id="pz-sel" hidden><span class="grow">Objeto seleccionado</span><button class="btn sm" data-act="pzRot">↻ Girar</button><button class="btn sm" data-act="pzDel">${I("trash")}Quitar</button></div>
      <div class="pz-tray" style="margin-top:8px">${["#FFFFFF", "#FFD23F", "#FF5A4E", "#5AA9FF"].map(c => `<button class="chip" data-act="pzColor" data-v="${c}" aria-pressed="${p.color === c}" style="background:${c};border-color:${c};min-width:36px" aria-label="Color"></button>`).join("")}
        <span class="pz-div"></span>${PZ_MODES.map(m => `<button class="chip" data-act="pzMode" data-v="${m[0]}" aria-pressed="${p.mode === m[0]}">${m[0] === "free" ? "✎" : m[0] === "move" ? "→" : "⇢"} ${m[1]}</button>`).join("")}</div>
      <div class="pz-tray" style="margin-top:6px">${PZ_TEAMS.map(t => `<button class="pz-add" data-act="pzTok" data-t="${t[0]}"><i style="background:${t[2]};${t[0] === "W" ? "border-color:#999;color:#18322A" : ""}">${t[0] === "P" ? "P" : "+"}</i>${t[1]}</button>`).join("")}</div>
      <div class="pz-tray" style="margin-top:6px">${Object.entries(PZ_OBJ).map(([k, o]) => `<button class="pz-add" data-act="pzTok" data-t="${k}"><svg viewBox="0 0 ${o[1]} ${o[2]}" width="28" height="22" preserveAspectRatio="xMidYMid meet">${o[3]}</svg>${o[0]}</button>`).join("")}</div>`);
    setTimeout(pzSetup, 30);
  }
  function pzSetup() {
    const w = document.getElementById("pz-w"); if (!w) return;
    const bg = document.getElementById("pz-bg"), cv = document.getElementById("pz-c"), dpr = window.devicePixelRatio || 1;
    const W = w.clientWidth, H = w.clientHeight;
    [bg, cv].forEach(c => { c.width = W * dpr; c.height = H * dpr; c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0); });
    pzCourt(bg.getContext("2d"), W, H); pzRedraw();
    let cur = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / W, (e.clientY - r.top) / H]; };
    cv.onpointerdown = e => { pzSelect(null); cv.setPointerCapture(e.pointerId); cur = { c: T.pz.color, w: T.pz.w, m: T.pz.mode, p: [pos(e)] }; T.pz.strokes.push(cur); };
    cv.onpointermove = e => { if (!cur) return; cur.p.push(pos(e)); pzRedraw(); };
    cv.onpointerup = cv.onpointercancel = () => { if (cur && cur.p.length < 2) T.pz.strokes.pop(); cur = null; pzRedraw(); };
    w.querySelectorAll(".token").forEach(t => t.remove());
    T.pz.tokens.forEach(t => pzTokenEl(t));
  }
  function pzSelect(t) {
    T.pzSel = t; document.querySelectorAll("#pz-w .token").forEach(d => d.classList.toggle("sel", d._t === t));
    const bar = document.getElementById("pz-sel"); if (bar) bar.hidden = !t;
    const rb = bar && bar.querySelector('[data-act="pzRot"]'); if (rb) rb.hidden = !(t && PZ_OBJ[t.t] && PZ_OBJ[t.t][4]);
  }
  function pzTokenEl(t) {
    const w = document.getElementById("pz-w"); const d = document.createElement("div"); d._t = t;
    d.className = "token"; d.style.left = t.x * 100 + "%"; d.style.top = t.y * 100 + "%";
    const team = PZ_TEAMS.find(x => x[0] === t.t), o = PZ_OBJ[t.t];
    if (team) { d.style.background = team[2]; d.style.color = EF.textOn(team[2]); d.textContent = t.t === "P" ? "P" : t.n; if (t.t === "W") d.style.borderColor = "#18322A"; }
    else if (o) { d.classList.add("obj"); d.style.width = o[1] + "px"; d.style.height = o[2] + "px"; d.style.margin = `${-o[2] / 2}px 0 0 ${-o[1] / 2}px`; d.innerHTML = `<svg viewBox="0 0 ${o[1]} ${o[2]}" width="${o[1]}" height="${o[2]}">${o[3]}</svg>`; if (t.t === "zona") d.style.zIndex = 2; }
    d.style.transform = `rotate(${t.r || 0}deg)`;
    let moved = false, start = null;
    d.onpointerdown = e => { e.stopPropagation(); d.setPointerCapture(e.pointerId); d.dataset.drag = 1; moved = false; start = [e.clientX, e.clientY]; };
    d.onpointermove = e => { if (!d.dataset.drag) return; if (Math.abs(e.clientX - start[0]) + Math.abs(e.clientY - start[1]) > 4) moved = true; if (!moved) return; const r = w.getBoundingClientRect(); t.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); t.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)); d.style.left = t.x * 100 + "%"; d.style.top = t.y * 100 + "%"; };
    d.onpointerup = () => { delete d.dataset.drag; if (!moved) pzSelect(T.pzSel === t ? null : t); };
    d.ondblclick = () => { T.pz.tokens.splice(T.pz.tokens.indexOf(t), 1); d.remove(); pzSelect(null); };
    w.appendChild(d);
  }
  function pzArrowHead(x, a, b, size) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    x.setLineDash([]); x.beginPath(); x.moveTo(b[0], b[1]);
    x.lineTo(b[0] - size * Math.cos(ang - .45), b[1] - size * Math.sin(ang - .45)); x.lineTo(b[0] - size * Math.cos(ang + .45), b[1] - size * Math.sin(ang + .45)); x.closePath(); x.fill();
  }
  function pzRedraw() {
    const cv = document.getElementById("pz-c"); if (!cv) return; const x = cv.getContext("2d"), W = cv.clientWidth, H = cv.clientHeight;
    x.clearRect(0, 0, W, H); x.lineCap = x.lineJoin = "round";
    T.pz.strokes.forEach(s => {
      x.strokeStyle = x.fillStyle = s.c; x.lineWidth = s.w; x.setLineDash(s.m === "pass" ? [10, 9] : []);
      const P = s.p.map(p => [p[0] * W, p[1] * H]);
      x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
      if ((s.m === "move" || s.m === "pass") && P.length > 1) { const b = P[P.length - 1]; let k = P.length - 2; while (k > 0 && Math.hypot(b[0] - P[k][0], b[1] - P[k][1]) < 14) k--; pzArrowHead(x, P[k], b, 16); }
    });
    x.setLineDash([]);
  }
  function pzCourt(x, W, H) {
    const c = T.pz.court;
    x.fillStyle = c === "basket" || c === "voley" || c === "balonmano" ? "#C98E4E" : c === "liso" ? "#1A4D37" : "#2E8B57"; x.fillRect(0, 0, W, H);
    if (c === "basket" || c === "voley" || c === "balonmano") { x.strokeStyle = "rgba(0,0,0,.08)"; for (let i = 0; i < W; i += 26) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } }
    if (c === "liso") return;
    /* en vertical (móvil) giramos el campo para que las porterías queden arriba y abajo */
    if (H > W) { x.save(); x.translate(W, 0); x.rotate(Math.PI / 2); const t = W; W = H; H = t; }
    const m = 16, L = m, R = W - m, Tp = m, B = H - m, cx = W / 2, cy = H / 2;
    x.strokeStyle = c === "basket" ? "#fff" : c === "voley" ? "#1E3A8A" : c === "balonmano" ? "#fff" : "#fff"; x.lineWidth = 3;
    x.strokeRect(L, Tp, R - L, B - Tp); x.beginPath(); x.moveTo(cx, Tp); x.lineTo(cx, B); x.stroke();
    const hh = B - Tp;
    if (c === "futbol") { x.beginPath(); x.arc(cx, cy, hh * .15, 0, 7); x.stroke(); [[L, 1], [R, -1]].forEach(([e, s]) => { x.strokeRect(s > 0 ? e : e - W * .14, cy - hh * .3, W * .14, hh * .6); x.strokeRect(s > 0 ? e : e - W * .05, cy - hh * .13, W * .05, hh * .26); }); }
    if (c === "basket") { x.beginPath(); x.arc(cx, cy, hh * .14, 0, 7); x.stroke(); [[L, 1], [R, -1]].forEach(([e, s]) => { x.strokeRect(s > 0 ? e : e - W * .18, cy - hh * .14, W * .18, hh * .28); x.beginPath(); x.arc(e, cy, hh * .45, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); x.stroke(); }); }
    if (c === "voley") { x.lineWidth = 6; x.beginPath(); x.moveTo(cx, Tp - 8); x.lineTo(cx, B + 8); x.stroke(); x.lineWidth = 3; [-1, 1].forEach(s => { x.beginPath(); x.moveTo(cx + s * (R - L) / 6, Tp); x.lineTo(cx + s * (R - L) / 6, B); x.stroke(); }); }
    if (c === "balonmano") { [[L, 1], [R, -1]].forEach(([e, s]) => { x.beginPath(); x.arc(e, cy, hh * .3, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); x.stroke(); x.setLineDash([8, 8]); x.beginPath(); x.arc(e, cy, hh * .45, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); x.stroke(); x.setLineDash([]); }); }
    x.restore();
  }
  A.pzCourt = d => { T.pz.court = d.v; pizarra(); };
  A.pzColor = (d, el) => { T.pz.color = d.v; el.parentNode.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", x === el)); };
  A.pzUndo = () => { T.pz.strokes.pop(); pzRedraw(); };
  A.pzClear = () => { T.pz.strokes = []; T.pz.tokens = []; pzSelect(null); pzSetup(); };
  A.pzTok = d => { const p = T.pz, n = p.tokens.filter(t => t.t === d.t).length + 1; const xs = { A: .25, B: .75, C: .4, D: .6, P: .5, W: .5 }; const t = { t: d.t, n, r: 0, x: xs[d.t] != null ? xs[d.t] : .35 + Math.random() * .3, y: xs[d.t] != null ? .15 + (n % 7) * .11 : .12 + (p.tokens.length % 8) * .1 }; p.tokens.push(t); pzTokenEl(t); if (!T.pzHint) { T.pzHint = 1; EF.toast("Arrástralo. Tócalo para girarlo o quitarlo"); } };
  A.pzMode = (d, el) => { T.pz.mode = d.v; el.parentNode.querySelectorAll('[data-act="pzMode"]').forEach(x => x.setAttribute("aria-pressed", x === el)); };
  A.pzRot = () => { const t = T.pzSel; if (!t) return; t.r = ((t.r || 0) + 45) % 360; document.querySelectorAll("#pz-w .token").forEach(d => { if (d._t === t) d.style.transform = `rotate(${t.r}deg)`; }); };
  A.pzDel = () => { const t = T.pzSel; if (!t) return; T.pz.tokens.splice(T.pz.tokens.indexOf(t), 1); document.querySelectorAll("#pz-w .token").forEach(d => { if (d._t === t) d.remove(); }); pzSelect(null); };

  /* ================= SEMÁFORO DE RUIDO ================= */
  function ruido() {
    T.nz = T.nz || { sens: 50 };
    EF.stage("Semáforo de ruido", "");
    tools().innerHTML = "";
    EF.stageBody(`<div class="noise" id="nz-b"><div class="big" id="nz-l">Escuchando…</div><div class="meter"><i id="nz-m"></i></div><p id="nz-h" style="margin:0;font-weight:600"></p></div>
      <label class="f" style="margin-top:14px"><span>Sensibilidad</span><input type="range" min="10" max="90" value="${T.nz.sens}" data-in="nzSens"></label>`);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { document.getElementById("nz-l").textContent = "Micrófono no disponible"; return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      const ctx = new (window.AudioContext || window.webkitAudioContext)(), an = ctx.createAnalyser(); an.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Float32Array(an.fftSize); let lvl = 0, redSince = 0, raf;
      const loop = () => {
        an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v;
        const rms = Math.sqrt(s / buf.length), db = 20 * Math.log10(rms + 1e-6) + 100; /* ~ 0–100 */
        lvl = lvl * .85 + db * .15;
        const k = (100 - T.nz.sens) / 100, pct = Math.max(0, Math.min(100, (lvl - 35) * 1.6 * (0.6 + k * 0.8)));
        const b = document.getElementById("nz-b"); if (!b) return;
        document.getElementById("nz-m").style.width = pct + "%";
        let col = "#1E7A4F", txt = "Muy bien", hint = "Volumen adecuado";
        if (pct > 70) { col = "#B3261E"; txt = "¡Demasiado ruido!"; hint = "Paramos hasta que haya silencio"; if (!redSince) redSince = Date.now(); else if (Date.now() - redSince > 2500) { EF.beep(500, .25, .4); redSince = Date.now(); } }
        else if (pct > 45) { col = "#B8860B"; txt = "Bajad un poco"; hint = "Cuidado con el volumen"; redSince = 0; } else redSince = 0;
        b.style.background = col; document.getElementById("nz-l").textContent = txt; document.getElementById("nz-h").textContent = hint;
        raf = requestAnimationFrame(loop);
      };
      loop();
      const prev = EF.ui.stageStop; EF.ui.stageStop = () => { cancelAnimationFrame(raf); stream.getTracks().forEach(t => t.stop()); ctx.close(); if (prev) prev(); };
    }).catch(() => { const l = document.getElementById("nz-l"); if (l) { l.textContent = "Sin permiso de micrófono"; l.style.fontSize = "36px"; } });
  }
  A.nzSens = (d, el) => { T.nz.sens = +el.value; };

})();
