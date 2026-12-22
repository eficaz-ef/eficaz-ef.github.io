/* EFicaz · AGENDA: semana, calendario, SdAs, planificación automática y horario, notas */
(function () {
  "use strict";
  const { h, I, A, iso, addDays, monday, dow, DIAS, DIAS3, MESES, fmtLargo, fmtCorto, uid } = EF;
  const S = () => EF.S;
  const U = EF.ui;
  const EVT = [["excursion", "Excursión", "#2457A6"], ["festivo", "Festivo", "#C23B2E"], ["evaluacion", "Evaluación", "#B8860B"], ["reunion", "Reunión", "#6E4AA8"], ["competicion", "Competición", "#1E7A4F"], ["otro", "Otro", "#7D8C85"]];
  const evt = t => EVT.find(e => e[0] === t) || EVT[5];
  const sesKey = EF.sesKey;
  const sesOf = (day, sl) => {
    const s = S().sessions[sesKey(day, sl.id)] || {};
    const cid = s.classId !== undefined ? s.classId : (S().settings.horario[dow(day)] || {})[sl.id];
    return { s, c: EF.cls(cid), cid };
  };

  EF.V.agenda = function (sub, arg) {
    if (sub === "mes") return mes() + EF.voiceFab();
    if (sub === "sdas") return arg[0] ? sdaEdit(arg[0]) : sdas();
    if (sub === "prog") return EF.progView(arg);
    if (sub === "notas") return notas() + EF.voiceFab();
    return semana() + EF.voiceFab();
  };

  /* ================= SEMANA ================= */
  function semana() {
    const hoy = EF.workDay();
    U.day = U.day || hoy;
    const wk = monday(U.day), today = iso();
    const fin = addDays(wk, 4);
    const evs = S().events.filter(e => e.date >= wk && e.date <= fin);
    const view = U.wkView || (window.matchMedia && matchMedia("(min-width: 1000px)").matches ? "semana" : "dia");
    let out = (EF.syncCard ? EF.syncCard() : "") + `<div class="week-nav"><button class="ibtn" data-act="wkMove" data-n="-7" aria-label="Semana anterior">${I("left")}</button>
      <h3>${fmtCorto(wk)} – ${fmtCorto(fin)}</h3>
      <button class="ibtn" data-act="wkMove" data-n="7" aria-label="Semana siguiente">${I("right")}</button></div>
      <div class="row" style="margin-bottom:10px"><div class="seg">${[["dia", "Día"], ["semana", "Semana"]].map(v => `<button data-act="wkView" data-v="${v[0]}" aria-pressed="${view === v[0]}">${v[1]}</button>`).join("")}</div>
      <div class="grow"></div><button class="btn sm ghost" data-act="planCopyWeek" title="Copia títulos y juegos de la semana anterior en los tramos vacíos">${I("copy")}Copiar semana anterior</button>${U.day !== hoy ? `<button class="btn sm" data-act="wkToday">${hoy === today ? "Hoy" : "Próximo lunes"}</button>` : ""}</div>`;
    if (!S().classes.length && !Object.keys(S().sessions).length) {
      out += `<div class="panel"><h3>Empieza en tres pasos</h3><ol class="sm" style="margin:8px 0 12px;padding-left:20px"><li>Crea tus clases con su alumnado.</li><li>Indica tu horario: qué clase tienes en cada tramo.</li><li>Planifica las sesiones o rellénalas con una SdA.</li></ol>
      <div class="row"><button class="btn pri" data-act="go" data-to="clases/lista">Crear clases</button><button class="btn" data-act="go" data-to="mas/horario">Configurar horario</button></div></div>`;
    }
    if (view === "semana") return out + semanaTabla(wk, evs);
    out += `<div class="days">${[0, 1, 2, 3, 4].map(i => { const d = addDays(wk, i); return `<button data-act="wkDay" data-d="${d}" aria-pressed="${d === U.day}" class="${d === today ? "today" : ""}"><span>${DIAS3[i + 1]}</span><b>${EF.parse(d).getDate()}</b></button>`; }).join("")}</div>`;
    const dayEvs = S().events.filter(e => e.date === U.day || (e.to && e.date <= U.day && e.to >= U.day));
    out += `<div class="panel"><div class="head"><h3>${fmtLargo(U.day)}</h3><button class="btn sm" data-act="evNew" data-d="${U.day}">${I("plus")}Evento</button></div>`;
    if (dayEvs.length) out += `<ul class="list" style="margin-bottom:6px">${dayEvs.map(e => `<li class="tap" data-act="evEdit" data-id="${e.id}"><span class="dot" style="--dc:${evt(e.type)[2]}"></span><div class="grow"><div class="t">${h(e.title)}</div><div class="s">${evt(e.type)[1]}${e.note ? " · " + h(e.note) : ""}</div></div></li>`).join("")}</ul>`;
    out += S().settings.slots.map(sl => {
      if (sl.recreo) return `<div class="slot recreo tap" data-act="slotNoRecreo" data-id="${sl.id}"><div class="hr2">${sl.start}<small>${sl.end}</small></div><div class="ses vacia">☕ ${h(sl.label || "Recreo")}</div></div>`;
      const { s, c } = sesOf(U.day, sl);
      const games = (s.games || []).map(id => EF.game(id)).filter(Boolean);
      const sda = s.sdaId ? EF.sda(s.sdaId) : null;
      const body = (c || s.title) ? `<div class="ses ${s.done ? "done" : ""}" style="--sc:${c ? c.color : "var(--borde)"}" data-act="sesOpen" data-d="${U.day}" data-s="${sl.id}">
          <div class="t">${h(c ? c.name : "Sin clase")}${s.title ? " · " + h(s.title) : ""}</div>
          <div class="s">${sda ? "SdA: " + h(sda.title) + (s.sdaN ? " (sesión " + s.sdaN + ")" : "") + " · " : ""}${games.length ? games.map(g => h(g.name)).join(", ") : "Sin juegos planificados"}${s.lluvia ? " · plan B lluvia" : ""}</div></div>`
        : `<div class="ses vacia" data-act="sesOpen" data-d="${U.day}" data-s="${sl.id}">Libre · toca para planificar</div>`;
      return `<div class="slot"><div class="hr2">${sl.start}<small>${sl.end}</small></div>${body}</div>`;
    }).join("");
    out += `</div>`;
    const tareas = S().notes.filter(n => n.pin && !n.done).slice(0, 3);
    if (tareas.length) out += `<div class="panel"><div class="head"><h3>Notas fijadas</h3><button class="btn sm ghost" data-act="go" data-to="agenda/notas">Ver todas</button></div><ul class="list">${tareas.map(n => `<li><span class="dot" style="--dc:${n.color || "var(--amarillo)"}"></span><div class="grow sm">${h(n.audio ? EF.voiceLabel(n) : n.text)}</div>${n.audio ? `<button class="ibtn" data-act="notePlay" data-id="${n.id}" aria-label="Escuchar nota de voz">${I("play")}</button>` : ""}</li>`).join("")}</ul></div>`;
    return out;
  }
  function semanaTabla(wk, evs) {
    const days = [0, 1, 2, 3, 4].map(i => addDays(wk, i)), fest = EF.festSet();
    let t = `<div class="panel tbl-wrap"><table class="wk-table"><thead><tr><th style="width:52px"></th>${days.map((d, i) => `<th>${DIAS3[i + 1]} ${EF.parse(d).getDate()}${fest.has(d) ? `<small class="wk-fest">festivo</small>` : ""}</th>`).join("")}</tr></thead><tbody>`;
    t += S().settings.slots.map(sl => `<tr><td class="xs mut">${sl.start}</td>${days.map(d => {
      if (sl.recreo) return `<td class="xs mut">${h(sl.label || "Recreo")}</td>`;
      const { s, c } = sesOf(d, sl);
      return `<td><div class="wk-cell" style="--sc:${c ? c.color : "transparent"}" data-act="sesOpen" data-d="${d}" data-s="${sl.id}">${c ? `<b class="xs">${h(c.name)}</b>` : ""}${s.title ? `<div class="xs">${h(s.title)}</div>` : ""}${s.done ? `<div class="xs" style="color:var(--verde)">hecha</div>` : ""}</div></td>`;
    }).join("")}</tr>`).join("");
    t += `</tbody></table></div>`;
    if (evs.length) t += `<div class="panel"><h3>Eventos de la semana</h3><ul class="list">${evs.map(e => `<li class="tap" data-act="evEdit" data-id="${e.id}"><span class="dot" style="--dc:${evt(e.type)[2]}"></span><div class="grow"><div class="t">${h(e.title)}</div><div class="s">${fmtLargo(e.date)}</div></div></li>`).join("")}</ul></div>`;
    return t;
  }
  A.wkMove = d => { U.day = addDays(U.day || iso(), +d.n); EF.rerender(); };
  A.wkDay = d => { U.day = d.d; EF.rerender(); };
  A.wkToday = () => { U.day = EF.workDay(); EF.rerender(); };
  A.wkView = d => { U.wkView = d.v; EF.rerender(); };

  /* ---------- hoja de sesión ---------- */
  A.sesOpen = d => {
    const sl = EF.slot(d.s); if (!sl) return;
    const key = sesKey(d.d, d.s);
    const { s, cid } = sesOf(d.d, sl);
    U.ses = { key, day: d.d, slotId: d.s, data: JSON.parse(JSON.stringify(Object.assign({ games: [] }, s, { classId: cid || "" }))) };
    sesSheet();
  };
  function sesSheet() {
    const x = U.ses, s = x.data, sl = EF.slot(x.slotId);
    const games = (s.games || []).map(id => EF.gameOrRest(id)).filter(Boolean);
    const sdaOpts = S().sdas.map(a => `<option value="${a.id}" ${a.id === s.sdaId ? "selected" : ""}>${h(a.title)}</option>`).join("");
    const body = `<p class="mut sm">${fmtLargo(x.day)} · ${sl.start}–${sl.end}</p>
      <label class="f"><span>Clase</span><select class="in" id="ses-cls"><option value="">Sin clase</option>${S().classes.map(c => `<option value="${c.id}" ${c.id === s.classId ? "selected" : ""}>${h(c.name)}</option>`).join("")}</select></label>
      <label class="f"><span>Título de la sesión</span><input class="in" id="ses-title" value="${h(s.title || "")}" placeholder="Ej.: Lanzamientos y recepciones"></label>
      <div class="grid2"><label class="f"><span>Situación de aprendizaje</span><select class="in" id="ses-sda"><option value="">Ninguna</option>${sdaOpts}</select></label>
      <label class="f"><span>N.º de sesión</span><input class="in" id="ses-sdan" type="number" min="1" value="${h(s.sdaN || "")}"></label></div>
      <div class="head" style="margin:4px 0 0"><h3>Juegos</h3><button class="btn sm" data-act="pickGame" data-for="ses">${I("plus")}Añadir</button><button class="btn sm" data-act="sesAuto">${I("sparkle")}Proponer</button></div>
      <ul class="list">${games.length ? games.map((g, i) => `<li${g.rest ? ' class="rest-li"' : ""}><div class="grow"><div class="t">${g.rest ? "☕ Descanso" : h(g.name)}</div><div class="s">${g.rest ? EF.restLabel(g.dur) : `${h(g.cat)} · ${g.dur} min`}</div></div><button class="ibtn" data-act="sesGameDel" data-i="${i}" aria-label="Quitar">${I("x")}</button></li>`).join("") : `<li class="mut sm">Aún no hay juegos en esta sesión.</li>`}</ul>
      <label class="f" style="margin-top:10px"><span>Notas</span><textarea class="in" id="ses-notes" placeholder="Material, organización, alumnado a vigilar…">${h(s.notes || "")}</textarea></label>
      <label class="check"><input type="checkbox" id="ses-lluvia" ${s.lluvia ? "checked" : ""}> Plan B por lluvia (sesión en interior)</label>
      <label class="check"><input type="checkbox" id="ses-done" ${s.done ? "checked" : ""}> Sesión hecha</label>
      <button class="btn sm" style="margin-top:6px" data-act="slotRecreo" data-id="${x.slotId}">☕ Marcar ${sl.start}–${sl.end} como recreo</button>
      <div class="row" style="margin-top:8px"><button class="btn sm" data-act="sesAtt">${I("check")}Pasar lista</button><button class="btn sm" data-act="sesEval">${I("evaluar")}Registro diario</button>${games.length ? `<button class="btn sm" data-act="sesTimer">${I("timer")}Cronometrar</button><button class="btn sm" data-act="sesProj">${I("full")}Proyectar</button>` : ""}<button class="btn sm dan" data-act="sesClear">${I("trash")}Vaciar</button></div>`;
    EF.sheet("Sesión", body, [{ label: "Cancelar", act: "closeSheet" }, { label: "Guardar", act: "sesSave", cls: "pri" }]);
  }
  function sesRead() {
    const s = U.ses.data;
    s.classId = EF.fieldVal("ses-cls"); s.title = EF.fieldVal("ses-title").trim(); s.sdaId = EF.fieldVal("ses-sda"); s.sdaN = +EF.fieldVal("ses-sdan") || "";
    s.notes = EF.fieldVal("ses-notes"); s.lluvia = EF.fieldVal("ses-lluvia"); s.done = EF.fieldVal("ses-done");
  }
  A.sesSave = () => {
    sesRead();
    const s = U.ses.data, hor = (S().settings.horario[dow(U.ses.day)] || {})[U.ses.slotId] || "";
    const clean = { title: s.title, games: s.games, sdaId: s.sdaId, sdaN: s.sdaN, notes: s.notes, lluvia: s.lluvia, done: s.done };
    if (s.classId !== hor) clean.classId = s.classId;
    const empty = !clean.title && !clean.games.length && !clean.sdaId && !clean.notes && !clean.done && clean.classId === undefined;
    if (empty) delete S().sessions[U.ses.key]; else S().sessions[U.ses.key] = clean;
    EF.save(); EF.closeSheet(); EF.toast("Sesión guardada"); EF.rerender();
  };
  A.sesGameDel = d => { sesRead(); U.ses.data.games.splice(+d.i, 1); sesSheet(); };
  A.sesClear = () => { const k = U.ses.key, x = S().sessions[k]; delete S().sessions[k]; EF.save(); EF.closeSheet(); EF.rerender(); if (x) EF.toastUndo("Sesión vaciada", () => { S().sessions[k] = x; }); };
  A.sesAtt = () => { sesRead(); U.classId = U.ses.data.classId || U.classId; U.attDay = U.ses.day; EF.closeSheet(); EF.go("clases/asistencia"); };
  A.sesEval = () => { sesRead(); U.classId = U.ses.data.classId || U.classId; EF.closeSheet(); EF.go("evaluar/registro"); };
  A.sesProj = () => { sesRead(); const s = U.ses.data; EF.projector({ title: s.title, games: s.games, classId: s.classId, sdaId: s.sdaId, sdaN: s.sdaN, day: U.ses.day }); };
  A.sesTimer = () => { sesRead(); EF.closeSheet(); EF.patioSessionTimer && EF.patioSessionTimer(U.ses.data.games.map(id => EF.gameOrRest(id)).filter(Boolean)); };
  A.sesAuto = () => {
    sesRead();
    const c = EF.cls(U.ses.data.classId), sl = EF.slot(U.ses.slotId);
    const [h1, m1] = sl.start.split(":").map(Number), [h2, m2] = sl.end.split(":").map(Number);
    const plan = EF.genSession({ curso: c ? c.curso : 0, min: Math.max(20, (h2 * 60 + m2) - (h1 * 60 + m1) - 5), esp: U.ses.data.lluvia ? "interior" : "" });
    U.ses.data.games = plan.map(p => p.g.id);
    sesSheet(); EF.toast("Propuesta lista: revisa y guarda");
  };

  A.slotRecreo = d => { const sl = EF.slot(d.id); EF.confirm("Marcar como recreo", `El tramo de ${sl.start} a ${sl.end} pasará a ser el recreo todos los días. Lo puedes cambiar después tocándolo.`, "Marcar recreo", () => { sl.recreo = true; sl.label = "Recreo"; EF.save(); EF.syncNative && EF.syncNative(); EF.rerender(); EF.toast("Tramo marcado como recreo"); }); };
  A.slotNoRecreo = d => { const sl = EF.slot(d.id); EF.confirm("Quitar recreo", `¿El tramo de ${sl.start} a ${sl.end} deja de ser recreo y vuelve a ser una sesión?`, "Quitar recreo", () => { sl.recreo = false; sl.label = "Sesión"; EF.save(); EF.syncNative && EF.syncNative(); EF.rerender(); }); };

  /* selector de juegos (sirve para sesiones y SdAs) */
  A.pickGame = d => {
    if (d.for === "ses") sesRead();
    U.pickFor = d.for; U.pickExtra = d.i;
    U.pickBack = d.for === "ses" ? sesSheet : null;
    /* curso por defecto: el de la clase de la sesión o el de la SdA */
    const c = d.for === "ses" ? EF.cls(U.ses.data.classId) : null, a = d.for === "sda" ? EF.sda(U.sdaId) : null;
    const cur = (c && c.curso) || (a && a.curso) || "";
    if (!U.pk || U.pk.cursoFrom !== cur) U.pk = { part: "", cont: "", asp: "", curso: cur ? String(cur) : "", esp: "", int: "", org: "", sinMat: false, cursoFrom: cur };
    U.pkQ = "";
    pickSheet();
  };
  const PARTS = [["", "Todos"], ["cal", "Calentamiento"], ["main", "Parte principal"], ["calma", "Vuelta a la calma"]];
  const pkActive = F => ["cont", "asp", "esp", "int", "org"].filter(k => F[k]).length + (F.sinMat ? 1 : 0);
  function pickList() {
    const G = EF.gFilt, F = U.pk, qq = (U.pkQ || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const nq = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const L = S().games.filter(g =>
      (!qq || nq(g.name + " " + g.cat + " " + (g.mat || "") + " " + (g.desc || "")).includes(qq)) &&
      (!F.part || (F.part === "cal" ? g.cat === "Calentamiento" : F.part === "calma" ? g.cat === "Vuelta a la calma" : g.cat !== "Calentamiento" && g.cat !== "Vuelta a la calma")) &&
      G.fitsCurso(g, F.curso) && G.fitsEsp(g, F.esp) && G.fitsInfo(g, F)).sort((a, b) => a.name.localeCompare(b.name, "es"));
    return L;
  }
  function pickItems(L) {
    const G = EF.gFilt;
    return L.length ? L.slice(0, 120).map(g => `<li class="tap" data-act="pickOk" data-id="${g.id}"><span class="pk-dot" style="background:${G.CATCOL(g.cat)}"></span><div class="grow"><div class="t">${h(g.name)}</div><div class="s">${h(g.cat)} · ${g.dur} min · ${h((G.ESP.find(e => e[0] === g.esp) || ["", g.esp])[1])}${g.mat ? " · " + h(g.mat) : ""}</div></div>${I("plus")}</li>`).join("")
      : `<li class="pk-none">No hay juegos con estos filtros. <button class="btn sm" data-act="pkReset">Quitar filtros</button></li>`;
  }
  function pickSheet() {
    const G = EF.gFilt, F = U.pk, L = pickList(), nAct = pkActive(F);
    const rests = U.pickFor === "ses" || U.pickFor === "sda" ? `<div class="pick-rest"><b>☕ Descanso entre juegos</b><div class="chips">${[0.5, 1, 2, 3].map(m => `<button class="chip" data-act="pickRest" data-v="${m}">${EF.restLabel(m)}</button>`).join("")}</div></div>` : "";
    EF.sheet("Elegir juego", `${rests}<input class="in" id="pick-q" placeholder="Buscar por nombre, descripción o material" value="${h(U.pkQ || "")}" data-in="pickQ" autofocus>
      <div class="chips pk-parts" role="group" aria-label="Parte de la sesión">${PARTS.map(p => `<button class="chip" aria-pressed="${F.part === p[0]}" data-act="pkPart" data-v="${p[0]}">${p[1]}</button>`).join("")}</div>
      <details class="pk-f" ${U.pkOpen || pkActive(F) ? "open" : ""} ontoggle="EF.ui && (EF.ui.pkOpen=this.open)"><summary>Filtros <span class="tag" id="pick-fn" ${nAct ? "" : "hidden"}>${nAct}</span></summary>
        <div class="grid2">
          <label class="f"><span>Curso</span><select class="in" data-ch="pkF" data-k="curso"><option value="">Todos</option>${EF.cursoOpts(F.curso ? +F.curso : -1)}</select></label>
          <label class="f"><span>Espacio</span><select class="in" data-ch="pkF" data-k="esp"><option value="">Cualquiera</option>${[["patio", "Patio"], ["interior", "Interior (gimnasio o aula)"], ["aula", "Aula"]].map(e => `<option value="${e[0]}" ${F.esp === e[0] ? "selected" : ""}>${e[1]}</option>`).join("")}</select></label>
          <label class="f"><span>Contenido</span><select class="in" data-ch="pkF" data-k="cont">${G.contOpts(F.cont)}</select></label>
          <label class="f"><span>Aspecto</span><select class="in" data-ch="pkF" data-k="asp" ${F.cont ? "" : "disabled"}>${F.cont ? G.aspOpts(F.cont, F.asp) : `<option value="">Elige antes un contenido</option>`}</select></label>
          <label class="f"><span>Intensidad</span><select class="in" data-ch="pkF" data-k="int">${G.intOpts(F.int)}</select></label>
          <label class="f"><span>Agrupamiento</span><select class="in" data-ch="pkF" data-k="org">${G.orgOpts(F.org)}</select></label>
        </div>
        <label class="check"><input type="checkbox" data-ch="pkF" data-k="sinMat" ${F.sinMat ? "checked" : ""}> Solo juegos sin material</label>
        ${nAct || F.part ? `<button class="btn sm ghost" data-act="pkReset" style="margin-top:8px">Quitar filtros</button>` : ""}
      </details>
      <p class="xs mut pk-n" id="pick-n">${L.length} juego${L.length === 1 ? "" : "s"}${L.length > 120 ? " (se muestran 120: afina la búsqueda)" : ""}</p>
      <ul class="list" id="pick-list">${pickItems(L)}</ul>`, [], { onClose: null });
  }
  function pickRefresh() {
    const L = pickList(), ul = document.getElementById("pick-list"), n = document.getElementById("pick-n");
    if (ul) ul.innerHTML = pickItems(L);
    const fn = document.getElementById("pick-fn"), na = pkActive(U.pk); if (fn) { fn.textContent = na; fn.hidden = !na; }
    if (n) n.textContent = `${L.length} juego${L.length === 1 ? "" : "s"}${L.length > 120 ? " (se muestran 120: afina la búsqueda)" : ""}`;
  }
  A.pickQ = (d, el) => { U.pkQ = el.value; pickRefresh(); };
  A.pkPart = d => { U.pk.part = d.v; document.querySelectorAll(".pk-parts .chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.v === d.v)); pickRefresh(); };
  A.pkF = (d, el) => {
    const F = U.pk; F[d.k] = el.type === "checkbox" ? el.checked : el.value;
    if (d.k === "cont") F.asp = "";
    U.pkOpen = true;
    if (d.k === "cont" || (pkActive(F) <= 1)) { const q = () => document.querySelector("#sheet .sheet-body") || document.querySelector("#sheet .sheet"), sc = q(), top = sc ? sc.scrollTop : 0; pickSheet(); const s2 = q(); if (s2) s2.scrollTop = top; }
    else pickRefresh();
  };
  A.pkReset = () => { const c = U.pk.cursoFrom; U.pk = { part: "", cont: "", asp: "", curso: c ? String(c) : "", esp: "", int: "", org: "", sinMat: false, cursoFrom: c }; pickSheet(); };
  A.pickRest = d => {
    const id = "rest:" + d.v;
    if (U.pickFor === "ses") { U.ses.data.games.push(id); sesSheet(); return; }
    if (U.pickFor === "sda") { const a = EF.sda(U.sdaId); a.sessions[+U.pickExtra].games.push(id); EF.save(); EF.closeSheet(); EF.rerender(); }
  };
  A.pickOk = d => {
    if (U.pickFor === "ses") { U.ses.data.games.push(d.id); sesSheet(); return; }
    if (U.pickFor === "sda") { const a = EF.sda(U.sdaId); a.sessions[+U.pickExtra].games.push(d.id); EF.save(); EF.closeSheet(); EF.rerender(); return; }
    if (U.pickFor === "gen" && EF.ui.genReplace) { EF.ui.genReplace(d.id); EF.closeSheet(); return; }
    EF.closeSheet();
  };

  /* ================= CALENDARIO ================= */
  function mes() {
    U.mes = U.mes || iso().slice(0, 7) + "-01";
    U.calDay = U.calDay || iso();
    const first = EF.parse(U.mes), y = first.getFullYear(), m = first.getMonth();
    const start = monday(U.mes), today = iso();
    let cells = "";
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i), dd = EF.parse(d);
      if (i >= 35 && dd.getMonth() !== m) break;
      const evs = S().events.filter(e => e.date === d || (e.to && e.date <= d && e.to >= d));
      cells += `<button data-act="calDay" data-d="${d}" class="${dd.getMonth() !== m ? "out" : ""} ${d === today ? "today" : ""}" aria-pressed="${d === U.calDay}" aria-label="${fmtLargo(d)}${evs.length ? ", " + evs.length + " eventos" : ""}">${dd.getDate()}<span class="evd">${evs.slice(0, 3).map(e => `<i style="--dc:${evt(e.type)[2]}"></i>`).join("")}</span></button>`;
    }
    const dayEvs = S().events.filter(e => e.date === U.calDay || (e.to && e.date <= U.calDay && e.to >= U.calDay));
    const prox = S().events.filter(e => (e.to || e.date) >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8);
    return `<div class="panel"><div class="week-nav"><button class="ibtn" data-act="calMove" data-n="-1" aria-label="Mes anterior">${I("left")}</button><h3>${MESES[m][0].toUpperCase() + MESES[m].slice(1)} ${y}</h3><button class="ibtn" data-act="calMove" data-n="1" aria-label="Mes siguiente">${I("right")}</button></div>
      <div class="cal">${["L", "M", "X", "J", "V", "S", "D"].map(x => `<div class="dn">${x}</div>`).join("")}${cells}</div></div>
      <div class="panel"><div class="head"><h3>${fmtLargo(U.calDay)}</h3><button class="btn sm pri" data-act="evNew" data-d="${U.calDay}">${I("plus")}Evento</button></div>
      ${dayEvs.length ? `<ul class="list">${dayEvs.map(evLi).join("")}</ul>` : `<p class="mut sm">Nada previsto este día.</p>`}</div>
      <div class="panel"><h3>Próximos eventos</h3>${prox.length ? `<ul class="list">${prox.map(evLi).join("")}</ul>` : `<p class="mut sm">Añade excursiones, festivos, fechas de evaluación o competiciones para tenerlas a la vista.</p>`}</div>`;
  }
  const evLi = e => `<li class="tap" data-act="evEdit" data-id="${e.id}"><span class="dot" style="--dc:${evt(e.type)[2]}"></span><div class="grow"><div class="t">${h(e.title)}</div><div class="s">${fmtLargo(e.date)}${e.to && e.to !== e.date ? " – " + fmtCorto(e.to) : ""} · ${evt(e.type)[1]}</div></div></li>`;
  A.calMove = d => { const x = EF.parse(U.mes); x.setMonth(x.getMonth() + +d.n); U.mes = iso(x); EF.rerender(); };
  A.calDay = d => { U.calDay = d.d; EF.rerender(); };
  A.evNew = d => evSheet({ id: "", date: d.d || iso(), title: "", type: "otro", note: "", to: "" });
  A.evEdit = d => { const e = S().events.find(x => x.id === d.id); if (e) evSheet(Object.assign({}, e)); };
  function evSheet(e) {
    U.ev = e;
    EF.sheet(e.id ? "Editar evento" : "Nuevo evento", `<label class="f"><span>Título</span><input class="in" id="ev-t" value="${h(e.title)}" placeholder="Ej.: Excursión a la sierra" autofocus></label>
      <div class="grid2"><label class="f"><span>Fecha</span><input class="in" type="date" id="ev-d" value="${e.date}"></label><label class="f"><span>Hasta (opcional)</span><input class="in" type="date" id="ev-to" value="${e.to || ""}"></label></div>
      <label class="f"><span>Tipo</span></label>${EF.chipsHtml(EVT.map(x => [x[0], x[1]]), e.type, "evType")}
      <label class="f" style="margin-top:12px"><span>Nota</span><input class="in" id="ev-n" value="${h(e.note || "")}"></label>`,
      [e.id ? { label: "Borrar", act: "evtDel", cls: "dan" } : { label: "Cancelar", act: "closeSheet" }, { label: "Guardar", act: "evSave", cls: "pri" }]);
  }
  A.evType = (d, el) => { U.ev.type = d.v; el.parentNode.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c === el)); };
  A.evSave = () => {
    const e = U.ev; e.title = EF.fieldVal("ev-t").trim(); e.date = EF.fieldVal("ev-d") || iso(); e.to = EF.fieldVal("ev-to"); e.note = EF.fieldVal("ev-n").trim();
    if (!e.title) { EF.toast("Escribe un título"); return; }
    if (e.id) Object.assign(S().events.find(x => x.id === e.id), e); else { e.id = uid(); S().events.push(e); }
    EF.save(); EF.closeSheet(); EF.rerender();
  };
  A.evtDel = () => { const ev = U.ev; EF.confirm("Borrar evento", `¿Borrar «${h(ev.title || "evento")}»?`, "Borrar", () => { S().events = S().events.filter(x => x.id !== ev.id); EF.save(); EF.rerender(); EF.toast("Evento borrado"); }, true); };

  /* ================= SdAs ================= */
  function sdas() {
    const L = S().sdas, sel = U.aSel;
    return `<div class="head"><h2>Situaciones de aprendizaje</h2>${L.length ? `<button class="btn" data-act="aSelMode">${sel ? "Listo" : "Seleccionar"}</button>` : ""}<button class="btn pri" data-act="sdaNew">${I("plus")}Nueva SdA</button></div>
      ${sel ? `<div class="bulk"><span><b>${sel.length}</b> seleccionadas</span><button class="btn sm" data-act="aSelAll">Todas</button><button class="btn sm dan" data-act="aSelDel" ${sel.length ? "" : "disabled"}>${I("trash")}Borrar</button></div>` : ""}
      ${L.length ? `<div class="panel"><ul class="list">${L.map(a => {
        const cls = (a.classIds || []).map(id => (EF.cls(id) || {}).name).filter(Boolean).join(", "), on = sel && sel.includes(a.id);
        return `<li class="tap${on ? " sel-on" : ""}" data-act="${sel ? "aSelT" : "go"}" data-id="${a.id}" data-to="agenda/sdas/${a.id}">${sel ? `<span class="iv-chk" aria-pressed="${!!on}">${on ? I("check") : ""}</span>` : ""}<div class="grow"><div class="t">${h(a.title)}</div><div class="s">${a.curso ? EF.cursoTxt(a.curso) + " · " : ""}${a.sessions.length} sesiones${cls ? " · " + h(cls) : ""}${a.crits.length ? " · " + a.crits.join(", ") : ""}${a.progId ? " · programación" : ""}</div></div>${sel ? "" : `<button class="ibtn dan" data-act="sdaDelId" data-id="${a.id}" aria-label="Borrar">${I("trash")}</button>`}</li>`;
      }).join("")}</ul></div>` : `<div class="panel">${EF.empty("book", "Una SdA agrupa sesiones, juegos y criterios. Después puedes repartirla en tu horario desde la propia SdA.", `<button class="btn pri" data-act="sdaNew">Crear la primera</button>`)}</div>`}`;
  }
  A.aSelMode = () => { U.aSel = U.aSel ? null : []; EF.rerender(); };
  A.aSelT = d => { if (!U.aSel) return; U.aSel = U.aSel.includes(d.id) ? U.aSel.filter(x => x !== d.id) : U.aSel.concat(d.id); EF.rerender(); };
  A.aSelAll = () => { U.aSel = S().sdas.map(a => a.id); EF.rerender(); };
  const delSdas = ids => {
    const insts = new Set(S().sdas.filter(a => ids.includes(a.id) && a.instId).map(a => a.instId));
    EF.confirm(ids.length > 1 ? `Borrar ${ids.length} SdAs` : "Borrar SdA", "Las sesiones ya colocadas en la agenda se mantienen. No se puede deshacer.", "Borrar", v => {
      S().sdas = S().sdas.filter(a => !ids.includes(a.id));
      (S().progs || []).forEach(p => { p.units = p.units.filter(u => !ids.includes(u.sdaId)); });
      if (v && v["sda-del-ins"]) { S().insts = S().insts.filter(i => !insts.has(i.id)); S().evals = S().evals.filter(e => !insts.has(e.instId)); }
      U.aSel = null; EF.save(); EF.toast(ids.length > 1 ? `${ids.length} SdAs borradas` : "SdA borrada"); EF.go("agenda/sdas");
    }, true, insts.size ? `<label class="check" style="margin-top:8px"><input type="checkbox" id="sda-del-ins"> Borrar también sus ${insts.size} instrumentos de evaluación</label>` : "");
  };
  A.aSelDel = () => { if (U.aSel && U.aSel.length) delSdas(U.aSel.slice()); };
  A.sdaDelId = d => delSdas([d.id]);
  A.sdaNew = () => EF.ask("Nueva situación de aprendizaje", "Título", "", t => {
    if (!t) return;
    const a = { id: uid(), title: t, curso: (EF.activeClass() || {}).curso || (EF.isSec() ? 1 : 3), classIds: [], crits: [], producto: "", desc: "", instId: "", sessions: [1, 2, 3, 4, 5, 6].map(n => ({ title: "Sesión " + n, games: [] })) };
    S().sdas.push(a); EF.save(); EF.go("agenda/sdas/" + a.id);
  }, "Ej.: Jugamos con el balón");
  function sdaEdit(id) {
    const a = EF.sda(id); if (!a) return EF.empty("book", "Esta SdA ya no existe.");
    U.sdaId = id;
    const reg = EF.region(), crit = EF_CURR.criterios(reg, a.curso || 1);
    return `<div class="head"><button class="ibtn" data-act="go" data-to="agenda/sdas" aria-label="Volver">${I("left")}</button><h2 class="grow">${h(a.title)}</h2><button class="ibtn" data-act="sdaRename" aria-label="Renombrar">${I("edit")}</button></div>
      <div class="panel"><div class="grid2"><label class="f"><span>Curso</span><select class="in" data-ch="sdaCurso">${EF.cursoOpts(a.curso)}</select></label>
      <label class="f"><span>Instrumento de evaluación</span><select class="in" data-ch="sdaInst"><option value="">Ninguno</option>${S().insts.map(i => `<option value="${i.id}" ${i.id === a.instId ? "selected" : ""}>${h(i.name)}</option>`).join("")}</select></label></div>
      <label class="f"><span>Clases</span></label><div class="chips">${S().classes.map(c => `<button class="chip" data-act="sdaCls" data-id="${c.id}" aria-pressed="${a.classIds.includes(c.id)}">${h(c.name)}</button>`).join("") || `<span class="mut sm">Aún no hay clases.</span>`}</div>
      <label class="f" style="margin-top:12px"><span>Producto final o reto</span><input class="in" data-ch="sdaField" data-k="producto" value="${h(a.producto)}" placeholder="Ej.: Torneo de juegos populares organizado por el alumnado"></label>
      <label class="f"><span>Descripción</span><textarea class="in" data-ch="sdaField" data-k="desc">${h(a.desc)}</textarea></label></div>
      <div class="panel"><div class="head"><h3>Criterios de evaluación</h3><span class="tag">${EF_CURR.REG[reg].nombre} · ${EF.cursoTxt(a.curso)}</span></div>
      <div class="chips">${crit.map(c => `<button class="chip" data-act="sdaCrit" data-id="${c.id}" aria-pressed="${a.crits.includes(c.id)}" title="${h(c.txt)}">${c.id} ${h(c.brief)}</button>`).join("")}</div>
      ${a.crits.length ? `<div class="row" style="margin-top:12px"><button class="btn sm" data-act="sdaMakeRubric">${I("evaluar")}Crear rúbrica con estos criterios</button></div>` : ""}</div>
      <div class="panel"><div class="head"><h3>Sesiones</h3><button class="btn sm" data-act="sdaSesAdd">${I("plus")}Sesión</button></div>
      ${a.sessions.map((s, i) => `<div class="crit-row"><div class="row nw"><span class="code">${i + 1}</span><input class="in grow" data-ch="sdaSesT" data-i="${i}" value="${h(s.title)}">${s.games.length ? `<button class="ibtn" data-act="sdaProj" data-i="${i}" aria-label="Proyectar esta sesión">${I("full")}</button>` : ""}<button class="ibtn" data-act="sdaSesDel" data-i="${i}" aria-label="Borrar sesión">${I("trash")}</button></div>
        ${EF.sdaSesExtra ? EF.sdaSesExtra(a, i) : ""}
        <div class="chips" style="margin-top:8px">${s.games.map((gid, j) => { const g = EF.gameOrRest(gid); return g ? `<button class="chip${g.rest ? " rest" : ""}" data-act="sdaGameDel" data-i="${i}" data-j="${j}" title="Quitar">${g.rest ? "☕ Descanso " + EF.restLabel(g.dur) : h(g.name)} ✕</button>` : ""; }).join("")}<button class="chip" data-act="pickGame" data-for="sda" data-i="${i}">+ juego</button></div></div>`).join("")}</div>
      ${EF.sdaExtraHtml ? EF.sdaExtraHtml(a) : ""}
      <div class="row"><button class="btn pri" data-act="sdaFill">${I("sparkle")}Repartir en mi horario</button><button class="btn dan" data-act="sdaDel">${I("trash")}Borrar SdA</button></div>`;
  }
  const sdaCur = () => EF.sda(U.sdaId);
  A.sdaRename = () => { const a = sdaCur(); EF.ask("Renombrar SdA", "Título", a.title, t => { if (t) { a.title = t; EF.save(); EF.rerender(); } }); };
  A.sdaCurso = (d, el) => { sdaCur().curso = +el.value; EF.save(); EF.rerender(); };
  A.sdaInst = (d, el) => { sdaCur().instId = el.value; EF.save(); };
  A.sdaField = (d, el) => { sdaCur()[d.k] = el.value; EF.save(); };
  A.sdaCls = d => { const a = sdaCur(); a.classIds = a.classIds.includes(d.id) ? a.classIds.filter(x => x !== d.id) : a.classIds.concat(d.id); EF.save(); EF.rerender(); };
  A.sdaCrit = d => { const a = sdaCur(); a.crits = a.crits.includes(d.id) ? a.crits.filter(x => x !== d.id) : a.crits.concat(d.id).sort(); EF.save(); EF.rerender(); };
  A.sdaProj = d => { const a = sdaCur(), i = +d.i, ss = a.sessions[i]; EF.projector({ title: ss.title.replace(/^\d+\.\s*/, ""), games: ss.games, classId: a.classIds[0] || (EF.activeClass() || {}).id, sdaId: a.id, sdaN: i + 1, day: EF.iso() }); };
  A.sdaSesAdd = () => { const a = sdaCur(); a.sessions.push({ title: "Sesión " + (a.sessions.length + 1), games: [] }); EF.save(); EF.rerender(); };
  A.sdaSesDel = d => { const a = sdaCur(), id = a.id, antes = JSON.stringify(a), i = +d.i; if (EF.sdaSesRemoved) EF.sdaSesRemoved(a, i); a.sessions.splice(i, 1); EF.save(); EF.rerender(); EF.toastUndo("Sesión borrada", () => { const L = S().sdas, k = L.findIndex(x => x.id === id); if (k >= 0) L[k] = JSON.parse(antes); }); };
  A.sdaSesT = (d, el) => { sdaCur().sessions[+d.i].title = el.value; EF.save(); };
  A.sdaGameDel = d => { sdaCur().sessions[+d.i].games.splice(+d.j, 1); EF.save(); EF.rerender(); };
  A.sdaDel = () => delSdas([U.sdaId]);
  A.sdaMakeRubric = () => { const a = sdaCur(); const inst = EF.makeRubric(a.title, EF.region(), a.curso, a.crits); a.instId = inst.id; EF.save(); EF.toast("Rúbrica creada en Evaluar"); EF.go("evaluar/instrumentos/" + inst.id); };

  /* ================= AUTOMÁTICO: horario + reparto de SdA ================= */
  EF.horarioView = function () {
    const st = S().settings;
    U.hDay = U.hDay || 1;
    const cOpts = sel => `<option value="">—</option>` + S().classes.map(c => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${h(c.name)}</option>`).join("");
    let out = "";
    out += `<div class="panel"><div class="head"><h3>Mi horario semanal</h3></div><p class="mut sm">Indica qué clase tienes en cada tramo. La agenda y los recordatorios se rellenan solos.</p>
      <div class="days">${[1, 2, 3, 4, 5].map(i => `<button data-act="hDay" data-d="${i}" aria-pressed="${i === U.hDay}"><span>${DIAS3[i]}</span><b>${DIAS[i][0]}</b></button>`).join("")}</div>
      ${st.slots.map(sl => sl.recreo ? `<div class="slot recreo"><div class="hr2">${sl.start}</div><div class="ses vacia">${h(sl.label || "Recreo")}</div></div>` :
        `<div class="slot" style="align-items:center"><div class="hr2">${sl.start}<small>${sl.end}</small></div><select class="in" data-ch="hSet" data-s="${sl.id}" aria-label="Clase de ${sl.start} a ${sl.end}">${cOpts((st.horario[U.hDay] || {})[sl.id])}</select></div>`).join("")}</div>
      <div class="panel"><div class="head"><h3>Tramos horarios</h3><button class="btn sm" data-act="slotAdd">${I("plus")}Tramo</button></div>
      ${st.slots.map((sl, i) => `<div class="row nw slot-ed" style="margin-bottom:8px"><input class="in" style="width:92px" type="time" value="${sl.start}" data-ch="slotSet" data-i="${i}" data-k="start" aria-label="Inicio"><input class="in" style="width:92px" type="time" value="${sl.end}" data-ch="slotSet" data-i="${i}" data-k="end" aria-label="Fin"><input class="in grow" value="${h(sl.label)}" data-ch="slotSet" data-i="${i}" data-k="label" aria-label="Nombre"><label class="check xs" title="Recreo"><input type="checkbox" ${sl.recreo ? "checked" : ""} data-ch="slotSet" data-i="${i}" data-k="recreo">R</label><button class="ibtn" data-act="slotDel" data-i="${i}" aria-label="Borrar tramo">${I("trash")}</button></div>`).join("")}
      <p class="mut xs">Marca «R» en los tramos de recreo.</p></div>`;
    return out;
  }
  /* repartir una SdA en el horario (desde la ficha de la SdA) */
  A.sdaFill = () => {
    const a = EF.sda(U.sdaId); if (!a) return;
    if (!S().classes.length) { EF.toast("Primero crea una clase en Clases"); return; }
    const c0 = (a.classIds || []).find(id => EF.cls(id)) || (EF.activeClass() || {}).id;
    EF.sheet("Repartir en mi horario", `<p class="sm mut">Coloca cada sesión de «${h(a.title)}» en los próximos tramos de esa clase según tu horario. No toca las sesiones que ya tengan contenido.</p>
      <label class="f"><span>Clase</span>${EF.classSelect("noop", c0, 'id="pl-cls"')}</label>
      <label class="f"><span>Empezar el</span><input class="in" type="date" id="pl-from" value="${iso()}"></label>
      <p class="xs mut">Las sesiones se colocan en los tramos que tengas asignados a esa clase en Más › Mi horario.</p>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Repartir sesiones", act: "planFill", cls: "pri" }]);
  };
  A.noop = () => { };
  A.hDay = d => { U.hDay = +d.d; EF.rerender(); };
  A.hSet = (d, el) => { const H = S().settings.horario; H[U.hDay] = H[U.hDay] || {}; if (el.value) H[U.hDay][d.s] = el.value; else delete H[U.hDay][d.s]; EF.save(); EF.toast("Horario guardado"); };
  A.slotSet = (d, el) => {
    const sl = S().settings.slots[+d.i];
    sl[d.k] = el.type === "checkbox" ? el.checked : el.value;
    S().settings.slots.sort((a, b) => a.start.localeCompare(b.start));
    EF.save(); if (d.k !== "label") EF.rerender();
  };
  A.slotAdd = () => { const L = S().settings.slots, last = L[L.length - 1], mn = t => { const [a, b] = String(t || "0:0").split(":").map(Number); return a * 60 + (b || 0); }, tx = m => { m = Math.min(m, 1439); return EF.pad(Math.floor(m / 60)) + ":" + EF.pad(m % 60); };
    const ref = L.filter(s => !s.recreo).pop(), dur = ref && mn(ref.end) > mn(ref.start) ? mn(ref.end) - mn(ref.start) : 45, ini = last ? mn(last.end) : 540;
    L.push({ id: uid(), start: tx(ini), end: tx(ini + dur), label: "Sesión " + (L.filter(s => !s.recreo).length + 1), recreo: false }); EF.save(); EF.rerender(); };
  /* borrar un tramo: las sesiones que tenga se pueden pasar a otro */
  const slotKeys = id => Object.keys(S().sessions).filter(k => EF.sesSplit(k)[1] === id);
  A.slotDel = d => {
    const L = S().settings.slots, sl = L[+d.i]; if (!sl) return;
    const n = slotKeys(sl.id).length, H = S().settings.horario, enHor = Object.values(H).filter(x => x[sl.id]).length;
    if (!n && !enHor) { L.splice(+d.i, 1); EF.save(); EF.rerender(); EF.toastUndo("Tramo borrado", () => { if (!L.includes(sl)) L.splice(Math.min(+d.i, L.length), 0, sl); }); return; }
    U.slDel = sl.id;
    const otros = L.filter(x => x.id !== sl.id && !x.recreo);
    EF.sheet("Borrar el tramo " + sl.start + "–" + sl.end, `<p>${n ? `En la agenda hay <b>${n} ${n === 1 ? "sesión" : "sesiones"}</b> en este tramo` : "Este tramo está en tu horario"}${n && enHor ? ", y también está en tu horario semanal" : ""}. ¿Qué hago con ${n === 1 ? "ella" : n ? "ellas" : "él"}?</p>
      <label class="f"><span>Pasar a</span><select class="in" id="sd-to">${otros.map(x => `<option value="${x.id}">${x.start}–${x.end} · ${h(x.label)}</option>`).join("")}<option value="">No pasarlas: borrarlas</option></select></label>
      <p class="xs mut">Si en el tramo elegido ya hay una sesión ese día, se juntan las dos: no se pierde nada.</p>`, [{ label: "Cancelar", act: "closeSheet" }, { label: "Borrar tramo", act: "slotDelOk", cls: "dan fill" }]);
  };
  A.slotDelOk = () => {
    const st = S().settings, id = U.slDel, to = EF.fieldVal("sd-to"), antes = JSON.stringify({ slots: st.slots, horario: st.horario, sessions: S().sessions });
    const claseDe = (day, sid) => (st.horario[dow(day)] || {})[sid];
    slotKeys(id).forEach(k => {
      const x = S().sessions[k], day = EF.sesSplit(k)[0], k2 = sesKey(day, to); delete S().sessions[k]; if (!to) return;
      const cid = x.classId !== undefined ? x.classId : claseDe(day, id), y = S().sessions[k2];
      if (y) { y.title = [y.title, x.title].filter(Boolean).join(" + "); y.games = (y.games || []).concat(x.games || []); y.notes = [y.notes, x.notes].filter(Boolean).join("\n"); }
      else { const nx = Object.assign({}, x); if (cid !== undefined && cid !== claseDe(day, to)) nx.classId = cid; S().sessions[k2] = nx; }
    });
    Object.values(st.horario).forEach(H => { if (H[id]) { if (to && !H[to]) H[to] = H[id]; delete H[id]; } });
    st.slots = st.slots.filter(x => x.id !== id);
    EF.closeSheet(); EF.save(); EF.rerender();
    EF.toastUndo("Tramo borrado", () => { const a = JSON.parse(antes); st.slots = a.slots; st.horario = a.horario; S().sessions = a.sessions; });
  };
  /* coloca las sesiones de una SdA en los tramos libres de una clase desde una fecha; devuelve cuántas y el día siguiente libre */
  EF.fillSda = (a, cid, from) => {
    let n = 0, day = from, guard = 0, last = from; const fest = EF.festSet();
    while (n < a.sessions.length && guard < 400) {
      const w = dow(day);
      if (w <= 5 && !fest.has(day)) for (const sl of S().settings.slots) {
        if (n >= a.sessions.length) break;
        if (sl.recreo) continue;
        const k = sesKey(day, sl.id), cur = S().sessions[k] || {};
        const cls = cur.classId !== undefined ? cur.classId : (S().settings.horario[w] || {})[sl.id];
        if (cls !== cid) continue;
        if (cur.title || (cur.games && cur.games.length)) continue;
        const ss = a.sessions[n];
        S().sessions[k] = Object.assign({}, cur, { title: ss.title, games: ss.games.slice(), sdaId: a.id, sdaN: n + 1 });
        n++; last = day;
      }
      day = addDays(day, 1); guard++;
    }
    if (n && !a.classIds.includes(cid)) a.classIds.push(cid);
    return { n, next: n ? addDays(last, 1) : from };
  };
  A.planFill = () => {
    const cid = EF.fieldVal("pl-cls"), a = EF.sda(U.sdaId), from = EF.fieldVal("pl-from") || iso();
    if (!a || !cid) return;
    EF.closeSheet();
    const { n } = EF.fillSda(a, cid, from);
    EF.save();
    EF.toast(n ? `Colocadas ${n} sesiones de «${a.title}»` : "No hay tramos de esa clase en tu horario (Más › Mi horario)");
    if (n) { U.day = from; EF.go("agenda/semana"); }
  };
  A.planCopyWeek = () => {
    const wk = monday(U.day || iso()), fest = EF.festSet(); let n = 0;
    for (let i = 0; i < 5; i++) if (!fest.has(addDays(wk, i))) for (const sl of S().settings.slots) {
      const src = S().sessions[sesKey(addDays(wk, i - 7), sl.id)], k = sesKey(addDays(wk, i), sl.id), cur = S().sessions[k];
      if (src && (src.title || (src.games || []).length) && !(cur && (cur.title || (cur.games || []).length))) { S().sessions[k] = Object.assign({}, cur || {}, { title: src.title, games: (src.games || []).slice(), sdaId: src.sdaId, classId: src.classId }); delete S().sessions[k].done; n++; }
    }
    EF.save(); EF.toast(n ? `Copiadas ${n} sesiones` : "La semana anterior está vacía o ya estaba copiada"); if (n) EF.rerender();
  };

  /* ================= NOTAS ================= */
  const NCOL = ["#E3B23C", "#2457A6", "#1E7A4F", "#C23B2E", "#6E4AA8"];
  function notas() {
    const L = S().notes.slice().sort((a, b) => (b.pin - a.pin) || (a.done - b.done) || b.at.localeCompare(a.at));
    return `<div class="panel"><div class="row nw"><input class="in grow" id="note-in" placeholder="Apunta algo: pedir material, avisar a una familia…"><button class="btn pri" data-act="noteAdd" aria-label="Añadir nota">${I("plus")}</button></div></div>
      <div class="panel">${L.length ? `<ul class="list">${L.map(n => n.audio ? `<li><button class="vplay" data-act="notePlay" data-id="${n.id}" aria-label="Escuchar nota de voz">${I("play")}</button>
        <div class="grow tap" data-act="noteEdit" data-id="${n.id}"><div class="t">${h(EF.voiceLabel(n))}</div><div class="s">${fmtCorto(EF.iso(new Date(n.at)))} · ${new Date(n.at).toTimeString().slice(0, 5)}${n.text ? "" : " · toca para ponerle nombre"}</div></div>
        <button class="ibtn" data-act="notePin" data-id="${n.id}" aria-label="${n.pin ? "Desfijar" : "Fijar en la agenda"}" style="color:${n.pin ? "var(--amarillo)" : "var(--tinta-3)"}">${I("star")}</button>
        <button class="ibtn" data-act="noteDel" data-id="${n.id}" aria-label="Borrar">${I("trash")}</button></li>` : `<li><button class="ibtn" data-act="noteDone" data-id="${n.id}" aria-label="${n.done ? "Marcar pendiente" : "Marcar hecha"}" style="color:${n.done ? "var(--verde)" : "var(--tinta-3)"}">${I(n.done ? "check" : "list")}</button>
        <div class="grow" style="${n.done ? "text-decoration:line-through;opacity:.6" : ""}"><div>${h(n.text)}</div><div class="s">${fmtCorto(EF.iso(new Date(n.at)))}</div></div>
        <button class="dot" style="--dc:${n.color};border:0;width:18px;height:18px;cursor:pointer" data-act="noteColor" data-id="${n.id}" aria-label="Cambiar color"></button>
        <button class="ibtn" data-act="notePin" data-id="${n.id}" aria-label="${n.pin ? "Desfijar" : "Fijar en la agenda"}" style="color:${n.pin ? "var(--amarillo)" : "var(--tinta-3)"}">${I("star")}</button>
        <button class="ibtn" data-act="noteDel" data-id="${n.id}" aria-label="Borrar">${I("trash")}</button></li>`).join("")}</ul>` : EF.empty("list", "Tus apuntes rápidos. Las notas con estrella aparecen en la agenda del día.")}</div>`;
  }
  const note = id => S().notes.find(n => n.id === id);
  A.noteAdd = () => { const v = EF.fieldVal("note-in").trim(); if (!v) return; S().notes.push({ id: uid(), text: v, at: new Date().toISOString(), pin: false, done: false, color: NCOL[0] }); EF.save(); EF.rerender(); };
  A.noteDone = d => { const n = note(d.id); n.done = !n.done; EF.save(); EF.rerender(); };
  A.notePin = d => { const n = note(d.id); n.pin = !n.pin; EF.save(); EF.rerender(); };
  A.noteColor = d => { const n = note(d.id); n.color = NCOL[(NCOL.indexOf(n.color) + 1) % NCOL.length]; EF.save(); EF.rerender(); };
  A.noteDel = d => EF.dropUndo("notes", d.id, "Nota borrada");
  A.noteEdit = d => { const n = note(d.id); EF.ask("Nota de voz", "¿De qué trata?", n.text || "", v => { n.text = v.trim(); EF.save(); EF.rerender(); }); };
})();
