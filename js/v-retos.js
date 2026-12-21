/* EFicaz · RETOS: banco de retos (Primaria o Secundaria) y fichas de retos imprimibles.
   Cada alumno tiene su ficha con tres columnas: la tacha él cuando consigue el reto (autoevaluación), la firma con
   su nombre un compañero o compañera que se lo ha visto hacer (coevaluación) y la marca el docente (heteroevaluación).
   La columna del docente también se lleva en la app y se puede convertir en una evaluación. */
(function () {
  "use strict";
  const { h, I, A, uid, iso, fmtCorto } = EF;
  const S = () => EF.S, U = EF.ui;
  const stars = n => "★".repeat(+n || 1) + "☆".repeat(3 - (+n || 1));
  const cats = () => [...new Set(S().retos.map(r => r.cat))].sort((a, b) => a.localeCompare(b, "es"));

  EF.retosView = () => {
    S().retos = S().retos || []; S().fichas = S().fichas || [];
    const tab = U.rtTab || "banco";
    return `<div class="seg" style="margin-bottom:12px">${[["banco", `Banco de retos (${S().retos.length})`], ["fichas", `Mis fichas (${S().fichas.length})`]].map(x => `<button data-act="rtTab" data-v="${x[0]}" aria-pressed="${tab === x[0]}">${x[1]}</button>`).join("")}</div>`
      + (U.rtFicha ? ficha(U.rtFicha) : tab === "fichas" ? fichas() : banco());
  };
  A.rtTab = d => { U.rtTab = d.v; U.rtFicha = null; EF.rerender(); };

  /* ================= BANCO ================= */
  function banco() {
    const F = U.rtF = U.rtF || { cat: "", curso: (EF.activeClass() || {}).curso || "", q: "", lvl: "" };
    const sel = U.rtSel = U.rtSel || [];
    const q = (F.q || "").toLowerCase();
    const L = S().retos.filter(r => (!F.cat || r.cat === F.cat) && (!F.curso || !r.cursos || !r.cursos.length || r.cursos.includes(+F.curso)) && (!F.lvl || +r.lvl === +F.lvl) && (!q || (r.title + " " + r.desc + " " + r.cat).toLowerCase().includes(q)));
    return `<div class="panel"><p class="sm mut" style="margin-top:0">Elige los retos y crea una ficha para imprimir: en cada reto, el alumno tacha su casilla al conseguirlo, un compañero o compañera firma con su nombre cuando se lo ve hacer y tú marcas la tuya.</p>
      <div class="row nw"><input class="in grow" placeholder="Buscar reto" value="${h(F.q || "")}" data-in="rtQ"><button class="btn" data-act="rtNew">${I("plus")}Nuevo</button></div>
      <div class="grid2" style="margin-top:8px"><label class="f"><span>Curso</span><select class="in" data-ch="rtSetF" data-k="curso"><option value="">Todos</option>${EF.CURSOS.map(n => `<option value="${n}" ${+F.curso === n ? "selected" : ""}>${EF.cursoTxt(n)}</option>`).join("")}</select></label>
      <label class="f"><span>Nivel</span><select class="in" data-ch="rtSetF" data-k="lvl"><option value="">Todos</option>${[1, 2, 3].map(n => `<option value="${n}" ${+F.lvl === n ? "selected" : ""}>${stars(n)}</option>`).join("")}</select></label></div>
      <div class="chips">${[["", "Todas"]].concat(cats().map(c => [c, c])).map(c => `<button class="chip" data-act="rtCat" data-v="${h(c[0])}" aria-pressed="${F.cat === c[0]}">${h(c[1])}</button>`).join("")}</div></div>
      ${U.rtAddTo ? `<div class="bulk"><span><b>${sel.length}</b> retos en la ficha</span><button class="btn sm" data-act="rtAddCancel">Cancelar</button><button class="btn sm pri" data-act="rtAddOk">${I("check")}Guardar en la ficha</button></div>`
        : sel.length ? `<div class="bulk"><span><b>${sel.length}</b> ${sel.length === 1 ? "reto elegido" : "retos elegidos"}</span><button class="btn sm" data-act="rtSelClear">Quitar</button><button class="btn sm pri" data-act="rtFichaNew">${I("clip")}Crear ficha</button></div>` : ""}
      ${L.length ? `<div class="panel"><ul class="list rt-list">${L.map(r => { const on = sel.includes(r.id); return `<li class="${on ? "sel-on" : ""}"><button class="iv-chk" data-act="rtSelT" data-id="${r.id}" aria-pressed="${on}" aria-label="Elegir">${on ? I("check") : ""}</button>
        <div class="grow tap" data-act="rtEdit" data-id="${r.id}"><div class="t">${h(r.title)}</div><div class="s"><span class="rt-st">${stars(r.lvl)}</span> ${h(r.cat)}${r.crit ? ` · <span class="code">${r.crit}</span>` : ""}${r.desc ? ` · ${h(r.desc)}` : ""}</div></div></li>`; }).join("")}</ul>
        <div class="row" style="margin-top:8px"><button class="btn sm" data-act="rtSelAll">Elegir los ${L.length} visibles</button></div></div>`
      : `<div class="panel">${EF.empty("flag", "No hay retos con estos filtros.", `<button class="btn pri" data-act="rtNew">Crear un reto</button>`)}</div>`}`;
  }
  let qT = null;
  A.rtQ = (d, el) => { U.rtF.q = el.value; clearTimeout(qT); qT = setTimeout(() => { EF.rerender(); const e = document.querySelector("[data-in=rtQ]"); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }, 350); };
  A.rtSetF = (d, el) => { U.rtF[d.k] = el.value; EF.rerender(); };
  A.rtCat = d => { U.rtF.cat = d.v; EF.rerender(); };
  A.rtSelT = d => { const s = U.rtSel; U.rtSel = s.includes(d.id) ? s.filter(x => x !== d.id) : s.concat(d.id); EF.rerender(); };
  A.rtSelClear = () => { U.rtSel = []; EF.rerender(); };
  A.rtSelAll = () => { const F = U.rtF, q = (F.q || "").toLowerCase(); U.rtSel = [...new Set(U.rtSel.concat(S().retos.filter(r => (!F.cat || r.cat === F.cat) && (!F.curso || !r.cursos || !r.cursos.length || r.cursos.includes(+F.curso)) && (!F.lvl || +r.lvl === +F.lvl) && (!q || (r.title + " " + r.desc).toLowerCase().includes(q))).map(r => r.id)))]; EF.rerender(); };

  /* --- crear y editar retos --- */
  function retoSheet(r) {
    U.rtEd = JSON.parse(JSON.stringify(r));
    const crit = EF_CURR.criterios(EF.region(), (r.cursos || [])[0] || EF.defCurso());
    const isNew = !S().retos.some(x => x.id === r.id);
    EF.sheet(isNew ? "Nuevo reto" : "Editar reto", `<label class="f"><span>Reto</span><input class="in" id="rt-t" value="${h(r.title)}" placeholder="Ej.: Botar el balón 20 veces sin perderlo"></label>
      <label class="f"><span>Cómo se consigue (opcional)</span><input class="in" id="rt-d" value="${h(r.desc || "")}" placeholder="Condiciones, ayuda, distancia…"></label>
      <div class="grid2"><label class="f"><span>Categoría</span><input class="in" id="rt-c" value="${h(r.cat)}" list="rt-cats"><datalist id="rt-cats">${cats().map(c => `<option value="${h(c)}">`).join("")}</datalist></label>
      <label class="f"><span>Nivel</span><select class="in" id="rt-l">${[1, 2, 3].map(n => `<option value="${n}" ${+r.lvl === n ? "selected" : ""}>${stars(n)} ${["Fácil", "Medio", "Difícil"][n - 1]}</option>`).join("")}</select></label></div>
      <label class="f"><span>Cursos</span></label><div class="chips">${EF.CURSOS.map(n => `<button class="chip" data-act="rtCurso" data-v="${n}" aria-pressed="${(r.cursos || []).includes(n)}">${EF.cursoTxt(n)}</button>`).join("")}</div>
      <label class="f" style="margin-top:10px"><span>Criterio relacionado</span><select class="in" id="rt-k"><option value="">Ninguno</option>${crit.map(c => `<option value="${c.id}" ${c.id === r.crit ? "selected" : ""}>${c.id} · ${h(c.brief)}</option>`).join("")}</select></label>`,
      (isNew ? [] : [{ label: "Borrar", act: "rtDel", cls: "dan" }]).concat([{ label: "Cancelar", act: "closeSheet" }, { label: "Guardar", act: "rtSave", cls: "pri" }]));
  }
  A.rtNew = () => retoSheet({ id: uid(), title: "", cat: U.rtF && U.rtF.cat || "Mis retos", lvl: 1, cursos: U.rtF && U.rtF.curso ? [+U.rtF.curso] : EF.CURSOS.slice(), desc: "", crit: "", own: true });
  A.rtEdit = d => { const r = S().retos.find(x => x.id === d.id); if (r) retoSheet(r); };
  A.rtCurso = (d, el) => { const r = U.rtEd, n = +d.v; r.cursos = (r.cursos || []).includes(n) ? r.cursos.filter(x => x !== n) : (r.cursos || []).concat(n).sort(); el.setAttribute("aria-pressed", r.cursos.includes(n)); };
  A.rtSave = () => {
    const r = U.rtEd; r.title = EF.fieldVal("rt-t").trim(); if (!r.title) { EF.toast("Escribe el reto"); return; }
    r.desc = EF.fieldVal("rt-d").trim(); r.cat = EF.fieldVal("rt-c").trim() || "Mis retos"; r.lvl = +EF.fieldVal("rt-l") || 1; r.crit = EF.fieldVal("rt-k");
    const k = S().retos.findIndex(x => x.id === r.id); if (k >= 0) S().retos[k] = r; else S().retos.unshift(r);
    EF.save(); EF.closeSheet(); EF.rerender(); EF.toast("Reto guardado");
  };
  A.rtDel = () => { const id = U.rtEd.id; EF.closeSheet(); EF.confirm("Borrar reto", "Se quitará del banco y de las fichas que lo usen.", "Borrar", () => { S().retos = S().retos.filter(x => x.id !== id); S().fichas.forEach(f => { f.retoIds = f.retoIds.filter(x => x !== id); }); U.rtSel = (U.rtSel || []).filter(x => x !== id); EF.save(); EF.rerender(); }, true); };

  /* ================= FICHAS ================= */
  const COLS = ["Lo he conseguido (yo)", "Me ha visto: firma de un compañero/a", "Docente"];
  A.rtFichaNew = () => {
    const c = EF.activeClass(), n = U.rtSel.length;
    EF.sheet("Nueva ficha de retos", `<label class="f"><span>Título de la ficha</span><input class="in" id="rf-t" value="${h(U.rtF.cat ? "Retos de " + U.rtF.cat.toLowerCase() : "Mis retos")}"></label>
      <label class="f"><span>Clase</span><select class="in" id="rf-c"><option value="">Sin clase (ficha en blanco con nombre a mano)</option>${S().classes.map(x => `<option value="${x.id}" ${c && x.id === c.id ? "selected" : ""}>${h(x.name)}</option>`).join("")}</select></label>
      <label class="f"><span>Indicaciones (salen en la ficha)</span><textarea class="in" id="rf-i" rows="3">Tacha tu casilla cuando consigas el reto. Después, hazlo delante de un compañero o compañera y pídele que firme con su nombre. Cuando el docente te lo vea hacer, marcará la última casilla.</textarea></label>
      <p class="sm mut">${n} retos. Podrás cambiar el orden y añadir o quitar retos desde la ficha.</p>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Crear ficha", act: "rtFichaOk", cls: "pri" }]);
  };
  A.rtFichaOk = () => {
    const f = { id: uid(), name: EF.fieldVal("rf-t").trim() || "Ficha de retos", classId: EF.fieldVal("rf-c"), instr: EF.fieldVal("rf-i").trim(), retoIds: U.rtSel.slice(), created: iso(), hetero: {} };
    S().fichas.unshift(f); U.rtSel = []; U.rtTab = "fichas"; U.rtFicha = f.id; EF.save(); EF.closeSheet(); EF.rerender(); EF.toast("Ficha creada");
  };
  function fichas() {
    const L = S().fichas;
    return L.length ? `<div class="panel"><ul class="list">${L.map(f => { const c = EF.cls(f.classId); const done = c ? c.students.reduce((s, st) => s + Object.keys((f.hetero || {})[st.id] || {}).length, 0) : 0, tot = c ? c.students.length * f.retoIds.length : 0;
      return `<li class="tap" data-act="rtOpen" data-id="${f.id}"><span class="it-ic sm" style="--tc:#E8792B">🏅</span><div class="grow"><div class="t">${h(f.name)}</div><div class="s">${f.retoIds.length} retos · ${c ? h(c.name) + ` · ${tot ? Math.round(done / tot * 100) : 0}% visto por ti` : "sin clase"} · ${fmtCorto(f.created)}</div></div><button class="ibtn" data-act="rtPdfId" data-id="${f.id}" aria-label="Imprimir">${I("down")}</button><button class="ibtn dan" data-act="rtFDelId" data-id="${f.id}" aria-label="Borrar">${I("trash")}</button></li>`; }).join("")}</ul></div>`
      : `<div class="panel">${EF.empty("clip", "Aún no tienes fichas. Ve al banco, elige retos y pulsa «Crear ficha».", `<button class="btn pri" data-act="rtTab" data-v="banco">Ir al banco de retos</button>`)}</div>`;
  }
  A.rtOpen = d => { U.rtFicha = d.id; EF.rerender(); };
  const curF = () => S().fichas.find(f => f.id === U.rtFicha);
  function ficha(id) {
    const f = S().fichas.find(x => x.id === id); if (!f) { U.rtFicha = null; return fichas(); }
    const c = EF.cls(f.classId), L = c ? EF.sortStu(c) : [], R = f.retoIds.map(k => S().retos.find(r => r.id === k)).filter(Boolean);
    f.hetero = f.hetero || {};
    return `<div class="head"><button class="ibtn" data-act="rtBack" aria-label="Volver">${I("left")}</button><h2 class="grow">${h(f.name)}</h2></div>
      <div class="row" style="margin-bottom:12px"><button class="btn pri" data-act="rtPdf">${I("down")}Imprimir fichas</button>${c ? `<button class="btn" data-act="rtToEval">${I("evaluar")}Pasar a evaluación</button>` : ""}<button class="btn" data-act="rtFEdit">${I("edit")}Editar</button><button class="btn ghost dan" data-act="rtFDel">${I("trash")}</button></div>
      <div class="panel"><div class="grid2"><label class="f"><span>Clase</span><select class="in" data-ch="rtFCls"><option value="">Sin clase</option>${S().classes.map(x => `<option value="${x.id}" ${x.id === f.classId ? "selected" : ""}>${h(x.name)}</option>`).join("")}</select></label><div></div></div>
      <ol class="rt-ol">${R.map((r, k) => `<li><div class="grow"><b>${h(r.title)}</b> <span class="rt-st">${stars(r.lvl)}</span>${r.crit ? ` <span class="code">${r.crit}</span>` : ""}</div><button class="ibtn" data-act="rtUp" data-k="${k}" ${k ? "" : "disabled"} aria-label="Subir">${I("up")}</button><button class="ibtn" data-act="rtRm" data-id="${r.id}" aria-label="Quitar">${I("x")}</button></li>`).join("")}</ol>
      <button class="btn sm" data-act="rtAddMore">${I("plus")}Añadir retos del banco</button></div>
      ${c ? `<div class="panel"><div class="head"><h3>Lo que tú has visto (heteroevaluación)</h3></div><p class="xs mut">Toca una casilla cuando veas a un alumno conseguir un reto. Se guarda la fecha.</p>
        <div class="tbl-wrap"><table class="tbl rt-grid"><thead><tr><th>Alumno</th>${R.map((r, k) => `<th title="${h(r.title)}">${k + 1}</th>`).join("")}<th>Total</th></tr></thead><tbody>${L.map(s => { const m = f.hetero[s.id] || {}; const n = R.filter(r => m[r.id]).length;
          return `<tr><td>${h(s.name)}</td>${R.map(r => `<td><button class="rt-box" data-act="rtHet" data-s="${s.id}" data-r="${r.id}" aria-pressed="${!!m[r.id]}" title="${m[r.id] ? "Visto el " + fmtCorto(m[r.id]) : "Marcar"}">${m[r.id] ? "✓" : ""}</button></td>`).join("")}<td><b>${n}/${R.length}</b></td></tr>`; }).join("")}</tbody></table></div>
        <p class="xs mut" style="margin-top:6px">${R.map((r, k) => `<b>${k + 1}</b> ${h(r.title)}`).join(" · ")}</p></div>` : `<p class="sm mut">Asigna una clase para imprimir una ficha con el nombre de cada alumno y llevar aquí lo que ves.</p>`}`;
  }
  A.rtBack = () => { U.rtFicha = null; U.rtTab = "fichas"; EF.rerender(); };
  A.rtFCls = (d, el) => { curF().classId = el.value; EF.save(); EF.rerender(); };
  A.rtUp = d => { const L = curF().retoIds, k = +d.k; [L[k - 1], L[k]] = [L[k], L[k - 1]]; EF.save(); EF.rerender(); };
  A.rtRm = d => { const f = curF(); f.retoIds = f.retoIds.filter(x => x !== d.id); EF.save(); EF.rerender(); };
  A.rtAddMore = () => { const f = curF(); U.rtSel = f.retoIds.slice(); U.rtAddTo = f.id; U.rtFicha = null; U.rtTab = "banco"; EF.rerender(); EF.toast("Elige retos y pulsa «Añadir a la ficha»"); };
  A.rtAddOk = () => { const f = S().fichas.find(x => x.id === U.rtAddTo); if (f) { const keep = f.retoIds.filter(x => U.rtSel.includes(x)); f.retoIds = keep.concat(U.rtSel.filter(x => !keep.includes(x))); EF.save(); } U.rtFicha = U.rtAddTo; U.rtAddTo = null; U.rtSel = []; U.rtTab = "fichas"; EF.rerender(); };
  A.rtAddCancel = () => { U.rtFicha = U.rtAddTo; U.rtAddTo = null; U.rtSel = []; U.rtTab = "fichas"; EF.rerender(); };
  A.rtHet = d => { const f = curF(), m = f.hetero[d.s] = f.hetero[d.s] || {}; if (m[d.r]) delete m[d.r]; else m[d.r] = iso(); EF.vibrate(15); EF.save(); EF.rerender(); };
  A.rtFEdit = () => { const f = curF(); EF.sheet("Editar ficha", `<label class="f"><span>Título</span><input class="in" id="rf-t" value="${h(f.name)}"></label><label class="f"><span>Indicaciones</span><textarea class="in" id="rf-i" rows="3">${h(f.instr || "")}</textarea></label>`, [{ label: "Cancelar", act: "closeSheet" }, { label: "Guardar", act: "rtFEditOk", cls: "pri" }]); };
  A.rtFEditOk = () => { const f = curF(); f.name = EF.fieldVal("rf-t").trim() || f.name; f.instr = EF.fieldVal("rf-i").trim(); EF.save(); EF.closeSheet(); EF.rerender(); };
  const delF = id => EF.confirm("Borrar ficha", "Se borrará la ficha y lo que has marcado en ella. Los retos siguen en el banco.", "Borrar", () => { S().fichas = S().fichas.filter(f => f.id !== id); U.rtFicha = null; EF.save(); EF.rerender(); }, true);
  A.rtFDel = () => delF(U.rtFicha);
  A.rtFDelId = d => delF(d.id);
  /* convierte la ficha en una lista de cotejo + evaluación con lo que ha visto el docente */
  A.rtToEval = () => {
    const f = curF(), c = EF.cls(f.classId), R = f.retoIds.map(k => S().retos.find(r => r.id === k)).filter(Boolean);
    let inst = S().insts.find(i => i.fichaId === f.id);
    if (!inst) { inst = { id: uid(), name: f.name, type: "cotejo", levels: [{ n: "No", v: 0, c: "#C23B2E" }, { n: "Sí", v: 10, c: "#1E7A4F" }], region: EF.region(), curso: c.curso, created: iso(), fichaId: f.id, rows: R.map(r => ({ id: uid(), text: r.title, crit: r.crit || "", w: 1, desc: [], retoId: r.id })) }; S().insts.push(inst); }
    const e = { id: uid(), instId: inst.id, classId: c.id, title: f.name, date: iso(), sdaId: "", scores: {}, self: {}, notes: {}, anec: {} };
    c.students.forEach(s => { const m = f.hetero[s.id] || {}; const sc = {}; inst.rows.forEach(r => { if (r.retoId) sc[r.id] = m[r.retoId] ? 1 : 0; }); e.scores[s.id] = sc; });
    S().evals.push(e); EF.save(); EF.go("evaluar/evaluaciones/" + e.id); EF.toast("Evaluación creada con los retos que has visto");
  };

  /* --- PDF: una ficha por alumno --- */
  const PCSS = () => (EF.EVAL_PCSS || "") + `.rt-t td{height:42px;vertical-align:middle}.rt-t .n{width:5%;text-align:center;font-weight:700}.rt-t .bx{width:20px;height:20px}
    .rt-t .self,.rt-t .doc{width:12%;text-align:center}.rt-t .co{width:26%}.rt-t th{font-size:8.5pt;text-align:center}.rt-d{display:block;font-size:8pt;color:#55665E;font-weight:400}.rt-s{color:#B8860B;font-size:9pt;letter-spacing:1px}
    .rt-legend{display:flex;gap:14px;font-size:8.5pt;color:#33443C;margin-top:4px}`;
  function fichaDoc(f) {
    const c = EF.cls(f.classId), L = c ? EF.sortStu(c) : [null], R = f.retoIds.map(k => S().retos.find(r => r.id === k)).filter(Boolean);
    return L.map(s => `<div class="ep-page"><div class="ep-h"><div><h1>${h(f.name)}</h1><small>Ficha de retos · ${c ? h(c.name) : ""}</small></div><small>${h(S().settings.centro || "")}</small></div>
      <div class="ep-name"><span>Nombre: <b>${s ? h(s.name) : ""}</b></span><span>Curso: ${c ? h(EF.cursoTxt(c.curso, true)) : ""}</span></div>
      ${f.instr ? `<p style="font-size:9.5pt;margin:0 0 6px">${h(f.instr)}</p>` : ""}
      <table class="ep-t rt-t"><thead><tr><th class="n">N.º</th><th>Reto</th><th class="self">${COLS[0]}</th><th class="co">${COLS[1]}</th><th class="doc">${COLS[2]}</th></tr></thead>
      <tbody>${R.map((r, k) => `<tr><td class="n">${k + 1}</td><td><b>${h(r.title)}</b> <span class="rt-s">${stars(r.lvl)}</span>${r.desc ? `<span class="rt-d">${h(r.desc)}</span>` : ""}</td><td class="self"><span class="bx"></span></td><td class="co"></td><td class="doc"><span class="bx"></span></td></tr>`).join("")}</tbody></table>
      <div class="rt-legend"><span>☐ Autoevaluación: lo tachas tú.</span><span>✍ Coevaluación: firma con su nombre quien te lo ha visto hacer.</span><span>☐ Heteroevaluación: la marca el docente.</span></div></div>`).join("");
  }
  A.rtPdf = () => { const f = curF(); EF.printDoc(PCSS(), fichaDoc(f), f.name); };
  A.rtPdfId = d => { const f = S().fichas.find(x => x.id === d.id); if (f) EF.printDoc(PCSS(), fichaDoc(f), f.name); };
})();
