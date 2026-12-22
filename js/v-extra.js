/* EFicaz · Notas de voz rápidas, calificaciones de la programación, informes para las familias y modo proyector */
(function () {
  "use strict";
  const { h, I, A, uid, iso, fmtCorto, fmtLargo, round2 } = EF;
  const S = () => EF.S, U = EF.ui;
  const fmtN = EF.fmtNota;
  const mean = L => { const v = L.filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const wmean = L => { let sw = 0, sv = 0; L.forEach(([v, w]) => { if (v != null && w > 0) { sw += w; sv += v * w; } }); return sw ? sv / sw : null; };

  /* =====================================================================
     1. NOTAS DE VOZ RÁPIDAS (botón grande en la Agenda)
     ===================================================================== */
  const MAXREC = 5 * 60 * 1000;
  const mmss = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  EF.voiceFab = () => `<button class="vfab" data-act="vRec" aria-label="Grabar nota de voz">${I("mic")}<span>Grabar nota</span></button>`;
  A.vRec = () => {
    if (!navigator.mediaDevices || !window.MediaRecorder) { EF.toast("Este dispositivo no permite grabar"); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      const chunks = [], r = new MediaRecorder(stream), t0 = Date.now();
      const V = U.vrec = { r, stream, t0, discard: false, timer: null };
      r.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      r.onstop = async () => {
        clearInterval(V.timer); stream.getTracks().forEach(t => t.stop()); EF.vibrate && EF.vibrate(30);
        U.vrec = null;
        if (V.discard || !chunks.length) { EF.closeSheet(); EF.toast("Grabación descartada"); return; }
        const blob = new Blob(chunks, { type: r.mimeType || "audio/webm" }), now = new Date();
        const n = { id: uid(), text: "", at: now.toISOString(), day: iso(now), pin: false, done: false, color: "#E9F2FF", audio: true, dur: Date.now() - t0 };
        try { await EF.idb.put(n.id, blob); } catch (e) { EF.toast("No se pudo guardar el audio"); return; }
        S().notes.push(n); EF.save();
        U.vNote = n.id;
        EF.sheet("Nota de voz guardada", `<p class="mut sm">Está en Agenda › Notas. Si quieres, añade de qué trata para encontrarla luego.</p>
          <div class="row" style="margin:6px 0 12px"><button class="btn" data-act="notePlay" data-id="${n.id}">${I("play")}Escuchar (${mmss(n.dur)})</button></div>
          <label class="f"><span>Texto (opcional)</span><input class="in" id="vn-t" placeholder="Ej.: Llamar a la familia de Hugo"></label>
          <label class="check"><input type="checkbox" id="vn-pin"> Fijar en la agenda de hoy</label>`,
          [{ label: "Borrar", act: "vDel" }, { label: "Listo", act: "vOk", cls: "pri" }]);
        if (EF.rerender) EF.rerender();
      };
      r.start(1000);
      EF.sheet("Grabando…", `<div class="vrec"><div class="vrec-dot"></div><div class="vrec-t" id="vr-t">0:00</div><p class="mut sm">Máximo 5 minutos. Se guarda en Agenda › Notas.</p></div>`,
        [{ label: "Descartar", act: "vDiscard" }, { label: "Parar y guardar", act: "vStop", cls: "pri" }], { onClose: () => { if (U.vrec && U.vrec.r.state === "recording") U.vrec.r.stop(); } });
      V.timer = setInterval(() => { const el = document.getElementById("vr-t"); if (el) el.textContent = mmss(Date.now() - t0); if (Date.now() - t0 > MAXREC && r.state === "recording") r.stop(); }, 250);
    }).catch(() => EF.toast("Sin permiso de micrófono. Actívalo en los ajustes del móvil."));
  };
  A.vStop = () => { if (U.vrec && U.vrec.r.state === "recording") U.vrec.r.stop(); };
  A.vDiscard = () => { if (U.vrec) { U.vrec.discard = true; if (U.vrec.r.state === "recording") U.vrec.r.stop(); } else EF.closeSheet(); };
  A.vOk = () => { const n = S().notes.find(x => x.id === U.vNote); if (n) { n.text = EF.fieldVal("vn-t").trim(); n.pin = !!EF.fieldVal("vn-pin"); EF.save(); } EF.closeSheet(); EF.toast("Nota de voz guardada"); EF.rerender(); };
  A.vDel = () => { const id = U.vNote; EF.closeSheet(); EF.dropUndo("notes", id, "Nota borrada"); };
  A.notePlay = async d => {
    try {
      if (U.player) { U.player.pause(); URL.revokeObjectURL(U.player.src); U.player = null; }
      const b = await EF.idb.get(d.id); if (!b || !b.size) { EF.toast("Audio no encontrado"); return; }
      const a = new Audio(URL.createObjectURL(b)); U.player = a; a.onended = () => { URL.revokeObjectURL(a.src); if (U.player === a) U.player = null; };
      await a.play();
    } catch (e) { EF.toast("No se pudo reproducir el audio"); }
  };
  EF.voiceLabel = n => n.text || `Nota de voz${n.dur ? " (" + mmss(n.dur) + ")" : ""}`;

  /* =====================================================================
     2. CALIFICACIONES DE LA PROGRAMACIÓN
     ===================================================================== */
  /* evaluaciones de una SdA en una clase: las marcadas con la SdA o las que usan su instrumento */
  const evalsOf = (a, cid) => S().evals.filter(e => e.classId === cid && (e.sdaId === a.id || (a.instId && e.instId === a.instId && !e.sdaId)));
  const sdaGrade = (a, cid, sid) => mean(evalsOf(a, cid).map(e => EF.gradeOf(e, sid)));
  /* notas por criterio a partir de un conjunto de evaluaciones */
  function critFrom(evs, sid) {
    const acc = {};
    evs.forEach(e => { const i = EF.inst(e.instId); if (!i) return; const sc = (e.scores || {})[sid] || {}; i.rows.forEach(r => { if (!r.crit) return; const g = EF.rowGrade(e, i, r, sid); if (g == null) return; const x = acc[r.crit] = acc[r.crit] || { s: 0, w: 0 }; x.s += g * (+r.w || 1); x.w += +r.w || 1; }); });
    const out = {}; Object.keys(acc).forEach(k => out[k] = acc[k].s / acc[k].w); return out;
  }
  EF.progGrades = (p, cid) => {
    const sch = EF.pdSchedule(p), y = p.y || EF.pdYear(), c = EF.cls(cid); if (!c) return null;
    const units = sch.units.map(r => ({ a: r.a, tri: r.ini ? EF.pdTrimOf(r.ini, y) : 3, peso: EF.pdPesoOf(p, r, sch), n: evalsOf(r.a, cid).length }));
    const rows = EF.sortStu(c).map(s => {
      const g = units.map(u => sdaGrade(u.a, cid, s.id));
      const tri = [1, 2, 3].map(t => {
        if (p.calif === "sda") return wmean(units.map((u, i) => u.tri === t ? [g[i], u.peso] : [null, 0]));
        const cg = critFrom(units.filter(u => u.tri === t).flatMap(u => evalsOf(u.a, cid)), s.id); return mean(Object.values(cg));
      });
      const fin = p.calif === "sda" ? wmean(units.map((u, i) => [g[i], u.peso])) : mean(Object.values(critFrom(units.flatMap(u => evalsOf(u.a, cid)), s.id)));
      return { s, g, tri, fin };
    });
    return { units, rows, c };
  };
  const gcell = g => `<td class="gc" style="${g == null ? "" : `color:${EF.qual(g) === "IN" ? "var(--rojo)" : "var(--tinta)"}`}">${fmtN(g)}${g == null ? "" : `<small>${EF.qual(g)}</small>`}</td>`;
  EF.progGradesView = (p, sch) => {
    if (!p.classIds.length) return `<div class="panel">${EF.empty("evaluar", "Elige al menos una clase en «Resumen» para ver sus calificaciones.")}</div>`;
    const cid = p.classIds.includes(U.pgCls) ? U.pgCls : p.classIds[0]; U.pgCls = cid;
    const G = EF.progGrades(p, cid); if (!G) return "";
    const tris = [1, 2, 3].filter(t => G.units.some(u => u.tri === t));
    const evals = G.units.reduce((s, u) => s + u.n, 0);
    return `<div class="panel"><div class="grid2"><label class="f"><span>Clase</span><select class="in" data-ch="pgCls">${p.classIds.map(id => `<option value="${id}" ${id === cid ? "selected" : ""}>${h((EF.cls(id) || {}).name || "")}</option>`).join("")}</select></label>
      <div class="sm mut" style="align-self:end">${p.calif === "sda" ? "Nota por SdA según sus pesos." : "Nota por criterios: media de los criterios evaluados."}</div></div>
      <p class="sm mut">Cada SdA toma las evaluaciones de esta clase hechas con su rúbrica o en las que elegiste esa SdA. Las notas se actualizan solas al evaluar.</p>
      <div class="row"><button class="btn pri" data-act="pgXls" ${evals ? "" : "disabled"}>${I("down")}Descargar Excel</button></div></div>
      <div class="panel"><div class="head"><h3>Evaluar cada SdA</h3></div><ul class="list">${G.units.map((u, i) => `<li><span class="ux" style="--uc:${["#2457A6", "#1E7A4F", "#C23B2E", "#B8860B", "#6E4AA8", "#0E8C7F", "#D9579A", "#E8792B", "#5B6B80", "#8A6410"][i % 10]}">${i + 1}</span><div class="grow"><div class="t">${h(u.a.title)}</div><div class="s">${u.tri}.er trimestre · ${u.n ? `${u.n} evaluación${u.n > 1 ? "es" : ""}` : "sin evaluar"}${p.calif === "sda" ? ` · peso ${fmtN(u.peso)} %` : ""}</div></div><button class="btn sm" data-act="pgEval" data-s="${u.a.id}">${I("evaluar")}Evaluar</button></li>`.replace("2.er", "2.º")).join("")}</ul></div>
      ${evals ? `<div class="panel tbl-wrap"><table class="tbl pg-t"><thead><tr><th>Alumno</th>${G.units.map((u, i) => `<th title="${h(u.a.title)}">SdA ${i + 1}</th>`).join("")}${tris.map(t => `<th class="tri">${t}.º T</th>`).join("")}<th class="tri">Final</th></tr></thead><tbody>
        ${G.rows.map(r => `<tr><td>${h(r.s.name)}</td>${r.g.map(gcell).join("")}${tris.map(t => gcell(r.tri[t - 1]).replace('class="gc"', 'class="gc tri"')).join("")}${gcell(r.fin).replace('class="gc"', 'class="gc tri"')}</tr>`).join("")}</tbody></table></div>`
        : `<div class="panel">${EF.empty("evaluar", "Todavía no hay evaluaciones de estas SdAs. Pulsa «Evaluar» en una SdA para empezar.")}</div>`}`;
  };
  A.pgCls = (d, el) => { U.pgCls = el.value; EF.rerender(); };
  A.pgEval = d => { const a = EF.sda(d.s); U.classId = U.pgCls; A.evNewFor({ id: a.instId || "", sda: a.id }); };
  A.pgXls = async () => {
    const p = S().progs.find(x => x.id === U.progId), G = EF.progGrades(p, U.pgCls); if (!G) return;
    await EF.loadScript("vendor/exceljs.min.js");
    const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Calificaciones");
    const tris = [1, 2, 3].filter(t => G.units.some(u => u.tri === t));
    ws.addRow([`${p.title} · ${G.c.name}`]).font = { bold: true, size: 14 };
    ws.addRow([p.calif === "sda" ? "Nota por SdA según sus pesos" : "Nota por criterios de evaluación"]);
    ws.addRow([]);
    const head = ws.addRow(["Alumno"].concat(G.units.map((u, i) => `SdA ${i + 1}. ${u.a.title}`), tris.map(t => `${t}.º trimestre`), ["Final", "Calificación"]));
    head.font = { bold: true, color: { argb: "FFFFFFFF" } }; head.eachCell(c => { c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1E7A4F" } }; c.alignment = { wrapText: true, vertical: "middle" }; });
    head.height = 48;
    G.rows.forEach(r => { const row = ws.addRow([r.s.name].concat(r.g.map(x => x == null ? null : round2(x)), tris.map(t => r.tri[t - 1] == null ? null : round2(r.tri[t - 1])), [r.fin == null ? null : round2(r.fin), r.fin == null ? "" : EF.QUAL[EF.qual(r.fin)]])); row.eachCell((c, k) => { if (k > 1 && typeof c.value === "number") { c.numFmt = "0.00"; if (c.value < 5) c.font = { color: { argb: "FFC23B2E" } }; } });
      /* si cambias la nota final a mano en Excel, la calificación se actualiza sola */
      const nF = G.units.length + tris.length + 2, cF = row.getCell(nF), cQ = row.getCell(nF + 1), a = cF.address; cQ.value = { formula: `IF(${a}="","",IF(${a}<5,"Insuficiente",IF(${a}<6,"Suficiente",IF(${a}<7,"Bien",IF(${a}<9,"Notable","Sobresaliente")))))`, result: r.fin == null ? "" : EF.QUAL[EF.qual(r.fin)] }; });
    ws.getColumn(1).width = 28; for (let k = 2; k <= G.units.length + tris.length + 3; k++) ws.getColumn(k).width = 14;
    ws.views = [{ state: "frozen", xSplit: 1, ySplit: 4 }];
    const buf = await wb.xlsx.writeBuffer();
    EF.saveBlob(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), EF.fname("Calificaciones " + p.title + " " + G.c.name, "xlsx"));
  };

  /* =====================================================================
     3. INFORME PARA LAS FAMILIAS
     ===================================================================== */
  const ATTN = { F: "Faltas", J: "Faltas justificadas", R: "Retrasos", S: "Sin ropa deportiva", L: "Lesión / no practica" };
  function periodRange(k) {
    const y = EF.pdYear(), T = EF.pdTri(y);
    if (k === "curso") return [T.t1[0], T.t3[1], "Curso " + y + "/" + (y + 1)];
    const i = +k.slice(1); return [T["t" + i][0], T["t" + i][1], ["1.er", "2.º", "3.er"][i - 1] + " trimestre"];
  }
  const curTri = () => { const y = EF.pdYear(), T = EF.pdTri(y), d = iso(); return d <= T.t1[1] ? "t1" : d <= T.t2[1] ? "t2" : "t3"; };
  function reportData(c, s, per) {
    const [ini, fin, perName] = periodRange(per);
    const att = S().att[c.id] || {}; const cnt = {}; let days = 0;
    Object.entries(att).forEach(([d, reg]) => { if (d < ini || d > fin) return; days++; const v = reg[s.id]; if (v) cnt[v] = (cnt[v] || 0) + 1; });
    const absent = (cnt.F || 0) + (cnt.J || 0), pct = days ? Math.round((days - absent) / days * 100) : null;
    const tests = S().tests.map(t => { const L = S().testRes.filter(r => r.testId === t.id && r.stuId === s.id && r.date <= fin).sort((a, b) => a.date.localeCompare(b.date)); if (!L.length || L[L.length - 1].date < ini) return null; return { t, L }; }).filter(Boolean);
    const obs = S().obs.filter(o => o.classId === c.id && (o.stuId === s.id) && EF.obsDay(o) >= ini && EF.obsDay(o) <= fin);
    const posC = {}, negC = {}; obs.forEach(o => { if (o.val > 0) posC[o.cat] = (posC[o.cat] || 0) + 1; if (o.val < 0) negC[o.cat] = (negC[o.cat] || 0) + 1; });
    /* calificaciones: programación de la clase si existe; si no, notas por criterio */
    let grades = null;
    const p = (S().progs || []).find(x => x.classIds.includes(c.id));
    if (p) {
      const G = EF.progGrades(p, c.id), r = G && G.rows.find(x => x.s.id === s.id);
      if (r) { const tri = per === "curso" ? null : +per.slice(1); const L = G.units.map((u, i) => ({ name: u.a.title, g: r.g[i], tri: u.tri })).filter(x => x.g != null && (!tri || x.tri === tri)); const fg = tri ? r.tri[tri - 1] : r.fin; if (L.length || fg != null) grades = { rows: L, fin: fg, how: "Situaciones de aprendizaje", basis: p.calif === "sda" ? "las situaciones de aprendizaje y sus pesos" : "los criterios de evaluación trabajados en las situaciones de aprendizaje" }; }
    }
    if (!grades) {
      const evs = S().evals.filter(e => e.classId === c.id && e.date >= ini && e.date <= fin), cg = critFrom(evs, s.id), ks = Object.keys(cg).sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
      if (ks.length) grades = { rows: ks.map(k => ({ name: `${k} · ${EF_CURR.BRIEF[k] || ""}`, g: cg[k] })), fin: mean(ks.map(k => cg[k])), how: "Criterios de evaluación", basis: "los criterios de evaluación" };
    }
    return { ini, fin, perName, days, cnt, pct, tests, obs, posC, negC, grades };
  }
  function autoComment(s, D) {
    const n = EF.nomPila(s.name), out = [];
    const pos = Object.entries(D.posC).sort((a, b) => b[1] - a[1]).map(x => x[0].toLowerCase());
    const neg = Object.entries(D.negC).sort((a, b) => b[1] - a[1]).map(x => x[0].toLowerCase());
    if (D.grades && D.grades.fin != null) { const q = EF.qual(D.grades.fin); out.push({ SB: `${n} ha tenido un trimestre excelente en Educación Física.`, NT: `${n} ha trabajado muy bien en Educación Física.`, BI: `${n} ha tenido una buena evolución en Educación Física.`, SU: `${n} ha alcanzado los aprendizajes básicos de Educación Física.`, IN: `${n} todavía no ha alcanzado los aprendizajes previstos en Educación Física y necesita más apoyo.` }[q].replace("un trimestre", D.perName.includes("Curso") ? "un curso" : "un trimestre")); }
    else out.push(`${n} ha participado en las sesiones de Educación Física de este periodo.`);
    if (pos.length) out.push(`Destaca por ${pos.slice(0, 2).join(" y ")}.`);
    if (neg.length) out.push(`Como aspecto a mejorar, le animamos a cuidar ${neg[0] === "no respeta normas" ? "el respeto de las normas" : neg[0] === "conflicto" ? "la resolución pacífica de los conflictos" : neg[0] === "no participa" ? "su participación activa" : neg[0] === "mal uso del material" ? "el cuidado del material" : neg[0]}.`);
    if ((D.cnt.S || 0) >= 2) out.push(`Recordad que es importante traer ropa y calzado deportivo todos los días de Educación Física.`);
    const up = D.tests.filter(x => x.L.length > 1 && (x.t.higher ? x.L[x.L.length - 1].val > x.L[x.L.length - 2].val : x.L[x.L.length - 1].val < x.L[x.L.length - 2].val)).map(x => x.t.name);
    if (up.length) out.push(`Ha mejorado sus resultados en ${up.slice(0, 2).join(" y ")}.`);
    out.push(`Os animamos a seguir fomentando la actividad física y los hábitos saludables en casa.`);
    return out.join(" ");
  }
  const RPT_CSS = `.rp{font-family:Barlow,Arial,sans-serif;color:#18322A;font-size:10.5pt;line-height:1.45}
    .rp-page{width:210mm;min-height:297mm;padding:14mm 16mm;box-sizing:border-box;background:#fff;position:relative;break-after:page;page-break-after:always}
    .rp-page:last-child{break-after:auto;page-break-after:auto}
    .rp-h{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:10px;background:linear-gradient(90deg,#BC8043,#D49B5B);color:#fff;margin-bottom:12px}
    .rp-h img{width:54px;height:54px;border-radius:12px}
    .rp-h h1{font-family:'Barlow Condensed',Arial Narrow,sans-serif;font-size:22pt;margin:0;line-height:1}
    .rp-h p{margin:2px 0 0;font-size:10pt;opacity:.95}
    .rp-id{display:grid;grid-template-columns:1fr 1fr;gap:2px 16px;font-size:10pt;margin-bottom:10px;padding:8px 12px;border:1px solid #DCD3C2;border-radius:8px}
    .rp-id b{color:#1E7A4F}
    .rp h2{font-family:'Barlow Condensed',Arial Narrow,sans-serif;font-size:14pt;color:#1E7A4F;border-bottom:2px solid #C98E4E;margin:12px 0 6px;padding-bottom:2px}
    .rp table{width:100%;border-collapse:collapse;font-size:10pt}
    .rp td,.rp th{padding:4px 6px;border-bottom:1px solid #E4DED2;text-align:left}
    .rp th{background:#F4EEE3}
    .rp .q{font-weight:700}
    .rp-big{display:flex;gap:10px;align-items:center;margin:6px 0}
    .rp-badge{font-family:'Barlow Condensed',sans-serif;font-size:26pt;font-weight:800;color:#fff;background:#1E7A4F;border-radius:10px;padding:2px 14px}
    .rp-kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
    .rp-kpi div{border:1px solid #E4DED2;border-radius:8px;padding:6px 8px;text-align:center}
    .rp-kpi b{display:block;font-size:16pt;font-family:'Barlow Condensed',sans-serif}
    .rp-com{border:1px solid #DCD3C2;border-radius:8px;padding:8px 12px;background:#FFFCF6;white-space:pre-line}
    .rp-sign{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:24px;font-size:9.5pt;color:#555}
    .rp-sign div{border-top:1px solid #999;padding-top:4px}
    .rp small{color:#6B7A73}
    .rp .up{color:#1E7A4F;font-weight:700}.rp .down{color:#C23B2E;font-weight:700}`;
  function reportPage(c, s, D, comment, inc) {
    const st = S().settings;
    const spark = L => { if (L.length < 2) return ""; const vs = L.map(x => +x.val), mn = Math.min(...vs), mx = Math.max(...vs), W = 90, H = 22; return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><polyline fill="none" stroke="#1E7A4F" stroke-width="2" points="${vs.map((v, i) => `${(i / (vs.length - 1) * (W - 4) + 2).toFixed(1)},${(H - 3 - (mx === mn ? .5 : (v - mn) / (mx - mn)) * (H - 6)).toFixed(1)}`).join(" ")}"/></svg>`; };
    return `<section class="rp-page"><div class="rp-h"><img src="img/icono-160.png" alt=""><div><h1>Informe de Educación Física</h1><p>${h(D.perName)}${st.centro ? " · " + h(st.centro) : ""}</p></div></div>
      <div class="rp-id"><span><b>Alumno/a:</b> ${h(s.name)}</span><span><b>Clase:</b> ${h(c.name)} (${EF.cursoTxt(c.curso, true)})</span><span><b>Periodo:</b> ${fmtCorto(D.ini)} – ${fmtCorto(D.fin)}</span><span><b>Docente:</b> ${h(st.nombre || "")}</span></div>
      ${inc.notas ? `<h2>Calificación</h2>${D.grades ? `${D.grades.fin != null ? `<div class="rp-big"><span class="rp-badge" style="background:${EF.qual(D.grades.fin) === "IN" ? "#C23B2E" : "#1E7A4F"}">${fmtN(D.grades.fin)}</span><div><b style="font-size:13pt">${EF.QUAL[EF.qual(D.grades.fin)]}</b><br><small>Calculada a partir de ${h(D.grades.basis)}</small></div></div>` : ""}
        ${D.grades.rows.length ? `<table><thead><tr><th>${h(D.grades.how)}</th><th style="width:70px">Nota</th><th style="width:110px">Calificación</th></tr></thead><tbody>${D.grades.rows.map(r => `<tr><td>${h(r.name)}</td><td>${fmtN(r.g)}</td><td class="q">${EF.QUAL[EF.qual(r.g)]}</td></tr>`).join("")}</tbody></table>` : ""}` : `<p><small>Aún no hay evaluaciones en este periodo.</small></p>`}` : ""}
      ${inc.asis ? `<h2>Asistencia y participación</h2><div class="rp-kpi"><div><b>${D.pct == null ? "—" : D.pct + " %"}</b><small>asistencia (${D.days} días con lista)</small></div><div><b>${(D.cnt.F || 0) + (D.cnt.J || 0)}</b><small>faltas (${D.cnt.J || 0} justificadas)</small></div><div><b>${D.cnt.S || 0}</b><small>días sin ropa deportiva</small></div></div>
        ${(D.cnt.R || D.cnt.L) ? `<p style="margin-top:6px"><small>${D.cnt.R ? `Retrasos: ${D.cnt.R}. ` : ""}${D.cnt.L ? `Días sin practicar por lesión o molestia: ${D.cnt.L}.` : ""}</small></p>` : ""}
        ${(Object.keys(D.posC).length || Object.keys(D.negC).length) ? `<table style="margin-top:8px"><tbody>${Object.keys(D.posC).length ? `<tr><td style="width:30%"><b>Aspectos positivos</b></td><td>${Object.entries(D.posC).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${h(k)} (${n})`).join(" · ")}</td></tr>` : ""}${Object.keys(D.negC).length ? `<tr><td><b>A mejorar</b></td><td>${Object.entries(D.negC).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${h(k)} (${n})`).join(" · ")}</td></tr>` : ""}</tbody></table>` : ""}` : ""}
      ${inc.pruebas && D.tests.length ? `<h2>Condición física</h2><table><thead><tr><th>Prueba</th><th>Último</th><th>Anterior</th><th>Evolución</th><th></th></tr></thead><tbody>${D.tests.map(x => { const a = x.L[x.L.length - 1], b = x.L[x.L.length - 2]; const d = b ? a.val - b.val : null, good = d == null ? null : (x.t.higher ? d > 0 : d < 0); return `<tr><td>${h(x.t.name)}</td><td><b>${String(a.val).replace(".", ",")} ${h(x.t.unit)}</b></td><td>${b ? String(b.val).replace(".", ",") + " " + h(x.t.unit) : "—"}</td><td class="${good == null || d === 0 ? "" : good ? "up" : "down"}">${d == null ? "Primera toma" : d === 0 ? "Igual" : good ? "Mejora" : "Empeora"}</td><td>${spark(x.L)}</td></tr>`; }).join("")}</tbody></table><p><small>Cada alumno se compara consigo mismo, no con el resto de la clase.</small></p>` : ""}
      ${inc.com && comment ? `<h2>Comentario del docente</h2><div class="rp-com">${h(comment)}</div>` : ""}
      <div class="rp-sign"><div>Firma del docente</div><div>Recibí (familia)</div></div></section>`;
  }
  A.rpOpen = d => {
    const c = EF.cls(d.c || U.classId), s = d.s ? EF.stu(c, d.s) : null;
    U.rp = { c: c.id, s: s ? s.id : "", per: U.rpPer || curTri() };
    rpSheet();
  };
  function rpSheet() {
    const R = U.rp, c = EF.cls(R.c), s = R.s ? EF.stu(c, R.s) : null;
    const D = s ? reportData(c, s, R.per) : null;
    EF.sheet(s ? "Informe de " + EF.nomPila(s.name) : "Informes de " + c.name, `<label class="f"><span>Periodo</span></label>${EF.chipsHtml([["t1", "1.er trimestre"], ["t2", "2.º trimestre"], ["t3", "3.er trimestre"], ["curso", "Curso"]], R.per, "rpPer")}
      <label class="f" style="margin-top:12px"><span>Incluir</span></label>
      <label class="check"><input type="checkbox" id="rp-notas" checked> Calificación</label><label class="check"><input type="checkbox" id="rp-asis" checked> Asistencia y registro diario</label><label class="check"><input type="checkbox" id="rp-pruebas" checked> Pruebas físicas</label><label class="check"><input type="checkbox" id="rp-com" checked> Comentario del docente</label>
      ${s ? `<label class="f" style="margin-top:10px"><span>Comentario (se propone a partir de sus datos; cámbialo si quieres)</span><textarea class="in" id="rp-c" rows="6">${h((S().reports || {})[s.id + "|" + R.per] || autoComment(s, D))}</textarea></label>`
        : `<p class="sm mut" style="margin-top:8px">Se genera un informe por alumno, en páginas separadas, con un comentario automático a partir de sus datos. Para cambiar el comentario de alguien, abre su ficha y genera su informe: el texto que guardes allí se usa también aquí.</p>`}`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: s ? "Crear PDF" : `Crear PDF (${c.students.length})`, act: "rpGo", cls: "pri" }]);
  }
  /* el comentario solo se guarda si lo has cambiado: así el automático sigue al día */
  const rpKeep = () => { const t = document.getElementById("rp-c"), R = U.rp; if (!t || !R.s) return; S().reports = S().reports || {}; const c = EF.cls(R.c), s = EF.stu(c, R.s), k = R.s + "|" + R.per; if (!t.value.trim() || t.value === autoComment(s, reportData(c, s, R.per))) delete S().reports[k]; else S().reports[k] = t.value; EF.save(); };
  A.rpPer = d => { rpKeep(); U.rp.per = U.rpPer = d.v; rpSheet(); };
  A.rpGo = () => {
    const R = U.rp, c = EF.cls(R.c), inc = { notas: EF.fieldVal("rp-notas"), asis: EF.fieldVal("rp-asis"), pruebas: EF.fieldVal("rp-pruebas"), com: EF.fieldVal("rp-com") };
    S().reports = S().reports || {};
    const studs = R.s ? [EF.stu(c, R.s)] : EF.sortStu(c);
    rpKeep();
    const pages = studs.map(s => { const D = reportData(c, s, R.per); const com = S().reports[s.id + "|" + R.per] || autoComment(s, D); return reportPage(c, s, D, com, inc); }).join("");
    EF.closeSheet();
    EF.printDoc(RPT_CSS + `@page{size:A4;margin:0}`, `<div class="rp">${pages}</div>`, R.s ? "Informe " + EF.stu(c, R.s).name : "Informes " + c.name);
  };

  /* =====================================================================
     4. MODO PROYECTOR
     ===================================================================== */
  /* sesión de hoy (la próxima o la que está en curso) */
  function todaySessions() {
    const d = iso(), w = EF.dow(d), st = S().settings; if (w > 5) return [];
    return st.slots.filter(sl => !sl.recreo).map(sl => { const k = EF.sesKey(d, sl.id), s = S().sessions[k] || {}; const cid = s.classId !== undefined ? s.classId : (st.horario[w] || {})[sl.id]; return { key: k, sl, s, cid }; }).filter(x => x.cid || (x.s.games && x.s.games.length));
  }
  A.pjPick = () => {
    const L = todaySessions();
    if (!L.length) { EF.sheet("Modo proyector", `<p>Hoy no hay sesiones en tu agenda. Puedes proyectar una sesión generada en Juegos › Generar sesión o abrir cualquier sesión de la agenda y pulsar «Proyectar».</p>`, [{ label: "Cerrar", act: "closeSheet" }, { label: "Ir a Generar sesión", act: "go", to: "juegos/sesion", cls: "pri" }]); return; }
    EF.sheet("¿Qué sesión proyectas?", `<ul class="list">${L.map(x => `<li class="tap" data-act="pjStart" data-k="${x.key}"><div class="grow"><div class="t">${h(x.sl.start)} · ${h((EF.cls(x.cid) || {}).name || "Sin clase")}</div><div class="s">${h(x.s.title || "Sin título")} · ${(x.s.games || []).length} juegos</div></div>${I("right")}</li>`).join("")}</ul>`);
  };
  A.pjStart = d => { const s = S().sessions[d.k] || {}; const [day, slot] = EF.sesSplit(d.k); const w = EF.dow(day); const cid = s.classId !== undefined ? s.classId : (S().settings.horario[w] || {})[slot]; EF.projector({ title: s.title, games: s.games || [], classId: cid, sdaId: s.sdaId, sdaN: s.sdaN, day }); };
  /* abre el proyector con { title, games:[ids], classId, sdaId, sdaN, day } */
  EF.projector = cfg => {
    const games = (cfg.games || []).map(id => EF.gameOrRest(id)).filter(Boolean);
    if (!games.some(g => !g.rest)) { EF.toast("Esta sesión no tiene juegos. Añade alguno antes de proyectar."); return; }
    EF.closeSheet(); EF.closeStage(true); document.body.style.overflow = "hidden";
    const a = cfg.sdaId && EF.sda(cfg.sdaId), p = a && (S().progs || []).find(x => x.units.some(u => u.sdaId === a.id));
    const th = p ? EF.pdThemeOf(p) : EF.pdTheme("ef"), w = EF.pdWords(th);
    U.pj = { cfg, games, i: 0, left: Math.round(games[0].dur * 60), run: false, t: null, th, p, a, w };
    const v = document.createElement("div"); v.id = "stage"; v.className = "pj" + (th.dark ? " dk" : "");
    const lum = c => { const n = parseInt(c.slice(1), 16); return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; };
    const bright = [th.pal.acc2, th.pal.acc3, th.pal.acc, "#FFD27A"].find(c => c && lum(c) > .55) || "#FFD27A";
    v.style.setProperty("--pa", th.pal.acc); v.style.setProperty("--pa2", bright); v.style.setProperty("--pf", th.font + ",'Barlow Condensed',sans-serif");
    v.innerHTML = `<div class="pj-bg">${EF.pdCover(th, (p || {}).id || "pj", 1600, 900)}</div><div class="pj-shade"></div><div class="pj-in" id="pj-in"></div>`;
    document.getElementById("layer").appendChild(v);
    const N = EF.native(); if (N && N.projector) N.projector(true); else { EF.keepAwake && EF.keepAwake(true); try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape").catch(() => { })).catch(() => { }); } catch (e) { } }
    EF.ui.stageStop = pjStop;
    pjDraw();
  };
  function pjStop() {
    const P = U.pj; if (P) clearInterval(P.t); U.pj = null;
    const N = EF.native(); if (N && N.projector) N.projector(false); else { try { document.fullscreenElement && document.exitFullscreen(); } catch (e) { } }
  }
  function pjDraw() {
    const P = U.pj, el = document.getElementById("pj-in"); if (!P || !el) return;
    const g = P.games[P.i], c = EF.cls(P.cfg.classId);
    const nextReal = P.games.slice(P.i + 1).find(x => !x.rest), nGames = P.games.filter(x => !x.rest).length, nThis = P.games.slice(0, P.i + 1).filter(x => !x.rest).length;
    document.getElementById("stage").classList.toggle("rest", !!g.rest);
    const reto = P.a ? `${P.w.mision.replace(/^./, x => x.toUpperCase())}${P.cfg.sdaN ? " " + P.cfg.sdaN : ""} · ${h(P.a.title)}` : "Reto del día";
    const mat = (g.mat || "").split(/[,;]/).map(x => x.trim()).filter(Boolean);
    const card = g.rest ? `<div class="pj-game pj-rest"><div class="pj-step">Descanso · ${EF.restLabel(g.dur)}</div><h2>☕ Descanso</h2>
        <div class="pj-rest-tips"><span>💧 Bebe agua</span><span>🫁 Respira despacio</span><span>🤝 Prepárate para el siguiente juego</span></div>
        ${nextReal ? `<div class="pj-rest-next"><small>Después del descanso</small><b>${h(nextReal.name)}</b></div>` : ""}</div>`
      : `<div class="pj-game"><div class="pj-step">Juego ${nThis} de ${nGames} · ${h(g.cat)}</div><h2>${h(g.name)}</h2>
        <div class="pj-body"><div class="pj-dia">${EF.gameDiagram(g)}</div><p class="pj-desc">${h(g.desc)}</p></div>
        ${mat.length ? `<div class="pj-mat">${mat.map(m => `<span>${h(m)}</span>`).join("")}</div>` : ""}</div>`;
    el.innerHTML = `<div class="pj-top"><div><div class="pj-kick">${reto}</div><h1>${h(P.cfg.title || g.name)}</h1>${P.p && P.p.hilo ? `<p>${h(P.p.hilo)}</p>` : ""}</div><div class="pj-meta">${c ? h(c.name) : ""}<br>${fmtLargo(P.cfg.day || iso())}</div></div>
      <div class="pj-main">${card}
      <div class="pj-side"><div class="pj-clock ${P.left <= 10 && P.run ? "warn" : ""}" id="pj-clock">${pjFmt(P.left)}</div>
        <div class="pj-ctl"><button data-act="pjTime" data-d="-60" aria-label="Quitar un minuto">−1′</button><button class="big" data-act="pjToggle" aria-label="${P.run ? "Pausar" : "Empezar"}">${I(P.run ? "pause" : "play")}</button><button data-act="pjTime" data-d="60" aria-label="Añadir un minuto">+1′</button></div>
        <ol class="pj-list" id="pj-list">${P.games.map((x, i) => `<li class="${i === P.i ? "on" : i < P.i ? "done" : ""}${x.rest ? " r" : ""}" data-act="pjJump" data-i="${i}"><span>${x.rest ? "☕ Descanso" : h(x.name)}</span><small>${x.rest ? EF.restLabel(x.dur) : x.dur + "′"}</small></li>`).join("")}</ol></div></div>
      <div class="pj-nav"><button data-act="closeStage" aria-label="Salir">${I("x")}Salir</button><button data-act="pjGo" data-d="-1" ${P.i ? "" : "disabled"} aria-label="Anterior">${I("left")}Anterior</button><button data-act="pjWhistle" aria-label="Silbato">${I("whistle")}Silbato</button><button data-act="pjGo" data-d="1" ${P.i < P.games.length - 1 ? "" : "disabled"} aria-label="Siguiente">Siguiente${I("right")}</button></div>`;
    const on = el.querySelector(".pj-list li.on"); if (on) on.scrollIntoView({ block: "nearest" });
  }
  const pjFmt = s => (s < 0 ? "-" : "") + Math.floor(Math.abs(s) / 60) + ":" + String(Math.abs(s) % 60).padStart(2, "0");
  A.pjToggle = () => {
    const P = U.pj; P.run = !P.run; clearInterval(P.t);
    if (P.run) P.t = setInterval(() => {
      P.left--; const c = document.getElementById("pj-clock"); if (c) { c.textContent = pjFmt(P.left); c.classList.toggle("warn", P.left <= 10); }
      if (P.left > 0 && P.left <= 3) EF.beep && EF.beep(880, .12);
      if (P.left === 0) { EF.whistle && EF.whistle(); EF.vibrate && EF.vibrate(400);
        /* al acabar un descanso se pasa solo al siguiente juego (parado, listo para empezar) */
        if (P.games[P.i].rest && P.i < P.games.length - 1) setTimeout(() => { if (U.pj === P) A.pjGo({ d: 1 }); }, 1200); }
    }, 1000);
    pjDraw();
  };
  A.pjTime = d => { const P = U.pj; P.left = Math.max(0, P.left + +d.d); const c = document.getElementById("pj-clock"); if (c) c.textContent = pjFmt(P.left); };
  const pjSet = j => { const P = U.pj; if (j < 0 || j >= P.games.length) return; clearInterval(P.t); P.run = false; P.i = j; P.left = Math.round(P.games[j].dur * 60); pjDraw(); if (P.games[j].rest) A.pjToggle(); };
  A.pjGo = d => { const P = U.pj; pjSet(P.i + +d.d); };
  A.pjJump = d => pjSet(+d.i);
  A.pjWhistle = () => { EF.whistle && EF.whistle(); };
})();
