/* EFicaz · BLOQUEO: PIN de la app o huella/bloqueo del móvil.
   Se usa al abrir la app (opcional, en Ajustes) y para que el alumnado no salga de la autoevaluación.
   Es de cada dispositivo: ni se sincroniza ni va en las copias. */
(function () {
  "use strict";
  const { h, I, A } = EF;
  const K = "eficaz_bloqueo", FUERA = 2 * 60 * 1000;
  const read = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } };
  const write = o => { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) { } };
  const sha = async t => { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); };
  const setPin = async pin => { const s = EF.uid() + Math.random().toString(36).slice(2), L = read(); L.sal = s; L.pin = await sha(s + pin); write(L); };
  const okPin = async pin => { const L = read(); return !!L.pin && await sha(L.sal + pin) === L.pin; };
  const hasPin = () => !!read().pin;

  /* ---------- huella, cara o bloqueo de pantalla del móvil ---------- */
  const nat = () => { const N = window.AndroidEF; try { return !!(N && N.canAuth && N.canAuth()); } catch (e) { return false; } };
  let natWait = null;
  window.EFauth = ok => { const f = natWait; natWait = null; if (f) f(!!ok); };
  const natAuth = title => new Promise(res => { natWait = res; window.AndroidEF.auth(title); });

  /* ---------- pantalla de bloqueo ---------- */
  let fails = 0, until = 0;
  function lockScreen(title, ok, cancel) {
    document.querySelectorAll(".lock-mode").forEach(x => x.remove());
    const useNat = nat(), d = document.createElement("div");
    d.className = "lock-mode"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", title);
    d.innerHTML = `<div class="lock-in"><img src="img/icono-160.png" alt=""><h1>${h(title)}</h1>
      ${useNat ? `<p>Usa tu huella o el bloqueo de tu móvil.</p><button class="btn pri blk" id="lk-nat" type="button">${I("check")}Desbloquear</button>` : ""}
      ${hasPin() && !useNat ? `<form id="lk-f"><label class="f"><span>PIN</span><input class="in" id="lk-p" type="password" inputmode="numeric" autocomplete="off" maxlength="8"></label><button class="btn pri blk">Entrar</button></form>` : ""}
      <p class="lk-m" id="lk-m" role="alert"></p>
      ${cancel ? `<button class="btn blk" id="lk-c" type="button">Volver</button>` : ""}
      ${hasPin() && !useNat && !cancel ? `<details><summary>He olvidado el PIN</summary><p class="sm">El PIN no se puede recuperar. En la web, borra los datos de este sitio en el navegador y vuelve a conectar tu Google Drive o a restaurar tu copia de seguridad.</p></details>` : ""}</div>`;
    document.body.appendChild(d); document.body.classList.add("locked");
    const msg = t => { const m = d.querySelector("#lk-m"); if (m) m.textContent = t; };
    const done = () => { d.remove(); document.body.classList.remove("locked"); fails = 0; ok(); };
    const tryNat = async () => { if (await natAuth(title)) done(); else msg("No se ha podido comprobar. Inténtalo otra vez."); };
    if (useNat) { d.querySelector("#lk-nat").onclick = tryNat; tryNat(); }
    const f = d.querySelector("#lk-f");
    if (f) {
      const inp = d.querySelector("#lk-p"); setTimeout(() => inp.focus(), 60);
      f.onsubmit = async e => {
        e.preventDefault();
        if (Date.now() < until) { msg(`Demasiados intentos. Espera ${Math.ceil((until - Date.now()) / 1000)} segundos.`); return; }
        if (await okPin(inp.value)) return done();
        inp.value = ""; fails++; if (fails % 5 === 0) until = Date.now() + 30000; msg(fails % 5 === 0 ? "Demasiados intentos. Espera 30 segundos." : "Ese PIN no es correcto.");
      };
    }
    if (cancel) d.querySelector("#lk-c").onclick = () => { d.remove(); document.body.classList.remove("locked"); cancel(); };
  }
  const can = () => nat() || hasPin();
  /* pide el PIN o la huella antes de seguir; si no hay ninguno, sigue */
  EF.guard = (title, ok) => { if (!can()) return ok(); lockScreen(title, ok, () => { }); };

  /* ---------- crear el PIN ---------- */
  const pinSheet = (title, text, skip) => EF.sheet(title, `<p class="sm">${text}</p>
      <label class="f"><span>PIN (de 4 a 8 cifras)</span><input class="in" id="pn-1" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8" autofocus></label>
      <label class="f"><span>Repite el PIN</span><input class="in" id="pn-2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="8"></label><p class="lk-m" id="pn-m" role="alert"></p>`,
      [skip ? { label: "Seguir sin PIN", act: "pinSkip" } : { label: "Cancelar", act: "closeSheet" }, { label: "Guardar PIN", act: "pinSave", cls: "pri" }]);
  let after = null;
  A.pinSave = async () => {
    const a = EF.fieldVal("pn-1"), b = EF.fieldVal("pn-2"), m = document.getElementById("pn-m");
    if (!/^\d{4,8}$/.test(a)) { m.textContent = "El PIN tiene que tener entre 4 y 8 cifras."; return; }
    if (a !== b) { m.textContent = "Los dos PIN no coinciden."; return; }
    await setPin(a); const f = after; after = null; EF.closeSheet(); EF.toast("PIN guardado en este dispositivo"); if (f) f(); else EF.rerender();
  };
  A.pinSkip = () => { const f = after; after = null; EF.closeSheet(); if (f) f(); };
  /* antes de dejar el móvil al alumnado */
  EF.guardSetup = fn => { if (can()) return fn(); after = fn; pinSheet("Protege tus notas", "Vas a dejar tu móvil al alumnado. Pon un PIN para que solo tú puedas salir de la autoevaluación y ver las notas de la clase.", true); };

  /* ---------- Ajustes ---------- */
  EF.lockPanel = () => { const L = read(), n = nat(); return `<div class="panel"><h3>Bloqueo de la app</h3><p class="sm mut">${n ? "Se abre con tu huella o con el bloqueo de tu móvil." : "Se abre con un PIN que solo vale en este dispositivo."} También se pide para salir de la autoevaluación del alumnado.</p>
      <label class="check"><input type="checkbox" data-ch="lockSet" ${L.on ? "checked" : ""}> Pedirlo al abrir EFicaz</label>
      ${n ? "" : `<div class="row" style="margin-top:8px"><button class="btn sm" data-act="pinChange">${hasPin() ? "Cambiar el PIN" : "Crear un PIN"}</button>${hasPin() ? `<button class="btn sm" data-act="pinDel">Quitar el PIN</button>` : ""}</div>`}</div>`; };
  A.lockSet = (d, el) => {
    const L = read();
    if (!el.checked) { el.checked = true; EF.guard("Quitar el bloqueo", () => { L.on = false; write(L); EF.rerender(); }); return; }
    const on = () => { const M = read(); M.on = true; write(M); EF.rerender(); EF.toast("Se pedirá al abrir EFicaz"); };
    if (can()) return on();
    el.checked = false; after = on; pinSheet("Crea un PIN", "Te lo pedirá al abrir EFicaz. Apúntalo: no se puede recuperar.");
  };
  A.pinChange = () => EF.guard("Cambiar el PIN", () => { after = null; pinSheet("Nuevo PIN", "Apúntalo: no se puede recuperar."); });
  A.pinDel = () => EF.guard("Quitar el PIN", () => { const L = read(); delete L.pin; delete L.sal; L.on = false; write(L); EF.rerender(); EF.toast("PIN quitado"); });

  /* ---------- al abrir y al volver después de un rato ---------- */
  EF.lockStart = () => { if (read().on && can()) { lockScreen("EFicaz está bloqueada", () => { }); return true; } return false; };
  let out = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { out = Date.now(); return; }
    if (out && Date.now() - out > FUERA && !document.querySelector(".lock-mode, .self-mode")) EF.lockStart();
    out = 0;
  });
})();
