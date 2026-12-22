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
    if (sub === "horario") return back("Mi horario") + EF.horarioView();
    const nT = S().settings.slots.filter(s => !s.recreo).length;
    const items = [["horario", "agenda", "Mi horario", `Qué clase tienes en cada tramo · ${nT} tramos al día`], ["material", "box", "Material e inventario", "Qué hay, cuánto y en qué estado"], ["curriculo", "book", "Currículo", EF_CURR.REG[EF.region()].nombre + " · competencias y criterios"], ["copias", "down", "Copias de seguridad", S().settings.lastBackup ? "Última: " + fmtCorto(S().settings.lastBackup) : "Guarda tus datos o recupéralos"], ["ajustes", "gear", "Ajustes", "Perfil, comunidad, recordatorios y modo sol"]];
    return `<div class="panel"><ul class="list menu-list">${items.map(x => `<li class="tap" data-act="go" data-to="mas/${x[0]}">${I(x[1])}<div class="grow"><div class="t">${x[2]}</div><div class="s">${x[3]}</div></div>${I("right")}</li>`).join("")}</ul></div>
      <p class="xs mut" style="text-align:center">EFicaz ${EF.VERSION || ""} · funciona sin conexión. ${EF.syncOn && EF.syncOn() ? "Tus datos se guardan en este dispositivo y en tu Google Drive." : "Tus datos se guardan solo en este dispositivo."}<br><a href="${EF.CONFIG.privacyUrl}" target="_blank" rel="noopener">Política de privacidad</a></p>`;
  };
  const back = t => `<div class="head"><button class="ibtn" data-act="go" data-to="mas" aria-label="Volver">${I("left")}</button><h2 class="grow">${t}</h2></div>`;

  /* ================= MATERIAL ================= */
  const MPRE = ["Balones de fútbol", "Balones de baloncesto", "Balones de voleibol", "Balones blandos", "Aros", "Conos", "Picas", "Petos", "Cuerdas", "Colchonetas", "Raquetas", "Pelotas de tenis", "Discos voladores", "Bancos suecos"];
  const EST = [["bien", "Bien", "var(--verde)"], ["regular", "Regular", "#B8860B"], ["mal", "Mal / reponer", "var(--rojo)"]];
  function material() {
    const M = S().material;
    return back("Material") + `<div class="panel"><div class="head"><h3>Inventario</h3><button class="btn sm pri" data-act="mNew">${I("plus")}Añadir</button></div>
      ${M.length ? `<ul class="list">${M.map(m => { const e = EST.find(x => x[0] === m.state) || EST[0]; return `<li class="tap" data-act="mEdit" data-id="${m.id}"><div class="grow"><div class="t">${h(m.name)}</div><div class="s">${m.qty} unidades${m.place ? " · " + h(m.place) : ""}${m.note ? " · " + h(m.note) : ""}</div></div><span class="tag" style="color:${e[2]};border-color:${e[2]}">${e[1]}</span></li>`; }).join("")}</ul>
        <p class="xs mut" style="margin-top:10px">Lo que apuntes aquí puedes añadirlo con su cantidad al material de tus SdAs y programaciones.</p>`
        : `${EF.empty("box", "Apunta el material del gimnasio: qué hay, cuánto y en qué estado. Luego podrás añadirlo a tus SdAs y programaciones.")}<div class="chips">${MPRE.map(n => `<button class="chip" data-act="mQuick" data-v="${h(n)}">+ ${h(n)}</button>`).join("")}</div>`}</div>`;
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
  A.mDel = () => { EF.closeSheet(); EF.dropUndo("material", U.mEd.id, "Material borrado"); };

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
      <p class="sm mut" style="margin:10px 0 0">${h(R.norma)}. ${sec ? "Texto literal de los Reales Decretos 217/2022 (ESO) y 243/2022 (Bachillerato), que tu comunidad incorpora; algunas comunidades lo concretan curso a curso." : reg === "CLM" ? "Texto literal de los criterios del Real Decreto 157/2022 por ciclo, que incorpora el Decreto 81/2022." : R.literal ? "Texto oficial de cada criterio, por curso." : "Criterios por ciclo con redacción resumida; para documentos oficiales usa el texto literal de la norma."} ${R.url ? `<a href="${R.url}" target="_blank" rel="noopener">Ver la norma</a>` : ""}</p>
      <p class="xs mut" style="margin:8px 0 0">Fuentes oficiales: ${(sec ? [["Real Decreto 217/2022 (ESO)", "BOE-A-2022-4975"], ["Real Decreto 243/2022 (Bachillerato)", "BOE-A-2022-5521"]] : [["Real Decreto 157/2022 (Primaria)", "BOE-A-2022-3296"]]).map(b => `<a href="https://www.boe.es/buscar/act.php?id=${b[1]}" target="_blank" rel="noopener">${b[0]}</a>`).join(" y ")}. EFicaz es una app independiente: no representa a ninguna administración pública ni está vinculada a ella.</p></div>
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
      ${EF.webPanel ? EF.webPanel() : ""}
      <div class="panel"><h3>Especialidad</h3><p class="sm">Estás usando EFicaz para <b>${EF.ESP_N[EF.ESP]}</b>.</p>
      <p class="sm mut">Si también das clase en ${EF.isSec() ? "Primaria" : "Secundaria"}, cambia de especialidad: tus clases, programaciones, SdAs, evaluaciones y juegos de cada una se guardan por separado y no se mezclan. Puedes volver cuando quieras.</p>
      <button class="btn" data-act="espSwitch">${I("reset")}Cambiar a ${EF.isSec() ? "Primaria" : "Secundaria"}</button></div>
      ${(() => { let v = {}; try { const N = EF.native(); v = N && N.versions ? JSON.parse(N.versions()) : {}; } catch (e) { }
        return `<div class="panel"><h3>Actualizaciones</h3><p class="sm">Versión <b>${EF.VERSION}</b>${v.native ? ` · app de Android ${h(v.native)}` : ""}</p>
        <p class="sm mut">${v.native ? (v.configured ? "La app busca versiones nuevas sola cada vez que la abres con internet." : "Las versiones nuevas llegan por Google Play.") : "Las actualizaciones automáticas funcionan en la app de Android."}</p>
        <div class="row"><button class="btn sm" data-act="updCheck">${I("down")}Buscar actualizaciones</button><button class="btn sm" data-act="updNews">${I("list")}Ver novedades</button></div></div>`; })()}
      <div class="panel"><h3>Recordatorios</h3><label class="check"><input type="checkbox" data-ch="setB" data-k="recOn" ${st.recOn ? "checked" : ""}> Avisarme antes de cada sesión</label>
      <label class="f"><span>Minutos de antelación</span><select class="in" data-ch="setN" data-k="recMin">${[5, 10, 15, 30].map(n => `<option ${+st.recMin === n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <p class="xs mut">${nat ? "Los avisos salen como notificaciones del móvil y se actualizan al cambiar el horario." : "Los avisos funcionan en la app de Android; en el navegador no se envían."}</p></div>
      <div class="panel"><h3>Pantalla</h3><label class="check"><input type="checkbox" data-ch="solToggle" ${st.sol ? "checked" : ""}> Modo sol (alto contraste para exterior)</label></div>
      <div class="panel"><h3>Banco de juegos</h3><p class="sm mut">Recupera los juegos iniciales que hayas borrado. Tus juegos no se tocan.</p><button class="btn" data-act="gamesRestore">${I("reset")}Restaurar juegos iniciales</button></div>
      ${EF.lockPanel()}
      <div class="panel"><h3>Privacidad y avisos legales</h3><p class="sm mut">EFicaz no tiene servidores propios ni publicidad: tus datos se quedan en el dispositivo y, si lo activas, en tu Google Drive.</p>
      <div class="row"><a class="btn sm" href="${EF.CONFIG.privacyUrl}" target="_blank" rel="noopener">Política de privacidad</a><button class="btn sm" data-act="licencias">Licencias</button></div></div>
      <div class="panel"><h3>Borrar todo</h3><p class="sm mut">Elimina todos los datos de ${EF.ESP_S[EF.ESP]} de este dispositivo. Los cursos archivados se quedan. Haz antes una copia de seguridad.${EF.syncOn && EF.syncOn() ? ` <b>Con la sincronización activada también se borran de tu Google Drive y de tus otros dispositivos.</b>` : ""}</p><button class="btn dan" data-act="wipe">${I("trash")}Borrar todos los datos</button></div>`;
  }
  A.licencias = () => {
    const F = ["vendor/LICENSE-exceljs.txt", "fonts/LICENSE-fuentes.txt"];
    EF.sheet("Licencias", `<p class="sm">EFicaz usa ExcelJS (licencia MIT) para crear los archivos de Excel y las tipografías Barlow, Barlow Condensed, Bangers, Cinzel, Fredoka, Orbitron y Pirata One (SIL Open Font License 1.1).</p><pre id="lic-tx" class="xs" style="white-space:pre-wrap;overflow-wrap:anywhere;margin:0">Cargando…</pre>`, [{ label: "Cerrar", act: "closeSheet" }]);
    Promise.all(F.map(f => fetch(f).then(r => r.text()))).then(t => { const e = document.getElementById("lic-tx"); if (e) e.textContent = t.join("\n\n\n"); }).catch(() => { const e = document.getElementById("lic-tx"); if (e) e.textContent = "No se pudieron cargar los textos."; });
  };
  A.espSwitch = () => { const to = EF.isSec() ? "pri" : "sec"; EF.confirm(`Cambiar a ${EF.ESP_S[to]}`, `Se abrirá tu espacio de ${EF.ESP_N[to]}. Lo que tienes en ${EF.ESP_S[EF.ESP]} queda guardado tal cual.`, "Cambiar", () => EF.switchEsp(to)); };
  A.setS = (d, el) => { S().settings[d.k] = el.value; EF.save(); if (d.k === "centro") EF.rerender(); };
  A.setB = (d, el) => { S().settings[d.k] = el.checked; EF.save(); };
  A.setN = (d, el) => { S().settings[d.k] = +el.value; EF.save(); };
  A.gamesRestore = () => { const tmp = {}; EF.seedGames(tmp); const have = new Set(S().games.map(g => g.name.toLowerCase())); const add = tmp.games.filter(g => !have.has(g.name.toLowerCase())); S().games.push(...add); EF.save(); EF.toast(add.length ? `Recuperados ${add.length} juegos` : "No faltaba ninguno"); };
  A.wipe = () => EF.confirm("Borrar todos los datos", `Se borrarán clases, evaluaciones, agenda y ajustes de ${EF.ESP_S[EF.ESP]}${EF.syncOn && EF.syncOn() ? ", también en tu Google Drive y en tus otros dispositivos. Si solo quieres borrar este, desactiva antes la sincronización" : " en este dispositivo"}. No se puede deshacer.`, "Borrar todo", () => { S().notes.concat(S().obs).filter(n => n.audio).forEach(n => EF.audioDrop(n.id)); EF.idb.del("bk:dia:" + EF.ESP).catch(() => { }); EF.idb.del("bk:antes").catch(() => { }); const s = EF.fresh(); EF.seedGames(s); s.settings.primerUso = false; s.settings.seenBuild = EF.BUILD; EF.replaceState(s); EF.go("agenda"); }, true);

  /* ================= COPIAS ================= */
  const copias = () => back("Copias de seguridad") + EF.copiasView(); /* js/copias.js */
})();
