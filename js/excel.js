/* EFicaz · Exportación a Excel (ExcelJS, se carga solo al exportar).
   Las hojas llevan desplegables con los niveles y las fórmulas de la nota, como una plantilla de CoRubrics. */
(function () {
  "use strict";
  const XL = "vendor/exceljs.min.js";
  const WOOD = "FFC98E4E", INK = "FF18322A", PALE = "FFF2E1C6", LINE = "FFD5DCD3";
  const col = n => { let s = ""; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }; /* 0 -> A */
  const argb = hex => "FF" + hex.replace("#", "").toUpperCase();
  const border = { top: { style: "thin", color: { argb: LINE } }, left: { style: "thin", color: { argb: LINE } }, bottom: { style: "thin", color: { argb: LINE } }, right: { style: "thin", color: { argb: LINE } } };
  const head = c => { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: INK } }; c.alignment = { vertical: "middle", horizontal: "center", wrapText: true }; c.border = border; };
  const title = (ws, text, sub) => {
    ws.getCell("A1").value = text; ws.getCell("A1").font = { bold: true, size: 15, color: { argb: INK } };
    if (sub) { ws.getCell("A2").value = sub; ws.getCell("A2").font = { italic: true, color: { argb: "FF4B5F57" } }; }
  };
  const qualF = ref => `IF(${ref}="","",IF(${ref}<5,"IN",IF(${ref}<6,"SU",IF(${ref}<7,"BI",IF(${ref}<9,"NT","SB")))))`;
  const QCOL = { IN: "FFF6D5D1", SU: "FFFBEBC7", BI: "FFEFF3CF", NT: "FFD7EEDF", SB: "FFD3E6F3" };
  const addQualFormat = (ws, range) => ws.addConditionalFormatting({ ref: range, rules: Object.keys(QCOL).map((k, i) => ({ type: "containsText", operator: "containsText", text: k, priority: i + 1, style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: QCOL[k] } } } })) });
  async function book() { await EF.loadScript(XL); const wb = new ExcelJS.Workbook(); wb.creator = "EFicaz"; wb.created = new Date(); return wb; }
  async function out(wb, name, share) { const buf = await wb.xlsx.writeBuffer(); await EF.saveBlob(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), name, share); }

  /* hoja de niveles (origen de los desplegables) */
  function nivelesSheet(wb, inst) {
    const ws = wb.addWorksheet("Niveles", { properties: { tabColor: { argb: WOOD } } });
    ws.columns = [{ width: 22 }, { width: 10 }];
    ws.getCell("A1").value = "Nivel"; ws.getCell("B1").value = "Valor"; head(ws.getCell("A1")); head(ws.getCell("B1"));
    inst.levels.forEach((l, i) => { ws.getCell(i + 2, 1).value = l.n; ws.getCell(i + 2, 2).value = l.v; ws.getCell(i + 2, 1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(l.c) } }; ws.getCell(i + 2, 1).font = { bold: true, color: { argb: "FFFFFFFF" } }; });
    ws.getCell(inst.levels.length + 3, 1).value = "Puedes cambiar los valores: las notas se recalculan solas.";
    ws.getCell(inst.levels.length + 3, 1).font = { italic: true, size: 9 };
    return `Niveles!$A$2:$A$${inst.levels.length + 1}`;
  }
  function rubricaSheet(wb, inst) {
    const ws = wb.addWorksheet("Rúbrica", { properties: { tabColor: { argb: "FF1E7A4F" } } });
    const reg = EF_CURR.REG[inst.region || EF.region()];
    title(ws, inst.name, `${{ rubrica: "Rúbrica", cotejo: "Lista de cotejo", escala: "Escala de valoración" }[inst.type]} · ${reg.nombre} · ${EF.cursoTxt(inst.curso || 1, true)}`);
    const hdr = ["Criterio", "Ítem", "Peso"].concat(inst.type === "rubrica" ? inst.levels.map(l => `${l.n} (${l.v})`) : []);
    ws.addRow([]); const hr = ws.addRow(hdr); hr.eachCell(head); hr.height = 30;
    inst.rows.forEach(r => { const row = ws.addRow([r.crit || "", r.text, +r.w || 1].concat(inst.type === "rubrica" ? inst.levels.map((_, j) => (r.desc || [])[j] || "") : [])); row.eachCell(c => { c.border = border; c.alignment = { wrapText: true, vertical: "top" }; }); });
    ws.columns = [{ width: 10 }, { width: 34 }, { width: 7 }].concat(inst.type === "rubrica" ? inst.levels.map(() => ({ width: 34 })) : []);
    const crits = [...new Set(inst.rows.map(r => r.crit).filter(Boolean))];
    if (crits.length) {
      ws.addRow([]); const t = ws.addRow(["Criterios de evaluación (" + reg.norma + ")"]); t.font = { bold: true };
      const L = EF_CURR.criterios(inst.region || EF.region(), inst.curso || 1);
      crits.forEach(k => { const c = L.find(x => x.id === k); const row = ws.addRow([k, c ? c.txt : ""]); ws.mergeCells(row.number, 2, row.number, Math.max(3, hdr.length)); row.getCell(2).alignment = { wrapText: true }; row.height = 46; });
    }
  }
  /* hoja principal: alumnado × ítems con desplegables + columnas auxiliares con el valor + nota y calificación */
  function evalSheet(wb, inst, names, scoresFor, sheetName, subtitle, listRef) {
    const ws = wb.addWorksheet(sheetName, { views: [{ state: "frozen", xSplit: 1, ySplit: 5 }], properties: { tabColor: { argb: "FFE3B23C" } } });
    title(ws, sheetName, subtitle);
    const n = inst.rows.length, c0 = 1, cN = c0 + n, cG = cN, cQ = cN + 1, h0 = cN + 3; /* columnas: A alumno, B.. ítems, nota, calificación, (hueco), auxiliares */
    ws.getRow(4).values = ["Alumno"].concat(inst.rows.map(r => (r.crit ? r.crit + " · " : "") + r.text), ["Nota", "Calificación", ""], inst.rows.map(r => "Valor " + (r.crit || r.text.slice(0, 12))));
    ws.getRow(4).eachCell(head); ws.getRow(4).height = 46;
    const wRow = 5;
    ws.getCell(wRow, 1).value = "Peso →"; ws.getCell(wRow, 1).font = { italic: true };
    inst.rows.forEach((r, k) => { const c = ws.getCell(wRow, c0 + 1 + k); c.value = +r.w || 1; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PALE } }; c.alignment = { horizontal: "center" }; const hc = ws.getCell(wRow, h0 + 1 + k); hc.value = { formula: `${col(c0 + k)}$${wRow}` }; hc.font = { color: { argb: "FF7D8C85" } }; });
    const first = wRow + 1;
    names.forEach((name, si) => {
      const r = first + si, sc = scoresFor(si) || {};
      ws.getCell(r, 1).value = name; ws.getCell(r, 1).font = { bold: true };
      const vals = [];
      inst.rows.forEach((row, k) => {
        const c = ws.getCell(r, c0 + 1 + k), li = sc[row.id], l = inst.levels[li];
        c.value = l ? l.n : null; c.alignment = { horizontal: "center" }; c.border = border;
        c.dataValidation = { type: "list", allowBlank: true, formulae: [listRef], showErrorMessage: true, errorTitle: "Nivel no válido", error: "Elige un nivel de la lista" };
        const ref = `${col(c0 + k)}${r}`;
        const hc = ws.getCell(r, h0 + 1 + k);
        hc.value = { formula: `IFERROR(VLOOKUP(${ref},${listRef.replace(/\$A\$(\d+):\$A\$(\d+)/, "$A$$$1:$B$$$2")},2,FALSE),"")`, result: l ? l.v : "" };
        hc.font = { color: { argb: "FF7D8C85" } };
        if (l) vals.push([l.v, +row.w || 1]);
      });
      const hA = `${col(h0)}${r}:${col(h0 + n - 1)}${r}`, wA = `$${col(h0)}$${wRow}:$${col(h0 + n - 1)}$${wRow}`;
      const sw = vals.reduce((a, v) => a + v[1], 0), g = sw ? vals.reduce((a, v) => a + v[0] * v[1], 0) / sw : "";
      const gc = ws.getCell(r, cG + 1);
      gc.value = { formula: `IF(SUMPRODUCT(--ISNUMBER(${hA}),${wA})=0,"",ROUND(SUMPRODUCT(${hA},${wA})/SUMPRODUCT(--ISNUMBER(${hA}),${wA}),2))`, result: g === "" ? "" : Math.round(g * 100) / 100 };
      gc.numFmt = "0.00"; gc.font = { bold: true }; gc.alignment = { horizontal: "center" }; gc.border = border;
      const qc = ws.getCell(r, cQ + 1); qc.value = { formula: qualF(`${col(cG)}${r}`), result: EF.qual(g === "" ? null : g) }; qc.alignment = { horizontal: "center" }; qc.font = { bold: true }; qc.border = border;
    });
    const last = first + names.length - 1;
    /* fila de medias */
    const mr = last + 2; ws.getCell(mr, 1).value = "Media de la clase"; ws.getCell(mr, 1).font = { bold: true };
    inst.rows.forEach((_, k) => { const c = ws.getCell(mr, c0 + 1 + k); c.value = { formula: `IFERROR(AVERAGE(${col(h0 + k)}${first}:${col(h0 + k)}${last}),"")` }; c.numFmt = "0.00"; c.font = { bold: true }; c.alignment = { horizontal: "center" }; });
    const ga = ws.getCell(mr, cG + 1); ga.value = { formula: `IFERROR(AVERAGE(${col(cG)}${first}:${col(cG)}${last}),"")` }; ga.numFmt = "0.00"; ga.font = { bold: true };
    addQualFormat(ws, `${col(cQ)}${first}:${col(cQ)}${last}`);
    /* color por nivel en las casillas de los ítems */
    ws.addConditionalFormatting({ ref: `${col(c0)}${first}:${col(c0 + n - 1)}${last}`, rules: inst.levels.map((l, i) => ({ type: "cellIs", operator: "equal", formulae: [`"${l.n.replace(/"/g, "")}"`], priority: 10 + i, style: { fill: { type: "pattern", pattern: "solid", bgColor: { argb: argb(l.c) } }, font: { color: { argb: "FFFFFFFF" }, bold: true } } })) });
    ws.getColumn(1).width = 28;
    for (let k = 0; k < n; k++) ws.getColumn(c0 + 1 + k).width = 15;
    ws.getColumn(cG + 1).width = 9; ws.getColumn(cQ + 1).width = 12; ws.getColumn(cQ + 2).width = 3;
    for (let k = 0; k < n; k++) { ws.getColumn(h0 + 1 + k).width = 10; ws.getColumn(h0 + 1 + k).hidden = false; }
    ws.getCell(last + 4, 1).value = "Elige el nivel en cada casilla con el desplegable. Las columnas «Valor» y la nota se calculan solas con la hoja «Niveles».";
    ws.getCell(last + 4, 1).font = { italic: true, size: 9 };
    return { ws, first, last, cG, cQ, h0, n };
  }
  function resumenSheet(wb, inst, info, sheetRef) {
    const ws = wb.addWorksheet("Resumen", { properties: { tabColor: { argb: "FF2457A6" } } });
    title(ws, "Resumen de la clase");
    const S = `'${sheetRef}'!`;
    ws.addRow([]); const hr = ws.addRow(["Ítem", "Media"].concat(inst.levels.map(l => l.n))); hr.eachCell(head);
    inst.rows.forEach((r, k) => {
      const itemCol = col(k + 1), hc = col(info.h0 + k), rng = `${S}${itemCol}${info.first}:${itemCol}${info.last}`;
      ws.addRow([(r.crit ? r.crit + " · " : "") + r.text, { formula: `IFERROR(AVERAGE(${S}${hc}${info.first}:${hc}${info.last}),"")` }].concat(inst.levels.map(l => ({ formula: `COUNTIF(${rng},"${l.n.replace(/"/g, "")}")` }))));
    });
    ws.addRow([]); const h2 = ws.addRow(["Calificación", "Alumnos"]); h2.eachCell(head);
    const qr = `${S}${col(info.cQ)}${info.first}:${col(info.cQ)}${info.last}`;
    Object.keys(EF.QUAL).forEach(k => ws.addRow([`${EF.QUAL[k]} (${k})`, { formula: `COUNTIF(${qr},"${k}")` }]));
    const gr = `${S}${col(info.cG)}${info.first}:${col(info.cG)}${info.last}`;
    ws.addRow(["Nota media", { formula: `IFERROR(AVERAGE(${gr}),"")` }]).getCell(2).numFmt = "0.00";
    ws.addRow(["Nota más alta", { formula: `IFERROR(MAX(${gr}),"")` }]); ws.addRow(["Nota más baja", { formula: `IFERROR(MIN(${gr}),"")` }]);
    ws.columns = [{ width: 40 }, { width: 10 }].concat(inst.levels.map(() => ({ width: 13 })));
    ws.eachRow(r => r.eachCell(c => { if (!c.border) c.border = border; }));
  }

  /* --- evaluación hecha en la app --- */
  EF.xlsEval = async (ev, share) => {
    try {
      EF.toast("Preparando Excel…");
      const inst = EF.inst(ev.instId), c = EF.cls(ev.classId), L = EF.sortStu(c);
      const wb = await book();
      if (EF.instKind(inst) !== "lv") {
        /* exámenes, pruebas con baremo y registros anecdóticos: marcas y notas ya calculadas */
        const ws = wb.addWorksheet("Evaluación", { views: [{ state: "frozen", xSplit: 1, ySplit: 4 }] });
        title(ws, ev.title, `${c.name} · ${EF.instTypeName(inst.type)} · ${EF.fmtLargo(ev.date)}`);
        const hdr = ["Alumno"].concat(inst.rows.map(r => (r.crit ? r.crit + " · " : "") + r.text + (inst.type === "examen" ? ` (${r.max || 1} p.)` : r.unit ? ` (${r.unit})` : "")), inst.type === "prueba" ? inst.rows.map(r => "Nota " + r.text) : [], ["Nota", "Calificación", "Comentario"]);
        ws.getRow(4).values = hdr; ws.getRow(4).eachCell(head); ws.getRow(4).height = 46;
        L.forEach(st => {
          const sc = (ev.scores || {})[st.id] || {}, g = EF.gradeOf(ev, st.id);
          const raw = inst.rows.map(r => { if (inst.type === "anecdotico") { const A2 = ((ev.anec || {})[st.id] || []).filter(x => (x.row || inst.rows[0].id) === r.id); return A2.length ? `+${A2.filter(x => x.val > 0).length} / -${A2.filter(x => x.val < 0).length}` : ""; } return sc[r.id] == null ? "" : +sc[r.id]; });
          const notas = inst.type === "prueba" ? inst.rows.map(r => { const x = EF.rowGrade(ev, inst, r, st.id); return x == null ? "" : Math.round(x * 100) / 100; }) : [];
          const row = ws.addRow([st.name].concat(raw, notas, [g == null ? "" : Math.round(g * 100) / 100, EF.qual(g), ev.notes[st.id] || ""]));
          const nN = 2 + raw.length + notas.length, aN = row.getCell(nN).address; row.getCell(nN).numFmt = "0.00"; row.getCell(nN + 1).value = { formula: qualF(aN), result: EF.qual(g) };
          row.eachCell(cc => { cc.border = border; });
        });
        ws.columns = [{ width: 26 }].concat(hdr.slice(1).map(() => ({ width: 14 })));
        await out(wb, EF.fname(`${ev.title}_${c.name}`, "xlsx"), share); return;
      }
      const ref = nivelesSheet(wb, inst);
      const name = "Evaluación";
      const info = evalSheet(wb, inst, L.map(s => s.name), i => ev.scores[L[i].id], name, `${c.name} · ${ev.title} · ${EF.fmtLargo(ev.date)}`, ref);
      /* comentarios */
      const cc = info.cQ + 2; info.ws.getCell(4, info.h0 + info.n + 2).value = "Comentario"; head(info.ws.getCell(4, info.h0 + info.n + 2));
      L.forEach((s, i) => { if (ev.notes[s.id]) info.ws.getCell(info.first + i, info.h0 + info.n + 2).value = ev.notes[s.id]; });
      info.ws.getColumn(info.h0 + info.n + 2).width = 40; void cc;
      resumenSheet(wb, inst, info, name);
      if (Object.keys(ev.self || {}).length) evalSheet(wb, inst, L.map(s => s.name), i => ev.self[L[i].id], "Autoevaluación", "Respuestas del alumnado", ref);
      rubricaSheet(wb, inst);
      wb.views = [{ activeTab: 1 }];
      await out(wb, EF.fname(`${ev.title}_${c.name}`, "xlsx"), share);
    } catch (e) { console.error(e); EF.toast("No se pudo crear el Excel: " + e.message); }
  };
  /* --- plantilla en blanco para rellenar en el ordenador --- */
  EF.xlsTemplate = async (inst, c) => {
    try {
      EF.toast("Preparando plantilla…");
      const wb = await book(), ref = nivelesSheet(wb, inst);
      const names = c ? EF.sortStu(c).map(s => s.name) : Array.from({ length: 30 }, (_, i) => "Alumno " + (i + 1));
      const info = evalSheet(wb, inst, names, () => ({}), "Evaluación", (c ? c.name + " · " : "") + inst.name, ref);
      resumenSheet(wb, inst, info, "Evaluación");
      rubricaSheet(wb, inst);
      await out(wb, EF.fname("Plantilla_" + inst.name, "xlsx"));
    } catch (e) { console.error(e); EF.toast("No se pudo crear el Excel: " + e.message); }
  };
  /* --- notas por criterio de una clase --- */
  EF.xlsCrit = async c => {
    try {
      EF.toast("Preparando Excel…");
      const G = EF.critGrades(c), L = EF.sortStu(c), reg = EF_CURR.REG[EF.region()], wb = await book();
      const ws = wb.addWorksheet("Notas por criterio", { views: [{ state: "frozen", xSplit: 1, ySplit: 4 }] });
      title(ws, `Notas por criterio · ${c.name}`, `${reg.nombre} · para pasar a ${reg.plataforma} · ${EF.fmtLargo(EF.iso())}`);
      const n = G.codes.length;
      ws.getRow(4).values = ["Alumno"].concat(G.codes.map(k => `${k} ${EF_CURR.BRIEF[k] || ""}`), ["Nota final", "Calificación"]);
      ws.getRow(4).eachCell(head); ws.getRow(4).height = 60;
      L.forEach((s, i) => {
        const r = 5 + i; ws.getCell(r, 1).value = s.name;
        const vals = [];
        G.codes.forEach((k, j) => { const v = G.val(s.id, k); const cell = ws.getCell(r, 2 + j); cell.value = v == null ? null : Math.round(v * 100) / 100; cell.numFmt = "0.00"; cell.alignment = { horizontal: "center" }; cell.border = border; if (v != null) vals.push(v); });
        const rng = `B${r}:${col(n)}${r}`, f = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : "";
        const fc = ws.getCell(r, n + 2); fc.value = { formula: `IFERROR(ROUND(AVERAGE(${rng}),2),"")`, result: f === "" ? "" : Math.round(f * 100) / 100 }; fc.numFmt = "0.00"; fc.font = { bold: true }; fc.border = border;
        const qc = ws.getCell(r, n + 3); qc.value = { formula: qualF(`${col(n + 1)}${r}`), result: EF.qual(f === "" ? null : f) }; qc.font = { bold: true }; qc.border = border; qc.alignment = { horizontal: "center" };
      });
      addQualFormat(ws, `${col(n + 2)}5:${col(n + 2)}${4 + L.length}`);
      ws.getColumn(1).width = 28; for (let j = 0; j < n; j++) ws.getColumn(2 + j).width = 14; ws.getColumn(n + 2).width = 11; ws.getColumn(n + 3).width = 13;
      /* detalle: qué evaluaciones alimentan cada criterio */
      const d = wb.addWorksheet("Origen de las notas"); title(d, "Evaluaciones usadas");
      d.addRow([]); const hr = d.addRow(["Fecha", "Evaluación", "Instrumento", "Criterios"]); hr.eachCell(head);
      EF.S.evals.filter(e => e.classId === c.id).forEach(e => { const i = EF.inst(e.instId); if (i) d.addRow([e.date, e.title, i.name, [...new Set(i.rows.map(r => r.crit).filter(Boolean))].join(", ")]); });
      d.columns = [{ width: 12 }, { width: 32 }, { width: 32 }, { width: 30 }];
      const cr = wb.addWorksheet("Criterios"); title(cr, "Criterios de evaluación", reg.norma + (reg.literal ? "" : " · redacción resumida"));
      cr.addRow([]); EF_CURR.criterios(EF.region(), c.curso || 1).filter(x => G.codes.includes(x.id)).forEach(x => { const r = cr.addRow([x.id, x.txt]); r.getCell(2).alignment = { wrapText: true }; r.height = 48; });
      cr.columns = [{ width: 8 }, { width: 110 }];
      await out(wb, EF.fname("Notas_por_criterio_" + c.name, "xlsx"));
    } catch (e) { console.error(e); EF.toast("No se pudo crear el Excel: " + e.message); }
  };
  /* --- pruebas físicas --- */
  EF.xlsTest = async (t, c) => {
    try {
      const wb = await book(), ws = wb.addWorksheet(t.name.slice(0, 30));
      title(ws, `${t.name} · ${c.name}`, `Unidad: ${t.unit} · ${t.higher ? "mejor cuanto más alto" : "mejor cuanto más bajo"}`);
      const res = EF.S.testRes.filter(r => r.testId === t.id && r.classId === c.id), dates = [...new Set(res.map(r => r.date))].sort();
      ws.getRow(4).values = ["Alumno"].concat(dates.map(d => EF.fmtCorto(d)), ["Mejor marca", "Cambio (último − primero)"]); ws.getRow(4).eachCell(head);
      EF.sortStu(c).forEach((s, i) => {
        const r = 5 + i; ws.getCell(r, 1).value = s.name;
        dates.forEach((d, j) => { const x = res.find(q => q.stuId === s.id && q.date === d); if (x) ws.getCell(r, 2 + j).value = x.val; });
        if (!dates.length) return;
        const rng = `B${r}:${col(dates.length)}${r}`;
        ws.getCell(r, dates.length + 2).value = { formula: `IFERROR(${t.higher ? "MAX" : "MIN"}(${rng}),"")` };
        ws.getCell(r, dates.length + 3).value = { formula: `IFERROR(LOOKUP(2,1/(${rng}<>""),${rng})-INDEX(${rng},MATCH(TRUE,INDEX(${rng}<>"",0),0)),"")` };
      });
      ws.getColumn(1).width = 28;
      await out(wb, EF.fname(t.name + "_" + c.name, "xlsx"));
    } catch (e) { console.error(e); EF.toast("No se pudo crear el Excel: " + e.message); }
  };
})();
