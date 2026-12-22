/* EFicaz · SINCRONIZACIÓN con Google Drive (carpeta privada de la app, alcance drive.appdata).
   Cada especialidad se guarda en su propio archivo del Drive del docente (eficaz-pri.json / eficaz-sec.json).
   Los datos se comparan elemento a elemento (cada clase, juego, SdA, evaluación, sesión, ajuste…) con la hora
   de su último cambio: al juntar dos dispositivos gana el cambio más reciente de cada elemento y no se pierde nada
   de lo creado en uno u otro. Las notas de voz se quedan en el dispositivo donde se grabaron. */
(function () {
  "use strict";
  const { h, I, A } = EF;
  const S = () => EF.S, U = EF.ui;
  const SCOPE = "https://www.googleapis.com/auth/drive.appdata";
  const FILE = () => `eficaz-${EF.ESP}.json`;
  const MKEY = () => `eficaz_sync_${EF.ESP}`;
  /* ajustes propios de cada dispositivo: no se sincronizan */
  const LOCAL_SET = new Set(["primerUso", "sol", "seenBuild", "lastBackup", "recOn", "recMin"]);
  const LOCAL_TOP = new Set(["version", "esp"]);
  const isNative = () => !!(window.AndroidEF && AndroidEF.driveAuth);
  /* app de Android anterior a la 2.2: le falta el acceso de Google */
  const oldApk = () => !!(window.AndroidEF && !AndroidEF.driveAuth);
  const clientId = () => (EF.CONFIG || {}).googleClientId || "";
  EF.syncAvailable = () => isNative() || (!oldApk() && !!clientId());

  /* ---------- estado local de la sincronización ---------- */
  const loadM = () => { try { return JSON.parse(localStorage.getItem(MKEY())) || {}; } catch (e) { return {}; } };
  let M = loadM();
  const saveM = () => { try { localStorage.setItem(MKEY(), JSON.stringify(M)); } catch (e) { } };
  M.h = M.h || {}; M.t = M.t || {}; M.tomb = M.tomb || {};
  EF.syncOn = () => !!M.on;

  /* huella rápida de un texto */
  const hash = s => { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return (x >>> 0).toString(36) + s.length.toString(36); };
  /* el estado se trocea en registros: a|clave|id (listas), o|clave|subclave (mapas y ajustes), k|clave (resto) */
  const isList = v => Array.isArray(v) && v.length > 0 && v.every(x => x && typeof x === "object" && typeof x.id === "string");
  const isMap = v => v && typeof v === "object" && !Array.isArray(v);
  function records(st) {
    const R = {};
    Object.keys(st).forEach(k => {
      if (LOCAL_TOP.has(k)) return;
      const v = st[k];
      if (k === "settings") { Object.keys(v || {}).forEach(f => { if (!LOCAL_SET.has(f)) R["o|settings|" + f] = v[f]; }); return; }
      if (isList(v)) v.forEach(x => { R["a|" + k + "|" + x.id] = x; });
      else if (Array.isArray(v) && !v.length) R["e|" + k] = [];
      else if (isMap(v)) Object.keys(v).forEach(f => { R["o|" + k + "|" + f] = v[f]; });
      else R["k|" + k] = v;
    });
    return R;
  }
  /* anota qué ha cambiado desde la última vez (con su hora) */
  function track() {
    const R = records(S()), now = Date.now(), seen = {};
    Object.keys(R).forEach(p => {
      const hh = hash(JSON.stringify(R[p])); seen[p] = 1;
      if (M.h[p] !== hh) { M.h[p] = hh; M.t[p] = M.first ? 0 : Math.max(now, (M.t[p] || 0) + 1); M.dirty = true; delete M.tomb[p]; }
    });
    Object.keys(M.h).forEach(p => { if (!seen[p]) { const t0 = M.t[p] || 0; delete M.h[p]; delete M.t[p]; if (!p.startsWith("e|")) M.tomb[p] = Math.max(now, t0 + 1); M.dirty = true; } });
    saveM(); return R;
  }
  if (M.dirty === undefined) M.dirty = Object.keys(M.t).some(p => M.t[p] > (M.up || 0)) || Object.keys(M.tomb).some(p => M.tomb[p] > (M.up || 0));
  const pending = () => !!M.dirty;

  /* junta lo local y lo remoto: en cada registro gana la hora más reciente (también los borrados) */
  function merge(local, remote) {
    const rec = {}, tomb = {}, T = {};
    const paths = new Set(Object.keys(local).concat(Object.keys(remote.rec || {}), Object.keys(M.tomb), Object.keys(remote.tomb || {})));
    paths.forEach(p => {
      const lt = p in local ? (M.t[p] || 0) : -1, rr = (remote.rec || {})[p], rt = rr ? rr[0] : -1;
      const del = Math.max(M.tomb[p] || -1, (remote.tomb || {})[p] || -1);
      const best = Math.max(lt, rt);
      if (del > best) { tomb[p] = del; return; }
      if (best < 0) return;
      if (rt > lt) { rec[p] = rr[1]; T[p] = rt; } else { rec[p] = local[p]; T[p] = lt; }
    });
    return { rec, tomb, T };
  }
  /* vuelve a montar el estado a partir de los registros, conservando el orden local */
  function rebuild(rec, base) {
    const st = { version: base.version, esp: base.esp, settings: {} };
    Object.keys(base.settings || {}).forEach(f => { if (LOCAL_SET.has(f)) st.settings[f] = base.settings[f]; });
    const lists = {};
    Object.keys(rec).forEach(p => {
      const [kind, k, id] = p.split("|"); const v = rec[p];
      if (kind === "a") (lists[k] = lists[k] || {})[id] = v;
      else if (kind === "e") { if (!(k in st)) st[k] = []; }
      else if (kind === "o") { st[k] = isMap(st[k]) ? st[k] : {}; st[k][p.slice(kind.length + k.length + 2)] = v; }
      else st[k] = v;
    });
    Object.keys(lists).forEach(k => {
      const L = lists[k], order = (Array.isArray(base[k]) ? base[k] : []).map(x => x.id).filter(id => id in L);
      Object.keys(L).forEach(id => { if (!order.includes(id)) order.push(id); });
      st[k] = order.map(id => L[id]);
    });
    return st;
  }
  /* los juegos y retos de serie se crean con identificadores distintos en cada dispositivo: se unifican por nombre */
  function dedupe(st) {
    const remap = {};
    [["games", "name"], ["retos", "title"]].forEach(([k, f]) => {
      if (!Array.isArray(st[k])) return;
      const keep = {};
      st[k].forEach(x => { if (x.own) return; const n = String(x[f] || "").toLowerCase(); if (!keep[n] || x.id < keep[n].id) keep[n] = x; });
      st[k] = st[k].filter(x => { if (x.own) return true; const w = keep[String(x[f] || "").toLowerCase()]; if (w !== x) { remap[x.id] = w.id; return false; } return true; });
    });
    if (!Object.keys(remap).length) return st;
    let js = JSON.stringify(st);
    Object.keys(remap).forEach(a => { js = js.split('"' + a + '"').join('"' + remap[a] + '"'); });
    return JSON.parse(js);
  }

  /* ---------- permiso de Google ---------- */
  let TOK = null;
  try { TOK = JSON.parse(sessionStorage.getItem("eficaz_tok") || "null"); } catch (e) { TOK = null; }
  const tokOk = () => TOK && TOK.exp > Date.now() + 60000;
  let waiting = null;
  window.EFdriveToken = (tok, err) => { const w = waiting; waiting = null; if (!w) return; if (tok) { TOK = { v: tok, exp: Date.now() + 50 * 60000 }; w.res(TOK.v); } else w.rej(new Error(err || "sin permiso")); };
  function gisLoad() {
    return new Promise((res, rej) => {
      if (window.google && google.accounts && google.accounts.oauth2) return res();
      const sc = document.createElement("script"); sc.src = "https://accounts.google.com/gsi/client"; sc.async = true;
      sc.onload = () => res(); sc.onerror = () => rej(new Error("No se pudo cargar el acceso de Google")); document.head.appendChild(sc);
    });
  }
  async function token(interactive) {
    if (tokOk()) return TOK.v;
    if (isNative()) {
      return new Promise((res, rej) => { waiting = { res, rej }; AndroidEF.driveAuth(!!interactive); setTimeout(() => { if (waiting) { waiting = null; rej(new Error("tiempo")); } }, interactive ? 180000 : 20000); });
    }
    if (!clientId()) throw new Error("La web aún no tiene configurado el acceso de Google");
    if (!interactive) throw new Error("consent");
    await gisLoad();
    return new Promise((res, rej) => {
      const tc = google.accounts.oauth2.initTokenClient({ client_id: clientId(), scope: SCOPE, callback: r => {
        if (r && r.access_token) { TOK = { v: r.access_token, exp: Date.now() + Math.min(50 * 60, (+r.expires_in || 3600) - 120) * 1000 }; try { sessionStorage.setItem("eficaz_tok", JSON.stringify(TOK)); } catch (e) { } res(TOK.v); }
        else rej(new Error((r && r.error) || "sin permiso"));
      }, error_callback: e => rej(new Error((e && e.type) || "cancelado")) });
      tc.requestAccessToken({ prompt: M.on ? "" : "consent" });
    });
  }

  /* ---------- Google Drive ---------- */
  const API = "https://www.googleapis.com/drive/v3/files", UP = "https://www.googleapis.com/upload/drive/v3/files";
  async function call(url, opt, tok) {
    const r = await fetch(url, Object.assign({}, opt, { headers: Object.assign({ Authorization: "Bearer " + tok }, (opt || {}).headers || {}) }));
    if (r.status === 401) { TOK = null; try { sessionStorage.removeItem("eficaz_tok"); } catch (e) { } throw Object.assign(new Error("caducado"), { auth: true }); }
    if (!r.ok) throw new Error("Drive respondió " + r.status);
    return r;
  }
  async function findFile(tok) {
    if (M.fileId) { try { const r = await call(`${API}/${M.fileId}?fields=id,modifiedTime,trashed`, {}, tok); const j = await r.json(); if (!j.trashed) return j; } catch (e) { if (e.auth) throw e; } }
    const q = encodeURIComponent(`name='${FILE()}' and trashed=false`);
    const r = await call(`${API}?spaces=appDataFolder&q=${q}&fields=files(id,modifiedTime)&orderBy=modifiedTime desc`, {}, tok);
    const j = await r.json(); const f = (j.files || [])[0] || null; M.fileId = f ? f.id : ""; return f;
  }
  async function upload(doc, tok) {
    const body = JSON.stringify(doc);
    if (M.fileId) { const r = await call(`${UP}/${M.fileId}?uploadType=media&fields=id,modifiedTime`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body }, tok); return r.json(); }
    const b = "efz" + Math.random().toString(36).slice(2);
    const meta = JSON.stringify({ name: FILE(), parents: ["appDataFolder"], mimeType: "application/json" });
    const multi = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`;
    const r = await call(`${UP}?uploadType=multipart&fields=id,modifiedTime`, { method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + b }, body: multi }, tok);
    const j = await r.json(); M.fileId = j.id; return j;
  }

  /* ---------- sincronizar ---------- */
  let busy = false, again = false;
  EF.syncState = () => ({ on: !!M.on, busy, last: M.last || "", err: M.err || "", pend: M.on ? pending() : false });
  EF.sync = async (o = {}) => {
    if (busy) { again = true; return; }
    if (!M.on && !o.connect) return;
    busy = true; paint();
    try {
      track();
      let tok;
      try { tok = await token(!!o.interactive); } catch (e) { if (o.interactive || !/consent/.test(e.message)) throw e; M.err = "Toca para sincronizar"; return; }
      let f = await findFile(tok).catch(async e => { if (e.auth) { tok = await token(!!o.interactive); return findFile(tok); } throw e; });
      let changed = false, doc = null;
      if (f && (f.modifiedTime !== M.rmod || M.first)) {
        const r = await call(`${API}/${f.id}?alt=media`, {}, tok);
        const remote = await r.json();
        /* lo local se vuelve a leer ahora: durante la descarga se ha podido crear o cambiar algo */
        const local = track();
        const m = merge(local, remote);
        const before = JSON.stringify(S());
        let st = dedupe(rebuild(m.rec, S()));
        if (JSON.stringify(st) !== before) {
          EF.replaceState(st); changed = true;
        }
        /* registros resultantes con su hora */
        M.h = {}; M.t = {}; const R = records(S()); Object.keys(R).forEach(p => { M.h[p] = hash(JSON.stringify(R[p])); M.t[p] = m.T[p] || Date.now(); });
        M.tomb = m.tomb; delete M.first;
        doc = { v: 1, app: "EFicaz", esp: EF.ESP, at: new Date().toISOString(), rec: {}, tomb: M.tomb };
        Object.keys(R).forEach(p => { doc.rec[p] = [M.t[p], R[p]]; });
        /* se sube si lo local aportaba algo que no estaba en el remoto */
        const remoteSame = Object.keys(doc.rec).every(p => remote.rec && remote.rec[p] && remote.rec[p][0] === doc.rec[p][0]) && Object.keys(remote.rec || {}).every(p => p in doc.rec || p in M.tomb);
        if (!remoteSame) { M.dirty = false; try { const j = await upload(doc, tok); M.rmod = j.modifiedTime; } catch (e) { M.dirty = true; throw e; } } else { M.dirty = false; M.rmod = f.modifiedTime; }
      } else if (!f || pending()) {
        if (!f) { M.fileId = ""; const now = Date.now(); Object.keys(M.h).forEach(p => { if (!M.t[p]) M.t[p] = now; }); }
        delete M.first;
        const R = track();
        doc = { v: 1, app: "EFicaz", esp: EF.ESP, at: new Date().toISOString(), rec: {}, tomb: M.tomb };
        Object.keys(R).forEach(p => { doc.rec[p] = [M.t[p] || 0, R[p]]; });
        M.dirty = false;
        try { const j = await upload(doc, tok); M.rmod = j.modifiedTime; } catch (e) { M.dirty = true; throw e; }
      }
      M.up = Date.now(); M.last = new Date().toISOString(); M.err = ""; M.on = true;
      if (changed) { EF.rerenderSafe(); if (o.interactive || o.connect) EF.toast("Sincronizado: hay cambios de tu otro dispositivo"); }
      else if (o.interactive || o.connect) EF.toast("Sincronizado");
    } catch (e) {
      M.err = /consent|cancel|popup_closed|access_denied/.test(e.message) ? "Permiso no concedido" : /fetch|network|Failed/i.test(e.message) ? "Sin conexión" : e.message;
      if (o.interactive || o.connect) EF.toast("No se pudo sincronizar: " + M.err);
    } finally {
      busy = false; saveM(); paint();
      if (again) { again = false; setTimeout(() => EF.sync(), 500); } else if (M.on && !M.err && pending()) auto();
    }
  };

  /* ---------- cuándo se sincroniza ---------- */
  let autoT = null;
  const auto = () => { if (!M.on) return; clearTimeout(autoT); autoT = setTimeout(() => { if (pending()) EF.sync(); }, 12000); };
  const _save = EF.save; EF.save = () => { _save(); if (M.on) { clearTimeout(trackT); trackT = setTimeout(() => { track(); paint(); auto(); }, 1500); } };
  let trackT = null;
  document.addEventListener("visibilitychange", () => {
    if (!M.on) return;
    if (document.visibilityState === "visible") { if (!M.last || Date.now() - new Date(M.last).getTime() > 20000) EF.sync(); }
    else { track(); if (pending()) EF.sync(); }
  });
  setTimeout(() => { paint(); if (M.on) EF.sync(); }, 2500);

  /* ---------- botón de la cabecera ---------- */
  let paint = function () {
    const b = document.getElementById("btn-sync"); if (!b) return;
    b.hidden = !M.on;
    const st = busy ? "busy" : M.err ? "err" : pending() ? "pend" : "ok";
    b.dataset.st = st;
    if (!b.firstChild) b.innerHTML = I("cloud") + '<i class="sync-dot"></i>';
    b.title = { busy: "Sincronizando…", err: "Sincronización: " + M.err, pend: "Cambios pendientes de sincronizar", ok: "Sincronizado " + (M.last ? new Date(M.last).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : "") }[st];
    b.setAttribute("aria-label", b.title);
  }
  EF.syncPaint = () => paint();
  /* A4: la otra pestaña ha guardado: se usan sus datos en lugar de pisarlos */
  window.addEventListener("storage", e => {
    if (e.key === MKEY() && e.newValue && !busy) { M = loadM(); M.h = M.h || {}; M.t = M.t || {}; M.tomb = M.tomb || {}; paint(); }
    if (e.key !== EF.KEYS[EF.ESP] || !e.newValue) return;
    let st; try { st = JSON.parse(e.newValue); } catch (x) { return; }
    if (!st || typeof st !== "object" || JSON.stringify(EF.S) === e.newValue) return;
    EF.adoptState(st); EF.rerenderSafe(); if (document.visibilityState === "visible") EF.toast("Actualizado con los cambios de otra pestaña");
  });

  /* ---------- aviso en la Agenda ---------- */
  const hoy = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  const hora = t => new Date(t).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  function stripHtml() {
    const st = EF.syncState(), k = st.busy ? "busy" : st.err ? "err" : st.pend ? "pend" : "ok";
    const txt = { busy: "Sincronizando…", err: "No se pudo sincronizar: " + h(st.err), pend: "Cambios pendientes de guardar en Drive", ok: "Sincronizado con Google Drive" + (st.last ? (st.last.slice(0, 10) === new Date().toISOString().slice(0, 10) ? " a las " + hora(st.last) : " el " + EF.fmtCorto(st.last.slice(0, 10))) : "") }[k];
    return `<i class="sync-dot"></i><span class="grow">${txt}</span>${k === "busy" ? "" : `<b>${k === "err" ? "Reintentar" : "Sincronizar"}</b>`}`;
  }
  EF.syncCard = () => {
    if (oldApk() || !EF.syncAvailable()) return "";
    const web = EF.webLinkMini();
    if (M.on) return `<div class="sync-row"><button class="sync-strip" id="ag-sync" data-act="syncNow" data-st="${busy ? "busy" : M.err ? "err" : pending() ? "pend" : "ok"}">${stripHtml()}</button>${web}</div>`;
    if (M.later === hoy()) return web ? `<div class="sync-row sync-row-r">${web}</div>` : "";
    return `<div class="panel sync-card"><div class="sync-ic">${I("cloud")}</div><div class="grow">
      <h3>Guarda tu trabajo en Google Drive</h3>
      <p class="sm">Conecta tu cuenta de Google y tendrás lo mismo en el móvil y en el ordenador: clases, programaciones, SdAs, juegos, evaluaciones… Si pierdes o cambias de móvil, no pierdes nada.</p>
      <p class="xs mut" style="margin-bottom:12px">Se copia todo a una carpeta privada de tu Drive, incluidos los datos de tu alumnado (nombres, notas y avisos de salud). Las notas de voz no se copian. <a href="${EF.CONFIG.privacyUrl}" target="_blank" rel="noopener">Privacidad</a></p>
      <div class="row"><button class="btn pri" data-act="syncOn">${I("cloud")}Conectar con Google</button><button class="btn ghost" data-act="syncLater">Hoy no</button></div>
      <p class="xs mut">Solo hay que hacerlo una vez. Después se sincroniza sola.</p>
      ${EF.native() ? `<div class="sync-web"><span>${I("book")}En el ordenador: <b>${h(WEB_HOST())}</b></span><button class="btn sm" data-act="webShare">${I("share")}Compartir</button></div>` : ""}</div></div>`;
  };

  /* ---------- dirección de la versión web + compartir ---------- */
  const WEB = () => (EF.CONFIG && EF.CONFIG.webUrl) || "";
  const WEB_HOST = () => WEB().replace(/^https?:\/\//, "").replace(/\/$/, "");
  EF.webLinkMini = () => EF.native() && WEB() ? `<button class="btn sm web-mini" data-act="webShare" title="Usar EFicaz en el ordenador">${I("share")}<span>Abrir en el ordenador</span></button>` : "";
  EF.webPanel = () => {
    if (!WEB()) return "";
    const nat = !!EF.native();
    return `<div class="panel web-p"><h3>${I("share")}EFicaz en el ordenador</h3>
      <p class="sm">${nat ? "Abre EFicaz en el navegador del ordenador y conecta la misma cuenta de Google: tendrás tus datos en los dos sitios." : "Esta es la dirección de EFicaz en el navegador. En el móvil se usa la app."}</p>
      <div class="web-url"><b>${h(WEB_HOST())}</b><button class="btn sm pri" data-act="webShare">${I("share")}Compartir</button></div></div>`;
  };
  A.webShare = () => {
    const nat = EF.native(), url = WEB(), can = nat && nat.sendToDevices;
    EF.sheet("Compartir la dirección de EFicaz", `<div class="web-url big"><b>${h(WEB_HOST())}</b></div>
      <ul class="list menu-list web-opts">
        ${nat ? `<li class="tap" data-act="webSend">${I("share")}<div class="grow"><div class="t">Enviar a mis dispositivos</div><div class="s">Se abre sola en el ordenador que tenga Chrome con tu misma cuenta de Google.</div></div></li>` : ""}
        <li class="tap" data-act="webShareSys">${I("share")}<div class="grow"><div class="t">Compartir…</div><div class="s">Por WhatsApp, correo, Quick Share… (por ejemplo, para un compañero).</div></div></li>
        <li class="tap" data-act="webCopy">${I("copy")}<div class="grow"><div class="t">Copiar enlace</div><div class="s">${h(url)}</div></div></li>
      </ul>${nat && !can ? `<p class="xs mut">Para enviarla directamente al ordenador, instala la última versión de la app.</p>` : ""}`, [{ label: "Cerrar", act: "closeSheet" }]);
  };
  A.webSend = () => {
    const N = EF.native(), url = WEB(); EF.closeSheet();
    if (N && N.sendToDevices && N.sendToDevices(url)) return;
    /* sin la opción de Chrome: se abre en Chrome y desde allí se envía */
    EF.sheet("Enviar al ordenador", `<p class="sm">Tu móvil no deja enviarla directamente. Hazlo desde Chrome:</p>
      <ol class="sm" style="padding-left:20px;margin:8px 0 12px"><li>Toca <b>Abrir en Chrome</b>.</li><li>En Chrome, toca <b>⋮</b> › <b>Compartir</b> › <b>Enviar a tus dispositivos</b>.</li><li>Elige tu ordenador.</li></ol>
      <p class="xs mut">Funciona si el ordenador tiene Chrome con la misma cuenta de Google.</p>`, [{ label: "Cerrar", act: "closeSheet" }, { label: "Abrir en Chrome", act: "webOpen", cls: "pri" }]);
  };
  A.webOpen = () => { EF.closeSheet(); const N = EF.native(); if (N && N.openUrl) N.openUrl(WEB()); else window.open(WEB(), "_blank"); };
  A.webShareSys = () => {
    const N = EF.native(), url = WEB(), txt = "EFicaz, para planificar y evaluar Educación Física: " + url; EF.closeSheet();
    if (N && N.shareText) { N.shareText(txt, "EFicaz"); return; }
    if (navigator.share) { navigator.share({ title: "EFicaz", text: "EFicaz, para planificar y evaluar Educación Física", url }).catch(() => { }); return; }
    A.webCopy();
  };
  A.webCopy = () => {
    const url = WEB(); EF.closeSheet();
    const fb = () => { const t = document.createElement("textarea"); t.value = url; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) { } t.remove(); EF.toast("Enlace copiado"); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(() => EF.toast("Enlace copiado"), fb); else fb();
  };
  A.syncLater = () => { M.later = hoy(); saveM(); EF.rerender(); EF.toast("Te lo recordaremos mañana. También lo tienes en Ajustes."); };
  const _paint = paint;
  paint = function () { _paint(); const s = document.getElementById("ag-sync"); if (s) { s.dataset.st = busy ? "busy" : M.err ? "err" : pending() ? "pend" : "ok"; s.innerHTML = stripHtml(); } };
  A.syncNow = () => EF.sync({ interactive: true });

  /* ---------- panel de Ajustes ---------- */
  EF.syncPanel = () => {
    const st = EF.syncState();
    if (oldApk()) return `<div class="panel"><h3>${I("cloud")} Sincronizar con Google Drive</h3><p class="sm mut">Para sincronizar el móvil con la web y otros dispositivos hace falta instalar una vez la versión nueva de la app (2.2 o posterior). Pídesela a quien te pasó EFicaz.</p></div>`;
    if (!EF.syncAvailable()) return `<div class="panel"><h3>${I("cloud")} Sincronizar con Google Drive</h3><p class="sm mut">Esta copia de EFicaz todavía no tiene configurado el acceso a Google.</p></div>`;
    return `<div class="panel sync-p"><h3>${I("cloud")} Sincronizar con Google Drive</h3>
      ${st.on ? `<p class="sm">Activada para <b>${EF.ESP_S[EF.ESP]}</b>. ${st.last ? `Última sincronización: <b>${EF.fmtCorto(st.last.slice(0, 10))} a las ${new Date(st.last).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}</b>.` : ""}</p>
        ${st.err ? `<p class="sm" style="color:var(--rojo)">${h(st.err)}</p>` : ""}
        <div class="row"><button class="btn pri" data-act="syncNow" ${st.busy ? "disabled" : ""}>${I("reset")}Sincronizar ahora</button><button class="btn" data-act="syncOff">Desactivar</button></div>
        <p class="xs mut" style="margin-top:10px">Se sincroniza sola al abrir la app, al volver a ella y unos segundos después de cada cambio. Las notas de voz se quedan en el dispositivo donde se grabaron.</p>`
      : `<p class="sm mut">Usa la misma cuenta de Google en el móvil, la tablet o la web de EFicaz y tendrás lo mismo en todos: clases, programaciones, SdAs, juegos, evaluaciones… Los datos se guardan en una carpeta privada de tu Drive que solo ve EFicaz (no aparece entre tus archivos y no ocupa espacio visible). Incluye los datos de tu alumnado: nombres, notas y avisos de salud.</p>
        <button class="btn pri" data-act="syncOn">${I("cloud")}Conectar con Google</button>
        <p class="xs mut" style="margin-top:10px">Si ya usas EFicaz en otro dispositivo, al conectar se juntan los datos de los dos: no se borra nada.</p>`}</div>`;
  };
  A.syncOn = () => { M = loadM(); M.h = {}; M.t = {}; M.tomb = M.tomb || {}; M.first = true; M.on = false; M.dirty = true; M.rmod = ""; saveM(); EF.sync({ connect: true, interactive: true }).then(() => EF.rerender()); };
  A.syncOff = () => EF.confirm("Desactivar la sincronización", "Este dispositivo dejará de sincronizar. Tus datos se quedan aquí y en tu Drive.", "Desactivar", () => { M.on = false; M.err = ""; saveM(); TOK = null; try { sessionStorage.removeItem("eficaz_tok"); } catch (e) { } paint(); EF.rerender(); });
})();
