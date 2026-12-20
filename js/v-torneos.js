/* EFicaz · TORNEOS
   Formatos: liga, eliminatoria (con 3.er puesto y consolación), doble eliminación, grupos + cuadro final,
   sistema suizo, rey de la pista y escalera de retos. El cuadro se dibuja en SVG con estilo según el deporte. */
(function () {
  "use strict";
  const { h, I, A, uid } = EF;
  const S = () => EF.S, U = EF.ui;

  const FORMATS = [
    ["liga", "Liga", "Todos contra todos. Gana quien más puntos sume."],
    ["ko", "Eliminatoria", "Quien pierde queda fuera. Cuadro con final en el centro."],
    ["consolacion", "Eliminatoria con consolación", "Los que caen en la primera ronda juegan su propio cuadro: nadie se queda con un solo partido."],
    ["doble", "Doble eliminación", "Hay que perder dos veces para quedar fuera: cuadro de ganadores y de repesca."],
    ["grupos", "Grupos y cuadro final", "Mini ligas por grupos; los mejores pasan a una eliminatoria."],
    ["suizo", "Sistema suizo", "Varias rondas emparejando a equipos con resultados parecidos. Nadie se elimina."],
    ["rey", "Rey de la pista", "El ganador se queda en la pista y entra el siguiente de la cola."],
    ["escalera", "Escalera de retos", "Pirámide de posiciones: se reta a los de arriba para subir."]
  ];
  const FNAME = Object.fromEntries(FORMATS.map(f => [f[0], f[1]]));
  FNAME.grupos = "Grupos y cuadro final";
  const SPORTS = [["futbol", "Fútbol"], ["baloncesto", "Baloncesto"], ["voleibol", "Voleibol"], ["balonmano", "Balonmano"], ["juegos", "Juegos y otros"], ["noche", "Gran final (noche)"]];

  /* ================= MOTOR ================= */
  const BYE = null;
  const tName = (t, id) => id ? (t.teams.find(x => x.id === id) || {}).name || "?" : id === null ? "—" : "Por decidir";
  const tCol = (t, id) => { const i = t.teams.findIndex(x => x.id === id); return i < 0 ? "#9AA59F" : EF.COLORS[i % EF.COLORS.length][1]; };
  const mk = (o) => Object.assign({ id: uid(), sa: "", sb: "", done: false }, o);
  const seedOrder = n => { let o = [1]; while (o.length < n) { const m = o.length * 2 + 1; o = o.flatMap(x => [x, m - x]); } return o; };
  const pow2 = n => { let s = 1; while (s < n) s *= 2; return s; };
  /* eliminatoria a partir de fuentes ordenadas por cabeza de serie */
  function koFrom(t, sources, bracket, r0) {
    const size = pow2(Math.max(2, sources.length)), ord = seedOrder(size), out = [];
    let prev = [];
    for (let i = 0; i < size; i += 2) { const a = sources[ord[i] - 1], b = sources[ord[i + 1] - 1]; prev.push(mk({ bracket, round: (r0 || 0) + 1, src: [a || { t: BYE }, b || { t: BYE }] })); }
    out.push(...prev); let r = 1;
    while (prev.length > 1) { r++; const cur = []; for (let i = 0; i < prev.length; i += 2) cur.push(mk({ bracket, round: (r0 || 0) + r, src: [{ w: prev[i].id }, { w: prev[i + 1].id }] })); out.push(...cur); prev = cur; }
    t.matches.push(...out);
    return { matches: out, rounds: r, final: prev[0] };
  }
  function pairsKo(t, pairs, bracket) {
    const size = pow2(pairs.length); while (pairs.length < size) pairs.push([{ t: BYE }, { t: BYE }]);
    let prev = pairs.map(p => mk({ bracket, round: 1, src: p })); t.matches.push(...prev); let r = 1;
    while (prev.length > 1) { r++; const cur = []; for (let i = 0; i < prev.length; i += 2) cur.push(mk({ bracket, round: r, src: [{ w: prev[i].id }, { w: prev[i + 1].id }] })); t.matches.push(...cur); prev = cur; }
    return { rounds: r, final: prev[0] };
  }
  const rr = (ids, iv, extra) => { /* método del círculo */
    const a = ids.slice(); if (a.length % 2) a.push(null); const n = a.length, out = [];
    for (let r = 0; r < n - 1; r++) { for (let i = 0; i < n / 2; i++) { const x = a[i], y = a[n - 1 - i]; if (x && y) out.push({ a: r % 2 ? y : x, b: r % 2 ? x : y, round: r + 1 }); } a.splice(1, 0, a.pop()); }
    if (iv) out.slice().forEach(m => out.push({ a: m.b, b: m.a, round: m.round + n - 1 }));
    return out.map(m => mk(Object.assign({ src: [{ t: m.a }, { t: m.b }] }, m, extra || {})));
  };
  function table(t, ids, filter) {
    const st = {}; ids.forEach(id => st[id] = { id, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, pts: 0, bh: 0, opp: [] });
    t.matches.filter(m => m.done && !m.auto && st[m.a] && st[m.b] && (!filter || filter(m))).forEach(m => {
      const a = st[m.a], b = st[m.b], sa = +m.sa, sb = +m.sb; a.pj++; b.pj++; a.gf += sa; a.gc += sb; b.gf += sb; b.gc += sa; a.opp.push(b.id); b.opp.push(a.id);
      if (sa > sb) { a.g++; b.p++; a.pts += 3; } else if (sa < sb) { b.g++; a.p++; b.pts += 3; } else { a.e++; b.e++; a.pts++; b.pts++; }
    });
    t.matches.filter(m => m.byeOf && st[m.byeOf] && (!filter || filter(m))).forEach(m => { st[m.byeOf].pts += 3; st[m.byeOf].g++; });
    Object.values(st).forEach(s => { s.bh = s.opp.reduce((x, o) => x + st[o].pts, 0); });
    return Object.values(st).sort((x, y) => y.pts - x.pts || y.bh * (t.type === "suizo" ? 1 : 0) - x.bh * (t.type === "suizo" ? 1 : 0) || (y.gf - y.gc) - (x.gf - x.gc) || y.gf - x.gf);
  }
  const groupDone = (t, g) => t.matches.filter(m => m.group === g).every(m => m.done);
  /* resuelve quién juega cada partido a partir de sus fuentes */
  function resolve(t) {
    if (t.type === "ko" && !t.v2) migrate(t);
    const byId = {}; t.matches.forEach(m => byId[m.id] = m);
    const res = m => { const a = m.a, b = m.b; if (a === undefined || b === undefined) return { w: undefined, l: undefined }; if (a === BYE && b === BYE) return { w: BYE, l: BYE }; if (a === BYE) return { w: b, l: BYE }; if (b === BYE) return { w: a, l: BYE }; if (!m.done) return { w: undefined, l: undefined }; return +m.sa > +m.sb ? { w: a, l: b } : +m.sb > +m.sa ? { w: b, l: a } : { w: undefined, l: undefined }; };
    const val = s => { if (!s) return undefined; if ("t" in s) return s.t; if (s.w) { const m = byId[s.w]; return m ? res(m).w : undefined; } if (s.l) { const m = byId[s.l]; return m ? res(m).l : undefined; } if (s.gp) { const [g, pos] = s.gp; if (!groupDone(t, g)) return undefined; const r = table(t, t.groups[g], m => m.group === g)[pos]; return r ? r.id : BYE; } return undefined; };
    t.matches.forEach(m => {
      if (!m.src) return;
      const a = val(m.src[0]), b = val(m.src[1]);
      if (m.done && (m._a !== undefined) && (m._a !== a || m._b !== b)) { m.done = false; m.sa = m.sb = ""; }
      m.a = a; m.b = b; m.auto = (a === BYE || b === BYE);
    });
  }
  function migrate(t) {
    t.matches.forEach(m => { if (m.round === 1 && !m.from) m.src = [{ t: m.a || BYE }, { t: m.b || BYE }]; else if (m.from) m.src = [{ w: m.from[0] }, { w: m.from[1] }]; m.bracket = "W"; delete m.bye; });
    t.v2 = 1;
  }
  const playable = m => m.a && m.b && !m.auto;
  const winnerOf = m => m && m.done ? (+m.sa > +m.sb ? m.a : m.b) : m && m.auto ? (m.a || m.b) : null;
  const loserOf = m => m && m.done ? (+m.sa > +m.sb ? m.b : m.a) : null;

  /* suizo: siguiente ronda */
  function swissNext(t) {
    const r = (Math.max(0, ...t.matches.map(m => m.round))) + 1; if (r > t.rounds) return false;
    const st = table(t, t.teams.map(x => x.id)), played = new Set(t.matches.map(m => [m.a, m.b].sort().join("|")));
    let pool = st.map(s => s.id);
    if (pool.length % 2) { const had = new Set(t.matches.filter(m => m.byeOf).map(m => m.byeOf)); const byeT = pool.slice().reverse().find(id => !had.has(id)) || pool[pool.length - 1]; pool = pool.filter(x => x !== byeT); t.matches.push(mk({ round: r, byeOf: byeT, a: byeT, b: BYE, auto: true, done: true })); }
    const pairs = [];
    const solve = list => { if (!list.length) return true; const [x, ...rest] = list; for (let i = 0; i < rest.length; i++) { if (played.has([x, rest[i]].sort().join("|"))) continue; pairs.push([x, rest[i]]); if (solve(rest.filter((_, j) => j !== i))) return true; pairs.pop(); } return false; };
    if (!solve(pool)) { pairs.length = 0; for (let i = 0; i < pool.length; i += 2) pairs.push([pool[i], pool[i + 1]]); }
    pairs.forEach(([a, b]) => t.matches.push(mk({ round: r, src: [{ t: a }, { t: b }] })));
    return true;
  }
  /* rey de la pista */
  function reyNext(t) {
    const last = t.matches[t.matches.length - 1];
    if (last && !last.done) return;
    if (last) {
      const w = winnerOf(last), l = loserOf(last);
      t.streak = t.king === w ? (t.streak || 0) + 1 : 1; t.king = w; t.queue.push(l);
      if (t.maxWins && t.streak >= t.maxWins) { t.queue.push(w); t.king = t.queue.shift(); t.streak = 0; t.reigns = t.reigns || {}; t.reigns[w] = (t.reigns[w] || 0) + 1; }
    }
    if (!t.king) t.king = t.queue.shift();
    const ch = t.queue.shift();
    t.matches.push(mk({ round: t.matches.length + 1, src: [{ t: t.king }, { t: ch }] }));
  }

  /* ================= CREAR ================= */
  A.tNew = () => {
    const last = U.teams && U.teams.res ? U.teams.res.teams.map((t, i) => EF.COLORS[i % EF.COLORS.length][0]).join("\n") : "";
    U.tnF = U.tnF || "ko"; U.tnS = U.tnS || "futbol";
    U.tnImp = []; U.tnMembers = {}; U.tnEdit = false;
    EF.sheet("Nuevo torneo", `<label class="f"><span>Nombre</span><input class="in" id="tn-n" placeholder="Ej.: Copa de recreo de 5.º" autofocus></label>
      <label class="f"><span>Formato</span></label><div class="tn-formats">${FORMATS.map(f => `<button class="tn-f" data-act="tnF" data-v="${f[0]}" aria-pressed="${U.tnF === f[0]}"><b>${f[1]}</b><span>${f[2]}</span></button>`).join("")}</div>
      <label class="f" style="margin-top:12px"><span>Deporte (estilo del cuadro)</span></label>${EF.chipsHtml(SPORTS, U.tnS, "tnS")}
      <label class="f" style="margin-top:12px"><span>Equipos (uno por línea; el orden cuenta como cabeza de serie)</span><textarea class="in" id="tn-e" rows="6" data-in="tnTxt">${h(last || "Equipo 1\nEquipo 2\nEquipo 3\nEquipo 4\nEquipo 5\nEquipo 6\nEquipo 7\nEquipo 8")}</textarea></label>
      <div id="tn-help">${tnHelp()}</div>
      <div id="tn-opts">${tnOpts()}</div>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Crear", act: "tCreate", cls: "pri" }]);
  };
  /* ---- ayuda para rellenar los equipos: historial de Clases, torneos anteriores y nombres guardados ---- */
  const DEF = /^Equipo \d+$/;
  const tnLines = () => EF.fieldVal("tn-e").split("\n").map(x => x.trim()).filter(Boolean);
  const tnSetLines = L => { const e = document.getElementById("tn-e"); if (e) e.value = L.join("\n"); const hp = document.getElementById("tn-help"); if (hp) hp.innerHTML = tnHelp(); };
  const tnBase = () => { const L = tnLines(); return L.length && L.every(x => DEF.test(x)) ? [] : L; };
  function tnHelp() {
    const names = S().tnNames || [], lines = new Set(tnLines()), hist = (S().teamHist || []).filter(x => EF.cls(x.classId)).slice(0, 12), prev = (S().tours || []).slice(0, 8);
    const imp = new Set((U.tnImp || []).map(x => x.id));
    return `${hist.length ? `<div class="tn-src"><b>${I("team")}Equipos hechos en Clases</b><div class="chips">${hist.map(x => `<button class="chip" data-act="tnHist" data-id="${x.id}" aria-pressed="${imp.has(x.id)}">${h(EF.cls(x.classId).name)} · ${EF.fmtCorto(x.date.slice(0, 10))} · ${x.teams.length} eq.</button>`).join("")}</div></div>` : `<p class="xs mut">Los equipos que guardes en Clases › Equipos › «Guardar en historial» aparecerán aquí.</p>`}
      ${prev.length ? `<div class="tn-src"><b>${I("trophy")}Repetir los equipos de</b><div class="chips">${prev.map(t => `<button class="chip" data-act="tnPrev" data-id="${t.id}">${h(t.name)} (${t.teams.length})</button>`).join("")}</div></div>` : ""}
      ${names.length ? `<div class="tn-src"><b>${I("list")}Nombres guardados</b><button class="btn sm" data-act="tnEditN">${U.tnEdit ? "Listo" : "Gestionar"}</button>
        <div class="chips">${names.map((n, i) => U.tnEdit ? `<button class="chip dan" data-act="tnNameDel" data-i="${i}">${h(n)} ✕</button>` : `<button class="chip" data-act="tnName" data-i="${i}" aria-pressed="${lines.has(n)}">${h(n)}</button>`).join("")}</div></div>` : ""}`;
  }
  A.tnTxt = () => { clearTimeout(U.tnT); U.tnT = setTimeout(() => { const hp = document.getElementById("tn-help"); if (hp && !U.tnEdit) hp.innerHTML = tnHelp(); }, 400); };
  A.tnName = d => { const n = S().tnNames[+d.i], L = tnBase(); tnSetLines(L.includes(n) ? L.filter(x => x !== n) : L.concat(n)); };
  A.tnEditN = () => { U.tnEdit = !U.tnEdit; const hp = document.getElementById("tn-help"); if (hp) hp.innerHTML = tnHelp(); };
  A.tnNameDel = d => { S().tnNames.splice(+d.i, 1); EF.save(); const hp = document.getElementById("tn-help"); if (hp) hp.innerHTML = tnHelp(); };
  A.tnPrev = d => { const t = S().tours.find(x => x.id === d.id); if (!t) return; U.tnImp = []; U.tnMembers = {}; t.teams.forEach(x => { if (x.members) U.tnMembers[x.name] = x.members; }); tnSetLines(t.teams.map(x => x.name)); EF.toast(`${t.teams.length} equipos de «${t.name}»`); };
  /* al importar de varias entradas del historial, el nombre lleva la clase para no repetir colores */
  function impNames() {
    const multi = U.tnImp.length > 1, out = [], used = new Set();
    U.tnImp.forEach(x => { const H = S().teamHist.find(y => y.id === x.id), c = H && EF.cls(H.classId); if (!H || !c) return;
      H.teams.forEach((tm, i) => { let n = EF.COLORS[i % EF.COLORS.length][0] + (multi ? " " + c.name : ""); let k = 2; while (used.has(n)) n = n.replace(/ \d+$/, "") + " " + k++; used.add(n);
        out.push({ n, members: tm.map(id => (EF.stu(c, id) || {}).name).filter(Boolean) }); }); });
    return out;
  }
  A.tnHist = d => {
    const before = impNames().map(x => x.n);
    U.tnImp = U.tnImp.some(x => x.id === d.id) ? U.tnImp.filter(x => x.id !== d.id) : U.tnImp.concat({ id: d.id });
    const now = impNames(); U.tnMembers = {}; now.forEach(x => U.tnMembers[x.n] = x.members);
    const keep = tnBase().filter(x => !before.includes(x));
    tnSetLines(keep.concat(now.map(x => x.n)));
  };
  const tnOpts = () => { const f = U.tnF; return `${f === "liga" || f === "grupos" ? `<label class="check"><input type="checkbox" id="tn-iv"> Ida y vuelta</label>` : ""}
    ${f === "grupos" ? `<div class="grid2"><label class="f"><span>Número de grupos</span><input class="in" id="tn-g" type="number" min="2" value="2"></label><label class="f"><span>Pasan por grupo</span><select class="in" id="tn-q"><option value="2">2</option><option value="1">1</option></select></label></div>` : ""}
    ${["ko", "consolacion", "grupos"].includes(f) ? `<label class="check"><input type="checkbox" id="tn-3" checked> Partido por el 3.er puesto</label>` : ""}
    ${["ko", "consolacion", "doble"].includes(f) ? `<label class="check"><input type="checkbox" id="tn-sh"> Sortear el cuadro (si no, se respeta el orden)</label>` : ""}
    ${f === "suizo" ? `<label class="f"><span>Rondas</span><input class="in" id="tn-r" type="number" min="1" value="4"></label>` : ""}
    ${f === "rey" ? `<label class="f"><span>Victorias seguidas máximas (luego el rey descansa)</span><input class="in" id="tn-mw" type="number" min="0" value="3"></label>` : ""}`; };
  A.tnF = (d, el) => { U.tnF = d.v; el.parentNode.querySelectorAll(".tn-f").forEach(x => x.setAttribute("aria-pressed", x === el)); document.getElementById("tn-opts").innerHTML = tnOpts(); };
  A.tnS = (d, el) => { U.tnS = d.v; el.parentNode.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", x === el)); };
  A.tCreate = () => {
    const names = EF.fieldVal("tn-e").split("\n").map(x => x.trim()).filter(Boolean); if (names.length < 2) { EF.toast("Hacen falta al menos dos equipos"); return; }
    const f = U.tnF;
    if (f === "doble" && names.length < 3) { EF.toast("La doble eliminación necesita al menos 3 equipos"); return; }
    const t = { id: uid(), v2: 1, name: EF.fieldVal("tn-n").trim() || FNAME[f], type: f, sport: U.tnS, teams: names.map(n => Object.assign({ id: uid(), name: n }, U.tnMembers && U.tnMembers[n] && U.tnMembers[n].length ? { members: U.tnMembers[n] } : {})), matches: [], created: EF.iso() };
    S().tnNames = [...new Set(names.filter(n => !DEF.test(n)).concat(S().tnNames || []))].slice(0, 120);
    let ids = t.teams.map(x => x.id); if (EF.fieldVal("tn-sh")) ids = EF.shuffle(ids);
    const third = !!EF.fieldVal("tn-3");
    if (f === "liga") t.matches = rr(ids, EF.fieldVal("tn-iv"));
    else if (f === "ko" || f === "consolacion") {
      const W = koFrom(t, ids.map(id => ({ t: id })), "W");
      if (third && W.rounds >= 2) { const semis = t.matches.filter(m => m.bracket === "W" && m.round === W.rounds - 1); t.matches.push(mk({ bracket: "3", round: W.rounds, src: [{ l: semis[0].id }, { l: semis[1].id }] })); }
      if (f === "consolacion" && W.rounds >= 2) { const r1 = t.matches.filter(m => m.bracket === "W" && m.round === 1); koFrom(t, r1.map(m => ({ l: m.id })), "C"); }
    } else if (f === "doble") {
      const W = koFrom(t, ids.map(id => ({ t: id })), "W"), k = W.rounds, WR = r => t.matches.filter(m => m.bracket === "W" && m.round === r);
      let prev = []; const L1 = WR(1); for (let i = 0; i < L1.length; i += 2) prev.push(mk({ bracket: "L", round: 1, src: [{ l: L1[i].id }, { l: L1[i + 1].id }] })); t.matches.push(...prev);
      let lr = 1;
      for (let j = 2; j <= k; j++) {
        const wl = WR(j).slice().reverse(); lr++;
        const minor = prev.map((m, i) => mk({ bracket: "L", round: lr, src: [{ w: m.id }, { l: wl[i].id }] })); t.matches.push(...minor); prev = minor;
        if (j < k) { lr++; const major = []; for (let i = 0; i < prev.length; i += 2) major.push(mk({ bracket: "L", round: lr, src: [{ w: prev[i].id }, { w: prev[i + 1].id }] })); t.matches.push(...major); prev = major; }
      }
      t.matches.push(mk({ bracket: "F", round: 1, src: [{ w: W.final.id }, { w: prev[0].id }] }));
    } else if (f === "grupos") {
      const g = Math.max(2, Math.min(+EF.fieldVal("tn-g") || 2, Math.floor(ids.length / 2))), q = Math.min(+EF.fieldVal("tn-q") || 2, 2);
      t.groups = Array.from({ length: g }, () => []); EF.shuffle(ids).forEach((id, i) => t.groups[i % g].push(id));
      t.groups.forEach((gr, gi) => rr(gr, EF.fieldVal("tn-iv"), { group: gi, bracket: "G" }).forEach(m => t.matches.push(m)));
      t.qual = q;
      let W;
      if (q === 1) W = koFrom(t, t.groups.map((_, gi) => ({ gp: [gi, 0] })), "W");
      else { const idx = Array.from({ length: g }, (_, i) => i), ord = idx.filter(i => i % 2 === 0).concat(idx.filter(i => i % 2 === 1)); W = pairsKo(t, ord.map(i => [{ gp: [i, 0] }, { gp: [(i + 1) % g, 1] }]), "W"); }
      if (third && W.rounds >= 2) { const semis = t.matches.filter(m => m.bracket === "W" && m.round === W.rounds - 1); t.matches.push(mk({ bracket: "3", round: W.rounds, src: [{ l: semis[0].id }, { l: semis[1].id }] })); }
    } else if (f === "suizo") { t.rounds = Math.max(1, Math.min(+EF.fieldVal("tn-r") || 4, ids.length - 1)); swissNext(t); }
    else if (f === "rey") { t.maxWins = Math.max(0, +EF.fieldVal("tn-mw") || 0); t.queue = ids.slice(); reyNext(t); }
    else if (f === "escalera") { t.ladder = ids.slice(); }
    resolve(t);
    S().tours.unshift(t); EF.save(); EF.closeSheet(); EF.go("patio/torneo/" + t.id);
  };

  /* ================= VISTAS ================= */
  EF.torneosView = () => {
    const L = S().tours;
    return `<div class="head"><button class="ibtn" data-act="go" data-to="patio" aria-label="Volver">${I("left")}</button><h2 class="grow">Torneos</h2><button class="btn pri" data-act="tNew">${I("plus")}Nuevo torneo</button></div>
      ${L.length ? `<div class="panel"><ul class="list">${L.map(t => { resolve(t); const pj = t.matches.filter(m => m.done && !m.auto).length, tot = t.matches.filter(m => !m.auto).length; return `<li class="tap" data-act="go" data-to="patio/torneo/${t.id}"><span class="tn-ic" style="--sc:${STY[t.sport || "juegos"].acc}">${I("trophy")}</span><div class="grow"><div class="t">${h(t.name)}</div><div class="s">${FNAME[t.type] || t.type} · ${t.teams.length} equipos · ${pj}/${tot} partidos</div></div>${I("right")}</li>`; }).join("")}</ul></div>`
        : `<div class="panel">${EF.empty("flag", "Liga, eliminatoria, doble eliminación, grupos, sistema suizo, rey de la pista o escalera de retos. La app crea los partidos y dibuja el cuadro.", `<button class="btn pri" data-act="tNew">Crear torneo</button>`)}</div>`}`;
  };
  const roundName = (t, m) => {
    if (m.bracket === "3") return "3.er y 4.º puesto"; if (m.bracket === "F") return "Gran final";
    if (m.bracket === "C") { const R = Math.max(...t.matches.filter(x => x.bracket === "C").map(x => x.round)); return m.round === R ? "Final de consolación" : "Consolación · ronda " + m.round; }
    if (m.bracket === "L") { const R = Math.max(...t.matches.filter(x => x.bracket === "L").map(x => x.round)); return m.round === R ? "Final de repesca" : "Repesca · ronda " + m.round; }
    if (m.bracket === "W") { const R = Math.max(...t.matches.filter(x => x.bracket === "W").map(x => x.round)), k = R - m.round; return ["Final", "Semifinales", "Cuartos de final", "Octavos de final", "Dieciseisavos"][k] || "Ronda " + m.round; }
    if (t.type === "rey") return "Partido " + m.round;
    if (m.group != null) return `Grupo ${String.fromCharCode(65 + m.group)} · jornada ${m.round}`;
    return (t.type === "suizo" ? "Ronda " : "Jornada ") + m.round;
  };
  const mLi = (t, m) => m.auto && !m.byeOf ? "" : m.byeOf ? `<li><div class="grow"><b>${h(tName(t, m.byeOf))}</b> <span class="s">descansa (cuenta como victoria)</span></div></li>` :
    `<li class="${playable(m) ? "tap" : ""}" ${playable(m) ? `data-act="tMatch" data-id="${m.id}"` : ""}><div class="grow"><div class="${m.done && +m.sa > +m.sb ? "t" : ""}"><i class="tdot" style="background:${tCol(t, m.a)}"></i>${h(tName(t, m.a))}</div><div class="${m.done && +m.sb > +m.sa ? "t" : ""}"><i class="tdot" style="background:${tCol(t, m.b)}"></i>${h(tName(t, m.b))}</div></div><div class="big" style="font-size:26px;text-align:right">${m.done ? `${m.sa}<br>${m.sb}` : `<span class="xs mut">${playable(m) ? "pendiente" : "espera"}</span>`}</div></li>`;
  const tblHtml = (t, rows, cols) => `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>+/−</th>${cols === "suizo" ? "<th>Bh</th>" : ""}<th>Pts</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${i + 1}. <i class="tdot" style="background:${tCol(t, r.id)}"></i>${h(tName(t, r.id))}</td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.gf}–${r.gc}</td>${cols === "suizo" ? `<td>${r.bh}</td>` : ""}<td><b>${r.pts}</b></td></tr>`).join("")}</tbody></table></div>`;

  EF.torneoView = id => {
    const t = S().tours.find(x => x.id === id); if (!t) return EF.empty("flag", "Este torneo ya no existe.");
    U.tourId = id; resolve(t); if (t.type === "rey") reyNext(t);
    const pend = t.matches.filter(m => playable(m) && !m.done);
    const hasBracket = t.matches.some(m => m.bracket && m.bracket !== "G");
    let out = `<div class="head"><button class="ibtn" data-act="go" data-to="patio/torneos" aria-label="Volver">${I("left")}</button><h2 class="grow">${h(t.name)}</h2><button class="ibtn" data-act="tDel" aria-label="Borrar torneo">${I("trash")}</button></div>
      <p class="mut sm" style="margin:-6px 0 10px">${FNAME[t.type] || t.type} · ${t.teams.length} equipos</p>
      ${champBanner(t)}
      <div class="panel tn-poster-p"><div class="head"><h3>${hasBracket ? "Cuadro" : t.type === "escalera" ? "Escalera" : t.type === "rey" ? "La pista" : "Clasificación"}</h3><div class="row nw"><button class="ibtn" data-act="tZoom" data-d="-1" aria-label="Reducir">−</button><button class="ibtn" data-act="tZoom" data-d="1" aria-label="Ampliar">+</button><button class="ibtn" data-act="tFull" aria-label="Pantalla completa">${I("full")}</button></div></div>
        <div class="tn-poster" id="tn-poster">${poster(t, U.tZoom || 1)}</div>
        <div class="row" style="margin-top:8px"><button class="btn sm" data-act="tPng">${I("down")}Descargar imagen</button><button class="btn sm" data-act="tStyle">${I("pen")}Estilo: ${(SPORTS.find(s => s[0] === (t.sport || "juegos")) || ["", ""])[1]}</button></div></div>`;
    if (t.type === "suizo") { const done = t.matches.every(m => m.done); const r = Math.max(0, ...t.matches.map(m => m.round)); out += done && r < t.rounds ? `<button class="btn pri blk" style="margin-bottom:12px" data-act="tSwiss">${I("sparkle")}Emparejar la ronda ${r + 1} de ${t.rounds}</button>` : ""; }
    if (t.type === "escalera") out += `<button class="btn pri blk" style="margin-bottom:12px" data-act="tChallenge">${I("flag")}Nuevo reto</button>`;
    if (pend.length && t.type !== "escalera") out += `<div class="panel"><h3>Por jugar ahora</h3><ul class="list">${pend.map(m => `<li class="tap" data-act="tMatch" data-id="${m.id}"><div class="grow"><div class="xs mut">${h(roundName(t, m))}</div><div><i class="tdot" style="background:${tCol(t, m.a)}"></i>${h(tName(t, m.a))} <span class="mut">contra</span> <i class="tdot" style="background:${tCol(t, m.b)}"></i>${h(tName(t, m.b))}</div></div>${I("right")}</li>`).join("")}</ul></div>`;
    if (t.type === "liga" || t.type === "suizo") out += `<div class="panel"><h3>Clasificación</h3>${tblHtml(t, table(t, t.teams.map(x => x.id)), t.type)}</div>`;
    if (t.groups) out += t.groups.map((g, gi) => `<div class="panel"><h3>Grupo ${String.fromCharCode(65 + gi)}</h3>${tblHtml(t, table(t, g, m => m.group === gi))}</div>`).join("");
    if (t.type === "rey") { const st = reyStats(t); out += `<div class="panel"><h3>Clasificación</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Equipo</th><th>PJ</th><th>Victorias</th><th>Mejor racha</th></tr></thead><tbody>${st.map((r, i) => `<tr><td>${i + 1}. ${h(tName(t, r.id))}</td><td>${r.pj}</td><td><b>${r.w}</b></td><td>${r.best}</td></tr>`).join("")}</tbody></table></div></div>`; }
    if (t.groups && !t.v2) out += `<button class="btn pri blk" data-act="tToKo">${I("trophy")}Crear eliminatoria con los dos primeros de cada grupo</button>`;
    out += `<details class="panel"><summary><b>Equipos (${t.teams.length})</b></summary><div class="tn-teams">${t.teams.map(x => `<div class="tn-team"><i class="tdot" style="background:${tCol(t, x.id)}"></i><div class="grow"><b>${h(x.name)}</b>${x.members ? `<div class="xs mut">${h(x.members.join(", "))}</div>` : ""}</div><button class="ibtn" data-act="tRen" data-id="${x.id}" aria-label="Cambiar nombre">${I("edit")}</button></div>`).join("")}</div></details>`;
    const groups = {}; t.matches.forEach(m => { const k = roundName(t, m); (groups[k] = groups[k] || []).push(m); });
    out += `<details class="panel"><summary><b>Todos los partidos (${t.matches.filter(m => !m.auto || m.byeOf).length})</b></summary>${Object.entries(groups).map(([k, L]) => { const li = L.map(m => mLi(t, m)).join(""); return li ? `<h3 style="margin-top:12px">${h(k)}</h3><ul class="list">${li}</ul>` : ""; }).join("")}</details>`;
    EF.save();
    return out;
  };
  function champBanner(t) {
    let c = null, sub = "", r2 = null, r3 = null;
    const fin = t.matches.find(m => m.bracket === "F") || (t.matches.filter(m => m.bracket === "W").sort((a, b) => b.round - a.round)[0]);
    if (fin && (fin.done || fin.auto)) { c = winnerOf(fin); r2 = loserOf(fin); const tm = t.matches.find(m => m.bracket === "3"); if (tm && tm.done) r3 = winnerOf(tm); sub = "Campeón del torneo"; }
    else if ((t.type === "liga" || t.type === "suizo") && t.matches.length && t.matches.every(m => m.done) && (t.type === "liga" || Math.max(...t.matches.map(m => m.round)) >= t.rounds)) { const st = table(t, t.teams.map(x => x.id)); c = st[0].id; r2 = st[1] && st[1].id; r3 = st[2] && st[2].id; sub = "Campeón de la clasificación"; }
    if (!c) return "";
    return `<div class="panel tn-champ"><div class="tn-cup">${cupSvg(70)}</div><div><h2>${h(tName(t, c))}</h2><p class="mut">${sub}</p>${r2 ? `<p class="sm">2.º ${h(tName(t, r2))}${r3 ? ` · 3.º ${h(tName(t, r3))}` : ""}</p>` : ""}</div></div>`;
  }
  function reyStats(t) {
    const st = {}; t.teams.forEach(x => st[x.id] = { id: x.id, pj: 0, w: 0, best: 0, cur: 0 });
    let king = null, streak = 0;
    t.matches.filter(m => m.done).forEach(m => { const w = winnerOf(m), l = loserOf(m); st[w].pj++; st[l].pj++; st[w].w++; streak = king === w ? streak + 1 : 1; king = w; st[w].best = Math.max(st[w].best, streak); });
    return Object.values(st).sort((a, b) => b.w - a.w || b.best - a.best);
  }

  /* ----- acciones ----- */
  const curT = () => S().tours.find(x => x.id === U.tourId);
  A.tMatch = d => {
    const t = curT(), m = t.matches.find(x => x.id === d.id); U.tm = m;
    const ko = !!m.bracket && m.bracket !== "G" || t.type === "rey" || t.type === "escalera";
    EF.sheet(roundName(t, m), `<div class="grid2"><label class="f"><span><i class="tdot" style="background:${tCol(t, m.a)}"></i>${h(tName(t, m.a))}</span><input class="in" type="number" min="0" id="tm-a" value="${m.sa}" style="font-size:28px;text-align:center" autofocus></label><label class="f"><span><i class="tdot" style="background:${tCol(t, m.b)}"></i>${h(tName(t, m.b))}</span><input class="in" type="number" min="0" id="tm-b" value="${m.sb}" style="font-size:28px;text-align:center"></label></div>${ko ? `<p class="sm mut">En este partido tiene que haber un ganador.</p>` : ""}`,
      [{ label: "Borrar resultado", act: "tMatchClear" }, { label: "Guardar", act: "tMatchOk", cls: "pri" }]);
  };
  A.tMatchOk = () => {
    const t = curT(), m = U.tm, a = EF.fieldVal("tm-a"), b = EF.fieldVal("tm-b"); if (a === "" || b === "") { EF.toast("Escribe los dos resultados"); return; }
    const ko = (!!m.bracket && m.bracket !== "G") || t.type === "rey" || t.type === "escalera";
    if (ko && +a === +b) { EF.toast("Tiene que haber un ganador"); return; }
    m.sa = +a; m.sb = +b; m.done = true; m._a = m.a; m._b = m.b;
    if (t.type === "escalera" && m.challenger) { const L = t.ladder, w = winnerOf(m), ia = L.indexOf(m.a), ib = L.indexOf(m.b); if (w === m.a && ia > ib) { L.splice(ia, 1); L.splice(ib, 0, m.a); } }
    resolve(t); if (t.type === "rey") reyNext(t);
    EF.save(); EF.closeSheet(); EF.rerender();
  };
  A.tMatchClear = () => { const t = curT(); if (t.type === "rey" && t.matches[t.matches.length - 1] !== U.tm) { EF.toast("En el rey de la pista solo se puede borrar el último resultado"); return; } Object.assign(U.tm, { sa: "", sb: "", done: false }); resolve(t); EF.save(); EF.closeSheet(); EF.rerender(); };
  A.tRen = d => { const t = curT(), x = t.teams.find(y => y.id === d.id); EF.ask("Nombre del equipo", "Nombre", x.name, v => { v = (v || "").trim(); if (!v) return; x.name = v; S().tnNames = [...new Set([v].concat(S().tnNames || []))].slice(0, 120); EF.save(); EF.rerender(); }); };
  A.tDel = () => EF.confirm("Borrar torneo", "Se borrarán el calendario y los resultados.", "Borrar", () => { S().tours = S().tours.filter(x => x.id !== U.tourId); EF.save(); EF.go("patio/torneos"); }, true);
  A.tSwiss = () => { const t = curT(); swissNext(t); resolve(t); EF.save(); EF.rerender(); };
  A.tChallenge = () => {
    const t = curT(), L = t.ladder;
    EF.sheet("Nuevo reto", `<p class="mut sm">Se puede retar a un equipo que esté hasta dos puestos por encima. Si gana el retador, ocupa su puesto.</p>
      <label class="f"><span>Retador</span><select class="in" id="ch-a" data-ch="chA">${L.slice(1).map(id => `<option value="${id}">${L.indexOf(id) + 1}. ${h(tName(t, id))}</option>`).join("")}</select></label>
      <label class="f"><span>Retado</span><select class="in" id="ch-b">${chOpts(t, L[1])}</select></label>`, [{ label: "Cancelar", act: "closeSheet" }, { label: "Crear reto", act: "tChOk", cls: "pri" }]);
  };
  const chOpts = (t, a) => { const L = t.ladder, i = L.indexOf(a); return L.slice(Math.max(0, i - 2), i).reverse().map(id => `<option value="${id}">${L.indexOf(id) + 1}. ${h(tName(t, id))}</option>`).join(""); };
  A.chA = (d, el) => { document.getElementById("ch-b").innerHTML = chOpts(curT(), el.value); };
  A.tChOk = () => { const t = curT(), a = EF.fieldVal("ch-a"), b = EF.fieldVal("ch-b"); if (!a || !b) return; const m = mk({ round: t.matches.length + 1, challenger: true, src: [{ t: a }, { t: b }] }); t.matches.push(m); resolve(t); EF.save(); EF.closeSheet(); EF.rerender(); setTimeout(() => A.tMatch({ id: m.id }), 50); };
  A.tToKo = () => {
    const t = curT(); const q = []; t.groups.forEach((g, gi) => table(t, g, m => m.group === gi).slice(0, 2).forEach(r => q.push(r.id)));
    const k = { id: uid(), v2: 1, name: t.name + " · eliminatoria", type: "ko", sport: t.sport, teams: t.teams.filter(x => q.includes(x.id)), matches: [], created: EF.iso() };
    koFrom(k, q.filter((_, i) => i % 2 === 0).concat(q.filter((_, i) => i % 2 === 1)).map(id => ({ t: id })), "W"); resolve(k);
    S().tours.unshift(k); EF.save(); EF.go("patio/torneo/" + k.id);
  };
  A.tZoom = d => { U.tZoom = Math.max(.5, Math.min(2, (U.tZoom || 1) + +d.d * .25)); const p = document.getElementById("tn-poster"); if (p) p.innerHTML = poster(curT(), U.tZoom); };
  A.tStyle = () => EF.sheet("Estilo del cuadro", EF.chipsHtml(SPORTS, curT().sport || "juegos", "tStyleOk"));
  A.tStyleOk = d => { curT().sport = d.v; EF.save(); EF.closeSheet(); EF.rerender(); };
  A.tFull = () => {
    const t = curT(); U.tFz = U.tFz || 1.3; EF.stage(t.name, `<div class="tn-full" id="tn-full">${poster(t, U.tFz)}</div>`, "tn-stage");
    document.getElementById("stage-tools").innerHTML = `<button class="ibtn" data-act="tFz" data-d="-1" aria-label="Reducir">−</button><button class="ibtn" data-act="tFz" data-d="1" aria-label="Ampliar">+</button><button class="ibtn" data-act="tPng" aria-label="Descargar imagen">${I("down")}</button>`;
  };
  A.tFz = d => { U.tFz = Math.max(.6, Math.min(3, (U.tFz || 1.3) + +d.d * .3)); const p = document.getElementById("tn-full"); if (p) p.innerHTML = poster(curT(), U.tFz); };
  A.tPng = async () => {
    const t = curT(); EF.toast("Preparando la imagen…");
    const svg = await posterStandalone(t), m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), W = +m[1], H = +m[2], k = Math.min(3, 2400 / W);
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
      const img = new Image(); await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
      const c = document.createElement("canvas"); c.width = Math.round(W * k); c.height = Math.round(H * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const b = await new Promise(res => c.toBlob(res, "image/png")); EF.saveBlob(b, EF.fname("Cuadro " + t.name, "png"), true);
    } catch (e) { EF.toast("No se pudo crear la imagen"); } finally { URL.revokeObjectURL(url); }
  };

  /* ================= DIBUJO ================= */
  const STY = {
    futbol: { bg: "#1E7A3C", bg2: "#23893F", acc: "#FFD23F", box: "#FFFFFF", boxT: "#14301F", line: "#FFFFFF", title: "#FFFFFF" },
    baloncesto: { bg: "#3A1E10", bg2: "#53301B", acc: "#FF8A1F", box: "#FFF5EA", boxT: "#2B160B", line: "#FFB066", title: "#FFFFFF" },
    voleibol: { bg: "#0F4C81", bg2: "#145C9A", acc: "#FFD23F", box: "#FFFFFF", boxT: "#0B2E4D", line: "#BFE3FF", title: "#FFFFFF" },
    balonmano: { bg: "#123A6B", bg2: "#1A4C88", acc: "#FF5A4E", box: "#FFFFFF", boxT: "#0E2747", line: "#9CC3F0", title: "#FFFFFF" },
    juegos: { bg: "#C98E4E", bg2: "#BC8043", acc: "#1E7A4F", box: "#FFFDF8", boxT: "#18322A", line: "#FFFFFF", title: "#18322A" },
    noche: { bg: "#0D1730", bg2: "#14224A", acc: "#F2C230", box: "#F4F7FF", boxT: "#0D1730", line: "#7FA6FF", title: "#FFFFFF" }
  };
  const cupSvg = s => `<svg viewBox="0 0 100 110" width="${s}" height="${s * 1.1}" aria-hidden="true">${cupG(50, 55, 1)}</svg>`;
  const cupG = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-24-40H24V-14C24 6 12 16 0 16S-24 6-24-14Z" fill="#F2C230" stroke="#9A6B00" stroke-width="2.5"/><path d="M-24-32C-40-32-40-6-20-4M24-32C40-32 40-6 20-4" fill="none" stroke="#F2C230" stroke-width="6"/><path d="M-6 16H6V30H-6Z" fill="#D9A520"/><path d="M-20 30H20V42H-20Z" fill="#7A4A12"/><path d="M-14 33H14V39H-14Z" fill="#F2C230"/><path d="M-12-34C-12-22-8-14 0-10" stroke="#FFF3B0" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><path d="M0-30 3-23 10-23 5-18 7-11 0-15-7-11-5-18-10-23-3-23Z" fill="#FFF3B0"/></g>`;
  function bgArt(sp, W, H, s) {
    let o = `<rect width="${W}" height="${H}" fill="${s.bg}"/>`;
    if (sp === "futbol") { for (let i = 0; i < W; i += 80) o += `<rect x="${i}" y="0" width="40" height="${H}" fill="${s.bg2}"/>`; o += `<g fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="4"><rect x="20" y="20" width="${W - 40}" height="${H - 40}"/><path d="M${W / 2} 20V${H - 20}"/><circle cx="${W / 2}" cy="${H / 2}" r="${Math.min(W, H) * .16}"/><rect x="20" y="${H / 2 - H * .22}" width="${W * .1}" height="${H * .44}"/><rect x="${W - 20 - W * .1}" y="${H / 2 - H * .22}" width="${W * .1}" height="${H * .44}"/></g>`; }
    else if (sp === "baloncesto") { const r = Math.min(W, H) * .42; o += `<circle cx="${W / 2}" cy="${H / 2 + 10}" r="${r}" fill="#C8601C" opacity=".35"/><g fill="none" stroke="#2B160B" stroke-opacity=".45" stroke-width="6"><circle cx="${W / 2}" cy="${H / 2 + 10}" r="${r}"/><path d="M${W / 2 - r} ${H / 2 + 10}H${W / 2 + r}M${W / 2} ${H / 2 + 10 - r}V${H / 2 + 10 + r}"/><path d="M${W / 2 - r * .7} ${H / 2 + 10 - r * .7}Q${W / 2 - r * .2} ${H / 2 + 10} ${W / 2 - r * .7} ${H / 2 + 10 + r * .7}M${W / 2 + r * .7} ${H / 2 + 10 - r * .7}Q${W / 2 + r * .2} ${H / 2 + 10} ${W / 2 + r * .7} ${H / 2 + 10 + r * .7}"/></g>`; }
    else if (sp === "voleibol") { o += `<path d="M0 ${H * .72}H${W}V${H}H0Z" fill="#E9C98B" opacity=".25"/>`; for (let i = 0; i < W; i += 26) o += `<path d="M${i} ${H * .1}V${H * .3}" stroke="#fff" stroke-opacity=".12"/>`; o += `<path d="M0 ${H * .1}H${W}M0 ${H * .3}H${W}" stroke="#fff" stroke-opacity=".2" stroke-width="3"/>`; }
    else if (sp === "balonmano") { o += `<g fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="4"><path d="M20 ${H / 2 - H * .3}A${H * .3} ${H * .3} 0 0 1 20 ${H / 2 + H * .3}M${W - 20} ${H / 2 - H * .3}A${H * .3} ${H * .3} 0 0 0 ${W - 20} ${H / 2 + H * .3}"/><path d="M${W / 2} 20V${H - 20}"/></g>`; }
    else if (sp === "juegos") { for (let i = 0; i < W; i += 60) o += `<rect x="${i}" y="0" width="30" height="${H}" fill="${s.bg2}"/>`; o += `<rect x="16" y="16" width="${W - 32}" height="${H - 32}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4"/>`; }
    else { for (let i = 0; i < 70; i++) { const x = (i * 137.5) % W, y = (i * 71.3) % H; o += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${1 + i % 3}" fill="#fff" opacity=".5"/>`; } o += `<path d="M${W * .2} 0L${W * .35} ${H}H${W * .05}Z" fill="#fff" opacity=".05"/><path d="M${W * .8} 0L${W * .95} ${H}H${W * .65}Z" fill="#fff" opacity=".05"/>`; }
    return o;
  }
  const BW = 150, BH = 22, GAP = 40;
  /* caja de un partido */
  function box(t, m, x, y, s, flip) {
    const row = (id, sc, win, k) => `<g transform="translate(0 ${k * BH})"><rect width="${BW}" height="${BH - 1}" rx="4" fill="${s.box}" ${win ? `stroke="${s.acc}" stroke-width="2.5"` : ""}/><rect x="${flip ? BW - 6 : 0}" width="6" height="${BH - 1}" rx="2" fill="${id ? tCol(t, id) : "#C9CDC9"}"/><text x="${flip ? BW - 12 : 12}" y="15" font-size="11.5" font-weight="${win ? 800 : 600}" fill="${id ? s.boxT : "#8A948F"}" text-anchor="${flip ? "end" : "start"}" font-family="Barlow Condensed, Arial Narrow, sans-serif">${h(clip(tName(t, id), 20))}</text>${m.done ? `<rect x="${flip ? 6 : BW - 26}" width="20" height="${BH - 1}" fill="${win ? s.acc : "#E5E7E4"}"/><text x="${flip ? 16 : BW - 16}" y="15" font-size="12" font-weight="800" text-anchor="middle" fill="${win ? EF.textOn(s.acc) : "#333"}" font-family="Barlow Condensed, Arial Narrow, sans-serif">${sc}</text>` : ""}</g>`;
    const w = winnerOf(m);
    return `<g transform="translate(${x} ${y})" ${playable(m) ? `data-act="tMatch" data-id="${m.id}" class="tn-m"` : ""}>${row(m.a, m.sa, m.done && w === m.a, 0)}${row(m.b, m.sb, m.done && w === m.b, 1)}</g>`;
  }
  const clip = (s, n) => s.length > n ? s.slice(0, n - 1) + "…" : s;
  const elbow = (x1, y1, x2, y2, s) => { const mx = (x1 + x2) / 2; return `<path d="M${x1} ${y1}H${mx}V${y2}H${x2}" fill="none" stroke="${s.line}" stroke-width="2" stroke-opacity=".85"/>`; };
  /* cuadro de un lado: devuelve posiciones de cada partido */
  function layoutSide(ms, rounds, x0, dir, top, height) {
    const pos = {}, byR = r => ms.filter(m => m.round === r);
    const r1 = byR(1), n = Math.max(1, r1.length), step = height / n;
    r1.forEach((m, i) => { pos[m.id] = { x: x0, y: top + step * i + step / 2 - BH }; });
    for (let r = 2; r <= rounds; r++) byR(r).forEach((m, i) => {
      const ys = m.src.map(s => s.w && pos[s.w] ? pos[s.w].y : null).filter(v => v != null);
      const prevR = byR(r - 1), est = prevR.length ? (pos[prevR[Math.min(prevR.length - 1, i)].id] || { y: top }).y : top;
      pos[m.id] = { x: x0 + dir * (r - 1) * (BW + GAP), y: ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : est };
    });
    return pos;
  }
  function bracketSvg(t, s, full) {
    const W_ = t.matches.filter(m => m.bracket === "W"), R = Math.max(1, ...W_.map(m => m.round)), r1 = W_.filter(m => m.round === 1);
    const two = R >= 2 && r1.length >= 2, half = r1.length / 2;
    const side = {}; r1.forEach((m, i) => side[m.id] = two && i >= half ? 1 : 0);
    W_.filter(m => m.round > 1).sort((a, b) => a.round - b.round).forEach(m => { side[m.id] = m.round === R ? 2 : side[m.src[0].w]; });
    const rowH = BH * 2 + 16, Lm = W_.filter(m => side[m.id] === 0), Rm = W_.filter(m => side[m.id] === 1);
    const colsSide = two ? R - 1 : R, height = Math.max(two ? half : r1.length, 1) * rowH;
    const top = two ? 175 : 130, padX = 30, Wd = two ? padX * 2 + colsSide * 2 * (BW + GAP) + BW + 40 : padX * 2 + R * (BW + GAP);
    let extraH = 0; const C = t.matches.filter(m => m.bracket === "C"), L = t.matches.filter(m => m.bracket === "L");
    let o = "", pos;
    if (two) {
      const pL = layoutSide(Lm, R - 1, padX, 1, top, height), xR = Wd - padX - BW, pR = layoutSide(Rm, R - 1, xR, -1, top, height);
      pos = Object.assign({}, pL, pR);
      const fin = W_.find(m => m.round === R), cx = Wd / 2 - BW / 2, cy = top + height / 2 - BH;
      pos[fin.id] = { x: cx, y: cy };
      [...Lm, ...Rm].forEach(m => { if (m.round === 1) return; const p = pos[m.id], left = side[m.id] === 0; m.src.forEach((sr, k) => { const q = pos[sr.w]; if (q) o += elbow(left ? q.x + BW : q.x, q.y + BH, left ? p.x : p.x + BW, p.y + BH * (k ? 1.5 : .5), s); }); });
      fin.src.forEach((sr, k) => { const q = pos[sr.w]; if (q) o += elbow(side[sr.w] === 0 ? q.x + BW : q.x, q.y + BH, side[sr.w] === 0 ? cx : cx + BW, cy + BH * (k ? 1.5 : .5), s); });
      o += `<text x="${Wd / 2}" y="${cy - 14}" text-anchor="middle" font-size="16" font-weight="800" fill="${s.acc}" font-family="Bangers, Barlow Condensed, sans-serif" letter-spacing="1">FINAL</text>`;
      o += cupG(Wd / 2, cy - 70, .9);
      const Fg0 = t.matches.find(m => m.bracket === "F"), wn = Fg0 ? winnerOf(Fg0) : winnerOf(fin); o += `<g transform="translate(${Wd / 2 - 85} ${cy + BH * 2 + 16})"><rect width="170" height="34" rx="8" fill="${s.acc}"/><text x="85" y="23" text-anchor="middle" font-size="16" font-weight="800" fill="${EF.textOn(s.acc)}" font-family="Barlow Condensed, Arial Narrow, sans-serif">${wn ? "🏆 " + h(clip(tName(t, wn), 18)) : "CAMPEÓN"}</text></g>`;
      const th3 = t.matches.find(m => m.bracket === "3"); if (th3) { pos[th3.id] = { x: cx, y: cy + BH * 2 + 80 }; o += `<text x="${Wd / 2}" y="${cy + BH * 2 + 72}" text-anchor="middle" font-size="12" font-weight="700" fill="${s.title}" font-family="Barlow Condensed, sans-serif">3.er y 4.º puesto</text>`; }
      const Fg = t.matches.find(m => m.bracket === "F"); if (Fg) { pos[Fg.id] = { x: cx, y: cy + BH * 2 + 150 }; o += `<text x="${Wd / 2}" y="${cy + BH * 2 + 142}" text-anchor="middle" font-size="13" font-weight="800" fill="${s.acc}" font-family="Barlow Condensed, sans-serif">GRAN FINAL</text>`; }
    } else {
      pos = layoutSide(W_, R, padX, 1, top, height);
      W_.forEach(m => { if (m.round === 1) return; const p = pos[m.id]; m.src.forEach((sr, k) => { const q = pos[sr.w]; if (q) o += elbow(q.x + BW, q.y + BH, p.x, p.y + BH * (k ? 1.5 : .5), s); }); });
      const fin = W_.find(m => m.round === R); if (fin) o += cupG(pos[fin.id].x + BW / 2, Math.max(150, pos[fin.id].y - 50), .7);
      const th3 = t.matches.find(m => m.bracket === "3"); if (th3) pos[th3.id] = { x: pos[fin.id].x, y: pos[fin.id].y + 90 };
      const Fg = t.matches.find(m => m.bracket === "F"); if (Fg) pos[Fg.id] = { x: pos[fin.id].x + BW + GAP, y: pos[fin.id].y };
    }
    /* cuadros secundarios (consolación / repesca) debajo, de izquierda a derecha */
    let H = top + height + 120;
    [["C", C, "Cuadro de consolación"], ["L", L, "Repesca (perdedores)"]].forEach(([k, ms, title]) => {
      if (!ms.length) return; const Rk = Math.max(...ms.map(m => m.round)), n1 = ms.filter(m => m.round === 1).length, hh = Math.max(n1, Math.max(...Array.from({ length: Rk }, (_, r) => ms.filter(m => m.round === r + 1).length))) * rowH;
      o += `<text x="${padX}" y="${H + 10}" font-size="20" fill="${s.title}" font-family="Bangers, Barlow Condensed, sans-serif" letter-spacing="1">${title}</text>`;
      const pk = {}, byR = r => ms.filter(m => m.round === r);
      for (let r = 1; r <= Rk; r++) { const L2 = byR(r), st = hh / Math.max(1, L2.length); L2.forEach((m, i) => { const ys = m.src.map(sr => sr.w && pk[sr.w] ? pk[sr.w].y : null).filter(v => v != null); pk[m.id] = { x: padX + (r - 1) * (BW + GAP * .6), y: ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : H + 30 + st * i + st / 2 - BH }; }); }
      ms.forEach(m => { const p = pk[m.id]; m.src.forEach((sr, kk) => { const q = sr.w && pk[sr.w]; if (q) o += elbow(q.x + BW, q.y + BH, p.x, p.y + BH * (kk ? 1.5 : .5), s); }); });
      Object.assign(pos, pk); H += hh + 70;
    });
    const Wfin = Math.max(Wd, ...Object.values(pos).map(p => p.x + BW + padX));
    t.matches.forEach(m => { if (pos[m.id] && !(m.auto && m.round === 1 && (m.a === BYE && m.b === BYE))) o += box(t, m, pos[m.id].x, pos[m.id].y, s, two && side[m.id] === 1); });
    return { W: Wfin, H: H - 40, body: o };
  }
  function tableSvg(t, s, rows, cols, title, y0) {
    const W = 640; let o = `<text x="30" y="${y0}" font-size="20" fill="${s.title}" font-family="Bangers, Barlow Condensed, sans-serif" letter-spacing="1">${h(title)}</text>`;
    const cx = [30, 330, 380, 430, 480, 540, 600];
    o += `<g font-family="Barlow Condensed, Arial Narrow, sans-serif" font-size="13" font-weight="700" fill="${s.title}" opacity=".85">${cols.map((c, i) => `<text x="${i ? cx[i] : cx[0] + 40}" y="${y0 + 26}" ${i ? 'text-anchor="middle"' : ""}>${c}</text>`).join("")}</g>`;
    rows.forEach((r, i) => { const y = y0 + 36 + i * 30; o += `<rect x="30" y="${y}" width="${W - 60}" height="26" rx="5" fill="${s.box}" ${i === 0 ? `stroke="${s.acc}" stroke-width="3"` : ""}/><text x="48" y="${y + 18}" font-size="14" font-weight="800" fill="${s.boxT}" font-family="Barlow Condensed, sans-serif">${i + 1}</text><rect x="62" y="${y + 6}" width="6" height="14" fill="${tCol(t, r.id)}"/><text x="76" y="${y + 18}" font-size="14" font-weight="700" fill="${s.boxT}" font-family="Barlow Condensed, Arial Narrow, sans-serif">${h(clip(tName(t, r.id), 30))}</text>${r.v.map((v, k) => `<text x="${cx[k + 1]}" y="${y + 18}" font-size="14" font-weight="${k === r.v.length - 1 ? 800 : 600}" text-anchor="middle" fill="${s.boxT}" font-family="Barlow Condensed, sans-serif">${v}</text>`).join("")}`; });
    return { W, H: y0 + 46 + rows.length * 30, body: o };
  }
  function ladderSvg(t, s) {
    const L = t.ladder, rows = []; let i = 0, k = 1; while (i < L.length) { rows.push(L.slice(i, i + k)); i += k; k++; }
    const W = Math.max(640, rows[rows.length - 1].length * (BW + 14) + 80); let o = "";
    rows.forEach((r, ri) => r.forEach((id, j) => { const x = W / 2 - (r.length * (BW + 14) - 14) / 2 + j * (BW + 14), y = 180 + ri * 56, n = L.indexOf(id) + 1; o += `<g transform="translate(${x} ${y})"><rect width="${BW}" height="40" rx="8" fill="${s.box}" ${n === 1 ? `stroke="${s.acc}" stroke-width="4"` : ""}/><rect width="8" height="40" rx="3" fill="${tCol(t, id)}"/><text x="18" y="26" font-size="18" font-weight="800" fill="${s.boxT}" font-family="Barlow Condensed, sans-serif">${n}</text><text x="40" y="26" font-size="15" font-weight="700" fill="${s.boxT}" font-family="Barlow Condensed, Arial Narrow, sans-serif">${h(clip(tName(t, id), 15))}</text></g>`; }));
    o = cupG(W / 2, 135, .6) + o;
    return { W, H: 200 + rows.length * 56, body: o };
  }
  function reySvg(t, s) {
    const W = 640, last = t.matches[t.matches.length - 1]; let o = "";
    o += `<g transform="translate(${W / 2} 150)"><path d="M-60-20-40-60-20-30 0-70 20-30 40-60 60-20Z" fill="${s.acc}" stroke="#7A5A00" stroke-width="3"/><rect x="-60" y="-22" width="120" height="14" rx="3" fill="${s.acc}" stroke="#7A5A00" stroke-width="3"/></g>`;
    o += `<text x="${W / 2}" y="190" text-anchor="middle" font-size="30" fill="${s.title}" font-family="Bangers, Barlow Condensed, sans-serif" letter-spacing="1">${h(tName(t, t.king))}</text><text x="${W / 2}" y="212" text-anchor="middle" font-size="14" fill="${s.title}" opacity=".85" font-family="Barlow Condensed, sans-serif">${t.streak ? `${t.streak} victoria${t.streak > 1 ? "s" : ""} seguida${t.streak > 1 ? "s" : ""}` : "en la pista"}</text>`;
    if (last && !last.done) o += `<text x="${W / 2}" y="250" text-anchor="middle" font-size="16" font-weight="700" fill="${s.acc}" font-family="Barlow Condensed, sans-serif">Ahora: ${h(tName(t, last.a))} contra ${h(tName(t, last.b))}</text>`;
    o += `<text x="30" y="292" font-size="16" fill="${s.title}" font-family="Barlow Condensed, sans-serif" font-weight="700">Cola de espera</text>`;
    (t.queue || []).forEach((id, i) => { const x = 30 + (i % 4) * 148, y = 304 + Math.floor(i / 4) * 40; o += `<g transform="translate(${x} ${y})"><rect width="140" height="32" rx="6" fill="${s.box}"/><rect width="6" height="32" fill="${tCol(t, id)}"/><text x="14" y="21" font-size="14" font-weight="700" fill="${s.boxT}" font-family="Barlow Condensed, sans-serif">${i + 1}. ${h(clip(tName(t, id), 14))}</text></g>`; });
    const st = reyStats(t), tb = tableSvg(t, s, st.map(r => ({ id: r.id, v: [r.pj, r.w, r.best] })), ["Equipo", "PJ", "Vict.", "Racha"], "Clasificación", 330 + Math.ceil((t.queue || []).length / 4) * 40 + 20);
    return { W, H: tb.H, body: o + tb.body };
  }
  function poster(t, zoom, full) {
    const P = posterParts(t);
    return `<svg class="tn-svg" viewBox="0 0 ${P.W} ${P.H}" ${full ? 'style="width:100%;height:auto"' : `width="${Math.round(P.W * zoom * .62)}" height="${Math.round(P.H * zoom * .62)}"`} xmlns="http://www.w3.org/2000/svg" font-family="Barlow Condensed, sans-serif">${P.svg}</svg>`;
  }
  function posterParts(t) {
    resolve(t);
    const sp = t.sport || "juegos", s = STY[sp] || STY.juegos;
    let part;
    if (t.matches.some(m => m.bracket === "W")) {
      part = bracketSvg(t, s);
      if (t.groups) { let y = part.H + 30, body = part.body, W = part.W; t.groups.forEach((g, gi) => { const tb = tableSvg(t, s, table(t, g, m => m.group === gi).map(r => ({ id: r.id, v: [r.pj, r.g, r.e, r.p, r.gf - r.gc, r.pts] })), ["Equipo", "PJ", "G", "E", "P", "+/−", "Pts"], `Grupo ${String.fromCharCode(65 + gi)}`, y); body += tb.body; y = tb.H + 30; W = Math.max(W, tb.W); }); part = { W, H: y, body }; }
    } else if (t.type === "escalera") part = ladderSvg(t, s);
    else if (t.type === "rey") part = reySvg(t, s);
    else { const rows = table(t, t.teams.map(x => x.id)).map(r => ({ id: r.id, v: t.type === "suizo" ? [r.pj, r.g, r.e, r.p, r.bh, r.pts] : [r.pj, r.g, r.e, r.p, r.gf - r.gc, r.pts] })); part = tableSvg(t, s, rows, t.type === "suizo" ? ["Equipo", "PJ", "G", "E", "P", "Bh", "Pts"] : ["Equipo", "PJ", "G", "E", "P", "+/−", "Pts"], "Clasificación", 120); part.body = cupG(part.W - 70, 70, .6) + part.body; }
    const W = Math.max(640, part.W), H = Math.max(360, part.H + 40);
    const head = `<text x="${W / 2}" y="54" text-anchor="middle" font-size="42" fill="${s.title}" font-family="Bangers, Barlow Condensed, sans-serif" letter-spacing="2">${h(t.name.toUpperCase())}</text><text x="${W / 2}" y="80" text-anchor="middle" font-size="15" font-weight="700" fill="${s.acc}" font-family="Barlow Condensed, sans-serif" letter-spacing="3">${h((FNAME[t.type] || "").toUpperCase())}</text>`;
    return { W, H, svg: bgArt(sp, W, H, s) + head + part.body };
  }
  /* SVG autónomo con las fuentes incrustadas (para la imagen) */
  const fontCache = {};
  const fontB64 = async f => fontCache[f] || (fontCache[f] = fetch("fonts/" + f).then(r => r.blob()).then(EF.blobToB64).catch(() => ""));
  async function posterStandalone(t) {
    const P = posterParts(t), [bang, barl] = await Promise.all([fontB64("bangers-latin-400-normal.woff2"), fontB64("barlow-condensed-latin-700-normal.woff2")]);
    const st = `<style>${bang ? `@font-face{font-family:"Bangers";src:url(data:font/woff2;base64,${bang}) format("woff2")}` : ""}${barl ? `@font-face{font-family:"Barlow Condensed";font-weight:400 900;src:url(data:font/woff2;base64,${barl}) format("woff2")}` : ""}</style>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${P.W} ${P.H}" width="${P.W}" height="${P.H}">${st}${P.svg.replace(/🏆 /g, "")}</svg>`;
  }
  EF.tourResolve = resolve; EF.tourPoster = posterParts;
})();
