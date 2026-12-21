/* EFicaz · JUEGOS: sorpréndeme, banco con filtros, generador de sesiones y plan B por lluvia */
(function () {
  "use strict";
  const { h, I, A, uid, shuffle, pick } = EF;
  const S = () => EF.S, U = EF.ui;
  const CATS = ["Invasión", "Cancha dividida", "Red y muro", "Campo y bate", "Blanco y diana", "Alternativo", "Lúdicos", "Juegos tradicionales", "Expresión corporal", "Orientación", "Condición física", "Calentamiento", "Vuelta a la calma"];
  const ESP = [["patio", "Patio"], ["gimnasio", "Gimnasio"], ["aula", "Aula"], ["cualquiera", "Cualquiera"]];
  const INT = { b: "Baja", m: "Media", a: "Alta" };
  const CATCOL = c => ({ "Calentamiento": "#C23B2E", "Vuelta a la calma": "#2457A6", "Expresión corporal": "#B5487A", "Juegos tradicionales": "#8A6410", "Orientación": "#1E7A4F", "Condición física": "#0E8C7F" }[c] || "#6E4AA8");
  const fitsEsp = (g, esp) => !esp ? true : esp === "interior" ? ["gimnasio", "aula", "cualquiera"].includes(g.esp) : esp === "aula" ? g.esp === "aula" || (g.esp === "cualquiera" && g.int !== "a") : g.esp === esp || g.esp === "cualquiera";
  const fitsInfo = (g, F) => { if (!F.cont && !F.asp && !F.org && !F.int && !F.sinMat) return true; const i = EF.gameInfo(g); return (!F.cont || i.cont.includes(F.cont)) && (!F.asp || i.asp.includes(F.asp)) && (!F.org || i.org === F.org) && (!F.int || g.int === F.int) && (!F.sinMat || i.sinMat); };
  const fitsCurso = (g, c) => !c || !g.cursos || !g.cursos.length || g.cursos.includes(+c);
  const meta = (g, full) => `<div class="meta"><span class="tag c" style="--tc:${CATCOL(g.cat)}">${h(g.cat)}</span><span class="tag">${g.dur} min</span><span class="tag">${h((ESP.find(e => e[0] === g.esp) || ["", g.esp])[1])}</span><span class="tag">Intensidad ${INT[g.int] ? INT[g.int].toLowerCase() : "media"}</span>${g.cursos && g.cursos.length && g.cursos.length < 6 ? `<span class="tag">${g.cursos[0]}.º–${g.cursos[g.cursos.length - 1]}.º</span>` : ""}${EF.gameInfo(g).cont.filter(k => EF.contName(k) !== g.cat).slice(0, full ? 9 : 2).map(k => `<span class="tag c" style="--tc:${EF.contColor(k)}">${h(EF.contName(k))}</span>`).join("")}</div>`;

  const contOpts = (v, any) => `<option value="">${any || "Cualquiera"}</option>` + EF.CONT.map(c => `<option value="${c[0]}" ${v === c[0] ? "selected" : ""}>${h(c[1])}</option>`).join("");
  const aspOpts = (cont, v) => `<option value="">Cualquiera</option>` + EF.aspOf(cont).map(a => `<option value="${a[0]}" ${v === a[0] ? "selected" : ""}>${h(a[1])}</option>`).join("");
  const orgOpts = v => `<option value="">Cualquiera</option>` + EF.ORG.map(o => `<option value="${o[0]}" ${v === o[0] ? "selected" : ""}>${o[1]}</option>`).join("");
  const intOpts = v => `<option value="">Cualquiera</option>` + Object.keys(INT).map(k => `<option value="${k}" ${v === k ? "selected" : ""}>${INT[k]}</option>`).join("");
  EF.gFilt = { fitsEsp, fitsInfo, fitsCurso, contOpts, aspOpts, orgOpts, intOpts, ESP, CATCOL };

  /* ---------- generador de sesiones ---------- */
  const ORGRANK = { individual: 0, parejas: 1, grupos: 2, equipos: 3, gran: 4 };
  const WARM = ["Calentamiento", "Vuelta a la calma"];
  EF.genSession = ({ curso, min, esp, cont, asp, org, int, sinMat, nMain }) => {
    const inf = EF.gameInfo;
    const base = S().games.filter(g => fitsCurso(g, curso) && fitsEsp(g, esp) && (!sinMat || inf(g).sinMat));
    const has = (g, k, v) => !v || (k === "cont" ? inf(g).cont.includes(v) : k === "asp" ? inf(g).asp.includes(v) : k === "org" ? inf(g).org === v : g.int === v);
    const tCal = Math.min(10, Math.max(5, Math.round(min * 0.15))), tCalma = Math.min(8, Math.max(4, Math.round(min * 0.1)));
    const rest = Math.max(10, min - tCal - tCalma);
    const n = +nMain || (rest >= 35 ? 3 : rest >= 18 ? 2 : 1);
    /* parte principal: todos los filtros; si no hay bastantes, se relajan de menos a más importante */
    const steps = [["int", int], ["org", org], ["asp", asp]], relaxed = [];
    const mk = (drop, allowWarm) => base.filter(g => (allowWarm || !WARM.includes(g.cat)) && has(g, "cont", cont) && steps.every(([k, v]) => drop.includes(k) || has(g, k, v)));
    let drop = [], pool = mk(drop);
    for (const [k, v] of steps) { if (pool.length >= n) break; if (!v) continue; drop.push(k); relaxed.push(k); pool = mk(drop); }
    if (pool.length < n && cont) { const p2 = mk(drop, true).filter(g => g.cat !== "Vuelta a la calma"); if (p2.length > pool.length) pool = p2; }
    if (!pool.length && cont) { relaxed.push("cont"); pool = base.filter(g => !WARM.includes(g.cat)); }
    const main = [], cats = new Set();
    /* primero juegos que comparten el aspecto elegido y de tipos distintos, para que la sesión tenga variedad dentro del mismo contenido */
    const sc = g => (asp && inf(g).asp.includes(asp) ? 2 : 0) + (cont && inf(g).cont[0] === cont ? 1 : 0) + Math.random() * 1.5;
    const cands = pool.slice().sort((a, b) => sc(b) - sc(a));
    for (const g of cands) { if (main.length >= n) break; if (cats.has(g.cat)) continue; main.push(g); cats.add(g.cat); }
    for (const g of cands) { if (main.length >= n) break; if (!main.includes(g)) main.push(g); }
    /* progresión: de lo individual a lo colectivo y de menos a más intensidad */
    const IR = { b: 0, m: 1, a: 2 };
    main.sort((a, b) => (ORGRANK[inf(a).org] - ORGRANK[inf(b).org]) || ((IR[a.int] || 1) - (IR[b.int] || 1)));
    const used = new Set(main.map(g => g.id));
    const pickPref = (list, prefs) => { for (const f of prefs) { const l = list.filter(g => !used.has(g.id) && f(g)); if (l.length) return pick(l); } return pick(list.filter(g => !used.has(g.id))); };
    const cal = pickPref(base.filter(g => g.cat === "Calentamiento"), [g => asp && has(g, "asp", asp), g => cont && has(g, "cont", cont), () => true]) || pick(base);
    if (cal) used.add(cal.id);
    const calma = pickPref(base.filter(g => g.cat === "Vuelta a la calma"), [g => cont && cont !== "cf" && has(g, "cont", cont), g => has(g, "cont", "salud"), () => true]);
    const each = Math.floor(rest / Math.max(1, main.length));
    const out = [];
    if (cal) out.push({ g: cal, part: "Calentamiento", min: tCal });
    main.forEach((g, i) => out.push({ g, part: "Parte principal", min: i === main.length - 1 ? rest - each * (main.length - 1) : each }));
    if (calma) out.push({ g: calma, part: "Vuelta a la calma", min: tCalma });
    out.hilo = { cont, asp, relaxed };
    return out;
  };

  EF.V.juegos = function (sub) {
    if (sub === "banco") return banco();
    if (sub === "sesion") return sesion(false);
    if (sub === "lluvia") return sesion(true);
    if (sub === "retos") return EF.retosView();
    return sorpresa();
  };

  /* ================= SORPRÉNDEME ================= */
  function sorpresa() {
    const F = U.sf = U.sf || { curso: (EF.activeClass() || {}).curso || "", esp: "", cat: "", cont: "" };
    const pool = S().games.filter(g => fitsCurso(g, F.curso) && fitsEsp(g, F.esp) && (!F.cont || EF.gameInfo(g).cont.includes(F.cont)) && (!F.cat || (F.cat === "principal" ? !["Calentamiento", "Vuelta a la calma"].includes(g.cat) : g.cat === F.cat)));
    if (!U.sg || !pool.some(g => g.id === U.sg)) U.sg = (pick(pool) || {}).id;
    const g = EF.game(U.sg);
    return `<div class="panel"><div class="row">${EF.chipsHtml([["", "Cualquier curso"]].concat(EF.CURSOS.map(n => [n, EF.cursoTxt(n)])), F.curso, "sfCurso")}</div>
      <div class="row" style="margin-top:8px">${EF.chipsHtml([["", "Cualquier sitio"]].concat(ESP.slice(0, 3)), F.esp, "sfEsp")}</div>
      <label class="f" style="margin:10px 0 0"><span>Contenido</span><select class="in" data-ch="sfCont">${contOpts(F.cont)}</select></label></div>
      <div class="row" style="margin-bottom:12px"><button class="btn ${F.cat === "Calentamiento" ? "pri" : ""}" data-act="sfCat" data-v="Calentamiento">${I("run")}Calentar</button><button class="btn ${F.cat === "principal" ? "pri" : ""}" data-act="sfCat" data-v="principal">${I("juegos")}Parte principal</button><button class="btn ${F.cat === "Vuelta a la calma" ? "pri" : ""}" data-act="sfCat" data-v="Vuelta a la calma">${I("heart")}Vuelta a la calma</button></div>
      <div class="panel surprise">${g ? `${meta(g).replace('class="meta"', 'class="meta" style="justify-content:center"')}<h2>${h(g.name)}</h2><div class="gdia-wrap">${EF.gameDiagram(g)}</div><p style="max-width:52ch;margin:0 auto 10px;white-space:pre-line">${h(g.desc)}</p>${g.mat ? `<p class="sm mut">Material: ${h(g.mat)}</p>` : ""}
        <div class="row" style="justify-content:center;margin-top:14px"><button class="btn pri" style="min-height:54px;font-size:18px" data-act="sfOther">${I("dice")}Otro juego</button><button class="btn" data-act="gTimer" data-id="${g.id}">${I("timer")}Cronometrar ${g.dur} min</button></div>`
        : EF.empty("juegos", "No hay juegos con esos filtros.")}</div>
      <p class="sm mut" style="text-align:center">${pool.length} juegos posibles con estos filtros</p>`;
  }
  A.sfCurso = d => { U.sf.curso = d.v; U.sg = null; EF.rerender(); };
  A.sfCont = (d, el) => { U.sf.cont = el.value; U.sg = null; EF.rerender(); };
  A.sfEsp = d => { U.sf.esp = d.v; U.sg = null; EF.rerender(); };
  A.sfCat = d => { U.sf.cat = U.sf.cat === d.v ? "" : d.v; U.sg = null; EF.rerender(); };
  A.sfOther = () => { const F = U.sf; const pool = S().games.filter(g => g.id !== U.sg && fitsCurso(g, F.curso) && fitsEsp(g, F.esp) && (!F.cont || EF.gameInfo(g).cont.includes(F.cont)) && (!F.cat || (F.cat === "principal" ? !["Calentamiento", "Vuelta a la calma"].includes(g.cat) : g.cat === F.cat))); U.sg = (pick(pool) || {}).id || U.sg; EF.beep(1300, .05, .2); EF.rerender(); };
  A.gTimer = d => { const g = EF.game(d.id); if (g) { EF.closeSheet(); EF.patioSessionTimer([g]); } };

  /* ================= BANCO ================= */
  function banco() {
    const F = U.bf = Object.assign({ q: "", cat: "", curso: "", esp: "", dur: "", mat: "", cont: "", asp: "", org: "", int: "", sinMat: false }, U.bf || {});
    const q = F.q.toLowerCase();
    const L = S().games.filter(g => (!q || (g.name + " " + g.desc + " " + g.mat).toLowerCase().includes(q)) && (!F.cat || g.cat === F.cat) && fitsCurso(g, F.curso) && fitsEsp(g, F.esp) && (!F.dur || g.dur <= +F.dur) && (!F.mat || (g.mat || "").toLowerCase().includes(F.mat.toLowerCase())) && fitsInfo(g, F))
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
    const nMore = [F.curso, F.esp, F.dur, F.mat, F.org, F.int, F.sinMat].filter(Boolean).length;
    return `<div class="panel"><input class="in" placeholder="Buscar por nombre, descripción o material" value="${h(F.q)}" data-in="bfQ" id="bf-q">
      <div class="subnav" style="margin:10px -14px 0;padding:0 14px">${[["", "Todos"]].concat(CATS.map(c => [c, c])).map(c => `<button data-act="bfCat" data-v="${h(c[0])}" ${F.cat === c[0] ? 'aria-current="page"' : ""} style="font-size:16px">${h(c[1])}</button>`).join("")}</div>
      <div class="grid2" style="margin-top:10px"><label class="f"><span>Contenido</span><select class="in" data-ch="bfCont">${contOpts(F.cont, "Todos")}</select></label>
      <label class="f"><span>Aspecto</span><select class="in" data-ch="bfSet" data-k="asp" ${F.cont ? "" : "disabled"}>${aspOpts(F.cont, F.asp)}</select></label></div>
      <details ${nMore ? "open" : ""}><summary class="sm" style="cursor:pointer"><b>Más filtros${nMore ? ` (${nMore})` : ""}</b></summary>
      <div class="grid2" style="margin-top:8px"><label class="f"><span>Agrupamiento</span><select class="in" data-ch="bfSet" data-k="org">${orgOpts(F.org)}</select></label>
      <label class="f"><span>Intensidad</span><select class="in" data-ch="bfSet" data-k="int">${intOpts(F.int)}</select></label><label class="f"><span>Curso</span><select class="in" data-ch="bfSet" data-k="curso"><option value="">Todos</option>${EF.CURSOS.map(n => `<option value="${n}" ${+F.curso === n ? "selected" : ""}>${EF.cursoTxt(n)}</option>`).join("")}</select></label>
      <label class="f"><span>Espacio</span><select class="in" data-ch="bfSet" data-k="esp"><option value="">Cualquiera</option>${ESP.slice(0, 3).map(e => `<option value="${e[0]}" ${F.esp === e[0] ? "selected" : ""}>${e[1]}</option>`).join("")}</select></label>
      <label class="f"><span>Duración máxima</span><select class="in" data-ch="bfSet" data-k="dur"><option value="">Cualquiera</option>${[5, 10, 15, 20, 30].map(n => `<option value="${n}" ${+F.dur === n ? "selected" : ""}>${n} min</option>`).join("")}</select></label>
      <label class="f"><span>Material</span><input class="in" value="${h(F.mat)}" data-ch="bfSet" data-k="mat" placeholder="aros, balones…"></label></div>
      <label class="check"><input type="checkbox" data-ch="bfSin" ${F.sinMat ? "checked" : ""}> Solo juegos sin material</label>
      <div class="row"><button class="btn sm" data-act="bfClear">Quitar filtros</button><button class="btn sm" data-act="gDups">${I("copy")}Buscar repetidos</button></div></details></div>
      <p class="sm mut">${L.length} de ${S().games.length} juegos</p>
      <div class="panel">${L.length ? L.map(g => `<div class="game" data-act="gOpen" data-id="${g.id}"><div class="gthumb">${EF.gameDiagram(g)}</div><div class="grow"><div class="t">${h(g.name)}${g.own ? ' <span class="tag">tuyo</span>' : ""}</div>${meta(g)}</div></div>`).join("") : EF.empty("juegos", "Ningún juego coincide con la búsqueda.")}</div>
      <button class="fab" data-act="gNew" aria-label="Nuevo juego">${I("plus")}</button>`;
  }
  let qT = null;
  A.bfQ = (d, el) => { U.bf.q = el.value; clearTimeout(qT); qT = setTimeout(() => { EF.rerender(); const i = document.getElementById("bf-q"); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); };
  A.bfCat = d => { U.bf.cat = d.v; EF.rerender(); };
  A.bfSet = (d, el) => { U.bf[d.k] = el.value; EF.rerender(); };
  A.bfCont = (d, el) => { U.bf.cont = el.value; U.bf.asp = ""; EF.rerender(); };
  A.bfSin = (d, el) => { U.bf.sinMat = el.checked; EF.rerender(); };
  A.bfClear = () => { U.bf = null; EF.rerender(); };
  A.gOpen = d => {
    const g = EF.game(d.id); if (!g) return;
    const inf = EF.gameInfo(g);
    EF.sheet(g.name, `${meta(g, true)}<div class="gdia-wrap" style="margin-top:12px">${EF.gameDiagram(g)}</div><p class="xs mut" style="text-align:center;margin:4px 0 0">Esquema orientativo · ${h(EF.PAT_NAME[inf.pat] || "")} · ${h((EF.ORG.find(o => o[0] === inf.org) || ["", ""])[1])}</p>
      ${inf.asp.length ? `<p class="sm" style="margin-top:10px"><b>Trabaja:</b> ${inf.asp.map(a => h(EF.aspName(a))).join(", ")}</p>` : ""}<p style="margin-top:12px;white-space:pre-line">${h(g.desc)}</p>${g.mat ? `<p class="sm"><b>Material:</b> ${h(g.mat)}</p>` : ""}${g.var ? `<p class="sm"><b>Variantes:</b> ${h(g.var)}</p>` : ""}
      <div class="row" style="margin-top:10px"><button class="btn sm" data-act="gTimer" data-id="${g.id}">${I("timer")}Cronometrar</button><button class="btn sm" data-act="gEdit" data-id="${g.id}">${I("edit")}Editar</button><button class="btn sm dan" data-act="gDel" data-id="${g.id}">${I("trash")}Borrar</button></div>`);
  };
  A.gNew = () => gForm({ id: "", name: "", cat: "Lúdicos", cursos: EF.CURSOS.slice(), dur: 10, int: "m", mat: "", esp: "cualquiera", desc: "", var: "", own: true });
  A.gEdit = d => gForm(Object.assign({}, EF.game(d.id)));
  const dupHtml = g => {
    const L = EF.similarGames(g, S().games);
    if (!L.length) return "";
    return `<div class="dup"><b>${L[0].score >= .7 ? "Puede que este juego ya esté en el banco" : "En el banco hay juegos parecidos"}</b>
      ${L.map(x => `<details><summary><span class="tag ${x.score >= .7 ? "warn" : ""}">${EF.simLabel(x)}</span> ${h(x.g.name)} <span class="xs mut">· ${h(x.g.cat)}</span></summary><p class="sm" style="margin:4px 0 0;white-space:pre-line">${h(x.g.desc)}</p></details>`).join("")}</div>`;
  };
  let dupT = null;
  A.gDupCheck = () => { clearTimeout(dupT); dupT = setTimeout(() => { const g = U.gEd; if (!g) return; const box = document.getElementById("g-dup"); if (!box) return; U.gDupOk = false; box.innerHTML = dupHtml(Object.assign({}, g, { name: EF.fieldVal("g-n"), desc: EF.fieldVal("g-de") })); }, 300); };
  function gForm(g) {
    U.gEd = g; U.gDupOk = false;
    EF.sheet(g.id ? "Editar juego" : "Nuevo juego", `<label class="f"><span>Nombre</span><input class="in" id="g-n" value="${h(g.name)}" data-in="gDupCheck" autofocus></label><div id="g-dup">${dupHtml(g)}</div>
      <div class="grid2"><label class="f"><span>Tipo</span><select class="in" id="g-c">${CATS.map(c => `<option ${c === g.cat ? "selected" : ""}>${c}</option>`).join("")}</select></label>
      <label class="f"><span>Espacio</span><select class="in" id="g-e">${ESP.map(e => `<option value="${e[0]}" ${e[0] === g.esp ? "selected" : ""}>${e[1]}</option>`).join("")}</select></label>
      <label class="f"><span>Duración (min)</span><input class="in" type="number" id="g-d" value="${g.dur}"></label>
      <label class="f"><span>Intensidad</span><select class="in" id="g-i">${Object.keys(INT).map(k => `<option value="${k}" ${k === g.int ? "selected" : ""}>${INT[k]}</option>`).join("")}</select></label></div>
      <label class="f"><span>Cursos</span></label><div class="chips" id="g-cu">${EF.CURSOS.map(n => `<button class="chip" data-act="gCurso" data-v="${n}" aria-pressed="${g.cursos.includes(n)}">${EF.cursoTxt(n)}</button>`).join("")}</div>
      <label class="f" style="margin-top:12px"><span>Contenidos (si no marcas ninguno, se deducen de la descripción)</span></label><div class="chips">${EF.CONT.map(c => `<button class="chip" data-act="gCont" data-v="${c[0]}" aria-pressed="${(g.cont || []).includes(c[0])}">${h(c[1])}</button>`).join("")}</div>
      <label class="f" style="margin-top:12px"><span>Material</span><input class="in" id="g-m" value="${h(g.mat)}"></label>
      <label class="f"><span>Descripción</span><textarea class="in" id="g-de" rows="4" data-in="gDupCheck">${h(g.desc)}</textarea></label>
      <label class="f"><span>Variantes</span><textarea class="in" id="g-v" rows="2">${h(g.var || "")}</textarea></label>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Guardar", act: "gSave", cls: "pri" }]);
  }
  A.gCont = (d, el) => { const g = U.gEd; g.cont = (g.cont || []).includes(d.v) ? g.cont.filter(x => x !== d.v) : (g.cont || []).concat(d.v); el.setAttribute("aria-pressed", g.cont.includes(d.v)); };
  A.gCurso = (d, el) => { const g = U.gEd, n = +d.v; g.cursos = g.cursos.includes(n) ? g.cursos.filter(x => x !== n) : g.cursos.concat(n).sort(); el.setAttribute("aria-pressed", g.cursos.includes(n)); };
  A.gSave = () => {
    const g = U.gEd; g.name = EF.fieldVal("g-n").trim(); if (!g.name) { EF.toast("Escribe el nombre"); return; }
    Object.assign(g, { cat: EF.fieldVal("g-c"), esp: EF.fieldVal("g-e"), dur: Math.max(1, +EF.fieldVal("g-d") || 10), int: EF.fieldVal("g-i"), mat: EF.fieldVal("g-m").trim(), desc: EF.fieldVal("g-de").trim(), var: EF.fieldVal("g-v").trim() });
    if (!g.id && !U.gDupOk) {
      const top = EF.similarGames(g, S().games, .7)[0];
      if (top) { U.gDupOk = true; const box = document.getElementById("g-dup"); if (box) { box.innerHTML = dupHtml(g) + `<p class="sm dup-warn">Ya tienes «${h(top.g.name)}», que es muy parecido. Si aun así quieres añadirlo, pulsa <b>Guardar</b> otra vez.</p>`; box.scrollIntoView({ block: "center", behavior: "smooth" }); } return; }
    }
    if (g.id) Object.assign(EF.game(g.id), g); else { g.id = uid(); g.own = true; S().games.push(g); }
    EF.save(); EF.closeSheet(); EF.toast("Juego guardado"); EF.rerender();
  };
  A.gDups = () => {
    const G = S().games, pairs = [];
    for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const r = EF.gameSim(G[i], G[j]); if (r.score >= .7) pairs.push({ a: G[i], b: G[j], r }); }
    pairs.sort((x, y) => y.r.score - x.r.score);
    U.dupPairs = pairs;
    EF.sheet("Juegos repetidos o muy parecidos", pairs.length ? `<p class="sm mut">${pairs.length} parejas. Revisa cada una y borra el que sobre, o déjalas si son juegos distintos.</p>
      ${pairs.slice(0, 60).map((p, k) => `<div class="dup-pair"><div class="xs mut">${EF.simLabel(p.r)}</div>${[p.a, p.b].map(g => `<details><summary><b>${h(g.name)}</b> <span class="xs mut">· ${h(g.cat)}${g.own ? " · tuyo" : ""}</span></summary><p class="sm" style="margin:4px 0 6px;white-space:pre-line">${h(g.desc)}</p><button class="btn sm dan" data-act="gDupDel" data-id="${g.id}">${I("trash")}Borrar este</button></details>`).join("")}</div>`).join("")}`
      : EF.empty("check", "No hay juegos repetidos en tu banco."));
  };
  A.gDupDel = d => { S().games = S().games.filter(x => x.id !== d.id); EF.save(); EF.toast("Juego borrado"); A.gDups(); EF.rerender(); };
  A.gDel = d => { const g = EF.game(d.id); EF.closeSheet(); EF.confirm("Borrar juego", `¿Borrar «${h(g.name)}» del banco?`, "Borrar", () => { S().games = S().games.filter(x => x.id !== g.id); EF.save(); EF.rerender(); }, true); };

  /* ================= GENERAR SESIÓN / PLAN B ================= */
  function sesion(lluvia) {
    const c = EF.activeClass();
    const P = lluvia ? (U.pl = U.pl || { curso: c ? c.curso : EF.defCurso(), min: 45, esp: "interior", plan: null }) : (U.ps = U.ps || { curso: c ? c.curso : EF.defCurso(), min: 45, esp: "", plan: null });
    const L = lluvia ? 1 : "";
    let out = lluvia ? `<div class="panel"><div class="row nw">${I("rain")}<p class="grow" style="margin:0"><b>¿Llueve?</b> Genera una sesión para el gimnasio o, si no hay, para el aula con juegos tranquilos.</p></div></div>` : "";
    out += `<div class="panel"><div class="grid2"><label class="f"><span>Curso</span><select class="in" data-ch="psSet" data-k="curso" data-l="${lluvia ? 1 : ""}">${EF.cursoOpts(P.curso)}</select></label>
      <label class="f"><span>Duración</span><select class="in" data-ch="psSet" data-k="min" data-l="${lluvia ? 1 : ""}">${[30, 45, 50, 55, 60].map(n => `<option value="${n}" ${+P.min === n ? "selected" : ""}>${n} min</option>`).join("")}</select></label></div>
      <label class="f"><span>Espacio</span></label>${EF.chipsHtml(lluvia ? [["interior", "Gimnasio"], ["aula", "Aula"]] : [["", "Cualquiera"], ["patio", "Patio"], ["gimnasio", "Gimnasio"]], P.esp, "psEsp", `data-l="${lluvia ? 1 : ""}"`)}
      <div class="grid2" style="margin-top:12px"><label class="f"><span>Contenido a trabajar</span><select class="in" data-ch="psStr" data-k="cont" data-l="${L}">${contOpts(P.cont || "")}</select></label>
      <label class="f"><span>Aspecto concreto</span><select class="in" data-ch="psStr" data-k="asp" data-l="${L}" ${P.cont ? "" : "disabled"}>${aspOpts(P.cont, P.asp || "")}</select></label></div>
      <details ${P.org || P.int || P.nMain || P.sinMat ? "open" : ""}><summary class="sm" style="cursor:pointer"><b>Más opciones</b></summary>
      <div class="grid2" style="margin-top:8px"><label class="f"><span>Agrupamiento</span><select class="in" data-ch="psStr" data-k="org" data-l="${L}">${orgOpts(P.org || "")}</select></label>
      <label class="f"><span>Intensidad</span><select class="in" data-ch="psStr" data-k="int" data-l="${L}">${intOpts(P.int || "")}</select></label>
      <label class="f"><span>Juegos en la parte principal</span><select class="in" data-ch="psStr" data-k="nMain" data-l="${L}">${[["", "Automático"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]].map(o => `<option value="${o[0]}" ${String(P.nMain || "") === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}</select></label></div>
      <label class="check"><input type="checkbox" data-ch="psSin" data-l="${L}" ${P.sinMat ? "checked" : ""}> Solo juegos sin material</label></details>
      <button class="btn pri blk" style="margin-top:14px" data-act="psGo" data-l="${lluvia ? 1 : ""}">${I("sparkle")}${P.plan ? "Generar otra" : "Generar sesión"}</button></div>`;
    if (P.plan) {
      let t = 0;
      const hi = P.plan.hilo || {};
      const rl = (hi.relaxed || []).map(k => ({ int: "la intensidad", org: "el agrupamiento", asp: "el aspecto concreto", cont: "el contenido" }[k]));
      out += `<div class="panel"><div class="head"><h3>Sesión propuesta · ${P.plan.reduce((a, p) => a + p.min, 0)} min</h3></div>
        ${hi.cont ? `<p class="sm hilo"><b>Hilo conductor:</b> ${h(EF.contName(hi.cont))}${hi.asp ? " · " + h(EF.aspName(hi.asp)) : ""}. Los juegos van de lo individual a lo colectivo.</p>` : `<p class="sm mut">Sin contenido elegido: los juegos son variados. Elige un contenido arriba para que toda la sesión trabaje lo mismo.</p>`}
        ${rl.length ? `<p class="xs mut">No había juegos suficientes con todos los filtros, así que se ha ignorado ${rl.join(" y ")}.</p>` : ""}${P.plan.map((p, i) => { const s = t; t += p.min; return `<div class="plan-step"><div class="min">${p.min}'<small>${s}–${t}</small></div><div><div class="xs mut">${p.part}</div><div class="t tap" style="font-weight:700" data-act="gOpen" data-id="${p.g.id}">${h(p.g.name)}</div>${(() => { const i = EF.gameInfo(p.g); const tags = i.asp.filter(a => a === hi.asp).concat(i.cont.filter(k => k === hi.cont)); return tags.length ? `<div class="meta" style="margin:2px 0 4px">${tags.map(k => `<span class="tag c" style="--tc:${EF.contColor(hi.cont)}">${h(k === hi.cont ? EF.contName(k) : EF.aspName(k))}</span>`).join("")}</div>` : ""; })()}<div class="sm">${h(p.g.desc)}</div>${p.g.mat ? `<div class="xs mut">Material: ${h(p.g.mat)}</div>` : ""}</div><div class="ps-acts"><button class="ibtn" data-act="psRe" data-i="${i}" data-l="${lluvia ? 1 : ""}" aria-label="Cambiar por otro">${I("reset")}</button><button class="ibtn" data-act="psPick" data-i="${i}" data-l="${lluvia ? 1 : ""}" aria-label="Elegir del banco">${I("list")}</button></div></div>`; }).join("")}
        <div class="row" style="margin-top:12px"><button class="btn pri" data-act="psRun" data-l="${lluvia ? 1 : ""}">${I("play")}Empezar ahora</button><button class="btn" data-act="psAgenda" data-l="${lluvia ? 1 : ""}">${I("agenda")}Guardar en la agenda</button><button class="btn" data-act="psProj" data-l="${lluvia ? 1 : ""}">${I("full")}Proyectar</button></div></div>`;
    }
    return out;
  }
  const P = d => d.l ? U.pl : U.ps;
  A.psSet = (d, el) => { P(d)[d.k] = +el.value; EF.rerender(); };
  A.psEsp = d => { P(d).esp = d.v; EF.rerender(); };
  A.psStr = (d, el) => { const p = P(d); p[d.k] = el.value; if (d.k === "cont") p.asp = ""; EF.rerender(); };
  A.psSin = (d, el) => { P(d).sinMat = el.checked; };
  A.psGo = d => { const p = P(d); p.plan = EF.genSession({ curso: p.curso, min: p.min, esp: p.esp, cont: p.cont, asp: p.asp, org: p.org, int: p.int, sinMat: p.sinMat, nMain: p.nMain }); if (!p.plan.length) EF.toast("No hay juegos suficientes con esos filtros"); EF.rerender(); };
  A.psRe = d => {
    const p = P(d), st = p.plan[+d.i];
    const kind = st.part === "Calentamiento" ? g => g.cat === "Calentamiento" : st.part === "Vuelta a la calma" ? g => g.cat === "Vuelta a la calma" : g => !["Calentamiento", "Vuelta a la calma"].includes(g.cat);
    const all = S().games.filter(g => kind(g) && fitsCurso(g, p.curso) && fitsEsp(g, p.esp) && (!p.sinMat || EF.gameInfo(g).sinMat) && !p.plan.some(x => x.g.id === g.id));
    const same = st.part === "Vuelta a la calma" ? [] : all.filter(g => fitsInfo(g, { cont: p.cont, asp: st.part === "Parte principal" ? p.asp : "" }));
    const g = pick(same.length ? same : all); if (g) { st.g = g; EF.rerender(); } else EF.toast("No hay más opciones con esos filtros");
  };
  A.psPick = d => { const p = P(d); U.pickFor = "gen"; U.genReplace = id => { p.plan[+d.i].g = EF.game(id); EF.rerender(); }; EF.A.pickGame({ for: "gen" }); };
  A.psRun = d => EF.patioSessionTimer(P(d).plan.map(x => Object.assign({}, x.g, { dur: x.min })));
  A.psProj = d => { const p = P(d); EF.projector({ title: lluviaT(d), games: p.plan.map(x => x.g.id), classId: (EF.activeClass() || {}).id, day: EF.iso() }); };
  const lluviaT = d => d.l ? "Plan B: sesión en interior" : "Sesión de hoy";
  A.psAgenda = d => {
    const p = P(d);
    const up = EF.upcoming(21).filter(u => !u.ses.title && !(u.ses.games || []).length);
    EF.sheet("Guardar en la agenda", up.length ? `<p class="sm mut">Elige el tramo donde colocar esta sesión.</p><ul class="list">${up.slice(0, 15).map(u => `<li class="tap" data-act="psAgOk" data-k="${u.day}|${u.slot.id}" data-l="${d.l}"><div class="grow"><div class="t">${h(u.cls ? u.cls.name : "Sin clase")}</div><div class="s">${EF.fmtLargo(u.day)} · ${u.slot.start}</div></div>${I("plus")}</li>`).join("")}</ul>`
      : `<p>No hay tramos libres en tu horario de las próximas semanas. Configura tu horario en Más › Mi horario.</p>`);
  };
  A.psAgOk = d => {
    const p = P(d), cur = S().sessions[d.k] || {};
    S().sessions[d.k] = Object.assign(cur, { title: d.l ? "Plan B lluvia" : "Sesión generada", games: p.plan.map(x => x.g.id), lluvia: !!d.l });
    EF.save(); EF.closeSheet(); EF.toast("Sesión guardada en la agenda");
  };
})();
