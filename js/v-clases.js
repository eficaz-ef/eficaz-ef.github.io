/* EFicaz · CLASES: clases y alumnado, ficha del alumno, pase de lista, equipos, historial */
(function () {
  "use strict";
  const { h, I, A, iso, uid, fmtLargo, fmtCorto } = EF;
  const S = () => EF.S, U = EF.ui;
  const ATT = [["F", "Falta", "#C23B2E"], ["J", "Falta justificada", "#7D8C85"], ["R", "Retraso", "#B8860B"], ["S", "Sin ropa deportiva", "#6E4AA8"], ["L", "Lesión / no practica", "#2457A6"]];
  const LVL = [[1, "Inicial"], [2, "Medio"], [3, "Avanzado"]];
  const CCOL = ["#2457A6", "#1E7A4F", "#C23B2E", "#B8860B", "#6E4AA8", "#0E7C86", "#B5487A", "#5A6B2E"];

  EF.V.clases = function (sub, arg) {
    if (sub === "asistencia") return asistencia();
    if (sub === "equipos") return equipos();
    if (sub === "historial") return historial();
    if (arg[0] && arg[1]) return ficha(arg[0], arg[1]);
    if (arg[0]) return clase(arg[0]);
    return lista();
  };

  /* ================= LISTA ================= */
  function lista() {
    const L = S().classes;
    return `<div class="head"><h2>Mis clases</h2><button class="btn pri" data-act="clsNew">${I("plus")}Nueva clase</button></div>
      ${L.length ? `<div class="panel"><ul class="list">${L.map(c => {
        const alerts = c.students.filter(s => s.med || s.alerg).length;
        return `<li class="tap" data-act="go" data-to="clases/lista/${c.id}"><span class="avatar" style="background:${c.color};color:${EF.textOn(c.color)}">${h(EF.initials(c.name))}</span>
        <div class="grow"><div class="t">${h(c.name)}</div><div class="s">${c.curso ? EF.cursoTxt(c.curso, true) + " · " : ""}${c.students.length} alumnos${alerts ? ` · ${alerts} con avisos de salud` : ""}</div></div>${I("right")}</li>`;
      }).join("")}</ul></div>` : `<div class="panel">${EF.empty("clases", "Crea tus grupos (por ejemplo «3.º A») y pega la lista de alumnado. Después podrás pasar lista, hacer equipos y evaluar.", `<button class="btn pri" data-act="clsNew">Crear la primera clase</button>`)}</div>`}`;
  }
  A.clsNew = () => {
    U.clsDraft = { curso: 3 };
    EF.sheet("Nueva clase", `<label class="f"><span>Nombre del grupo</span><input class="in" id="cl-n" placeholder="Ej.: 3.º A" autofocus></label>
      <label class="f"><span>Curso</span><select class="in" id="cl-c">${EF.cursoOpts(EF.isSec() ? 1 : 3)}</select></label>
      <label class="f"><span>Alumnado (uno por línea, opcional)</span><textarea class="in" id="cl-s" rows="6" placeholder="Pega aquí la lista desde ${EF_CURR.REG[EF.region()].plataforma} o una hoja de cálculo"></textarea></label>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Crear clase", act: "clsCreate", cls: "pri" }]);
  };
  const parseNames = txt => txt.split(/\n|;/).map(x => x.replace(/^\s*\d+[.)\-\s]+/, "").replace(/\t+/g, " ").trim()).filter(Boolean);
  A.clsCreate = () => {
    const name = EF.fieldVal("cl-n").trim(); if (!name) { EF.toast("Escribe el nombre del grupo"); return; }
    const c = { id: uid(), name, curso: +EF.fieldVal("cl-c") || 1, color: CCOL[S().classes.length % CCOL.length], students: [], avoid: [] };
    parseNames(EF.fieldVal("cl-s")).forEach(n => c.students.push(newStu(n)));
    S().classes.push(c); U.classId = c.id; EF.save(); EF.closeSheet(); EF.go("clases/lista/" + c.id);
  };
  const newStu = n => ({ id: uid(), name: n, g: "", lvl: 2, med: "", alerg: "", notes: "" });

  /* ================= DETALLE DE CLASE ================= */
  function clase(id) {
    const c = EF.cls(id); if (!c) return EF.empty("clases", "Esta clase ya no existe.");
    U.classId = id;
    const L = EF.sortStu(c);
    return `<div class="head"><button class="ibtn" data-act="go" data-to="clases/lista" aria-label="Volver">${I("left")}</button><h2 class="grow">${h(c.name)}</h2><button class="ibtn" data-act="clsEdit" aria-label="Editar clase">${I("edit")}</button></div>
      <div class="row" style="margin-bottom:14px"><button class="btn sm" data-act="go" data-to="clases/asistencia">${I("check")}Pasar lista</button><button class="btn sm" data-act="go" data-to="clases/equipos">${I("team")}Hacer equipos</button><button class="btn sm" data-act="go" data-to="evaluar/registro">${I("evaluar")}Registro diario</button></div>
      <div class="panel"><div class="head"><h3>Alumnado (${c.students.length})</h3>${c.students.length ? `<button class="btn sm" data-act="rpOpen" data-c="${c.id}">${I("down")}Informes</button>` : ""}<button class="btn sm" data-act="stuAdd">${I("plus")}Añadir</button></div>
      ${L.length ? `<ul class="list">${L.map(s => `<li class="tap" data-act="go" data-to="clases/lista/${c.id}/${s.id}"><span class="avatar">${h(EF.initials(s.name))}</span>
        <div class="grow"><div class="t">${h(s.name)}</div><div class="s">${s.g === "F" ? "Chica" : s.g === "M" ? "Chico" : "—"} · nivel ${LVL[(s.lvl || 2) - 1][1].toLowerCase()}</div></div>${EF.medBtn(c, s)}${I("right")}</li>`).join("")}</ul>` : EF.empty("clases", "Añade a tu alumnado pegando la lista.", `<button class="btn pri" data-act="stuAdd">Añadir alumnado</button>`)}</div>
      ${c.avoid && c.avoid.length ? `<div class="panel"><h3>Parejas que conviene separar</h3><ul class="list">${c.avoid.map((p, i) => `<li><div class="grow">${h((EF.stu(c, p[0]) || {}).name)} y ${h((EF.stu(c, p[1]) || {}).name)}</div><button class="ibtn" data-act="avoidDel" data-i="${i}" aria-label="Quitar">${I("x")}</button></li>`).join("")}</ul></div>` : ""}`;
  }
  A.clsEdit = () => {
    const c = EF.activeClass();
    EF.sheet("Editar clase", `<label class="f"><span>Nombre</span><input class="in" id="ce-n" value="${h(c.name)}"></label>
      <label class="f"><span>Curso</span><select class="in" id="ce-c">${EF.cursoOpts(c.curso)}</select></label>
      <label class="f"><span>Color</span></label><div class="chips">${CCOL.map(col => `<button class="chip" data-act="clsColor" data-v="${col}" aria-pressed="${col === c.color}" style="background:${col};border-color:${col};color:#fff;min-width:40px">${col === c.color ? "✓" : ""}</button>`).join("")}</div>`,
      [{ label: "Borrar clase", act: "clsDel", cls: "dan" }, { label: "Guardar", act: "clsSave", cls: "pri" }]);
  };
  A.clsColor = (d, el) => { EF.activeClass().color = d.v; el.parentNode.querySelectorAll(".chip").forEach(x => { x.setAttribute("aria-pressed", x === el); x.textContent = x === el ? "✓" : ""; }); };
  A.clsSave = () => { const c = EF.activeClass(); c.name = EF.fieldVal("ce-n").trim() || c.name; c.curso = +EF.fieldVal("ce-c"); EF.save(); EF.closeSheet(); EF.rerender(); };
  A.clsDel = () => { const c = EF.activeClass(); EF.closeSheet(); EF.confirm("Borrar clase", `Se borrará «${h(c.name)}» con su alumnado y todo lo suyo: pase de lista, evaluaciones, registro, pruebas físicas, equipos y comentarios. Las sesiones de la agenda se quedan. No se puede deshacer.`, "Borrar", () => {
    S().classes = S().classes.filter(x => x.id !== c.id); delete S().att[c.id];
    S().obs.filter(o => o.classId === c.id && o.audio).forEach(o => EF.audioDrop(o.id));
    S().evals = S().evals.filter(e => e.classId !== c.id); S().obs = S().obs.filter(o => o.classId !== c.id);
    EF.purgeStu(c.students.map(s => s.id)); S().testRes = S().testRes.filter(r => r.classId !== c.id); S().teamHist = S().teamHist.filter(t => t.classId !== c.id);
    Object.values(S().settings.horario).forEach(H => Object.keys(H).forEach(k => { if (H[k] === c.id) delete H[k]; }));
    Object.values(S().sessions).forEach(x => { if (x.classId === c.id) delete x.classId; });
    S().sdas.forEach(a => { a.classIds = (a.classIds || []).filter(x => x !== c.id); }); S().progs.forEach(p => { p.classIds = (p.classIds || []).filter(x => x !== c.id); });
    EF.save(); EF.go("clases/lista");
  }, true); };
  A.stuAdd = () => EF.sheet("Añadir alumnado", `<label class="f"><span>Nombres (uno por línea)</span><textarea class="in" id="sa-n" rows="8" autofocus></textarea></label>`, [{ label: "Cancelar", act: "closeSheet" }, { label: "Añadir", act: "stuAddOk", cls: "pri" }]);
  A.stuAddOk = () => { const c = EF.activeClass(); const n = parseNames(EF.fieldVal("sa-n")); n.forEach(x => c.students.push(newStu(x))); EF.save(); EF.closeSheet(); EF.toast(`Añadidos ${n.length}`); EF.rerender(); };
  A.avoidDel = d => { EF.activeClass().avoid.splice(+d.i, 1); EF.save(); EF.rerender(); };

  /* ================= FICHA DEL ALUMNO ================= */
  function ficha(cid, sid) {
    const c = EF.cls(cid), s = EF.stu(c, sid); if (!s) return EF.empty("clases", "No se encuentra este alumno.");
    U.classId = cid; U.stuId = sid;
    const att = S().att[cid] || {}; const cnt = {}; let days = 0;
    Object.values(att).forEach(day => { days++; const v = day[sid]; if (v) cnt[v] = (cnt[v] || 0) + 1; });
    const obs = S().obs.filter(o => o.stuId === sid || (!o.stuId && o.classId === c.id)).sort((a, b) => b.at.localeCompare(a.at));
    const pos = obs.filter(o => o.val > 0).length, neg = obs.filter(o => o.val < 0).length;
    const evs = S().evals.filter(e => e.classId === cid).map(e => ({ e, g: EF.gradeOf(e, sid) })).filter(x => x.g != null);
    const tests = S().tests.map(t => ({ t, r: S().testRes.filter(r => r.testId === t.id && r.stuId === sid).sort((a, b) => a.date.localeCompare(b.date)) })).filter(x => x.r.length);
    return `<div class="head"><button class="ibtn" data-act="go" data-to="clases/lista/${cid}" aria-label="Volver">${I("left")}</button><h2 class="grow">${h(s.name)}</h2></div>
      ${s.med || s.alerg ? `<div class="panel" style="border-color:var(--rojo);border-width:2px"><div class="row nw">${I("alert", "alert-ico")}<b>Aviso de salud</b></div>${s.med ? `<p style="margin:6px 0 0">${h(s.med)}</p>` : ""}${s.alerg ? `<p class="sm mut" style="margin:4px 0 0">Alergias: ${h(s.alerg)}</p>` : ""}</div>` : ""}
      <div class="panel"><h3>Datos</h3>
      <label class="f"><span>Nombre</span><input class="in" value="${h(s.name)}" data-ch="stuSet" data-k="name"></label>
      <label class="f"><span>Género (para equipos mixtos)</span></label>${EF.chipsHtml([["F", "Chica"], ["M", "Chico"], ["", "Sin indicar"]], s.g, "stuG")}
      <label class="f" style="margin-top:12px"><span>Nivel motor (para equipos equilibrados)</span></label>${EF.chipsHtml(LVL, s.lvl || 2, "stuL")}
      <label class="f" style="margin-top:12px"><span>Aviso de salud (asma, epilepsia, lesión, adaptación…)</span><input class="in" value="${h(s.med)}" data-ch="stuSet" data-k="med" placeholder="Solo lo ves tú"></label>
      <label class="f"><span>Alergias</span><input class="in" value="${h(s.alerg)}" data-ch="stuSet" data-k="alerg"></label>
      <label class="f"><span>Observaciones privadas</span><textarea class="in" data-ch="stuSet" data-k="notes">${h(s.notes)}</textarea></label>
      <div class="row"><button class="btn sm" data-act="rpOpen" data-c="${c.id}" data-s="${s.id}">${I("down")}Informe para la familia</button><button class="btn sm" data-act="avoidNew">${I("team")}Separar de…</button><button class="btn sm dan" data-act="stuDel">${I("trash")}Quitar de la clase</button></div></div>
      <div class="panel"><h3>Asistencia</h3><p class="sm mut">${days} días con pase de lista.</p><div class="chips">${ATT.map(a => `<span class="tag c" style="--tc:${a[2]}">${a[1]}: ${cnt[a[0]] || 0}</span>`).join("")}</div></div>
      <div class="panel"><div class="head"><h3>Registro diario</h3><span class="tag c" style="--tc:var(--verde)">+${pos}</span><span class="tag c" style="--tc:var(--rojo)">−${neg}</span></div>
      ${obs.length ? `<ul class="list">${obs.slice(0, 20).map(o => `<li><div class="grow"><div class="sm"><b>${h(o.cat)}</b>${o.stuId ? "" : ` <span class="tag">toda la clase</span>`}${o.note ? " · " + h(o.note) : ""}${o.crit ? ` <span class="code">${o.crit}</span>` : ""}</div><div class="s">${fmtCorto(EF.obsDay(o))}${o.audio ? " · nota de voz" : ""}</div></div>${o.audio ? `<button class="ibtn" data-act="obsPlay" data-id="${o.id}" aria-label="Escuchar nota de voz">${I("play")}</button>` : ""}</li>`).join("")}</ul>` : `<p class="mut sm">Sin anotaciones.</p>`}</div>
      <div class="panel"><h3>Evaluaciones</h3>${evs.length ? `<ul class="list">${evs.map(x => { const q = EF.qual(x.g); return `<li class="tap" data-act="go" data-to="evaluar/evaluaciones/${x.e.id}"><div class="grow"><div class="t">${h(x.e.title)}</div><div class="s">${fmtCorto(x.e.date)}</div></div><b class="n-${q}">${EF.fmtNota(x.g)} ${q}</b></li>`; }).join("")}</ul>` : `<p class="mut sm">Aún sin evaluar.</p>`}</div>
      <div class="panel"><h3>Pruebas físicas</h3>${tests.length ? `<ul class="list">${tests.map(x => { const last = x.r[x.r.length - 1], prev = x.r[x.r.length - 2]; const better = prev ? (x.t.higher ? last.val > prev.val : last.val < prev.val) : null; return `<li><div class="grow"><div class="t">${h(x.t.name)}</div><div class="s">${x.r.length} registros · último ${fmtCorto(last.date)}</div></div><b>${String(last.val).replace(".", ",")} ${h(x.t.unit)}</b>${better === null ? "" : `<span class="tag c" style="--tc:${better ? "var(--verde)" : "var(--rojo)"}">${better ? "mejora" : "baja"}</span>`}</li>`; }).join("")}</ul>` : `<p class="mut sm">Sin registros.</p>`}</div>`;
  }
  /* el aviso de salud no queda a la vista: solo el icono, y el texto al tocarlo */
  EF.medBtn = (c, s) => s.med || s.alerg ? `<button class="ibtn med-b" data-act="medShow" data-c="${c.id}" data-s="${s.id}" aria-label="Ver el aviso de salud de ${h(s.name)}">${I("alert", "alert-ico")}</button>` : "";
  A.medShow = d => { const s = EF.stu(EF.cls(d.c), d.s); if (s) EF.sheet("Aviso de salud", `<p><b>${h(s.name)}</b></p>${s.med ? `<p>${h(s.med)}</p>` : ""}${s.alerg ? `<p>Alergias: ${h(s.alerg)}</p>` : ""}`, [{ label: "Cerrar", act: "closeSheet", cls: "pri" }]); };
  /* D2: borra todo lo que queda de unos alumnos en el resto de la app */
  EF.purgeStu = ids => {
    const X = new Set(ids), st = S();
    st.evals.forEach(e => ["scores", "self", "notes", "anec"].forEach(k => { if (e[k]) ids.forEach(id => delete e[k][id]); }));
    st.obs.filter(o => X.has(o.stuId) && o.audio).forEach(o => EF.audioDrop(o.id));
    st.obs = st.obs.filter(o => !X.has(o.stuId)); st.testRes = st.testRes.filter(r => !X.has(r.stuId));
    Object.values(st.att).forEach(A0 => Object.values(A0).forEach(reg => ids.forEach(id => delete reg[id])));
    Object.keys(st.reports || {}).forEach(k => { if (X.has(k.split("|")[0])) delete st.reports[k]; });
    st.classes.forEach(c => { c.avoid = (c.avoid || []).filter(p => !X.has(p[0]) && !X.has(p[1])); });
    st.teamHist.forEach(t => { t.teams = t.teams.map(q => q.filter(id => !X.has(id))); });
  };
  const curStu = () => EF.stu(EF.activeClass(), U.stuId);
  A.stuSet = (d, el) => { curStu()[d.k] = el.value; EF.save(); if (d.k === "med") EF.rerender(); };
  A.stuG = (d, el) => { curStu().g = d.v; EF.save(); el.parentNode.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", x === el)); };
  A.stuL = (d, el) => { curStu().lvl = +d.v; EF.save(); el.parentNode.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", x === el)); };
  A.stuDel = () => { const c = EF.activeClass(), s = curStu(); EF.confirm("Quitar alumno", `Se borrará a ${h(s.name)} de ${h(c.name)} con sus notas, faltas, registro, pruebas físicas y comentarios. No se puede deshacer.`, "Quitar", () => { c.students = c.students.filter(x => x.id !== s.id); EF.purgeStu([s.id]); EF.save(); EF.go("clases/lista/" + c.id); }, true); };
  A.avoidNew = () => { const c = EF.activeClass(), s = curStu(); EF.sheet("Separar en los equipos", `<p class="sm mut">Elige con quién no debe coincidir ${h(s.name)} al hacer equipos.</p><ul class="list">${EF.sortStu(c).filter(x => x.id !== s.id).map(x => `<li class="tap" data-act="avoidOk" data-id="${x.id}"><div class="grow">${h(x.name)}</div></li>`).join("")}</ul>`); };
  A.avoidOk = d => { const c = EF.activeClass(); c.avoid = c.avoid || []; c.avoid.push([U.stuId, d.id]); EF.save(); EF.closeSheet(); EF.toast("Se tendrá en cuenta al hacer equipos"); };

  /* ================= PASE DE LISTA ================= */
  function asistencia() {
    const need = EF.needClass(); if (need) return `<div class="panel">${need}</div>`;
    const c = EF.activeClass(); U.classId = c.id;
    const day = U.attDay || iso();
    const reg = (S().att[c.id] || {})[day] || {};
    const L = EF.sortStu(c);
    const n = k => L.filter(s => reg[s.id] === k).length;
    const pres = L.filter(s => !["F", "J"].includes(reg[s.id])).length;
    return `<div class="panel"><div class="grid2"><label class="f"><span>Clase</span>${EF.classSelect("attCls", c.id)}</label><label class="f"><span>Día</span><input class="in" type="date" value="${day}" data-ch="attDay"></label></div>
      <div class="row"><b class="grow">${pres} de ${L.length} presentes</b>${ATT.map(a => n(a[0]) ? `<span class="tag c" style="--tc:${a[2]}">${a[0]} ${n(a[0])}</span>` : "").join("")}</div>
      <div class="row" style="margin-top:10px"><button class="btn sm" data-act="attAll">${I("check")}Todos presentes</button></div>
      <p class="xs mut" style="margin:8px 0 0">${ATT.map(a => `<b>${a[0]}</b> ${a[1].toLowerCase()}`).join(" · ")}</p></div>
      <div class="panel"><ul class="list att-list">${L.map(s => `<li><span class="avatar">${h(EF.initials(s.name))}</span><div class="grow"><div class="t">${h(s.name)}</div></div>${EF.medBtn(c, s)}
        <div class="att">${ATT.map(a => `<button style="--ac:${a[2]}" data-act="attSet" data-s="${s.id}" data-v="${a[0]}" aria-pressed="${reg[s.id] === a[0]}" aria-label="${a[1]}">${a[0]}</button>`).join("")}</div></li>`).join("")}</ul></div>`;
  }
  A.attCls = (d, el) => { U.classId = el.value; EF.rerender(); };
  A.attDay = (d, el) => { U.attDay = el.value; EF.rerender(); };
  A.attSet = d => {
    const c = EF.activeClass(), day = U.attDay || iso();
    S().att[c.id] = S().att[c.id] || {}; const reg = S().att[c.id][day] = S().att[c.id][day] || {};
    if (reg[d.s] === d.v) delete reg[d.s]; else reg[d.s] = d.v;
    EF.save(); EF.rerender();
  };
  A.attAll = () => {
    const c = EF.activeClass(), day = U.attDay || iso(), A0 = S().att[c.id] = S().att[c.id] || {}, prev = A0[day], n = Object.keys(prev || {}).length;
    const go = () => { A0[day] = {}; EF.save(); EF.rerender(); if (n) EF.toastUndo("Todos presentes", () => { (S().att[c.id] = S().att[c.id] || {})[day] = prev; }); else EF.toast("Pase de lista guardado"); };
    if (n) EF.confirm("¿Todos presentes?", `Este día ya tienes <b>${n} ${n === 1 ? "anotación" : "anotaciones"}</b> (faltas, retrasos, lesiones…). Se borrarán.`, "Borrarlas y poner a todos", go, true); else go();
  };

  /* ================= EQUIPOS ================= */
  const MODES = [["azar", "Al azar"], ["nivel", "Por nivel"], ["genero", "Mixtos"], ["ambos", "Nivel y mixtos"]];
  function equipos() {
    const need = EF.needClass(); if (need) return `<div class="panel">${need}</div>`;
    const c = EF.activeClass(); U.classId = c.id;
    const T = U.teams = U.teams || { n: 4, by: "equipos", mode: "nivel", onlyPresent: true, res: null };
    const pres = T.onlyPresent ? EF.presentes(c) : EF.sortStu(c);
    let out = `<div class="panel"><label class="f"><span>Clase</span>${EF.classSelect("tmCls", c.id)}</label>
      <label class="check"><input type="checkbox" ${T.onlyPresent ? "checked" : ""} data-ch="tmPresent"> Solo presentes hoy (${EF.presentes(c).length} de ${c.students.length})</label>
      <div class="row" style="margin:10px 0"><div class="seg">${[["equipos", "N.º de equipos"], ["personas", "Personas por equipo"]].map(x => `<button data-act="tmBy" data-v="${x[0]}" aria-pressed="${T.by === x[0]}">${x[1]}</button>`).join("")}</div></div>
      ${EF.chipsHtml((T.by === "equipos" ? [2, 3, 4, 5, 6, 8] : [2, 3, 4, 5, 6]).map(n => [n, n]), T.n, "tmN")}
      <label class="f" style="margin-top:12px"><span>Cómo repartir</span></label>${EF.chipsHtml(MODES, T.mode, "tmMode")}
      <button class="btn pri blk" style="margin-top:14px" data-act="tmGo" ${pres.length < 2 ? "disabled" : ""}>${I("dice")}Hacer equipos con ${pres.length}</button></div>`;
    if (T.res && T.res.classId === c.id) out += `<div class="teams">${T.res.teams.map((t, i) => teamCard(c, t, i)).join("")}</div>
      <div class="row" style="margin-top:12px"><button class="btn" data-act="tmGo">${I("reset")}Otra vez</button><button class="btn" data-act="tmSave">${I("check")}Guardar en historial</button><button class="btn" data-act="tmScore">${I("trophy")}Usar en el marcador</button></div>
      ${T.res.warn ? `<p class="sm mut" style="margin-top:8px">${T.res.warn}</p>` : ""}`;
    return out;
  }
  const teamCard = (c, t, i) => { const col = EF.COLORS[i % EF.COLORS.length]; return `<div class="team"><h3 style="--tc:${col[1]};--tt:${EF.textOn(col[1])}">${col[0]}</h3><ol>${t.map(id => `<li>${h((EF.stu(c, id) || { name: "?" }).name)}</li>`).join("")}</ol></div>`; };
  A.tmCls = (d, el) => { U.classId = el.value; U.teams.res = null; EF.rerender(); };
  A.tmPresent = (d, el) => { U.teams.onlyPresent = el.checked; EF.rerender(); };
  A.tmBy = d => { U.teams.by = d.v; U.teams.n = d.v === "equipos" ? 4 : 4; EF.rerender(); };
  A.tmN = d => { U.teams.n = +d.v; EF.rerender(); };
  A.tmMode = d => { U.teams.mode = d.v; EF.rerender(); };
  /* reparto: serpiente por nivel/género, con varias pruebas para respetar las parejas a separar */
  EF.makeTeams = (studs, k, mode, avoid) => {
    k = Math.max(1, Math.min(k, studs.length));
    const deal = () => {
      let L = EF.shuffle(studs);
      if (mode === "nivel" || mode === "ambos") L.sort((a, b) => (b.lvl || 2) - (a.lvl || 2));
      if (mode === "genero" || mode === "ambos") { const F = L.filter(s => s.g === "F"), M = L.filter(s => s.g === "M"), O = L.filter(s => s.g !== "F" && s.g !== "M"); L = F.concat(M, O); }
      const T = Array.from({ length: k }, () => []);
      /* serpiente: 0..k-1, k-1..0, con el orden de equipos barajado para no favorecer siempre al mismo */
      let order = EF.shuffle([...Array(k).keys()]), idx = 0, dir = 1;
      for (const s of L) { T[order[idx]].push(s.id); idx += dir; if (idx === k || idx < 0) { dir = -dir; idx += dir; } }
      return T;
    };
    const bad = T => (avoid || []).reduce((n, p) => n + (T.some(t => t.includes(p[0]) && t.includes(p[1])) ? 1 : 0), 0);
    let best = deal(), bb = bad(best);
    for (let i = 0; i < 300 && bb > 0; i++) { const t = deal(), b = bad(t); if (b < bb) { best = t; bb = b; } }
    return { teams: best, conflicts: bb };
  };
  A.tmGo = () => {
    const c = EF.activeClass(), T = U.teams, pres = T.onlyPresent ? EF.presentes(c) : EF.sortStu(c);
    const k = T.by === "equipos" ? T.n : Math.max(1, Math.round(pres.length / T.n));
    const r = EF.makeTeams(pres, k, T.mode, c.avoid);
    T.res = { classId: c.id, teams: r.teams, mode: T.mode, warn: r.conflicts ? `No se ha podido separar ${r.conflicts} pareja(s) marcada(s).` : "" };
    EF.rerender();
  };
  A.tmSave = () => { const T = U.teams.res; S().teamHist.unshift({ id: uid(), date: iso(), classId: T.classId, mode: T.mode, teams: T.teams }); S().teamHist = S().teamHist.slice(0, 60); EF.save(); EF.toast("Guardado en el historial"); };
  A.tmScore = () => { const T = U.teams.res; U.scoreTeams = T.teams.map((t, i) => ({ name: EF.COLORS[i % EF.COLORS.length][0], color: EF.COLORS[i % EF.COLORS.length][1] })); EF.go("patio"); setTimeout(() => EF.A.tool({ t: "marcador" }), 50); };

  /* ================= HISTORIAL ================= */
  function historial() {
    const L = S().teamHist;
    return L.length ? L.map(x => { const c = EF.cls(x.classId); return c ? `<div class="panel"><div class="head"><h3>${h(c.name)} · ${fmtLargo(x.date)}</h3><span class="tag">${(MODES.find(m => m[0] === x.mode) || ["", ""])[1]}</span><button class="ibtn" data-act="histDel" data-id="${x.id}" aria-label="Borrar">${I("trash")}</button></div><div class="teams">${x.teams.map((t, i) => teamCard(c, t, i)).join("")}</div></div>` : ""; }).join("")
      : `<div class="panel">${EF.empty("team", "Los equipos que guardes aparecerán aquí para repetirlos otro día.")}</div>`;
  }
  A.histDel = d => EF.dropUndo("teamHist", d.id, "Equipos borrados del historial");
})();
