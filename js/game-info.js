/* EFicaz · Contenidos de cada juego y esquema gráfico.
   Todo se calcula a partir del nombre, tipo, material y descripción, así que vale también
   para los juegos que crees tú. Si editas un juego, puedes fijar sus contenidos a mano (g.cont). */
(function () {
  "use strict";
  const norm = s => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  /* ---------- bloques de contenido y aspectos concretos ---------- */
  const CONT = [
    ["cf", "Capacidades físicas", "#C23B2E", [
      ["resistencia", "Resistencia", /circuito|skipping|carrera continua|aguant|resistencia|todo el tiempo|sin parar|pilla|persig|escap|robacolas|colas|cadena/],
      ["velocidad", "Velocidad y reacción", /relevo|velocidad|rapid|reaccion|a la señal|al decir|sale(n)? corriendo|el primero|corre(n)? a|pañuel|pilla|persig|escap|carrera/],
      ["fuerza", "Fuerza", /soga|tira(n)? de|fuerza|empuj|arrastr|carretilla|trepa|escalada|espaldera|portor|sacos|transport/],
      ["flexibilidad", "Flexibilidad y movilidad", /estira|movilidad|flexib|articular|zancada/]]],
    ["hmb", "Habilidades motrices", "#E8792B", [
      ["desplazamientos", "Desplazamientos", /corr|desplaz|cruza|pilla|persig|escap|carrera|relevo|cuadrupedia|reptar|zigzag/],
      ["saltos", "Saltos", /salt|comba|rayuela|pata coja|saco|aro en aro|aro de aro|brinc/],
      ["giros", "Giros", /giro|gira |voltereta|croqueta|rueda lateral|vueltas sobre/],
      ["lanzar", "Lanzamientos y recepciones", /lanz|pase|pasa(n|r)? (el|la)|atrap|recib|recep|encest|tira(n)? a|tiro|disco|frisbee|indiaca|ringo|bola/],
      ["golpeos", "Golpeos y conducciones", /golpe|\bpalas?\b|raqueta|stick|patada|chut|\bbate|con el pie|con los pies|a patadas|conduc|\bbote\b|botar|botando|\bbota\b/]]],
    ["pm", "Perceptivo-motrices", "#B08A00", [
      ["equilibrio", "Equilibrio", /equilibr|sobre (el|un|los) banco|pata coja|estatua|pisando solo|pasarela/],
      ["coordinacion", "Coordinación", /coordin|malabar|comba|tres piernas|sincron|bote|punteria|diana|derrib|encest|apunta/],
      ["lateralidad", "Lateralidad", /izquierda|derecha|lateralidad/],
      ["espacio", "Percepción espacial", /espacio|ojos (cerrados|tapados)|vend|ciega|distancia|orientar|mide|medir|mapa|plano|cuadricula/],
      ["ritmo", "Ritmo y tiempo", /ritmo|music|tiempos|compas|cancion|palmada/],
      ["esquema", "Esquema corporal", /partes del cuerpo|postura|espejo|sombra|imita|con el cuerpo|figuras/]]],
    ["depo", "Deportes", "#0B6E99", [
      ["futbol", "Fútbol y fútbol sala", /futbol|futbito|\bchut/],
      ["baloncesto", "Baloncesto", /baloncesto|basket|canasta|encest/],
      ["balonmano", "Balonmano", /balonmano/],
      ["voleibol", "Voleibol", /voley|voleibol|balonvolea/],
      ["badminton", "Bádminton", /badminton|volante/],
      ["raqueta", "Tenis, pádel y palas", /tenis|padel|pickleball|raqueta|\bpalas?\b|frontenis|fronton|pelota vasca/],
      ["hockey", "Hockey y floorball", /hockey|floorball|unihockey|\bstick/],
      ["rugby", "Rugby", /rugby/],
      ["beisbol", "Béisbol y deportes de bate", /beisbol|softbol|\bbate\b|brile|kickball|cricket/],
      ["atletismo", "Atletismo", /atletismo|vallas|jabalina|salto de longitud|lanzamiento de peso|velocidad en pista/],
      ["ultimate", "Ultimate (disco volador)", /ultimate|frisbee|disco volador/],
      ["korfbal", "Korfbal", /korfbal|balonkorf/],
      ["kinball", "Kin-ball", /kin-?ball/],
      ["colpbol", "Colpbol", /colpbol/],
      ["tchoukball", "Tchoukball", /tchoukball/],
      ["datchball", "Datchball", /datchball/],
      ["indiaca", "Indiaca", /indiaca/],
      ["precision", "Boccia, petanca y bolos", /boccia|petanca|\bbolos\b/],
      ["ringo", "Ringo", /ringo/],
      ["roundnet", "Roundnet", /roundnet/],
      ["pinfuvote", "Pinfuvote", /pinfuvote/]]],
    ["dep", "Modalidades deportivas", "#2457A6", [
      ["invasion", "Invasión", /^$/], ["cancha", "Cancha dividida", /^$/], ["red", "Red y muro", /^$/], ["bate", "Campo y bate", /^$/], ["diana", "Blanco y diana", /^$/], ["alternativo", "Deportes alternativos", /^$/]]],
    ["trad", "Juegos tradicionales", "#8A6410", [["trad", "Populares y tradicionales", /^$/]]],
    ["expr", "Expresión corporal", "#B5487A", [
      ["danza", "Danza y ritmo", /baila|danza|coreograf|music/],
      ["dramatizacion", "Mimo y dramatización", /mimo|mimica|represent|dramat|gesto|adivinar de que|celebracion|refran/],
      ["acrosport", "Acrosport y figuras", /acrosport|figura|piramide|portor/]]],
    ["coop", "Cooperación", "#1E8A52", [["coop", "Juegos cooperativos", /^$/]]],
    ["nat", "Orientación y medio natural", "#1E7A4F", [
      ["mapa", "Mapas y planos", /mapa|plano|croquis/], ["rastreo", "Pistas y rastreo", /pista|rastreo|busca|escond|baliza|tesoro/]]],
    ["salud", "Salud y vuelta a la calma", "#46A6D8", [
      ["relajacion", "Relajación y respiración", /relaja|respira|tumbad|globo|silencio|masaje|calma/],
      ["estiramientos", "Estiramientos", /estira/],
      ["atencion", "Atención y concentración", /adivin|ojos cerrados|silencio|memor|fotografo|impostor|telefono|director/],
      ["emociones", "Emociones", /emocion|como se ha sentido|semaforo de emociones/],
      ["higiene", "Hábitos saludables", /higien|dientes|aliment|comida|salud/]]],
    ["cog", "Retos cognitivos", "#6E4AA8", [
      ["mates", "Matemáticas", /matemat|operacion|suma|numero|cuenta|medir|mide|geometr|tangram/],
      ["lengua", "Lengua", /letra|palabra|frase|refran|pregunta/],
      ["memoria", "Memoria", /memory|memor|recordar|secuencia|copiar|modelo|rubik/],
      ["estrategia", "Estrategia", /estrategia|tres en raya|mastermind|torre|tablero|oca|kahoot|bingo/]]]
  ];
  const DEPO = CONT.findIndex(c => c[0] === "depo");
  const DEP_CAT = { "Invasión": "invasion", "Cancha dividida": "cancha", "Red y muro": "red", "Campo y bate": "bate", "Blanco y diana": "diana", "Alternativo": "alternativo" };
  const ORG = [["individual", "Individual"], ["parejas", "Parejas"], ["grupos", "Pequeños grupos"], ["equipos", "Equipos"], ["gran", "Gran grupo"]];

  function compute(g) {
    const t = norm(g.name + " · " + g.desc + " · " + (g.mat || "") + " · " + (g.var || "")), cat = g.cat;
    const cont = new Set(), asp = new Set();
    const has = re => re.test(t);
    const calm = cat === "Vuelta a la calma";
    // aspectos por expresiones
    CONT.forEach(([k, , , A]) => A.forEach(([ak, , re]) => { if (re.source !== "^$" && re.test(t)) { asp.add(ak); } }));
    // reglas de bloque
    if (DEP_CAT[cat]) { cont.add("dep"); asp.add(DEP_CAT[cat]); }
    if (CONT[DEPO][3].some(a => asp.has(a[0]))) cont.add("depo");
    if (cat === "Juegos tradicionales" || has(/tradicional|popular|pañuelo|panuelo|rayuela|soga|chocolate ingles|pollito ingles|zapatilla por detras|escondite|gallinita|petanca|tula|cuatro esquinas|4 esquinas|tulipan|comba/)) { cont.add("trad"); asp.add("trad"); }
    if (cat === "Expresión corporal" || has(/baila|danza|coreograf|mimo|mimica|dramat|acrosport|represent/)) cont.add("expr");
    if (cat === "Condición física") { cont.add("cf"); asp.add("resistencia"); }
    if (cat === "Orientación" || has(/mapa|plano del|baliza|croquis|rastreo/)) cont.add("nat");
    if (has(/cooperat|nadie se elimina|nunca queda nadie|entre todos|todo el grupo|solo se superan en grupo|sin que caiga|cuantos golpes seguidos|sin usar las manos|todos tienen que/)) { cont.add("coop"); asp.add("coop"); }
    if (calm || has(/relaja|respira|estiramiento|masaje/)) cont.add("salud");
    if (has(/matemat|operacion|suma|letra|palabra|frase|memory|memor|rubik|tangram|mastermind|tres en raya|kahoot|bingo|secuencia|pregunta|dobble|cuanto mide|cuantos conos/)) cont.add("cog");
    if (!calm) {
      if (["resistencia", "velocidad", "fuerza", "flexibilidad"].some(a => asp.has(a)) && (g.int === "a" || asp.has("fuerza") || asp.has("flexibilidad") || cat === "Calentamiento")) cont.add("cf");
      if (["desplazamientos", "saltos", "giros", "lanzar", "golpeos"].some(a => asp.has(a))) cont.add("hmb");
      if (["equilibrio", "coordinacion", "lateralidad", "espacio", "ritmo", "esquema"].some(a => asp.has(a))) cont.add("pm");
    } else { ["resistencia", "velocidad", "fuerza", "desplazamientos", "saltos", "giros", "lanzar", "golpeos"].forEach(a => asp.delete(a)); }
    if (!cont.size) { cont.add(g.int === "a" ? "cf" : "hmb"); asp.add(g.int === "a" ? "resistencia" : "desplazamientos"); }
    // quitar aspectos de bloques que no tiene
    const keep = new Set(); CONT.forEach(([k, , , A]) => { if (cont.has(k)) A.forEach(a => { if (asp.has(a[0])) keep.add(a[0]); }); });
    // agrupamiento
    let org = "gran";
    if (has(/por parejas|en parejas|por pareja|la pareja|parejas|1 contra 1|uno contra uno/)) org = "parejas";
    else if (has(/individual|cada uno|solitario|cada alumno/) && !has(/equipo/)) org = "individual";
    else if (has(/dos equipos|equipos|contra|4 contra|3 contra|equipo/) || DEP_CAT[cat]) org = "equipos";
    else if (has(/grupos|trios|tríos|grupo de|por grupos|en grupo/)) org = "grupos";
    // material
    const sinMat = !(g.mat || "").trim() && !has(/balon|pelota|aro|cono|pica|banco|colchoneta|cuerda|comba|peto|pañuelo|panuelo|ladrillo|stick|pala|raqueta|disco|frisbee|indiaca|bolos|red |volante|saco|musica|tarjeta|mapa|plano|vasos|bloques|tiza|piedra/);
    return { cont: [...cont], asp: [...keep], org, sinMat, pat: pattern(g, t) };
  }

  function pattern(g, t) {
    const c = g.cat, has = re => re.test(t);
    const byCat = { "Orientación": "orienta", "Campo y bate": "bate", "Cancha dividida": "cancha", "Invasión": "invasion", "Blanco y diana": "diana" }[c];
    if (c === "Red y muro") return has(/pared|fronton/) ? "pared" : "red";
    if (byCat) return byCat;
    if (has(/mapa|plano del|croquis/)) return "orienta";
    if (has(/circuito|estaciones|gymkana|recorrido de/)) return "estaciones";
    if (has(/en circulo|en corro|circulo y sentados|forman un circulo/)) return "circulo";
    if (has(/\bbases\b/)) return "bate";
    if (has(/por encima de (una|la) red|red baja|red alta|raqueta|ping-pong|palas/)) return has(/pared|fronton/) ? "pared" : "red";
    if (has(/cementerio|campo contrario|campo rival|cada equipo en su mitad|cancha dividida/)) return "cancha";
    if (has(/relevo|por turnos, cada|fila(s)? de|en fila/) && has(/equipo|relevo/)) return "relevos";
    if (has(/porteria|canasta|zona de anotacion/)) return "invasion";
    if (has(/derrib|bolos|diana|boliche|hoyo/)) return "diana";
    if (has(/pañuelo|panuelo|mar y tierra|lado a lado|caballeria|pollito|chocolate ingles|numerados/)) return "lineas";
    if (has(/pilla|persig|escap|colas|cola del|quedan intentan|la queda|la liga|polis|policia/)) return "pilla";
    if (has(/parejas|pareja/)) return "parejas";
    if (c === "Expresión corporal" || has(/music|baila/)) return "expresion";
    if (c === "Vuelta a la calma") return has(/tumbad|relaja|respira/) ? "calma" : "circulo";
    return "libre";
  }

  const cache = new Map();
  EF.gameInfo = g => {
    const key = g.id + "|" + g.name + "|" + (g.desc || "").length + "|" + g.cat + "|" + (g.mat || "");
    let r = cache.get(key);
    if (!r) { r = compute(g); cache.set(key, r); }
    if (g.cont && g.cont.length) { const keep = new Set(); CONT.forEach(([k, , , A]) => { if (g.cont.includes(k)) A.forEach(a => { if (r.asp.includes(a[0])) keep.add(a[0]); }); }); return Object.assign({}, r, { cont: g.cont.slice(), asp: [...keep] }); }
    return r;
  };
  /* ---------- parecido entre juegos (para avisar de repetidos) ---------- */
  const STOP = new Set("para como cada todos todas otro otra otros otras pero cuando hasta desde entre sobre tiene tienen hacer hace puede pueden quien quienes donde mismo misma este esta estos estas juego juegos jugador jugadores equipo equipos alumno alumnos alumnado grupo grupos campo veces antes despues tambien".split(" "));
  const nameKey = s => norm(s).replace(/\(.*?\)/g, " ").replace(/[^a-z0-9ñ ]/g, " ").replace(/\b(el|la|los|las|un|una|de|del|al|y|o|con|en|a)\b/g, " ").replace(/\s+/g, " ").trim();
  const bigrams = s => { const t = s.replace(/ /g, ""), b = []; for (let i = 0; i < t.length - 1; i++) b.push(t.substr(i, 2)); return b; };
  const dice = (a, b) => { if (!a || !b) return 0; if (a === b) return 1; const A = bigrams(a), B = bigrams(b); if (!A.length || !B.length) return 0; const m = new Map(); A.forEach(x => m.set(x, (m.get(x) || 0) + 1)); let n = 0; B.forEach(x => { const c = m.get(x); if (c) { n++; m.set(x, c - 1); } }); return 2 * n / (A.length + B.length); };
  const words = s => new Set(norm(s).replace(/[^a-z0-9ñ ]/g, " ").split(/\s+/).filter(w => w.length >= 4 && !STOP.has(w)).map(w => w.slice(0, 5)));
  const fp = new Map();
  const finger = g => { const k = g.id + "|" + g.name + "|" + (g.desc || "").length; let f = fp.get(k); if (!f) { f = { n: nameKey(g.name), w: words(g.desc) }; fp.set(k, f); } return f; };
  EF.gameSim = (a, b) => {
    const A = a.n != null ? a : finger(a), B = b.n != null ? b : finger(b);
    const ns = dice(A.n, B.n);
    const contain = A.n.length >= 4 && B.n.length >= 4 && A.n !== B.n && (A.n.includes(B.n) || B.n.includes(A.n));
    let ds = 0; const small = Math.min(A.w.size, B.w.size);
    if (small >= 5) { let c = 0; A.w.forEach(w => { if (B.w.has(w)) c++; }); ds = c / small; }
    const score = ns >= .9 ? ns : Math.max(ds * .9, .55 * ns + .45 * ds + (contain ? .15 : 0));
    return { score: Math.min(1, score), ns, ds };
  };
  EF.similarGames = (draft, list, min) => {
    const d = { n: nameKey(draft.name || ""), w: words(draft.desc || "") };
    if (d.n.length < 3 && d.w.size < 5) return [];
    return list.filter(g => g.id !== draft.id).map(g => Object.assign({ g }, EF.gameSim(d, g))).filter(x => x.score >= (min || .5)).sort((a, b) => b.score - a.score).slice(0, 5);
  };
  EF.simLabel = x => x.ns >= .95 ? "Mismo nombre" : x.score >= .7 ? "Muy parecido" : "Parecido";

  EF.CONT = CONT; EF.ORG = ORG;
  EF.contName = k => (CONT.find(c => c[0] === k) || [0, k])[1];
  EF.contColor = k => (CONT.find(c => c[0] === k) || [0, 0, "#6E4AA8"])[2];
  EF.aspName = k => { for (const c of CONT) { const a = c[3].find(x => x[0] === k); if (a) return a[1]; } return k; };
  EF.aspOf = k => (CONT.find(c => c[0] === k) || [0, 0, 0, []])[3].map(a => [a[0], a[1]]);

  /* ---------- esquema gráfico ---------- */
  function rnd(seed) { let a = 0; for (const ch of seed) a = (a * 31 + ch.charCodeAt(0)) | 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const TA = "#D2392B", TB = "#2457A6", TC = "#E3B23C", TD = "#1E8A52";
  const W = 320, H = 200;
  function EFdia(g) {
    const info = EF.gameInfo(g), r = rnd(g.name), t = norm(g.name + " " + g.desc + " " + (g.mat || ""));
    const o = [];
    const P = (x, y, c, lab, ring) => o.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${c}" stroke="${ring || "#fff"}" stroke-width="${ring ? 3 : 1.6}"/>${lab ? `<text x="${x.toFixed(1)}" y="${(y + 3.3).toFixed(1)}" font-size="9" font-weight="700" text-anchor="middle" fill="${EF.textOn ? EF.textOn(c) : "#fff"}">${lab}</text>` : ""}`);
    const Ar = (x1, y1, x2, y2, dash, col, curve) => { const mx = (x1 + x2) / 2 + (curve || 0) * (y2 - y1) * .25, my = (y1 + y2) / 2 - (curve || 0) * (x2 - x1) * .25; o.push(`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${col || "#18322A"}" stroke-width="1.6" ${dash ? 'stroke-dasharray="4 3"' : ""} marker-end="url(#gm-${col === "#fff" ? "w" : "k"})" opacity=".85"/>`); };
    const Cone = (x, y, c) => o.push(`<path d="M${x} ${y - 6}l5 10h-10z" fill="${c || "#F07C1E"}" stroke="#fff" stroke-width="1"/>`);
    const Hoop = (x, y, c) => o.push(`<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${c || "#2F9BFF"}" stroke-width="2.4"/>`);
    const Ball = (x, y) => o.push(`<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#222" stroke-width="1.3"/>`);
    const Mat = (x, y, w, h) => o.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#2457A6" opacity=".85" stroke="#fff"/>`);
    const Txt = (x, y, s, size) => o.push(`<text x="${x}" y="${y}" font-size="${size || 9}" font-weight="700" text-anchor="middle" fill="#18322A" opacity=".75">${s}</text>`);
    const scatter = (n, c, x0, y0, x1, y1) => { const pts = []; for (let i = 0; i < n; i++) pts.push([x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)]); pts.forEach(p => P(p[0], p[1], c)); return pts; };
    const usesHoop = /aro/.test(t), usesCone = /cono|chincheta|seta/.test(t), usesMat = /colchoneta/.test(t), usesBall = /balon|pelota|bola/.test(t);

    // suelo según espacio
    const esp = g.esp;
    let floor;
    if (esp === "aula") floor = `<rect width="${W}" height="${H}" rx="10" fill="#EFE9DC"/>` + [40, 120, 200, 280].map(x => `<rect x="${x - 18}" y="14" width="36" height="16" rx="2" fill="#CDBF9F"/>`).join("") + `<rect x="120" y="178" width="80" height="10" rx="2" fill="#18322A" opacity=".5"/>`;
    else if (esp === "gimnasio") floor = `<rect width="${W}" height="${H}" rx="10" fill="#DDAA6C"/>` + Array.from({ length: 11 }, (_, i) => `<path d="M${i * 30} 0V${H}" stroke="rgba(120,70,20,.15)"/>`).join("");
    else floor = `<rect width="${W}" height="${H}" rx="10" fill="#7DB38D"/>`;
    const lines = esp === "aula" ? "" : `<rect x="12" y="12" width="${W - 24}" height="${H - 24}" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/>`;

    switch (info.pat) {
      case "circulo": {
        const n = 12, cx = W / 2, cy = H / 2 + 4, R = 62;
        o.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#fff" stroke-dasharray="3 4" opacity=".8"/>`);
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P(cx + R * Math.cos(a), cy + R * Math.sin(a), i === 0 ? TA : TB, i === 0 ? "★" : ""); }
        if (usesBall) { Ball(cx + R * .7, cy - R * .7); Ar(cx + R * .78, cy - R * .48, cx + R * .2, cy - R * .92, true, "#18322A", .4); }
        if (/zapatilla|corre|alrededor/.test(t)) Ar(cx + R + 14, cy, cx, cy - R - 14, false, "#18322A", -.9);
        if (/centro/.test(t)) P(cx, cy, TC, "?");
        break;
      }
      case "relevos": {
        const nT = /4 equipos|cuatro equipos|esquina/.test(t) ? 4 : /tres equipos|3 equipos/.test(t) ? 3 : 2, cols = [TA, TB, TC, TD];
        for (let k = 0; k < nT; k++) {
          const x = 40 + k * (W - 80) / Math.max(1, nT - 1) * (nT > 1 ? 1 : 0) + (nT === 1 ? W / 2 - 40 : 0);
          for (let i = 0; i < 4; i++) P(x, H - 30 - i * 15, cols[k], i === 0 ? "1" : "");
          Ar(x + 6, H - 44, x + 6, 46, false); Ar(x - 6, 46, x - 6, H - 44, true);
          if (usesHoop) { Hoop(x, 110); Hoop(x, 82); } else Cone(x, 40);
          if (!usesHoop) Cone(x, 96, "#FFD23F");
        }
        break;
      }
      case "cancha": {
        o.push(`<path d="M${W / 2} 12V${H - 12}" stroke="#fff" stroke-width="3"/>`);
        const a = scatter(6, TA, 26, 26, W / 2 - 20, H - 26), b = scatter(6, TB, W / 2 + 20, 26, W - 26, H - 26);
        if (/cementerio|prisionero/.test(t)) { P(W - 18, 60, TA); P(18, 140, TB); }
        if (usesMat) { Mat(60, 40, 10, 28); Mat(W - 70, 120, 10, 28); }
        Ball(a[0][0] + 8, a[0][1]); Ar(a[0][0] + 10, a[0][1], b[1][0] - 8, b[1][1], false, "#18322A", .3);
        if (/cono|torre|bloque|ladrillo/.test(t)) { Cone(28, 30); Cone(28, H - 30); Cone(W - 28, 30); Cone(W - 28, H - 30); }
        break;
      }
      case "red": {
        o.push(`<path d="M${W / 2} 8V${H - 8}" stroke="#18322A" stroke-width="4" stroke-dasharray="2 2"/>`);
        const pairs = /parejas|dobles|2 contra 2/.test(t) ? 2 : /individual|1 contra 1/.test(t) ? 1 : 3;
        for (let i = 0; i < pairs; i++) { const y = H / (pairs + 1) * (i + 1); P(W / 2 - 70, y, TA); P(W / 2 + 70, y + 8, TB); }
        Ball(W / 2 - 40, 50); Ar(W / 2 - 60, H / (pairs + 1), W / 2 + 60, H / (pairs + 1) + 8, false, "#18322A", .8);
        break;
      }
      case "pared": {
        o.push(`<rect x="10" y="8" width="${W - 20}" height="12" fill="#9AA69F"/>`);
        P(110, 140, TA); P(210, 150, TB); Ball(150, 40); Ar(112, 130, 150, 24, false); Ar(150, 24, 205, 140, true);
        break;
      }
      case "bate": {
        const cx = W / 2, cy = H / 2 + 10, b = [[cx, cy + 55], [cx + 60, cy], [cx, cy - 55], [cx - 60, cy]];
        o.push(`<path d="M${b.map(p => p.join(" ")).join("L")}Z" fill="none" stroke="#fff" stroke-width="2"/>`);
        b.forEach(p => o.push(`<rect x="${p[0] - 5}" y="${p[1] - 5}" width="10" height="10" fill="#fff" transform="rotate(45 ${p[0]} ${p[1]})"/>`));
        P(cx, cy + 70, TA, "B"); P(cx - 18, cy + 70, TA); P(cx - 34, cy + 72, TA);
        [[cx, cy], [cx + 70, cy - 30], [cx - 70, cy - 40], [cx + 20, cy - 70], [cx - 100, cy + 10], [cx + 100, cy + 20]].forEach(p => P(p[0], p[1], TB));
        Ar(cx + 8, cy + 50, cx + 55, cy + 6, true); Ball(cx + 5, cy + 30);
        break;
      }
      case "diana": {
        const nT = /equipo/.test(t) ? 2 : 1;
        for (let i = 0; i < 4; i++) P(70 + i * 22 + (nT > 1 && i > 1 ? 120 : 0), H - 30, nT > 1 && i > 1 ? TB : TA);
        o.push(`<path d="M20 ${H - 48}H${W - 20}" stroke="#fff" stroke-dasharray="6 5" stroke-width="2"/>`);
        if (/aro/.test(t) && /dentro|caiga|diana/.test(t)) { [40, 28, 16].forEach((rr, i) => o.push(`<circle cx="${W / 2}" cy="60" r="${rr}" fill="none" stroke="${["#2F9BFF", "#FFD23F", "#D2392B"][i]}" stroke-width="3"/>`)); Ar(92, H - 40, W / 2 - 4, 64, false, "#18322A", .4); }
        else { [[W / 2 - 30, 44], [W / 2, 36], [W / 2 + 30, 44], [W / 2 - 15, 58], [W / 2 + 15, 58]].forEach(p => o.push(`<rect x="${p[0] - 4}" y="${p[1] - 9}" width="8" height="16" rx="3" fill="#fff" stroke="#18322A"/>`)); Ar(92, H - 40, W / 2 - 4, 66, false, "#18322A", .3); }
        Ball(100, H - 38);
        break;
      }
      case "invasion": {
        o.push(`<path d="M${W / 2} 12V${H - 12}" stroke="#fff" stroke-width="1.5" opacity=".8"/><circle cx="${W / 2}" cy="${H / 2}" r="20" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/>`);
        const goal = /canasta|cesta|korf/.test(t) ? "c" : /cono/.test(t) && /defiende/.test(t) ? "k" : /torre|banco|colchoneta/.test(t) ? "t" : /zona de anotacion|bandera/.test(t) ? "z" : "p";
        [[12, 1], [W - 12, -1]].forEach(([x, s]) => {
          if (goal === "p") o.push(`<rect x="${s > 0 ? x - 6 : x}" y="${H / 2 - 22}" width="6" height="44" fill="#fff"/>`);
          else if (goal === "c") o.push(`<circle cx="${x + s * 14}" cy="${H / 2}" r="7" fill="none" stroke="#FF7A1A" stroke-width="3"/><path d="M${x} ${H / 2 - 12}V${H / 2 + 12}" stroke="#fff" stroke-width="3"/>`);
          else if (goal === "k") { Cone(x + s * 14, H / 2 - 40); Cone(x + s * 14, H / 2 + 40); }
          else if (goal === "t") Mat(s > 0 ? x + 2 : x - 30, H / 2 - 15, 28, 30);
          else o.push(`<rect x="${s > 0 ? 12 : W - 42}" y="12" width="30" height="${H - 24}" fill="rgba(255,255,255,.25)"/>`);
        });
        const a = [[70, 50], [100, 110], [150, 70], [170, 150], [60, 150]], b = [[230, 60], [200, 120], [260, 140], [130, 40], [250, 95]];
        a.forEach(p => P(p[0], p[1], TA)); b.forEach(p => P(p[0], p[1], TB));
        Ball(158, 76); Ar(150, 70, 100, 110, true); Ar(100, 110, 165, 148, true); Ar(178, 150, W - 30, H / 2 + 8, false);
        break;
      }
      case "lineas": {
        o.push(`<path d="M24 20V${H - 20}M${W - 24} 20V${H - 20}" stroke="#fff" stroke-width="2"/>`);
        for (let i = 0; i < 6; i++) { P(36, 34 + i * 26, TA, String(i + 1)); P(W - 36, 34 + i * 26, TB, String(6 - i)); }
        if (/pañuelo|panuelo|numerados/.test(t)) { P(W / 2, 20, "#18322A", "P"); o.push(`<path d="M${W / 2 - 5} ${H / 2 - 6}h10l-3 6 3 6h-10z" fill="#fff" stroke="#C23B2E"/>`); Ar(44, 112, W / 2 - 10, H / 2, false); Ar(W - 44, 86, W / 2 + 10, H / 2, false); }
        else if (/pollito|chocolate/.test(t)) { P(W - 36, H / 2, "#18322A", "★"); }
        else { for (let i = 0; i < 3; i++) P(W / 2 + (i - 1) * 30, 50 + i * 50, TC, "", "#18322A"); Ar(44, 60, W - 60, 70, false); Ar(44, 140, W - 60, 130, false); }
        break;
      }
      case "pilla": {
        const pts = scatter(10, TB, 30, 30, W - 30, H - 30);
        const ch = [[W / 2, H / 2], [90, 60]].slice(0, /varios|quienes la quedan|polis|caries|comecocos|defensores/.test(t) ? 2 : 1);
        ch.forEach(c => { P(c[0], c[1], TC, "", "#D2392B"); const tgt = pts.reduce((a, p) => Math.hypot(p[0] - c[0], p[1] - c[1]) < Math.hypot(a[0] - c[0], a[1] - c[1]) && Math.hypot(p[0] - c[0], p[1] - c[1]) > 25 ? p : a, pts[0]); Ar(c[0], c[1], tgt[0] - 6, tgt[1], false, "#D2392B"); Ar(tgt[0] + 8, tgt[1], tgt[0] + 36, tgt[1] - 18, true); });
        if (usesHoop) [[60, 160], [260, 40], [250, 160]].forEach(p => Hoop(p[0], p[1]));
        if (usesMat) { Mat(30, 25, 30, 22); Mat(W - 60, H - 47, 30, 22); }
        if (/carcel/.test(t)) o.push(`<rect x="${W - 70}" y="16" width="54" height="34" fill="rgba(0,0,0,.15)" stroke="#fff" stroke-dasharray="3 3"/>`);
        break;
      }
      case "parejas": {
        for (let i = 0; i < 4; i++) { const x = 60 + (i % 2) * 150 + r() * 20, y = 55 + Math.floor(i / 2) * 85; P(x, y, TA); P(x + 50, y + 6, TB); if (usesBall) { Ball(x + 25, y + 3); Ar(x + 8, y - 2, x + 43, y + 2, false, "#18322A", .5); } else Ar(x + 8, y, x + 42, y + 6, true); }
        break;
      }
      case "estaciones": {
        const n = 5, cx = W / 2, cy = H / 2, Rx = 112, Ry = 66, cols = [TA, TB, TC, TD, "#7A4FB5"];
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 - i / n * Math.PI * 2, x = cx + Rx * Math.cos(a), y = cy + Ry * Math.sin(a);
          o.push(`<rect x="${x - 22}" y="${y - 14}" width="44" height="28" rx="5" fill="rgba(255,255,255,.35)" stroke="#fff"/>`); Txt(x, y - 2, i + 1, 10);
          P(x - 8, y + 7, cols[i]); P(x + 8, y + 7, cols[i]);
          const a2 = -Math.PI / 2 - (i + .6) / n * Math.PI * 2; Ar(cx + Rx * .82 * Math.cos(a - .35), cy + Ry * .82 * Math.sin(a - .35), cx + Rx * .82 * Math.cos(a2 + .05), cy + Ry * .82 * Math.sin(a2 + .05), true);
        }
        break;
      }
      case "orienta": {
        o.push(`<rect x="30" y="26" width="90" height="56" fill="#CDBF9F"/><rect x="190" y="110" width="100" height="60" fill="#CDBF9F"/><circle cx="240" cy="50" r="22" fill="#5E9E6E"/>`);
        const b = [[60, 120], [150, 40], [270, 40], [150, 150], [250, 95]];
        o.push(`<path d="M${b.map(p => p.join(" ")).join("L")}" fill="none" stroke="#D2392B" stroke-width="2" stroke-dasharray="4 4"/>`);
        b.forEach((p, i) => { o.push(`<path d="M${p[0] - 7} ${p[1] - 7}h14v14h-14z" fill="#fff" stroke="#E8792B" stroke-width="2"/><path d="M${p[0] - 7} ${p[1] + 7}L${p[0] + 7} ${p[1] - 7}V${p[1] + 7}z" fill="#E8792B"/>`); Txt(p[0], p[1] - 11, i + 1); });
        P(40, 165, TA); P(56, 170, TB);
        break;
      }
      case "expresion": {
        for (let k = 0; k < 3; k++) { const cx = 70 + k * 90, cy = 70 + (k % 2) * 60; [[0, 0], [16, 4], [8, 16], [-8, 12]].forEach(([dx, dy], i) => P(cx + dx, cy + dy, [TA, TB, TD][k])); }
        [[150, 34], [280, 160], [40, 170]].forEach(p => o.push(`<text x="${p[0]}" y="${p[1]}" font-size="20" fill="#18322A" opacity=".55">♪</text>`));
        break;
      }
      case "calma": {
        for (let i = 0; i < 6; i++) { const x = 50 + (i % 3) * 100, y = 60 + Math.floor(i / 3) * 80; o.push(`<rect x="${x - 22}" y="${y - 8}" width="44" height="16" rx="8" fill="#2457A6" opacity=".25"/><circle cx="${x - 14}" cy="${y}" r="6" fill="${TB}" stroke="#fff"/><path d="M${x - 6} ${y}h24" stroke="${TB}" stroke-width="6" stroke-linecap="round"/>`); }
        o.push(`<text x="${W / 2}" y="${H / 2 + 6}" font-size="16" text-anchor="middle" fill="#18322A" opacity=".5">z z z</text>`);
        break;
      }
      default: {
        const pts = scatter(12, TA, 30, 30, W - 30, H - 30);
        pts.slice(0, 5).forEach(p => Ar(p[0] + 8, p[1], p[0] + 30 + r() * 10, p[1] - 14 + r() * 28, true));
        if (usesHoop) [[80, 100], [160, 60], [240, 130]].forEach(p => Hoop(p[0], p[1]));
        if (usesCone) [[60, 40], [260, 40], [60, 160], [260, 160]].forEach(p => Cone(p[0], p[1]));
        if (usesBall) pts.slice(0, 3).forEach(p => Ball(p[0] + 9, p[1] + 7));
        P(W / 2, H - 22, "#18322A", "P");
      }
    }
    return `<svg class="gdia" viewBox="0 0 ${W} ${H}" role="img" aria-label="Esquema de ${EF.h ? EF.h(g.name) : g.name}"><defs><marker id="gm-k" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="#18322A"/></marker><marker id="gm-w" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="#fff"/></marker></defs>${floor}${lines}${o.join("")}</svg>`;
  }
  EF.gameDiagram = EFdia;
  EF.PAT_NAME = { circulo: "En círculo", relevos: "Relevos por equipos", cancha: "Cancha dividida", red: "Con red", pared: "Contra la pared", bate: "Campo y bate", diana: "Lanzar a un blanco", invasion: "Invasión", lineas: "Equipos enfrentados en líneas", pilla: "Persecución", parejas: "Por parejas", estaciones: "Por estaciones", orienta: "Recorrido de orientación", expresion: "Expresión en grupos", calma: "Relajación", libre: "Espacio libre" };
})();
