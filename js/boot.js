/* EFicaz · arranque */
(function () {
  "use strict";
  const { h, I, A } = EF;
  document.documentElement.classList.toggle("sol", !!EF.S.settings.sol);
  document.getElementById("btn-mas").innerHTML = I("gear");
  window.addEventListener("hashchange", () => EF.render());
  window.addEventListener("pagehide", () => EF.flush());
  document.addEventListener("visibilitychange", () => { if (document.hidden) EF.flush(); });

  /* el botón atrás de Android llama a esta función; devuelve true si la app lo ha gestionado */
  window.EFandroidBack = function () {
    if (EF.back()) return true;
    const r = EF.route();
    if (r.sec !== "agenda" || r.arg.length || r.sub !== "semana") { history.length > 1 ? history.back() : EF.go("agenda"); return true; }
    return false;
  };
  /* Android avisa cuando la app vuelve a primer plano: refrescamos la agenda del día */
  let diaVisto = EF.iso();
  window.EFresume = function () { if (diaVisto !== EF.iso()) { diaVisto = EF.iso(); EF.ui.day = null; EF.ui.calDay = null; EF.ui.attDay = null; EF.ui.obsDay = null; } EF.syncNative(); EF.rerenderSafe(); };

  EF.render();
  EF.syncNative();
  EF.audioPurge(); EF.dailyBackup();
  const autoev = EF.selfResume(); /* autoevaluación a medias */
  if (!autoev) EF.lockStart();
  if (EF.damaged) EF.damagedNotice();

  if (EF.S.settings.primerUso) {
    EF.sheet("Bienvenida a EFicaz", `<img src="img/icono-320.png" alt="" style="width:96px;height:96px;display:block;margin:0 auto 12px"><p>Tu cuaderno de Educación Física: agenda, clases, herramientas para el patio, evaluación con rúbricas y banco de juegos. Todo funciona sin conexión.</p>
      <label class="f"><span>¿Qué especialidad das?</span></label><div class="esp-pick">${[["pri", "Primaria", "1.º a 6.º"], ["sec", "Secundaria", "ESO y 1.º Bachillerato"]].map(x => `<button class="esp-opt" data-act="wEsp" data-v="${x[0]}" aria-pressed="${(EF.ui.wEsp || EF.ESP) === x[0]}"><b>${x[1]}</b><small>${x[2]}</small></button>`).join("")}</div>
      <p class="xs mut" style="margin:-4px 0 10px">Si das clase en las dos, podrás cambiar en Más › Ajustes. Cada especialidad guarda sus datos por separado.</p>
      <label class="f"><span>¿Cómo te llamas?</span><input class="in" id="w-n" placeholder="Opcional"></label>
      <label class="f"><span>Centro</span><input class="in" id="w-c" placeholder="Opcional"></label>
      <label class="f"><span>Comunidad autónoma (para el currículo)</span></label>${EF.chipsHtml(Object.values(EF_CURR.REG).map(r => [r.id, r.nombre]), EF.S.settings.region, "wReg")}
      <p class="xs mut" style="margin:12px 0 0">Tus datos se guardan en este dispositivo. <a href="${EF.CONFIG.privacyUrl}" target="_blank" rel="noopener">Política de privacidad</a></p>`,
      [{ label: "Empezar", act: "welcomeOk", cls: "pri" }], { onClose: () => { EF.S.settings.primerUso = false; EF.save(); } });
  }
  /* ---------- novedades y actualizaciones ---------- */
  EF.showNews = sinceBuild => {
    const L = (EF.CHANGELOG || []).filter(c => sinceBuild == null || c.build > sinceBuild).slice(0, 3);
    if (!L.length) return;
    EF.sheet(sinceBuild == null ? "Novedades" : `¡EFicaz se ha actualizado a la ${EF.VERSION}!`, L.map((c, k) => `<div class="news">${k || sinceBuild == null ? `<h3>${h(c.version)} · ${h(c.title)}</h3>` : `<p class="news-sub">${h(c.title)}</p>`}
      <ul class="news-list">${c.items.map(it => `<li><span class="news-ic">${I(it[0])}</span><div><b>${h(it[1])}</b><p>${h(it[2])}</p></div></li>`).join("")}</ul></div>`).join(""),
      [{ label: "¡Entendido!", act: "closeSheet", cls: "pri" }]);
  };
  const seen = EF.S.settings.seenBuild;
  if (!EF.S.settings.primerUso && seen !== EF.BUILD && !EF.damaged && !autoev) {
    /* quien venía de una versión sin este aviso ve solo las novedades de la última */
    setTimeout(() => EF.showNews(seen == null ? EF.BUILD - 1 : seen), 400);
  }
  EF.S.settings.seenBuild = EF.BUILD; EF.save();

  /* avisos que manda Android al buscar actualizaciones */
  window.EFupdateReady = v => {
    if (document.getElementById("stage")) { EF.toast(`Versión ${v} descargada: se aplicará al volver a abrir la app`); return; }
    EF.sheet("Hay una versión nueva", `<p>Se ha descargado la versión <b>${h(v)}</b> de EFicaz. Se aplicará sola la próxima vez que abras la app, o ahora mismo si quieres.</p><p class="sm mut">Tus datos no se tocan.</p>`,
      [{ label: "Más tarde", act: "closeSheet" }, { label: "Actualizar ahora", act: "updApply", cls: "pri" }]);
  };
  window.EFupdateStatus = (st, msg) => {
    EF.toast(st === "uptodate" ? "Ya tienes la última versión" : st === "noconfig" ? "Las actualizaciones aún no están configuradas" : "No se pudo comprobar: revisa la conexión" + (msg ? " (" + msg + ")" : ""));
  };
  window.EFnativeUpdate = (v, url) => {
    EF.sheet("Actualización importante", `<p>La versión <b>${h(v)}</b> necesita instalar de nuevo la app, porque cambia algo de Android (permisos, widget…).</p>${url ? `<p class="sm mut">Al pulsar el botón se descargará el archivo de instalación. Ábrelo y acepta «Actualizar». Tus datos se conservan.</p>` : `<p class="sm mut">Pide el archivo de instalación nuevo a quien te pasó la app.</p>`}`,
      url ? [{ label: "Más tarde", act: "closeSheet" }, { label: "Descargar", act: "updApk", cls: "pri" }] : [{ label: "Entendido", act: "closeSheet", cls: "pri" }]);
    EF.ui.apkUrl = url;
  };
  A.updApply = () => { EF.flush(); const N = EF.native(); if (N && N.reloadApp) N.reloadApp(); else location.reload(); };
  A.updApk = () => { const N = EF.native(); if (N && N.openUrl) N.openUrl(EF.ui.apkUrl); EF.closeSheet(); };
  A.updCheck = () => { const N = EF.native(); let v = {}; try { v = N && N.versions ? JSON.parse(N.versions()) : {}; } catch (e) { }
    /* versión de Google Play: las actualizaciones se buscan en la tienda */
    if (v.native && v.configured === false && N.openUrl) { N.openUrl(EF.CONFIG.playUrl); return; }
    if (N && N.checkUpdates) { N.checkUpdates(); EF.toast("Buscando actualizaciones…"); } else EF.toast("Solo funciona en la app de Android"); };
  A.updNews = () => EF.showNews(null);

  A.wReg = (d, el) => { EF.S.settings.region = d.v; el.parentNode.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", x === el)); };
  A.wEsp = (d, el) => { EF.ui.wEsp = d.v; el.parentNode.querySelectorAll(".esp-opt").forEach(b => b.setAttribute("aria-pressed", b === el)); };
  A.welcomeOk = () => {
    const s = EF.S.settings; s.nombre = EF.fieldVal("w-n").trim(); s.centro = EF.fieldVal("w-c").trim(); s.primerUso = false; s.seenBuild = EF.BUILD; EF.save();
    const esp = EF.ui.wEsp || EF.ESP;
    if (esp !== EF.ESP) { EF.switchEsp(esp, { nombre: s.nombre, centro: s.centro, region: s.region, seenBuild: EF.BUILD }); return; }
    EF.closeSheet(); EF.render();
  };
})();
