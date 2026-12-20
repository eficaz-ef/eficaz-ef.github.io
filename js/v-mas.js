/* EFicaz · MÁS: material, currículo, ajustes y copias de seguridad */
(function () {
  "use strict";
  const { h, I, A, uid, iso, fmtCorto } = EF;
  const S = () => EF.S, U = EF.ui;

  EF.V.mas = function (sub) {
    if (sub === "material") return material();
    if (sub === "curriculo") return curriculo();
    if (sub === "ajustes") return ajustes();
    if (sub === "copias") return copias();
    const pend = S().prest.filter(p => !p.back).length;
    const items = [["material", "box", "Material e inventario", pend ? `${pend} préstamos pendientes` : "Qué hay, en qué estado y quién lo tiene"], ["curriculo", "book", "Currículo", EF_CURR.REG[EF.region()].nombre + " · competencias y criterios"], ["copias", "down", "Copias de seguridad", S().settings.lastBackup ? "Última: " + fmtCorto(S().settings.lastBackup) : "Guarda tus datos o recupéralos"], ["ajustes", "gear", "Ajustes", "Perfil, comunidad, recordatorios y modo sol"]];
    return `<div class="panel"><ul class="list menu-list">${items.map(x => `<li class="tap" data-act="go" data-to="mas/${x[0]}">${I(x[1])}<div class="grow"><div class="t">${x[2]}</div><div class="s">${x[3]}</div></div>${I("right")}</li>`).join("")}</ul></div>
      <p class="xs mut" style="text-align:center">EFicaz ${EF.VERSION || ""} · funciona sin conexión y guarda los datos solo en este dispositivo.</p>`;
  };
  const back = t => `<div class="head"><button class="ibtn" data-act="go" data-to="mas" aria-label="Volver">${I("left")}</button><h2 class="grow">${t}</h2></div>`;

  /* ================= MATERIAL ================= */
  const MPRE = ["Balones de fútbol", "Balones de baloncesto", "Balones de voleibol", "Balones blandos", "Aros", "Conos", "Picas", "Petos", "Cuerdas", "Colchonetas", "Raquetas", "Pelotas de tenis", "Discos voladores", "Bancos suecos"];
  const EST = [["bien", "Bien", "var(--verde)"], ["regular", "Regular", "#B8860B"], ["mal", "Mal / reponer", "var(--rojo)"]];
  function material() {
    const M = S().material, P = S().prest.filter(p => !p.back);
    return back("Material") + `${P.length ? `<div class="panel"><h3>Préstamos pendientes</h3><ul class="list">${P.map(p => { const m = M.find(x => x.id === p.itemId); return `<li><div class="grow"><div class="t">${h(p.who)}</div><div class="s">${p.qty} × ${h(m ? m.name : "?")} · desde ${fmtCorto(p.date)}</div></div><button class="btn sm" data-act="prBack" data-id="${p.id}">${I("check")}Devuelto</button></li>`; }).join("")}</ul></div>` : ""}
      <div class="panel"><div class="head"><h3>Inventario</h3><button class="btn sm pri" data-act="mNew">${I("plus")}Añadir</button></div>
      ${M.length ? `<ul class="list">${M.map(m => { const out = P.filter(p => p.itemId === m.id).reduce((a, p) => a + p.qty, 0); const e = EST.find(x => x[0] === m.state) || EST[0]; return `<li><div class="grow tap" data-act="mEdit" data-id="${m.id}"><div class="t">${h(m.name)}</div><div class="s">${m.qty} unidades${out ? ` · ${out} prestadas` : ""}${m.place ? " · " + h(m.place) : ""}</div></div><span class="tag c" style="--tc:${e[2]}">${e[1]}</span><button class="btn sm" data-act="prNew" data-id="${m.id}">Prestar</button></li>`; }).join("")}</ul>`
        : `${EF.empty("box", "Apunta el material del gimnasio para saber qué hay que reponer y quién se ha llevado qué en el recreo.")}<div class="chips">${MPRE.map(n => `<button class="chip" data-act="mQuick" data-v="${h(n)}">+ ${h(n)}</button>`).join("")}</div>`}</div>
      ${S().prest.some(p => p.back) ? `<button class="btn sm ghost" data-act="prClean">Borrar préstamos ya devueltos</button>` : ""}`;
  }
  A.mQuick = d => { S().material.push({ id: uid(), name: d.v, qty: 10, state: "bien", place: "", note: "" }); EF.save(); EF.rerender(); };
  A.mNew = () => mForm({ id: "", name: "", qty: 1, state: "bien", place: "", note: "" });
  A.mEdit = d => mForm(Object.assign({}, S().material.find(x => x.id === d.id)));
  function mForm(m) {
    U.mEd = m;
    EF.sheet(m.id ? "Editar material" : "Nuevo material", `<label class="f"><span>Nombre</span><input class="in" id="m-n" value="${h(m.name)}" list="m-pre" autofocus><datalist id="m-pre">${MPRE.map(n => `<option value="${h(n)}">`).join("")}</datalist></label>
      <div class="grid2"><label class="f"><span>Cantidad</span><input class="in" type="number" min="0" id="m-q" value="${m.qty}"></label><label class="f"><span>Estado</span><select class="in" id="m-s">${EST.map(e => `<option value="${e[0]}" ${e[0] === m.state ? "selected" : ""}>${e[1]}</option>`).join("")}</select></label></div>
      <label class="f"><span>Dónde está</span><input class="in" id="m-p" value="${h(m.place)}" placeholder="Ej.: armario 2 del gimnasio"></label>
      <label class="f"><span>Notas</span><input class="in" id="m-o" value="${h(m.note)}"></label>`,
      [m.id ? { label: "Borrar", act: "mDel", cls: "dan" } : { label: "Cancelar", act: "closeSheet" }, { label: "Guardar", act: "mSave", cls: "pri" }]);
  }
  A.mSave = () => { const m = U.mEd; m.name = EF.fieldVal("m-n").trim(); if (!m.name) return; Object.assign(m, { qty: +EF.fieldVal("m-q") || 0, state: EF.fieldVal("m-s"), place: EF.fieldVal("m-p").trim(), note: EF.fieldVal("m-o").trim() }); if (m.id) Object.assign(S().material.find(x => x.id === m.id), m); else { m.id = uid(); S().material.push(m); } EF.save(); EF.closeSheet(); EF.rerender(); };
  A.mDel = () => { S().material = S().material.filter(x => x.id !== U.mEd.id); S().prest = S().prest.filter(p => p.itemId !== U.mEd.id); EF.save(); EF.closeSheet(); EF.rerender(); };
  A.prNew = d => { U.prItem = d.id; const m = S().material.find(x => x.id === d.id); EF.sheet("Prestar " + m.name, `<label class="f"><span>¿Quién se lo lleva?</span><input class="in" id="pr-w" placeholder="Alumno, clase o compañero" autofocus list="pr-l"><datalist id="pr-l">${S().classes.flatMap(c => c.students.map(s => `<option value="${h(s.name)} (${h(c.name)})">`)).join("")}</datalist></label><label class="f"><span>Cantidad</span><input class="in" type="number" min="1" id="pr-q" value="1"></label>`, [{ label: "Cancelar", act: "closeSheet" }, { label: "Prestar", act: "prSave", cls: "pri" }]); };
  A.prSave = () => { const w = EF.fieldVal("pr-w").trim(); if (!w) { EF.toast("Indica quién se lo lleva"); return; } S().prest.push({ id: uid(), itemId: U.prItem, who: w, qty: Math.max(1, +EF.fieldVal("pr-q") || 1), date: iso(), back: null }); EF.save(); EF.closeSheet(); EF.rerender(); };
  A.prBack = d => { S().prest.find(p => p.id === d.id).back = iso(); EF.save(); EF.toast("Devuelto"); EF.rerender(); };
  A.prClean = () => { S().prest = S().prest.filter(p => !p.back); EF.save(); EF.rerender(); };

  /* ================= CURRÍCULO ================= */
  function curriculo() {
    const reg = EF.region(), R = EF_CURR.REG[reg], sec = EF.isSec();
    const ciclo = U.curCiclo || EF_CURR.cicloDe((EF.activeClass() || {}).curso || 1);
    const byCourse = !sec && reg === "AND"; /* Andalucía (Primaria): texto distinto en cada curso del ciclo */
    const pos = byCourse ? U.curPos || 0 : 0;
    const curso = sec ? [0, 1, 3, 5][ciclo] : (ciclo - 1) * 2 + 1 + pos;
    const crit = R.literal ? EF_CURR.criterios(reg, curso) : EF_CURR.criterios(reg, ciclo, true);
    const comps = sec && ciclo === 3 ? EF_CURR.COMPS.map((c, k) => ({ n: c.n, t: c.t, d: EF_CURR.COMPS_BACH[k] })) : EF_CURR.COMPS;
    const sab = sec && EF_CURR.SAB_ITEMS ? EF_CURR.SAB_ITEMS[String(ciclo)] : null;
    return back("Currículo de Educación Física") + `<div class="panel"><label class="f"><span>Comunidad</span></label>${EF.chipsHtml(Object.values(EF_CURR.REG).map(r => [r.id, r.nombre]), reg, "regSet")}
      <p class="sm mut" style="margin:10px 0 0">${h(R.norma)}. ${sec ? "Texto literal de los Reales Decretos 217/2022 (ESO) y 243/2022 (Bachillerato), que tu comunidad incorpora; algunas comunidades lo concretan curso a curso." : reg === "CLM" ? "Texto literal de los criterios del Real Decreto 157/2022 por ciclo, que incorpora el Decreto 81/2022." : R.literal ? "Texto oficial de cada criterio, por curso." : "Criterios por ciclo con redacción resumida; para documentos oficiales usa el texto literal de la norma."} ${R.url ? `<a href="${R.url}" target="_blank" rel="noopener">Ver la norma</a>` : ""}</p></div>
      <div class="panel"><div class="row">${EF.chipsHtml([1, 2, 3].map(n => [n, EF_CURR.CICLO_N[n]]), ciclo, "curCiclo")}</div>
      ${byCourse ? `<div class="row" style="margin-top:8px">${EF.chipsHtml([[0, curso - pos + ".º"], [1, curso - pos + 1 + ".º"]], pos, "curPos")}</div>` : ""}</div>
      ${comps.map(c => `<div class="panel"><h3>${c.n}. ${h(c.t)}</h3><p class="sm mut">${h(c.d)}</p>
        <ul class="list">${crit.filter(x => x.comp === c.n).map(x => `<li style="align-items:flex-start"><span class="code">${x.id}</span><div class="grow"><div class="sm"><b>${h(x.brief)}</b></div><div class="sm">${h(x.txt)}</div></div></li>`).join("")}</ul></div>`).join("")}
      <div class="panel"><h3>Bloques de saberes básicos</h3><ul class="list">${Object.entries(EF_CURR.SABERES).map(([k, v]) => `<li style="align-items:flex-start"><span class="code">${k}</span><div class="grow sm"><b>${h(v)}</b>${sab && sab[k] ? `<ul class="sab-ul">${sab[k].map(t => `<li>${h(t)}</li>`).join("")}</ul>` : ""}</div></li>`).join("")}</ul></div>`;
  }
  A.regSet = d => { S().settings.region = d.v; EF.save(); EF.toast("Comunidad: " + EF_CURR.REG[d.v].nombre); EF.rerender(); };
  A.curCiclo = d => { U.curCiclo = +d.v; U.curPos = 0; EF.rerender(); };
  A.curPos = d => { U.curPos = +d.v; EF.rerender(); };

  /* ================= AJUSTES ================= */
  function ajustes() {
    const st = S().settings, nat = !!EF.native();
    return back("Ajustes") + `<div class="panel"><h3>Perfil</h3><label class="f"><span>Tu nombre</span><input class="in" value="${h(st.nombre)}" data-ch="setS" data-k="nombre"></label>
      <label class="f"><span>Centro</span><input class="in" value="${h(st.centro)}" data-ch="setS" data-k="centro" placeholder="Aparece en la cabecera"></label>
      <label class="f"><span>Comunidad autónoma (currículo)</span></label>${EF.chipsHtml(Object.values(EF_CURR.REG).map(r => [r.id, r.nombre]), st.region, "regSet")}</div>
      ${EF.syncPanel ? EF.syncPanel() : ""}
      <div class="panel"><h3>Especialidad</h3><p class="sm">Estás usando EFicaz para <b>${EF.ESP_N[EF.ESP]}</b>.</p>
      <p class="sm mut">Si también das clase en ${EF.isSec() ? "Primaria" : "Secundaria"}, cambia de especialidad: tus clases, programaciones, SdAs, evaluaciones y juegos de cada una se guardan por separado y no se mezclan. Puedes volver cuando quieras.</p>
      <button class="btn" data-act="espSwitch">${I("reset")}Cambiar a ${EF.isSec() ? "Primaria" : "Secundaria"}</button></div>
      ${(() => { let v = {}; try { const N = EF.native(); v = N && N.versions ? JSON.parse(N.versions()) : {}; } catch (e) { }
        return `<div class="panel"><h3>Actualizaciones</h3><p class="sm">Versión <b>${EF.VERSION}</b>${v.native ? ` · app de Android ${h(v.native)}` : ""}</p>
        <p class="sm mut">${v.native ? (v.configured ? "La app busca versiones nuevas sola cada vez que la abres con internet." : "Las actualizaciones automáticas no están configuradas en esta instalación.") : "Las actualizaciones automáticas funcionan en la app de Android."}</p>
        <div class="row"><button class="btn sm" data-act="updCheck">${I("down")}Buscar actualizaciones</button><button class="btn sm" data-act="updNews">${I("list")}Ver novedades</button></div></div>`; })()}
      <div class="panel"><h3>Recordatorios</h3><label class="check"><input type="checkbox" data-ch="setB" data-k="recOn" ${st.recOn ? "checked" : ""}> Avisarme antes de cada sesión</label>
      <label class="f"><span>Minutos de antelación</span><select class="in" data-ch="setN" data-k="recMin">${[5, 10, 15, 30].map(n => `<option ${+st.recMin === n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <p class="xs mut">${nat ? "Los avisos salen como notificaciones del móvil y se actualizan al cambiar el horario." : "Los avisos funcionan en la app de Android; en el navegador no se envían."}</p></div>
      <div class="panel"><h3>Pantalla</h3><label class="check"><input type="checkbox" data-ch="solToggle" ${st.sol ? "checked" : ""}> Modo sol (alto contraste para exterior)</label></div>
      <div class="panel"><h3>Banco de juegos</h3><p class="sm mut">Recupera los juegos iniciales que hayas borrado. Tus juegos no se tocan.</p><button class="btn" data-act="gamesRestore">${I("reset")}Restaurar juegos iniciales</button></div>
      <div class="panel"><h3>Borrar todo</h3><p class="sm mut">Elimina todos los datos de este dispositivo. Haz antes una copia de seguridad.</p><button class="btn dan" data-act="wipe">${I("trash")}Borrar todos los datos</button></div>`;
  }
  A.espSwitch = () => { const to = EF.isSec() ? "pri" : "sec"; EF.confirm(`Cambiar a ${EF.ESP_S[to]}`, `Se abrirá tu espacio de ${EF.ESP_N[to]}. Lo que tienes en ${EF.ESP_S[EF.ESP]} queda guardado tal cual.`, "Cambiar", () => EF.switchEsp(to)); };
  A.setS = (d, el) => { S().settings[d.k] = el.value; EF.save(); if (d.k === "centro") EF.rerender(); };
  A.setB = (d, el) => { S().settings[d.k] = el.checked; EF.save(); };
  A.setN = (d, el) => { S().settings[d.k] = +el.value; EF.save(); };
  A.gamesRestore = () => { const tmp = {}; EF.seedGames(tmp); const have = new Set(S().games.map(g => g.name.toLowerCase())); const add = tmp.games.filter(g => !have.has(g.name.toLowerCase())); S().games.push(...add); EF.save(); EF.toast(add.length ? `Recuperados ${add.length} juegos` : "No faltaba ninguno"); };
  A.wipe = () => EF.confirm("Borrar todos los datos", "Se borrarán clases, evaluaciones, agenda y ajustes de este dispositivo. No se puede deshacer.", "Borrar todo", () => { const s = EF.fresh(); EF.seedGames(s); s.settings.primerUso = false; EF.replaceState(s); EF.go("agenda"); }, true);

  /* ================= COPIAS ================= */
  function copias() {
    return back("Copias de seguridad") + `<div class="panel"><h3>Guardar una copia</h3><p class="sm mut">Descarga todos tus datos en un archivo. Guárdalo en tu Drive o envíatelo: si cambias de móvil o desinstalas la app, podrás recuperarlo todo.</p>
      <div class="row"><button class="btn pri" data-act="bkMake">${I("down")}Descargar copia</button><button class="btn" data-act="bkShare">${I("share")}Compartir copia</button></div></div>
      <div class="panel"><h3>Recuperar una copia</h3><p class="sm mut">Abre un archivo de copia de EFicaz para restaurar tus datos.</p>
      <button class="btn" data-act="bkOpen">${I("up")}Abrir archivo de copia</button><input type="file" id="bk-file" accept=".json,application/json,text/plain" class="sr" data-ch="bkFile"></div>`;
  }
  /* la copia lleva las dos especialidades: la actual arriba y la otra en «otra» */
  const backupBlob = () => { EF.flush(); const o = EF.otherEsp(); return new Blob([JSON.stringify(Object.assign({ app: "EFicaz", exported: new Date().toISOString(), esp: EF.ESP }, S(), o ? { otra: o } : {}))], { type: "application/json" }); };
  A.bkMake = () => { S().settings.lastBackup = iso(); EF.saveBlob(backupBlob(), EF.fname("EFicaz_copia", "json")); EF.save(); };
  A.bkShare = () => { S().settings.lastBackup = iso(); EF.saveBlob(backupBlob(), EF.fname("EFicaz_copia", "json"), true); EF.save(); };
  A.bkOpen = () => document.getElementById("bk-file").click();
  A.bkFile = (d, el) => {
    const f = el.files && el.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { let data; try { data = JSON.parse(r.result); } catch (e) { EF.toast("El archivo no es una copia válida"); return; } importData(data); el.value = ""; };
    r.readAsText(f);
  };
  function importData(data) {
    if (data && data.settings && Array.isArray(data.settings.slots) && Array.isArray(data.classes) && "insts" in data) {
      EF.confirm("Restaurar copia de EFicaz", `Copia del ${data.exported ? EF.fmtLargo(data.exported.slice(0, 10)) : "archivo"} con ${data.classes.length} clases y ${(data.evals || []).length} evaluaciones. Reemplazará los datos actuales.`, "Restaurar", () => {
        const otra = data.otra, esp = data.esp || "pri"; delete data.app; delete data.exported; delete data.otra;
        /* cada parte de la copia vuelve a su especialidad */
        if (otra && otra.data) { if (otra.esp === EF.ESP) { EF.putEsp(esp, data); EF.replaceState(otra.data); } else EF.putEsp(otra.esp, otra.data); }
        if (!otra || otra.esp !== EF.ESP) { if (esp === EF.ESP || !data.esp) EF.replaceState(data); else { EF.putEsp(esp, data); EF.toast(`La copia era de ${EF.ESP_S[esp]}: cámbiate en Ajustes para verla`); return; } }
        document.documentElement.classList.toggle("sol", !!S().settings.sol); EF.toast("Copia restaurada"); EF.go("agenda"); });
      return;
    }
    EF.toast("No reconozco este archivo");
  }

})();
