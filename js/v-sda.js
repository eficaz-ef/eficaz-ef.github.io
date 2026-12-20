/* EFicaz · SdA AMPLIADA: material, espacios, metodología, agrupamientos, evaluación, actividades complementarias
   vinculadas a sesiones, atención a la diversidad, interdisciplinariedad y elementos transversales.
   Los datos se guardan en a.x (y el objetivo de cada sesión en sessions[i].obj). */
(function () {
  "use strict";
  const { h, I, A, uid } = EF;
  const S = () => EF.S, U = EF.ui;

  const ESP = [["patio", "Patio"], ["gim", "Gimnasio"], ["pista", "Pista polideportiva"], ["aula", "Aula"], ["nat", "Entorno natural"], ["parque", "Parque o plaza cercana"], ["piscina", "Piscina"]];
  const ESTILOS = [["mando", "Mando directo modificado"], ["tareas", "Asignación de tareas"], ["estac", "Trabajo por estaciones"], ["reci", "Enseñanza recíproca"], ["grupos", "Grupos reducidos"], ["indiv", "Programa individualizado"], ["guiado", "Descubrimiento guiado"], ["probl", "Resolución de problemas"], ["libre", "Libre exploración"], ["micro", "Microenseñanza"]];
  const AGRUP = [["ind", "Individual"], ["par", "Parejas"], ["peq", "Pequeños grupos"], ["med", "Grupos de 6-8"], ["gran", "Gran grupo"], ["inter", "Internivel"]];
  const EVALT = [["hetero", "Heteroevaluación"], ["auto", "Autoevaluación"], ["co", "Coevaluación"], ["inicial", "Evaluación inicial"], ["continua", "Evaluación continua"], ["final", "Evaluación final"]];
  const INTER = [["mat", "Matemáticas"], ["len", "Lengua"], ["cono", "Conocimiento del Medio"], ["mus", "Música"], ["plas", "Plástica"], ["ing", "Inglés"], ["valores", "Valores / Religión"], ["tic", "Competencia digital"]];
  const TRANS = [["igual", "Igualdad de género"], ["conv", "Convivencia y paz"], ["emoc", "Educación emocional"], ["salud", "Hábitos saludables"], ["vial", "Educación vial"], ["sost", "Sostenibilidad y medio ambiente"], ["consumo", "Consumo responsable"], ["intercult", "Interculturalidad"], ["lector", "Plan lector"], ["patrim", "Patrimonio cultural"]];
  const TIPOS = [["comp", "Complementaria"], ["extra", "Extraescolar"], ["serv", "Aprendizaje-servicio"], ["fam", "Con las familias"]];
  const DIVER = [["Adaptar material y distancias", "Adaptar distancias, tiempos, tamaño y peso del material."], ["Roles alternativos", "Ofrecer roles alternativos (árbitro, anotador, ayudante) cuando no sea posible la práctica."], ["Grupos heterogéneos", "Agrupamientos heterogéneos y tutoría entre iguales."], ["Apoyo visual", "Instrucciones con apoyo visual (pictogramas, demostración)."], ["Retos por niveles", "Retos con varios niveles de dificultad para que todos puedan tener éxito."], ["Control de la intensidad", "Pausas y control de la intensidad para el alumnado con avisos de salud."]];
  EF.SDA_LISTS = { ESP, ESTILOS, AGRUP, EVALT, INTER, TRANS, TIPOS };

  const X = a => { a.x = a.x || {}; const x = a.x; ["mat", "esp", "metod", "estilos", "agrup", "evalT", "inter", "trans", "comps"].forEach(k => { if (!Array.isArray(x[k])) x[k] = []; }); if (typeof x.diver !== "string") x.diver = ""; return x; };
  EF.sdaX = X;
  const lab = (L, k) => (L.find(o => o[0] === k) || [k, k])[1];
  EF.sdaLab = lab;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* material sugerido a partir de los juegos de las sesiones (y del inventario) */
  const splitMat = s => String(s || "").split(/,| y | o |\//).map(t => t.trim().replace(/^\d+\s+/, "")).filter(t => t.length > 2).map(cap);
  EF.sdaSesMat = s => [...new Set((s.games || []).map(id => EF.game(id)).filter(Boolean).flatMap(g => splitMat(g.mat)))];
  EF.sdaMatSug = a => { const have = new Set(X(a).mat.map(m => m.toLowerCase())); return [...new Set(a.sessions.flatMap(EF.sdaSesMat))].filter(m => !have.has(m.toLowerCase())); };

  const togg = (L, v) => L.includes(v) ? L.filter(x => x !== v) : L.concat(v);
  const chipT = (L, sel, act) => `<div class="chips">${L.map(o => `<button class="chip" data-act="${act}" data-v="${o[0]}" aria-pressed="${sel.includes(o[0])}">${h(o[1])}</button>`).join("")}</div>`;
  const sesName = (a, i) => a.sessions[i] ? `${i + 1}. ${a.sessions[i].title.replace(/^\d+\.\s*/, "")}` : `Sesión ${i + 1}`;

  /* ---------- bloques que se añaden a la ficha de la SdA ---------- */
  EF.sdaExtraHtml = a => {
    const x = X(a), sug = EF.sdaMatSug(a), inv = (S().material || []).map(m => m.name).filter(n => n && !x.mat.some(y => y.toLowerCase() === n.toLowerCase())).slice(0, 24);
    const METOD = EF.PD_METOD || [];
    return `<div class="panel sx"><div class="head"><h3>${I("box")}Material y espacios</h3><span class="tag">${x.mat.length}</span></div>
      ${x.mat.length ? `<div class="chips">${x.mat.map((m, i) => `<button class="chip on-mat" data-act="sxMatDel" data-i="${i}" title="Quitar">${h(m)} ✕</button>`).join("")}</div>` : `<p class="mut sm">Aún no hay material. Añádelo a mano o toca las sugerencias.</p>`}
      <div class="row nw" style="margin-top:8px"><input class="in grow" id="sx-mat" placeholder="Añadir material (ej.: 20 aros)" enterkeyhint="done"><button class="btn sm" data-act="sxMatAdd">${I("plus")}Añadir</button></div>
      ${sug.length ? `<p class="xs mut" style="margin:10px 0 4px">Sale en los juegos de las sesiones:</p><div class="chips">${sug.map(m => `<button class="chip sug" data-act="sxMatPut" data-v="${h(m)}">+ ${h(m)}</button>`).join("")}${sug.length > 1 ? `<button class="chip" data-act="sxMatAll">Añadir todo</button>` : ""}</div>` : ""}
      ${inv.length ? `<details class="sx-inv"><summary class="xs mut">De tu inventario (${inv.length})</summary><div class="chips">${inv.map(m => `<button class="chip sug" data-act="sxMatPut" data-v="${h(m)}">+ ${h(m)}</button>`).join("")}</div></details>` : ""}
      <label class="f" style="margin-top:12px"><span>Espacios</span></label>${chipT(ESP, x.esp, "sxEsp")}</div>

      <div class="panel sx"><div class="head"><h3>${I("book")}Metodología</h3></div>
      <label class="f"><span>Modelos pedagógicos</span></label>${chipT(METOD.map(m => [m[0], m[1]]), x.metod, "sxMet")}
      <label class="f" style="margin-top:12px"><span>Estilos de enseñanza</span></label>${chipT(ESTILOS, x.estilos, "sxEst")}
      <label class="f" style="margin-top:12px"><span>Agrupamientos</span></label>${chipT(AGRUP, x.agrup, "sxAgr")}
      <label class="f" style="margin-top:12px"><span>Tipo de evaluación</span></label>${chipT(EVALT, x.evalT, "sxEvT")}</div>

      <div class="panel sx"><div class="head"><h3>${I("flag")}Actividades complementarias</h3><button class="btn sm" data-act="sxCompNew">${I("plus")}Añadir</button></div>
      ${x.comps.length ? `<div class="sx-comps">${x.comps.map(c => `<div class="sx-comp tap" data-act="sxCompEdit" data-id="${c.id}"><div class="sx-comp-ic">${c.tipo === "extra" ? "🚌" : c.tipo === "serv" ? "🤝" : c.tipo === "fam" ? "👨‍👩‍👧" : "⭐"}</div><div class="grow"><div class="t">${h(c.title)}</div>
        <div class="s">${h(lab(TIPOS, c.tipo))}${c.date ? " · " + EF.fmtCorto(c.date) : ""}${c.lugar ? " · " + h(c.lugar) : ""}</div>
        ${c.ses.length ? `<div class="sx-links">${c.ses.map(i => `<span>${h(sesName(a, i))}</span>`).join("")}</div>` : `<div class="xs mut">Sin sesiones vinculadas</div>`}</div>${I("right")}</div>`).join("")}</div>`
        : `<p class="mut sm">Salidas, jornadas, torneos con otros centros, recreos activos… Puedes vincular cada actividad a una o varias sesiones de la SdA.</p>`}</div>

      <div class="panel sx"><div class="head"><h3>${I("team")}Inclusión y conexiones</h3></div>
      <label class="f"><span>Atención a la diversidad</span><textarea class="in" rows="3" data-ch="sxDiver" placeholder="Medidas para esta SdA">${h(x.diver)}</textarea></label>
      <div class="chips" style="margin-top:-4px">${DIVER.map((t, i) => x.diver.includes(t[1]) ? "" : `<button class="chip sug" data-act="sxDivPut" data-i="${i}" title="${h(t[1])}">+ ${h(t[0])}</button>`).join("")}</div>
      <label class="f" style="margin-top:12px"><span>Relación con otras áreas</span></label>${chipT(INTER, x.inter, "sxInt")}
      <label class="f" style="margin-top:12px"><span>Elementos transversales</span></label>${chipT(TRANS, x.trans, "sxTra")}</div>`;
  };

  /* línea extra de cada sesión: objetivo, material y actividades vinculadas */
  EF.sdaSesExtra = (a, i) => {
    const s = a.sessions[i], mat = EF.sdaSesMat(s), comps = X(a).comps.filter(c => c.ses.includes(i));
    return `<input class="in sx-obj" data-ch="sxObj" data-i="${i}" value="${h(s.obj || "")}" placeholder="Objetivo de la sesión (opcional)">
      ${mat.length || comps.length ? `<div class="sx-meta">${comps.map(c => `<span class="sx-badge" data-act="sxCompEdit" data-id="${c.id}">${c.tipo === "extra" ? "🚌" : "⭐"} ${h(c.title)}</span>`).join("")}${mat.length ? `<span class="sx-mat">${I("box")}${h(mat.join(", "))}</span>` : ""}</div>` : ""}`;
  };

  const cur = () => EF.sda(U.sdaId);
  const put = fn => { const a = cur(); if (!a) return; fn(X(a), a); EF.save(); EF.rerender(); };
  A.sxMatAdd = () => { const v = EF.fieldVal("sx-mat").trim(); if (!v) return; put(x => { v.split(",").map(t => t.trim()).filter(Boolean).forEach(t => { if (!x.mat.some(m => m.toLowerCase() === t.toLowerCase())) x.mat.push(cap(t)); }); }); };
  A.sxMatPut = d => put(x => { if (!x.mat.includes(d.v)) x.mat.push(d.v); });
  A.sxMatAll = () => put((x, a) => { EF.sdaMatSug(a).forEach(m => x.mat.push(m)); });
  A.sxMatDel = d => put(x => x.mat.splice(+d.i, 1));
  A.sxEsp = d => put(x => { x.esp = togg(x.esp, d.v); });
  A.sxMet = d => put(x => { x.metod = togg(x.metod, d.v); });
  A.sxEst = d => put(x => { x.estilos = togg(x.estilos, d.v); });
  A.sxAgr = d => put(x => { x.agrup = togg(x.agrup, d.v); });
  A.sxEvT = d => put(x => { x.evalT = togg(x.evalT, d.v); });
  A.sxInt = d => put(x => { x.inter = togg(x.inter, d.v); });
  A.sxTra = d => put(x => { x.trans = togg(x.trans, d.v); });
  A.sxDiver = (d, el) => { const a = cur(); X(a).diver = el.value; EF.save(); };
  A.sxDivPut = d => put(x => { x.diver = (x.diver.trim() ? x.diver.trim() + "\n" : "") + "- " + DIVER[+d.i][1]; });
  A.sxObj = (d, el) => { const a = cur(); a.sessions[+d.i].obj = el.value; EF.save(); };
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "sx-mat") { e.preventDefault(); A.sxMatAdd(); } });

  /* ---------- actividad complementaria ---------- */
  function compSheet(a, c) {
    U.sxComp = JSON.parse(JSON.stringify(c));
    const isNew = !X(a).comps.some(y => y.id === c.id);
    EF.sheet(isNew ? "Nueva actividad complementaria" : "Actividad complementaria", `<label class="f"><span>Nombre</span><input class="in" id="sx-c-t" value="${h(c.title)}" placeholder="Ej.: Jornada de juegos populares con 1.º"></label>
      <label class="f"><span>Tipo</span></label><div class="chips" id="sx-c-tipo">${TIPOS.map(o => `<button class="chip" data-act="sxCT" data-v="${o[0]}" aria-pressed="${c.tipo === o[0]}">${h(o[1])}</button>`).join("")}</div>
      <div class="grid2" style="margin-top:12px"><label class="f"><span>Fecha (opcional)</span><input class="in" type="date" id="sx-c-d" value="${c.date || ""}"></label><label class="f"><span>Lugar</span><input class="in" id="sx-c-l" value="${h(c.lugar || "")}" placeholder="Pista, parque…"></label></div>
      <label class="f"><span>Descripción</span><textarea class="in" rows="3" id="sx-c-desc">${h(c.desc || "")}</textarea></label>
      <label class="f"><span>Sesiones con las que se relaciona</span></label>
      <div class="chips" id="sx-c-ses">${a.sessions.map((s, i) => `<button class="chip" data-act="sxCS" data-i="${i}" aria-pressed="${c.ses.includes(i)}">${h(sesName(a, i))}</button>`).join("")}</div>
      ${c.date ? "" : `<p class="xs mut" style="margin-top:8px">Con fecha, aparece también en el calendario de la programación.</p>`}`,
      (isNew ? [] : [{ label: "Borrar", act: "sxCompDel", cls: "dan" }]).concat([{ label: "Cancelar", act: "closeSheet" }, { label: "Guardar", act: "sxCompOk", cls: "pri" }]));
  }
  A.sxCompNew = () => compSheet(cur(), { id: uid(), title: "", tipo: "comp", date: "", lugar: "", desc: "", ses: [] });
  A.sxCompEdit = d => { const a = cur(), c = X(a).comps.find(y => y.id === d.id); if (c) compSheet(a, c); };
  A.sxCT = (d, el) => { U.sxComp.tipo = d.v; el.parentNode.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-pressed", b === el)); };
  A.sxCS = (d, el) => { const c = U.sxComp, i = +d.i; c.ses = c.ses.includes(i) ? c.ses.filter(y => y !== i) : c.ses.concat(i).sort((p, q) => p - q); el.setAttribute("aria-pressed", c.ses.includes(i)); };
  A.sxCompOk = () => {
    const a = cur(), c = U.sxComp; c.title = EF.fieldVal("sx-c-t").trim(); if (!c.title) { EF.toast("Ponle un nombre a la actividad"); return; }
    c.date = EF.fieldVal("sx-c-d"); c.lugar = EF.fieldVal("sx-c-l").trim(); c.desc = EF.fieldVal("sx-c-desc").trim();
    const x = X(a), k = x.comps.findIndex(y => y.id === c.id); if (k >= 0) x.comps[k] = c; else x.comps.push(c);
    x.comps.sort((p, q) => (p.ses[0] ?? 99) - (q.ses[0] ?? 99));
    EF.save(); EF.closeSheet(); EF.rerender(); EF.toast("Actividad guardada");
  };
  A.sxCompDel = () => { const a = cur(), x = X(a); x.comps = x.comps.filter(y => y.id !== U.sxComp.id); EF.save(); EF.closeSheet(); EF.rerender(); };

  /* al borrar una sesión, las vinculaciones se desplazan */
  EF.sdaSesRemoved = (a, i) => { X(a).comps.forEach(c => { c.ses = c.ses.filter(k => k !== i).map(k => k > i ? k - 1 : k); }); };

  /* resumen en texto (para el documento de la programación) */
  EF.sdaXRows = a => {
    const x = X(a), METOD = EF.PD_METOD || [], R = [];
    if (x.metod.length || x.estilos.length) R.push(["Metodología", [x.metod.map(k => lab(METOD, k)).join(", "), x.estilos.length ? "Estilos: " + x.estilos.map(k => lab(ESTILOS, k)).join(", ") : ""].filter(Boolean).join("\n")]);
    if (x.agrup.length) R.push(["Agrupamientos", x.agrup.map(k => lab(AGRUP, k)).join(", ")]);
    if (x.mat.length || x.esp.length) R.push(["Recursos", [x.mat.length ? "Material: " + x.mat.join(", ") : "", x.esp.length ? "Espacios: " + x.esp.map(k => lab(ESP, k)).join(", ") : ""].filter(Boolean).join("\n")]);
    if (x.evalT.length) R.push(["Procedimientos de evaluación", x.evalT.map(k => lab(EVALT, k)).join(", ")]);
    if (x.comps.length) R.push(["Actividades complementarias", x.comps.map(c => `${c.title} (${lab(TIPOS, c.tipo).toLowerCase()}${c.date ? ", " + EF.fmtCorto(c.date) : ""}${c.lugar ? ", " + c.lugar : ""})${c.ses.length ? " → sesión " + c.ses.map(i => i + 1).join(", ") : ""}`).join("\n")]);
    if (x.diver.trim()) R.push(["Atención a la diversidad", x.diver.trim().replace(/^- /gm, "")]);
    if (x.inter.length) R.push(["Relación con otras áreas", x.inter.map(k => lab(INTER, k)).join(", ")]);
    if (x.trans.length) R.push(["Elementos transversales", x.trans.map(k => lab(TRANS, k)).join(", ")]);
    const objs = a.sessions.map((s, i) => s.obj ? `${i + 1}. ${s.obj}` : "").filter(Boolean);
    if (objs.length) R.push(["Objetivos de las sesiones", objs.join("\n")]);
    return R;
  };
})();
