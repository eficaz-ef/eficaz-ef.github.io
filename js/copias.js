/* EFicaz · COPIAS DE SEGURIDAD, copias automáticas de este dispositivo y curso nuevo.
   Las automáticas y los cursos archivados están en IndexedDB (mucho más espacio que el guardado normal). */
(function () {
  "use strict";
  const { h, I, A, iso, uid, fmtLargo } = EF;
  const S = () => EF.S, U = EF.ui, JS = "application/json";
  const kb = n => n > 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";

  /* ---------- contenido de una copia ---------- */
  /* lleva las dos especialidades: la actual arriba y la otra en «otra» */
  const plain = () => { EF.flush(); const o = EF.otherEsp(); return Object.assign({ app: "EFicaz", exported: new Date().toISOString(), esp: EF.ESP }, S(), o ? { otra: o } : {}); };
  const audioIds = d => [d, (d.otra || {}).data].filter(Boolean).flatMap(x => (x.notes || []).concat(x.obs || [])).filter(n => n.audio).map(n => n.id);
  const audios = async ids => { const out = {}; for (const id of ids) { const b = await EF.idb.get(id).catch(() => null); if (b && b.size) out[id] = b; } return out; };
  const toB64 = async M => { const out = {}; for (const id in M) out[id] = { t: M[id].type || "audio/webm", d: await EF.blobToB64(M[id]) }; return out; };
  const fromB64 = o => { const s = atob(o.d), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: o.t }); };
  async function make(share, conAudio) {
    S().settings.lastBackup = iso(); const d = plain();
    if (conAudio) d.audios = await toB64(await audios(audioIds(d)));
    await EF.saveBlob(new Blob([JSON.stringify(d)], { type: JS }), EF.fname("EFicaz_copia", "json"), share); EF.save();
    if ((location.hash || "").includes("mas/copias")) EF.rerender();
  }
  async function ask(share) {
    const M = await audios(audioIds(plain())), n = Object.keys(M).length;
    if (!n) return make(share, false);
    U.bkShare = share;
    EF.sheet("Copia de seguridad", `<p>La copia lleva las dos especialidades con todas tus clases, sesiones y evaluaciones.</p>
      <label class="check"><input type="checkbox" id="bk-au" checked> Incluir ${n} ${n === 1 ? "nota" : "notas"} de voz (${kb(Object.values(M).reduce((a, b) => a + b.size * 1.34, 0))})</label>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: share ? "Compartir" : "Descargar", act: "bkGo", cls: "pri" }]);
  }
  A.bkMake = () => ask(false); A.bkShare = () => ask(true);
  A.bkGo = () => { const a = EF.fieldVal("bk-au"); EF.closeSheet(); EF.toast("Preparando la copia…"); return make(U.bkShare, a); };

  /* ---------- copias automáticas ---------- */
  /* antes de restaurar algo, se guarda lo que hay */
  const guardaAntes = () => EF.idb.put("bk:antes", { at: new Date().toISOString(), txt: JSON.stringify(plain()) });
  /* una al día, con lo que había al abrir la app */
  EF.dailyBackup = async () => {
    if (!EF.rawStart || !(S().classes.length || Object.keys(S().sessions).length || S().notes.length)) return;
    try { const k = "bk:dia:" + EF.ESP, x = await EF.idb.get(k); if (!x || x.at.slice(0, 10) !== iso()) await EF.idb.put(k, { at: iso() + "T" + new Date().toTimeString().slice(0, 8), esp: EF.ESP, txt: EF.rawStart }); } catch (e) { }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
  };
  async function autoList() {
    const el = document.getElementById("bk-auto"); if (!el) return;
    const K = (await EF.idb.keys().catch(() => [])).filter(k => /^(bk|arch):/.test(k)), L = [];
    for (const k of K) { const x = await EF.idb.get(k); if (x && x.txt) L.push([k, x]); }
    L.sort((a, b) => b[1].at.localeCompare(a[1].at));
    if (!document.getElementById("bk-auto")) return;
    el.innerHTML = L.length ? `<ul class="list">${L.map(([k, x]) => `<li><div class="grow"><div class="t">${h(k.startsWith("arch:") ? x.name : k === "bk:antes" ? "Antes de restaurar" : "Copia diaria · " + EF.ESP_S[x.esp])}</div><div class="s">${fmtLargo(iso(new Date(x.at)))} · ${kb(x.txt.length)}</div></div>
      <button class="ibtn" data-act="auDown" data-k="${h(k)}" aria-label="Descargar">${I("down")}</button><button class="btn sm" data-act="auRest" data-k="${h(k)}">Recuperar</button>${k.startsWith("arch:") ? `<button class="ibtn" data-act="auDel" data-k="${h(k)}" aria-label="Borrar">${I("trash")}</button>` : ""}</li>`).join("")}</ul>` : `<p class="sm mut">Todavía no hay ninguna.</p>`;
  }
  A.auDown = async d => { const x = await EF.idb.get(d.k); if (x) EF.saveBlob(new Blob([x.txt], { type: JS }), EF.fname(d.k.startsWith("arch:") ? "EFicaz_" + x.name : "EFicaz_copia_automatica", "json")); };
  A.auRest = async d => { const x = await EF.idb.get(d.k); if (!x) return; let j; try { j = JSON.parse(x.txt); } catch (e) { EF.toast("Esa copia no se puede leer"); return; } if (!j.exported) j.exported = x.at; EF.importData(j); };
  A.auDel = d => EF.confirm("Borrar curso archivado", "Se borrará de este dispositivo. Si no lo has descargado, no podrás recuperarlo.", "Borrar", () => EF.idb.del(d.k).then(autoList), true);

  EF.copiasView = () => {
    EF.after(autoList);
    return `<div class="panel"><h3>Guardar una copia</h3><p class="sm mut">Descarga todos tus datos en un archivo, también las notas de voz. Guárdalo en tu Drive o envíatelo: si cambias de móvil o desinstalas la app, podrás recuperarlo todo.</p>
      <div class="row"><button class="btn pri" data-act="bkMake">${I("down")}Descargar copia</button><button class="btn" data-act="bkShare">${I("share")}Compartir copia</button></div></div>
      <div class="panel"><h3>Recuperar una copia</h3><p class="sm mut">Abre un archivo de copia de EFicaz para restaurar tus datos. Antes se guarda sola una copia de lo que tienes ahora.</p>
      <button class="btn" data-act="bkOpen">${I("up")}Abrir archivo de copia</button><input type="file" id="bk-file" aria-label="Archivo de copia" tabindex="-1" accept=".json,application/json,text/plain" class="sr" data-ch="bkFile"></div>
      <div class="panel"><h3>Copias automáticas y cursos archivados</h3><p class="sm mut">Están solo en este dispositivo. Se borran si desinstalas la app.</p><div id="bk-auto"><p class="sm mut">Buscando…</p></div></div>
      <div class="panel"><h3>Empezar curso nuevo</h3><p class="sm mut">Archiva el curso de ${EF.ESP_S[EF.ESP]}, pasa a tu alumnado de curso y deja la agenda y las evaluaciones en blanco. Conserva juegos, retos, SdAs, instrumentos y material.</p><button class="btn" data-act="cnOpen">${I("sparkle")}Empezar curso nuevo</button></div>`;
  };

  /* ---------- recuperar ---------- */
  A.bkOpen = () => document.getElementById("bk-file").click();
  A.bkFile = (d, el) => {
    const f = el.files && el.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { let data; try { data = JSON.parse(r.result); } catch (e) { EF.toast("El archivo no es una copia válida"); return; } EF.importData(data); el.value = ""; };
    r.readAsText(f);
  };
  EF.importData = data => {
    if (!(data && data.settings && Array.isArray(data.settings.slots) && Array.isArray(data.classes) && "insts" in data)) { EF.toast("No reconozco este archivo"); return; }
    const sync = EF.syncOn && EF.syncOn(), nA = Object.keys(data.audios || {}).length;
    EF.confirm("Restaurar copia de EFicaz", `Copia del ${data.exported ? fmtLargo(iso(new Date(data.exported))) : "archivo"} con ${data.classes.length} clases, ${(data.evals || []).length} evaluaciones${nA ? ` y ${nA} notas de voz` : ""}. Reemplazará los datos actuales.${sync ? " <b>Como tienes Google Drive activado, también cambiarán tus otros dispositivos.</b>" : ""}</p><p class="sm mut">Antes se guarda sola una copia de lo que tienes ahora, por si quieres volver atrás.`, "Restaurar", async () => {
      try { await guardaAntes(); } catch (e) { EF.toast("No se pudo guardar la copia previa: no se ha cambiado nada"); return; }
      for (const id in data.audios || {}) { try { await EF.idb.put(id, fromB64(data.audios[id])); EF.audioKeep(id); } catch (e) { } }
      const otra = data.otra, esp = data.esp || "pri"; ["app", "exported", "otra", "audios"].forEach(k => delete data[k]);
      const put = (e, x) => { if (!EF.putEsp(e, x)) EF.toast(`No hay espacio para los datos de ${EF.ESP_S[e]}`); };
      /* cada parte de la copia vuelve a su especialidad */
      if (otra && otra.data) { if (otra.esp === EF.ESP) { put(esp, data); EF.replaceState(otra.data); } else put(otra.esp, otra.data); }
      if (!otra || otra.esp !== EF.ESP) { if (esp === EF.ESP || !data.esp) EF.replaceState(data); else { put(esp, data); EF.toast(`La copia era de ${EF.ESP_S[esp]}: cámbiate en Ajustes para verla`); return; } }
      S().settings.primerUso = false; S().settings.seenBuild = EF.BUILD; EF.save();
      document.documentElement.classList.toggle("sol", !!S().settings.sol); EF.toast("Copia restaurada"); EF.go("agenda");
    });
  };

  /* ---------- datos dañados al abrir ---------- */
  EF.damagedNotice = async () => {
    const x = await EF.idb.get("bk:dia:" + EF.ESP).catch(() => null), sync = EF.syncOn && EF.syncOn();
    EF.sheet("No se han podido leer tus datos", `<p>Los datos guardados en este dispositivo están dañados. He apartado el original sin tocarlo.</p>${sync ? `<p>Tienes Google Drive activado: tus datos volverán solos al sincronizar.</p>` : ""}
      <ul class="list menu-list">${x && x.txt ? `<li class="tap" data-act="auRest" data-k="bk:dia:${EF.ESP}">${I("reset")}<div class="grow"><div class="t">Recuperar la copia automática</div><div class="s">${fmtLargo(iso(new Date(x.at)))}</div></div></li>` : ""}
      <li class="tap" data-act="dmOpen">${I("up")}<div class="grow"><div class="t">Abrir una copia de seguridad</div></div></li>
      <li class="tap" data-act="dmDown">${I("down")}<div class="grow"><div class="t">Descargar el archivo dañado</div></div></li></ul>`, [{ label: "Cerrar", act: "closeSheet" }]);
  };
  A.dmOpen = () => { EF.closeSheet(); EF.go("mas/copias"); };
  A.dmDown = () => EF.saveBlob(new Blob([EF.damaged || ""], { type: "text/plain" }), EF.fname("EFicaz_datos_danados", "txt"));

  /* ---------- curso nuevo ---------- */
  const ULT = () => EF.CURSOS[EF.CURSOS.length - 1];
  /* «3.º A» → «4.º A»: solo si el nombre empieza por su curso */
  const subeNombre = c => { const m = /^(\s*)(\d)(.*)$/.exec(c.name); return m && +m[2] === c.curso && !(EF.isSec() && c.curso === 4) ? m[1] + (c.curso + 1) + m[3] : c.name; };
  const cursoTxt = () => { const y = EF.pdYear(); return y + "-" + (y + 1); };
  A.cnOpen = () => {
    const L = S().classes, sync = EF.syncOn && EF.syncOn();
    EF.sheet("Empezar curso nuevo", `<p>Se archiva todo lo de este curso y se queda en blanco: agenda, pase de lista, evaluaciones, registro, resultados de pruebas, notas, torneos, eventos y horario.</p>
      <p class="sm mut">Se conservan juegos, retos, SdAs, programaciones, instrumentos, material y circuitos.</p>
      <label class="f"><span>Nombre del archivo</span><input class="in" id="cn-n" value="Curso ${cursoTxt()} ${EF.ESP_S[EF.ESP]}"></label>
      ${L.length ? `<h3 style="margin:10px 0 6px">Tus clases</h3>${L.map(c => `<label class="f"><span>${h(c.name)} · ${c.students.length} alumnos</span><select class="in" data-cn="${c.id}">${c.curso < ULT() ? `<option value="sube">Pasa a ${EF.cursoTxt(c.curso + 1, true)} (${h(subeNombre(c))})</option>` : ""}<option value="igual">Se queda como está</option><option value="quita" ${c.curso >= ULT() ? "selected" : ""}>Quitar la clase</option></select></label>`).join("")}` : ""}
      ${sync ? `<p class="sm"><b>Tienes Google Drive activado:</b> el curso nuevo también empezará en tus otros dispositivos, pero el archivo se queda solo en este.</p>` : ""}
      <label class="check"><input type="checkbox" id="cn-d" checked> Descargar además una copia (recomendado)</label>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Empezar curso", act: "cnGo", cls: "pri" }]);
  };
  A.cnGo = async () => {
    const plan = {}; document.querySelectorAll("#sheet [data-cn]").forEach(e => { plan[e.dataset.cn] = e.value; });
    const name = EF.fieldVal("cn-n").trim() || "Curso " + cursoTxt(), down = EF.fieldVal("cn-d");
    EF.flush(); const txt = JSON.stringify(Object.assign({ app: "EFicaz", exported: new Date().toISOString(), esp: EF.ESP }, S()));
    try { await EF.idb.put("arch:" + uid(), { name, at: new Date().toISOString(), esp: EF.ESP, txt }); } catch (e) { EF.toast("No se pudo archivar: no se ha cambiado nada"); return; }
    EF.closeSheet(); if (down) await EF.saveBlob(new Blob([txt], { type: JS }), EF.fname("EFicaz_" + name, "json"));
    const st = S(), fuera = new Set(st.classes.filter(c => plan[c.id] === "quita").map(c => c.id));
    st.classes = st.classes.filter(c => !fuera.has(c.id));
    st.classes.forEach(c => { if (plan[c.id] === "sube") { c.name = subeNombre(c); c.curso = c.curso + 1; } });
    ["att", "sessions", "reports"].forEach(k => { st[k] = {}; });
    ["events", "evals", "obs", "testRes", "teamHist", "notes", "tours", "fichas"].forEach(k => { st[k] = []; });
    st.settings.horario = { 1: {}, 2: {}, 3: {}, 4: {}, 5: {} };
    st.sdas.forEach(a => { a.classIds = []; }); st.progs.forEach(p => { p.classIds = (p.classIds || []).filter(x => !fuera.has(x)); });
    U.classId = null; U.day = null; EF.save(); EF.flush(); EF.go("agenda"); EF.render(); EF.toast("Curso nuevo preparado. El anterior está en Más › Copias");
  };
})();
