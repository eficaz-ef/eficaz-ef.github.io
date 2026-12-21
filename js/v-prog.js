/* EFicaz · PROGRAMACIÓN DIDÁCTICA
   Elementos según la LOMLOE (RD 157/2022) y la normativa de cada comunidad: contextualización, concreción curricular
   en situaciones de aprendizaje secuenciadas, principios metodológicos, procedimientos e instrumentos de evaluación,
   criterios de calificación, recursos, actividades complementarias y evaluación de la propia programación. */
(function () {
  "use strict";
  const { h, I, A, uid, iso, addDays, dow, parse, MESES, fmtCorto } = EF;
  const S = () => EF.S, U = EF.ui;
  const fmtD = s => { const d = parse(s); return d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear(); };
  const fmtDc = s => s ? fmtCorto(s) : "—";

  /* ================= DATOS DE REFERENCIA ================= */
  const NORMAS_P = {
    comun: ["Ley Orgánica 2/2006, de 3 de mayo, de Educación, modificada por la Ley Orgánica 3/2020, de 29 de diciembre (LOMLOE).",
      "Real Decreto 157/2022, de 1 de marzo, por el que se establecen la ordenación y las enseñanzas mínimas de la Educación Primaria."],
    AND: ["Decreto 101/2023, de 9 de mayo, por el que se establece la ordenación y el currículo de la etapa de Educación Primaria en la Comunidad Autónoma de Andalucía.",
      "Orden de 30 de mayo de 2023, por la que se desarrolla el currículo de la Educación Primaria en Andalucía, se regulan aspectos de la atención a la diversidad y a las diferencias individuales y se ordena la evaluación del aprendizaje del alumnado.",
      "Decreto 328/2010, de 13 de julio, por el que se aprueba el Reglamento Orgánico de las escuelas infantiles de segundo grado, de los colegios de educación primaria y de los colegios de educación infantil y primaria."],
    MAD: ["Decreto 61/2022, de 13 de julio, del Consejo de Gobierno, por el que se establece para la Comunidad de Madrid la ordenación y el currículo de la etapa de Educación Primaria.",
      "Orden 130/2023, de 23 de enero, de la Vicepresidencia, Consejería de Educación y Universidades, por la que se regulan aspectos de organización y funcionamiento, evaluación y autonomía pedagógica en la etapa de Educación Primaria en la Comunidad de Madrid.",
      "Decreto 23/2023, de 22 de marzo, del Consejo de Gobierno, por el que se regula la atención educativa a las diferencias individuales del alumnado en la Comunidad de Madrid."],
    EXT: ["Decreto 107/2022, de 28 de julio, por el que se establecen la ordenación y el currículo de la Educación Primaria para la Comunidad Autónoma de Extremadura (modificado por el Decreto 241/2023, de 12 de septiembre).",
      "Orden de 9 de diciembre de 2022 por la que se regula la evaluación del alumnado en la Educación Infantil, Educación Primaria, Educación Secundaria Obligatoria y Bachillerato en la Comunidad Autónoma de Extremadura."],
    CLM: ["Ley 7/2010, de 20 de julio, de Educación de Castilla-La Mancha.",
      "Decreto 81/2022, de 12 de julio, por el que se establece la ordenación y el currículo de Educación Primaria en la comunidad autónoma de Castilla-La Mancha.",
      "Orden 185/2022, de 27 de septiembre, de la Consejería de Educación, Cultura y Deportes, por la que se regula la evaluación en la etapa de Educación Primaria en la comunidad autónoma de Castilla-La Mancha.",
      "Orden 121/2022, de 14 de junio, de regulación de la organización y el funcionamiento de los centros públicos que imparten enseñanzas de Educación Infantil y Primaria en Castilla-La Mancha.",
      "Decreto 85/2018, de 20 de noviembre, por el que se regula la inclusión educativa del alumnado en la comunidad autónoma de Castilla-La Mancha."]
  };
  const OBJ_P = [
    ["a", "Conocer y apreciar los valores y las normas de convivencia, aprender a obrar de acuerdo con ellas y respetar los derechos humanos y el pluralismo."],
    ["b", "Desarrollar hábitos de trabajo individual y de equipo, de esfuerzo y responsabilidad, confianza en sí mismo, sentido crítico, iniciativa personal y curiosidad."],
    ["c", "Adquirir habilidades para la prevención y la resolución pacífica de conflictos."],
    ["d", "Conocer, comprender y respetar las diferentes culturas y las diferencias entre las personas, la igualdad de derechos y oportunidades de hombres y mujeres y la no discriminación."],
    ["k", "Conocer y valorar la importancia de la higiene y la salud, aceptar el propio cuerpo y el de los otros, respetar las diferencias y utilizar la educación física, el deporte y la alimentación como medios para favorecer el desarrollo personal y social."],
    ["m", "Desarrollar sus capacidades afectivas en todos los ámbitos de la personalidad y en sus relaciones con las demás personas, así como una actitud contraria a la violencia y a los estereotipos sexistas."],
    ["n", "Desarrollar hábitos cotidianos de movilidad activa autónoma saludable, fomentando la educación vial y actitudes de respeto que incidan en la prevención de los accidentes de tráfico."]
  ];
  const CCLAVE_P = [
    ["CCL", "Competencia en comunicación lingüística", "Explicar reglas, dialogar para resolver conflictos, leer fichas de juego y expresar lo que se siente durante la práctica."],
    ["CP", "Competencia plurilingüe", "Conocer juegos y danzas de otras culturas y su vocabulario básico."],
    ["STEM", "Competencia matemática y en ciencia, tecnología e ingeniería", "Medir tiempos y distancias, interpretar datos de las pruebas físicas, conocer el funcionamiento del cuerpo y orientarse con planos."],
    ["CD", "Competencia digital", "Usar de forma responsable aplicaciones, cronómetros y vídeos para registrar y analizar la práctica."],
    ["CPSAA", "Competencia personal, social y de aprender a aprender", "Gestionar emociones, autoevaluarse, fijar metas personales y cuidar la salud física y mental."],
    ["CC", "Competencia ciudadana", "Respetar normas, practicar el juego limpio, la igualdad y la convivencia, y cuidar el entorno."],
    ["CE", "Competencia emprendedora", "Diseñar y organizar retos, juegos, torneos y proyectos motores con iniciativa."],
    ["CCEC", "Competencia en conciencia y expresión culturales", "Valorar los juegos tradicionales, la danza y la expresión corporal como patrimonio cultural."]
  ];
  const METOD = [
    ["coop", "Aprendizaje cooperativo", "El alumnado trabaja en equipos heterogéneos con roles, interdependencia positiva y responsabilidad individual, de modo que el éxito del grupo depende de la aportación de cada persona."],
    ["gamif", "Gamificación", "La narrativa del hilo conductor da sentido a las sesiones: hay retos, insignias y una progresión visible que mantienen la motivación sin centrar la atención en ganar o perder."],
    ["edep", "Modelo de Educación Deportiva", "Las unidades se organizan como temporadas, con equipos estables, roles (capitanía, arbitraje, anotación, preparación física) y un evento final."],
    ["tgfu", "Enseñanza comprensiva del deporte", "Se parte de juegos modificados para comprender la lógica interna y la táctica antes de trabajar la técnica, con preguntas que guían la toma de decisiones."],
    ["rps", "Responsabilidad personal y social", "Se trabajan de forma progresiva el respeto, la participación, la autonomía y la ayuda a los demás, con momentos de reflexión al inicio y al final."],
    ["abp", "Aprendizaje basado en proyectos", "Cada situación de aprendizaje culmina en un producto final real que el alumnado planifica, elabora y presenta."],
    ["aps", "Aprendizaje-servicio", "Parte de los productos finales se ofrecen a la comunidad: juegos para otras clases, recreos activos o jornadas con las familias."],
    ["salud", "Actividad física orientada a la salud", "Se conecta la práctica con los hábitos saludables: calentamiento, hidratación, descanso, alimentación y uso del tiempo libre."]
  ];
  EF.PD_METOD = METOD;
  const ESTILOS = ["Mando directo modificado en los calentamientos y en las tareas con riesgo", "Asignación de tareas y trabajo por estaciones", "Enseñanza recíproca por parejas con fichas de observación", "Descubrimiento guiado y resolución de problemas motrices", "Libre exploración en las fases iniciales de cada situación"];
  /* criterios de cada bloque de contenido (se filtran por los que existen en la comunidad y el curso) */
  const CRIT_BY_P = {
    salud: ["1.1", "1.2", "1.3", "3.1"], pm: ["2.3", "2.2", "3.2", "1.4"], hmb: ["2.3", "2.2", "1.3", "3.2"], coop: ["3.3", "3.4", "2.1", "3.1"],
    trad: ["4.1", "3.2", "3.3"], expr: ["4.3", "4.5", "4.4", "2.1", "3.1"], dep: ["2.2", "3.2", "4.2", "3.3"], depo: ["2.2", "3.2", "4.2", "3.3"], nat: ["5.1", "5.2", "5.3", "5.4", "2.1"],
    cf: ["1.1", "2.3", "2.1", "3.1"], cog: ["2.2", "2.1", "3.3"]
  };
  const SEQ_P = ["salud", "pm", "hmb", "coop", "trad", "expr", "dep", "nat", "cf"];
  const PRODUCTO_P = {
    salud: w => `Guía ilustrada de calentamiento y hábitos saludables de cada ${w.equipo}, que se usará el resto del curso.`,
    pm: () => `Recorrido de equilibrio y coordinación diseñado por los equipos para otra clase.`,
    hmb: () => `Circuito de habilidades (desplazamientos, saltos, giros, lanzamientos) creado y explicado por el alumnado.`,
    coop: w => `Gran reto cooperativo final en el que toda la ${w.equipo} debe superar las pruebas sin dejar a nadie atrás.`,
    trad: () => `Recreo de juegos populares organizado por el alumnado para otros cursos, con fichas de reglas escritas.`,
    expr: () => `Coreografía o representación expresiva por grupos ante las familias o el resto del centro.`,
    dep: () => `Torneo organizado por el propio alumnado, con roles de arbitraje, anotación y capitanía.`,
    nat: () => `Carrera de orientación por el centro o el entorno próximo, con plano elaborado por la clase.`,
    cf: () => `Olimpiada final con pruebas de condición física y autoevaluación del progreso de cada alumno.`,
    cog: () => `Gymkana de retos motrices y de ingenio diseñada por los equipos.`
  };
  /* ---------- SECUNDARIA (ESO y 1.º de Bachillerato) ---------- */
  const NORMAS_S = {
    comun: ["Ley Orgánica 2/2006, de 3 de mayo, de Educación, modificada por la Ley Orgánica 3/2020, de 29 de diciembre (LOMLOE).",
      "Real Decreto 217/2022, de 29 de marzo, por el que se establece la ordenación y las enseñanzas mínimas de la Educación Secundaria Obligatoria.",
      "Real Decreto 243/2022, de 5 de abril, por el que se establecen la ordenación y las enseñanzas mínimas del Bachillerato."],
    AND: ["Decreto 102/2023, de 9 de mayo, por el que se establece la ordenación y el currículo de la etapa de Educación Secundaria Obligatoria en la Comunidad Autónoma de Andalucía.",
      "Decreto 103/2023, de 9 de mayo, por el que se establece la ordenación y el currículo de la etapa de Bachillerato en la Comunidad Autónoma de Andalucía.",
      "Orden de 30 de mayo de 2023, por la que se desarrolla el currículo correspondiente a la etapa de Educación Secundaria Obligatoria en la Comunidad Autónoma de Andalucía (y orden de la misma fecha para Bachillerato).",
      "Decreto 327/2010, de 13 de julio, por el que se aprueba el Reglamento Orgánico de los Institutos de Educación Secundaria."],
    MAD: ["Decreto 65/2022, de 20 de julio, del Consejo de Gobierno, por el que se establecen para la Comunidad de Madrid la ordenación y el currículo de la Educación Secundaria Obligatoria.",
      "Decreto 64/2022, de 20 de julio, del Consejo de Gobierno, por el que se establecen para la Comunidad de Madrid la ordenación y el currículo del Bachillerato."],
    EXT: ["Decreto 110/2022, de 22 de agosto, por el que se establecen la ordenación y el currículo de la Educación Secundaria Obligatoria para la Comunidad Autónoma de Extremadura.",
      "Decreto 109/2022, de 22 de agosto, por el que se establecen la ordenación y el currículo del Bachillerato para la Comunidad Autónoma de Extremadura.",
      "Orden de 9 de diciembre de 2022 por la que se regula la evaluación del alumnado en la Educación Infantil, Educación Primaria, Educación Secundaria Obligatoria y Bachillerato en la Comunidad Autónoma de Extremadura."],
    CLM: ["Ley 7/2010, de 20 de julio, de Educación de Castilla-La Mancha.",
      "Decreto 82/2022, de 12 de julio, por el que se establece la ordenación y el currículo de Educación Secundaria Obligatoria en la comunidad autónoma de Castilla-La Mancha.",
      "Decreto 83/2022, de 12 de julio, por el que se establece la ordenación y el currículo de Bachillerato en la comunidad autónoma de Castilla-La Mancha.",
      "Orden 186/2022, de 27 de septiembre, por la que se regula la evaluación en la etapa de Educación Secundaria Obligatoria en la comunidad autónoma de Castilla-La Mancha.",
      "Orden 187/2022, de 27 de septiembre, por la que se regula la evaluación en Bachillerato en la comunidad autónoma de Castilla-La Mancha.",
      "Orden 118/2022, de 14 de junio, de regulación de la organización y el funcionamiento de los centros públicos que imparten enseñanzas de Educación Secundaria Obligatoria, Bachillerato y Formación Profesional en Castilla-La Mancha.",
      "Decreto 85/2018, de 20 de noviembre, por el que se regula la inclusión educativa del alumnado en la comunidad autónoma de Castilla-La Mancha."]
  };
  const OBJ_ESO = [
    ["a", "Asumir responsablemente sus deberes, conocer y ejercer sus derechos en el respeto a las demás personas, practicar la tolerancia, la cooperación y la solidaridad entre las personas y grupos, ejercitarse en el diálogo afianzando los derechos humanos como valores comunes de una sociedad plural y prepararse para el ejercicio de la ciudadanía democrática."],
    ["b", "Desarrollar y consolidar hábitos de disciplina, estudio y trabajo individual y en equipo como condición necesaria para una realización eficaz de las tareas del aprendizaje y como medio de desarrollo personal."],
    ["c", "Valorar y respetar la diferencia de sexos y la igualdad de derechos y oportunidades entre ellos. Rechazar los estereotipos que supongan discriminación entre hombres y mujeres."],
    ["d", "Fortalecer sus capacidades afectivas en todos los ámbitos de la personalidad y en sus relaciones con las demás personas, así como rechazar la violencia, los prejuicios de cualquier tipo, los comportamientos sexistas y resolver pacíficamente los conflictos."],
    ["g", "Desarrollar el espíritu emprendedor y la confianza en sí mismo, la participación, el sentido crítico, la iniciativa personal y la capacidad para aprender a aprender, planificar, tomar decisiones y asumir responsabilidades."],
    ["k", "Conocer y aceptar el funcionamiento del propio cuerpo y el de los otros, respetar las diferencias, afianzar los hábitos de cuidado y salud corporales e incorporar la educación física y la práctica del deporte para favorecer el desarrollo personal y social. Conocer y valorar la dimensión humana de la sexualidad en toda su diversidad. Valorar críticamente los hábitos sociales relacionados con la salud, el consumo, el cuidado, la empatía y el respeto hacia los seres vivos, especialmente los animales, y el medio ambiente, contribuyendo a su conservación y mejora."],
    ["l", "Apreciar la creación artística y comprender el lenguaje de las distintas manifestaciones artísticas, utilizando diversos medios de expresión y representación."]
  ];
  const OBJ_BACH = [
    ["a", "Ejercer la ciudadanía democrática, desde una perspectiva global, y adquirir una conciencia cívica responsable, inspirada por los valores de la Constitución Española, así como por los derechos humanos, que fomente la corresponsabilidad en la construcción de una sociedad justa y equitativa."],
    ["b", "Consolidar una madurez personal, afectivo-sexual y social que les permita actuar de forma respetuosa, responsable y autónoma y desarrollar su espíritu crítico. Prever, detectar y resolver pacíficamente los conflictos personales, familiares y sociales, así como las posibles situaciones de violencia."],
    ["c", "Fomentar la igualdad efectiva de derechos y oportunidades de mujeres y hombres, analizar y valorar críticamente las desigualdades existentes, así como el reconocimiento y enseñanza del papel de las mujeres en la historia e impulsar la igualdad real y la no discriminación por razón de nacimiento, sexo, origen racial o étnico, discapacidad, edad, enfermedad, religión o creencias, orientación sexual o identidad de género o cualquier otra condición o circunstancia personal o social."],
    ["m", "Utilizar la educación física y el deporte para favorecer el desarrollo personal y social. Afianzar los hábitos de actividades físico-deportivas para favorecer el bienestar físico y mental, así como medio de desarrollo personal y social."],
    ["n", "Afianzar actitudes de respeto y prevención en el ámbito de la movilidad segura y saludable."]
  ];
  const CCLAVE_S = [
    ["CCL", "Competencia en comunicación lingüística", "Exponer y argumentar, debatir sobre el deporte en los medios, redactar reglamentos, fichas de entrenamiento y reflexiones del cuaderno."],
    ["CP", "Competencia plurilingüe", "Vocabulario deportivo en otras lenguas y práctica de juegos y danzas de diferentes culturas."],
    ["STEM", "Competencia matemática y en ciencia, tecnología e ingeniería", "Calcular la frecuencia cardiaca y las zonas de trabajo, interpretar baremos y gráficas de condición física, conocer la anatomía y fisiología del ejercicio y orientarse con mapas y brújula."],
    ["CD", "Competencia digital", "Usar aplicaciones de entrenamiento, pulsómetros y vídeo para analizar la técnica, con un uso seguro y crítico de las redes y de los datos personales."],
    ["CPSAA", "Competencia personal, social y de aprender a aprender", "Planificar y autorregular su propia actividad física, gestionar emociones y el estrés, fijarse metas y autoevaluarse."],
    ["CC", "Competencia ciudadana", "Juego limpio, igualdad de género, rechazo de la violencia en el deporte, movilidad sostenible y servicio a la comunidad."],
    ["CE", "Competencia emprendedora", "Diseñar y organizar torneos, recreos activos, coreografías y proyectos motores con iniciativa y liderazgo."],
    ["CCEC", "Competencia en conciencia y expresión culturales", "Valorar el patrimonio motriz (juegos y deportes tradicionales, danzas) y crear composiciones expresivas."]
  ];
  const CRIT_BY_S = {
    salud: ["1.1", "1.2", "1.3", "1.4", "1.5", "1.6"], cf: ["1.1", "1.2", "2.1", "2.3", "1.6", "1.5"], dep: ["2.2", "3.1", "3.2", "4.2", "4.1"], depo: ["2.2", "3.1", "3.2", "4.2", "4.1"], coop: ["2.1", "3.2", "3.3", "2.3", "4.3"],
    trad: ["4.1", "3.3", "3.1"], expr: ["4.3", "4.2", "2.1", "3.2"], hmb: ["2.3", "2.2", "1.3", "3.1"], nat: ["5.1", "5.2", "2.2", "1.3"], pm: ["2.3", "2.2", "3.2"], cog: ["2.2", "2.1", "3.3", "1.6"]
  };
  const SEQ_S = ["salud", "cf", "dep", "coop", "expr", "trad", "hmb", "nat", "cog"];
  const PRODUCTO_S = {
    salud: () => `Plan personal de hábitos saludables y protocolo de primeros auxilios (PAS y 112) presentado en vídeo o infografía.`,
    cf: () => `Programa personal de entrenamiento de 4 semanas basado en la valoración inicial (batería ALPHA-Fitness) y su evaluación final.`,
    dep: () => `Liga o torneo autogestionado por el alumnado con roles de arbitraje, entrenamiento, anotación y crónica deportiva.`,
    coop: () => `Montaje de acrosport o desafío físico cooperativo final con figuras diseñadas y evaluadas por los grupos.`,
    trad: () => `Jornada de juegos y deportes tradicionales dinamizada por el alumnado para los cursos inferiores, con fichas de reglas.`,
    expr: () => `Coreografía grupal con base musical representada ante la comunidad educativa.`,
    hmb: () => `Circuito técnico de habilidades específicas con vídeo de análisis y corrección de errores entre iguales.`,
    nat: () => `Carrera de orientación en el centro o el entorno con mapa elaborado por el alumnado y plan de seguridad.`,
    pm: () => `Circuito de habilidades motrices diseñado por equipos.`,
    cog: () => `Gymkana de retos motrices y de ingenio diseñada por los equipos para otros grupos.`
  };
  const SEC = EF.isSec();
  const NORMAS = SEC ? NORMAS_S : NORMAS_P, CCLAVE = SEC ? CCLAVE_S : CCLAVE_P, CRIT_BY = SEC ? CRIT_BY_S : CRIT_BY_P, SEQ = SEC ? SEQ_S : SEQ_P, PRODUCTO = SEC ? PRODUCTO_S : PRODUCTO_P;
  const objOf = p => SEC ? (+p.curso >= 5 ? OBJ_BACH : OBJ_ESO) : OBJ_P;
  const rdOf = p => SEC ? (+p.curso >= 5 ? "Real Decreto 243/2022" : "Real Decreto 217/2022") : "Real Decreto 157/2022";
  const SES_MIN = SEC ? 55 : 45, SES_DEF = SEC ? 2 : 3;
  const equipoDoc = SEC ? "departamento didáctico" : "equipo de ciclo";
  const COMP_SABER = { 1: ["A"], 2: ["B", "C"], 3: ["D"], 4: ["E"], 5: ["F"] };
  const UNIT_COL = ["#2457A6", "#1E7A4F", "#C23B2E", "#B8860B", "#6E4AA8", "#0E8C7F", "#D9579A", "#E8792B", "#5B6B80", "#8A6410"];

  /* ================= FECHAS Y SESIONES ================= */
  const yearStart = () => { const d = new Date(); return d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1; };
  const TRI = y => ({ t1: [`${y}-09-10`, `${y}-12-19`], t2: [`${y + 1}-01-08`, `${y + 1}-03-27`], t3: [`${y + 1}-04-06`, `${y + 1}-06-19`] });
  const PERIODOS = [["curso", "Curso completo"], ["t1", "1.er trimestre"], ["t2", "2.º trimestre"], ["t3", "3.er trimestre"], ["meses", "3 meses"], ["custom", "Personalizado"]];
  function periodoFechas(tipo, y, ini, fin) {
    const T = TRI(y);
    if (tipo === "curso") return [T.t1[0], T.t3[1]];
    if (T[tipo]) return T[tipo];
    if (tipo === "meses") { const s = ini || iso(); const d = parse(s); d.setMonth(d.getMonth() + 3); return [s, iso(d)]; }
    return [ini || T.t1[0], fin || T.t3[1]];
  }
  const trimestreDe = (s, y) => { const T = TRI(y); if (s <= T.t1[1]) return 1; if (s <= T.t2[1]) return 2; return 3; };
  /* días con clase de EF dentro del periodo, según el horario de las clases de la programación */
  /* tramos semanales de una clase en el horario (0 si no está puesta) */
  const weeklySlots = cid => { const st = S().settings, H = st.horario || {}; let n = 0; for (let w = 1; w <= 5; w++) n += st.slots.filter(sl => !sl.recreo && (H[w] || {})[sl.id] === cid).length; return n; };
  /* clase de referencia: la que más sesiones tiene en el horario */
  const refClass = p => (p.classIds || []).map(id => [id, weeklySlots(id)]).sort((a, b) => b[1] - a[1]).filter(x => x[1] > 0).map(x => x[0])[0] || null;
  /* días con clase de EF dentro del periodo. Si se ha elegido un número de sesiones por semana, o si la clase no tiene
     tramos en el horario, se reparten en días fijos (L-X-V para 3). */
  function sessionDates(p) {
    const st = S().settings, H = st.horario || {}, cls = refClass(p), fixed = p.sesSem || (cls ? 0 : SES_DEF);
    const fest = new Set(S().events.filter(e => e.type === "festivo").flatMap(e => { const out = []; let d = e.date; const end = e.end || e.date; let g = 0; while (d <= end && g < 60) { out.push(d); d = addDays(d, 1); g++; } return out; }));
    const perDay = w => fixed ? ([0, [1], [1, 4], [1, 3, 5], [1, 2, 4, 5], [1, 2, 3, 4, 5]][Math.min(5, fixed)].includes(w) ? 1 : 0) : st.slots.filter(sl => !sl.recreo && (H[w] || {})[sl.id] === cls).length;
    const out = []; let d = p.ini, g = 0;
    const T = TRI(p.y || yearStart());
    const vac = s => (s > T.t1[1] && s < T.t2[0]) || (s > T.t2[1] && s < T.t3[0]);
    while (d <= p.fin && g < 400) { const w = dow(d); if (w <= 5 && !fest.has(d) && !vac(d)) for (let k = 0; k < perDay(w); k++) out.push(d); d = addDays(d, 1); g++; }
    return out;
  }
  const sesPorSemana = p => { if (p.sesSem) return p.sesSem; const c = refClass(p); return c ? weeklySlots(c) : SES_DEF; };
  /* reparte las SdAs por las fechas disponibles, en orden */
  function schedule(p) {
    const dates = sessionDates(p); let k = 0;
    const units = p.units.map((u, i) => { const a = EF.sda(u.sdaId); const n = a ? a.sessions.length : 0; const ini = dates[k] || null, fin = ini ? (dates[k + n - 1] || dates[dates.length - 1]) : null; const r = { u, a, i, n, ini, fin, over: k + n > dates.length, partial: !!ini && k + n > dates.length }; k += n; return r; }).filter(r => r.a);
    return { dates, units, total: units.reduce((s, r) => s + r.n, 0) };
  }

  /* ================= GENERACIÓN AUTOMÁTICA ================= */
  const critsFor = (cont, reg, curso) => { const ids = EF_CURR.criterios(reg, curso).map(c => c.id); return (CRIT_BY[cont] || []).filter(c => ids.includes(c)); };
  function seqFor(tipo, n, ini) {
    if (tipo === "curso") return SEQ.slice(0, n);
    if (tipo === "t1") return SEQ.slice(0, 3); if (tipo === "t2") return SEQ.slice(3, 6); if (tipo === "t3") return SEQ.slice(6, 9);
    const m = parse(ini).getMonth(), start = m >= 8 ? 0 : m <= 2 ? 3 : 6;
    return Array.from({ length: n }, (_, i) => SEQ[(start + i) % SEQ.length]);
  }
  function buildUnit(p, cont, nSes, th, opts) {
    const w = EF.pdWords(th), reg = p.reg, title = EF.pdUnitName(th, cont, p.hilo);
    const sessions = [];
    for (let i = 0; i < nSes; i++) {
      let games = [];
      if (opts.games) { const plan = EF.genSession({ curso: p.curso, min: SES_MIN, esp: "", cont, nMain: 2 }); games = plan.map(x => x.g.id); }
      const tt = i === 0 ? "Presentación del reto y evaluación inicial" : i === nSes - 1 ? "Producto final y autoevaluación" : `${EF.contName(cont)} ${i}`;
      sessions.push({ title: `${i + 1}. ${tt}`, games });
    }
    const a = { id: uid(), title, curso: p.curso, classIds: p.classIds.slice(), crits: critsFor(cont, reg, p.curso), producto: PRODUCTO[cont](w), cont, progId: p.id,
      desc: `${p.hilo ? `Dentro del hilo «${p.hilo}», cada ${w.alumno} afronta una nueva ${w.mision}. ` : ""}Esta situación de aprendizaje trabaja ${EF.contName(cont).toLowerCase()} mediante juegos y retos de dificultad creciente, y termina con un producto final compartido.`,
      instId: "", sessions };
    if (opts.rubric && a.crits.length) { const inst = EF.makeRubric("Rúbrica · " + title, reg, p.curso, a.crits, "rubrica", { progId: p.id }); a.instId = inst.id; }
    S().sdas.push(a);
    return a;
  }
  /* asegura que todos los criterios del curso aparecen en alguna SdA */
  function coverAll(p) {
    const all = EF_CURR.criterios(p.reg, p.curso).map(c => c.id);
    const L = p.units.map(u => EF.sda(u.sdaId)).filter(Boolean); if (!L.length) return;
    all.forEach(c => { if (L.some(a => a.crits.includes(c))) return; const same = L.filter(a => a.crits.some(x => x[0] === c[0])); const tgt = (same.length ? same : L).slice().sort((x, y) => x.crits.length - y.crits.length)[0]; tgt.crits = tgt.crits.concat(c).sort(); });
  }

  /* ================= VISTAS ================= */
  EF.progView = arg => {
    if (!arg[0]) return list();
    try { return detail(arg[0], arg[1]); }
    catch (e) {
      console.error(e); U.progId = arg[0];
      return `<div class="panel"><h3>No se ha podido mostrar esta programación</h3><p class="sm mut">${h(String(e.message || e))}</p><div class="row"><button class="btn" data-act="go" data-to="agenda/prog">${I("left")}Volver a la lista</button><button class="btn dan" data-act="pdDel">${I("trash")}Borrar programación</button></div></div>`;
    }
  };
  const pCur = () => S().progs.find(x => x.id === U.progId);
  const thOf = p => EF.pdTheme(p.theme && p.theme !== "auto" ? p.theme : EF.pdThemeFor([p.title, p.hilo, p.desc].join(" ")));

  function list() {
    const L = S().progs || [];
    return `<div class="head"><h2>Programación didáctica</h2><button class="btn pri" data-act="pdNew">${I("plus")}Nueva</button></div>
      ${L.length ? `<div class="pd-cards">${L.map(p => { const th = thOf(p); return `<div class="pd-cw"><button class="pd-card" data-act="go" data-to="agenda/prog/${p.id}"><div class="pd-card-art">${EF.pdCover(th, p.id, 800, 380)}</div><div class="pd-card-tx"><b style="font-family:${th.font}">${h(p.title)}</b><span>${EF.cursoTxt(p.curso)} · ${h(perTxt(p))} · ${p.units.length} SdAs</span></div></button><button class="pd-del" data-act="pdDelL" data-id="${p.id}" aria-label="Borrar ${h(p.title)}">${I("trash")}</button></div>`; }).join("")}</div>`
        : `<div class="panel">${EF.empty("book", "Crea la programación de un curso, un trimestre o el periodo que quieras. Escribe el hilo conductor (por ejemplo, «Viaje por el espacio») y la app propone las situaciones de aprendizaje, las reparte en tu horario y diseña el documento con esa temática.", `<button class="btn pri" data-act="pdNew">Crear programación</button>`)}</div>`}`;
  }
  const perTxt = p => p.periodo === "custom" || p.periodo === "meses" ? `${fmtDc(p.ini)} – ${fmtDc(p.fin)}` : (PERIODOS.find(x => x[0] === p.periodo) || ["", ""])[1];

  /* ----- asistente ----- */
  A.pdNew = () => {
    U.pdw = { periodo: "curso", curso: (EF.activeClass() || {}).curso || EF.defCurso(), classIds: EF.activeClass() ? [EF.activeClass().id] : [], auto: true, games: true, rubric: true };
    pdWizard();
  };
  function pdWizard() {
    const w = U.pdw, th = EF.pdTheme(EF.pdThemeFor((w.hilo || "") + " " + (w.title || "")));
    EF.sheet("Nueva programación", `<label class="f"><span>Hilo conductor o temática</span><input class="in" id="pw-hilo" value="${h(w.hilo || "")}" data-in="pdwHilo" placeholder="Ej.: Misión espacial: entrenamos para viajar a Marte" autofocus></label>
      <div class="pd-theme-prev" id="pw-th">${thPrev(th)}</div>
      <label class="f"><span>Título (opcional)</span><input class="in" id="pw-title" value="${h(w.title || "")}" placeholder="Si lo dejas vacío, se usa el hilo conductor"></label>
      <div class="grid2"><label class="f"><span>Curso</span><select class="in" id="pw-curso" data-ch="pdwCurso">${EF.cursoOpts(w.curso)}</select></label>
      <label class="f"><span>Curso escolar</span><input class="in" id="pw-ce" value="${yearStart()}/${yearStart() + 1}"></label></div>
      <label class="f"><span>Clases</span></label><div class="chips">${S().classes.map(c => `<button class="chip" data-act="pdwCls" data-id="${c.id}" aria-pressed="${w.classIds.includes(c.id)}">${h(c.name)}</button>`).join("") || `<span class="mut sm">Sin clases: se supondrán ${SES_DEF} sesiones por semana.</span>`}</div>
      <label class="f" style="margin-top:12px"><span>Periodo</span></label>${EF.chipsHtml(PERIODOS, w.periodo, "pdwPer")}
      <div class="grid2" id="pw-dates" ${w.periodo === "custom" || w.periodo === "meses" ? "" : "hidden"}><label class="f"><span>Desde</span><input class="in" type="date" id="pw-ini" value="${w.ini || iso()}"></label><label class="f"><span>Hasta</span><input class="in" type="date" id="pw-fin" value="${w.fin || ""}"></label></div>
      <label class="f" style="margin-top:12px"><span>Descripción (opcional)</span><textarea class="in" id="pw-desc" rows="2" placeholder="Qué quieres conseguir, características del grupo, proyecto del centro…">${h(w.desc || "")}</textarea></label>
      <label class="check"><input type="checkbox" id="pw-auto" ${w.auto ? "checked" : ""}> Crear las situaciones de aprendizaje automáticamente</label>
      <label class="check"><input type="checkbox" id="pw-games" ${w.games ? "checked" : ""}> Rellenar sus sesiones con juegos del banco</label>
      <label class="check"><input type="checkbox" id="pw-rub" ${w.rubric ? "checked" : ""}> Crear una rúbrica para cada SdA</label>`,
      [{ label: "Cancelar", act: "closeSheet" }, { label: "Crear programación", act: "pdCreate", cls: "pri" }]);
  }
  const thPrev = th => `<div class="pd-theme-art">${EF.pdCover(th, th.k, 800, 260)}</div><span>Diseño: <b style="font-family:${th.font}">${h(th.n)}</b></span>`;
  let hiloT = null;
  A.pdwHilo = (d, el) => { U.pdw.hilo = el.value; clearTimeout(hiloT); hiloT = setTimeout(() => { const b = document.getElementById("pw-th"); if (b) b.innerHTML = thPrev(EF.pdTheme(EF.pdThemeFor(U.pdw.hilo))); }, 250); };
  A.pdwCurso = (d, el) => { U.pdw.curso = +el.value; };
  A.pdwCls = (d, el) => { const w = U.pdw; w.classIds = w.classIds.includes(d.id) ? w.classIds.filter(x => x !== d.id) : w.classIds.concat(d.id); el.setAttribute("aria-pressed", w.classIds.includes(d.id)); };
  A.pdwPer = (d, el) => { U.pdw.periodo = d.v; el.parentNode.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", x === el)); const b = document.getElementById("pw-dates"); if (b) b.hidden = !(d.v === "custom" || d.v === "meses"); };
  A.pdCreate = () => {
    const w = U.pdw, hilo = EF.fieldVal("pw-hilo").trim(), title = EF.fieldVal("pw-title").trim() || hilo || "Programación de Educación Física";
    const ce = EF.fieldVal("pw-ce").trim(), y = parseInt(ce, 10) || yearStart();
    const [ini, fin] = periodoFechas(w.periodo, y, EF.fieldVal("pw-ini"), EF.fieldVal("pw-fin"));
    if (fin <= ini) { EF.toast("La fecha final tiene que ser posterior a la inicial"); return; }
    const reg = EF.region();
    const p = { id: uid(), title, hilo, desc: EF.fieldVal("pw-desc").trim(), theme: "auto", curso: +EF.fieldVal("pw-curso") || w.curso, classIds: w.classIds.slice(), reg, y, cursoEsc: ce || `${y}/${y + 1}`,
      periodo: w.periodo, ini, fin, sesSem: 0, centro: S().settings.centro || "", docente: S().settings.nombre || "", units: [], metod: ["coop", "salud", "tgfu"].concat(hilo ? ["gamif"] : []), calif: reg === "MAD" ? "sda" : "crit", pesos: {}, txt: {}, created: iso() };
    S().progs = S().progs || []; S().progs.unshift(p);
    if (EF.fieldVal("pw-auto")) {
      const dates = sessionDates(p), weeks = Math.max(1, Math.round(dates.length / sesPorSemana(p)));
      const nU = p.periodo === "curso" ? 9 : Math.max(2, Math.min(5, Math.round(weeks / 4)));
      const conts = seqFor(p.periodo, nU, p.ini), per = Math.max(4, Math.min(12, Math.floor(dates.length / conts.length) || 6));
      const th = thOf(p), opts = { games: EF.fieldVal("pw-games"), rubric: EF.fieldVal("pw-rub") };
      conts.forEach(c => { const a = buildUnit(p, c, per, th, opts); p.units.push({ sdaId: a.id }); });
      coverAll(p);
    }
    EF.save(); EF.closeSheet(); EF.go("agenda/prog/" + p.id);
    EF.toast(p.units.length ? `Programación creada con ${p.units.length} situaciones de aprendizaje` : "Programación creada");
  };

  /* ----- detalle ----- */
  function detail(id, part) {
    const p = (S().progs || []).find(x => x.id === id); if (!p) return EF.empty("book", "Esta programación ya no existe.");
    U.progId = id; const th = thOf(p), sch = schedule(p), reg = p.reg || EF.region();
    const crit = EF_CURR.criterios(reg, p.curso), covered = new Set(sch.units.flatMap(r => r.a.crits)), miss = crit.filter(c => !covered.has(c.id));
    const autoK = EF.pdThemeFor([p.title, p.hilo, p.desc].join(" "));
    const tabs = [["", "Resumen"], ["sdas", "SdAs y calendario"], ["notas", "Calificaciones"], ["curriculo", "Currículo"], ["metodo", "Metodología y evaluación"], ["material", "Material"], ["textos", "Apartados"]];
    part = part || "";
    let out = `<div class="pd-hero" style="--pdf:${th.font}"><div class="pd-hero-art">${EF.pdCover(th, p.id, 800, 300)}</div><div class="pd-hero-tx ${th.dark ? "dk" : ""}"><button class="ibtn" data-act="go" data-to="agenda/prog" aria-label="Volver">${I("left")}</button><div class="grow"><h2>${h(p.title)}</h2><span>${EF.cursoTxt(p.curso, true)} · ${h(perTxt(p))}</span></div></div></div>
      <div class="row" style="margin:10px 0"><button class="btn pri" data-act="pdDoc">${I("book")}Ver documento</button><button class="btn" data-act="pdPrint">${I("down")}PDF</button><button class="btn" data-act="pdDocx">${I("down")}Word</button></div>
      <div class="pd-tabs">${tabs.map(t => `<button class="chip" data-act="go" data-to="agenda/prog/${p.id}${t[0] ? "/" + t[0] : ""}" aria-pressed="${part === t[0]}">${t[1]}</button>`).join("")}</div>`;
    if (!part) {
      out += `<div class="panel"><div class="grid2"><label class="f"><span>Título</span><input class="in" data-ch="pdSet" data-k="title" value="${h(p.title)}"></label><label class="f"><span>Hilo conductor</span><input class="in" data-ch="pdSet" data-k="hilo" value="${h(p.hilo)}"></label></div>
        <label class="f"><span>Descripción</span><textarea class="in" rows="2" data-ch="pdSet" data-k="desc">${h(p.desc)}</textarea></label>
        <label class="f"><span>Diseño del documento</span><select class="in" data-ch="pdTheme"><option value="auto">Automático según el hilo (${h(EF.pdTheme(autoK).n)})</option>${Object.values(EF.PD_THEMES).map(t => `<option value="${t.k}" ${p.theme === t.k ? "selected" : ""}>${h(t.n)}</option>`).join("")}</select></label>
        <div class="grid2"><label class="f"><span>Centro</span><input class="in" data-ch="pdSet" data-k="centro" value="${h(p.centro)}" placeholder="CEIP…"></label><label class="f"><span>Docente</span><input class="in" data-ch="pdSet" data-k="docente" value="${h(p.docente)}"></label>
        <label class="f"><span>Curso</span><select class="in" data-ch="pdCurso">${EF.cursoOpts(p.curso)}</select></label><label class="f"><span>Curso escolar</span><input class="in" data-ch="pdSet" data-k="cursoEsc" value="${h(p.cursoEsc)}"></label></div>
        <label class="f"><span>Clases</span></label><div class="chips">${S().classes.map(c => `<button class="chip" data-act="pdCls" data-id="${c.id}" aria-pressed="${p.classIds.includes(c.id)}">${h(c.name)}</button>`).join("") || `<span class="mut sm">Sin clases.</span>`}</div>
        <label class="f" style="margin-top:12px"><span>Periodo</span></label>${EF.chipsHtml(PERIODOS, p.periodo, "pdPer")}
        <div class="grid2"><label class="f"><span>Desde</span><input class="in" type="date" data-ch="pdDate" data-k="ini" value="${p.ini}"></label><label class="f"><span>Hasta</span><input class="in" type="date" data-ch="pdDate" data-k="fin" value="${p.fin}"></label>
        <label class="f"><span>Sesiones por semana</span><select class="in" data-ch="pdSes"><option value="0">${refClass(p) ? `Según mi horario (${weeklySlots(refClass(p))})` : "Según mi horario (sin tramos: 3)"}</option>${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${+p.sesSem === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div></div>
        <div class="panel pd-stats"><div><b>${sch.units.length}</b><span>SdAs</span></div><div><b>${sch.total}/${sch.dates.length}</b><span>sesiones usadas / disponibles</span></div><div><b>${crit.length - miss.length}/${crit.length}</b><span>criterios trabajados</span></div></div>
        ${!p.sesSem && p.classIds.length && !refClass(p) ? `<div class="panel warnp">${p.classIds.map(id => h((EF.cls(id) || {}).name || "")).join(", ")} no ${p.classIds.length > 1 ? "tienen" : "tiene"} tramos en tu horario, así que se calculan 3 sesiones por semana (lunes, miércoles y viernes). Para usar tu horario real, configúralo en Más › Mi horario, o elige aquí abajo las sesiones por semana.</div>` : ""}
        ${miss.length ? `<div class="panel warnp">Faltan criterios por trabajar: <b>${miss.map(c => c.id).join(", ")}</b>. <button class="btn sm" data-act="pdCover">Repartirlos en las SdAs</button></div>` : ""}
        ${sch.total > sch.dates.length ? `<div class="panel warnp">Las SdAs suman ${sch.total} sesiones, pero en el periodo solo hay ${sch.dates.length}. <button class="btn sm" data-act="pdFit">Ajustar sesiones</button></div>` : ""}
        <div class="panel"><div class="head"><h3>Temporalización</h3></div>${timelineSvg(p, sch, th)}</div>
        <div class="row"><button class="btn" data-act="pdDup">${I("copy")}Duplicar</button><button class="btn dan" data-act="pdDel">${I("trash")}Borrar</button></div>`;
    } else if (part === "sdas") {
      out += `<div class="panel"><div class="head"><h3>Situaciones de aprendizaje</h3></div><p class="mut sm">El orden de la lista es el orden en el calendario. Las fechas salen de tu horario (${sesPorSemana(p)} ${sesPorSemana(p) === 1 ? "sesión" : "sesiones"} por semana) y descuentan vacaciones y festivos del calendario.</p>
        ${sch.units.map((r, i) => `<div class="pd-unit" style="--uc:${UNIT_COL[i % UNIT_COL.length]}"><div class="row nw"><span class="code">${i + 1}</span><a class="grow t" href="#/agenda/sdas/${r.a.id}">${h(r.a.title)}</a>
          <button class="ibtn" data-act="pdProjU" data-id="${r.a.id}" aria-label="Proyectar una sesión">${I("full")}</button><button class="ibtn" data-act="pdMove" data-i="${r.i}" data-d="-1" aria-label="Subir">${I("up")}</button><button class="ibtn" data-act="pdMove" data-i="${r.i}" data-d="1" aria-label="Bajar">${I("down")}</button><button class="ibtn" data-act="pdUnitDel" data-i="${r.i}" aria-label="Quitar de la programación">${I("x")}</button></div>
          <div class="s">${r.ini ? `${fmtDc(r.ini)} – ${fmtDc(r.fin)}${r.partial ? ` <span style="color:var(--rojo)">· no cabe entera</span>` : ""}` : `<span style="color:var(--rojo)">No cabe en el periodo</span>`} · <span class="row nw" style="display:inline-flex;gap:4px"><button class="btn sm stp" data-act="pdSesN" data-id="${r.a.id}" data-d="-1">−</button><b>${r.n} sesiones</b><button class="btn sm stp" data-act="pdSesN" data-id="${r.a.id}" data-d="1">+</button></span></div>
          <div class="s">Criterios: ${r.a.crits.join(", ") || "ninguno"}${r.a.producto ? ` · Producto: ${h(r.a.producto)}` : ""}</div>${(() => { const x = r.a.x || {}, m = (x.mat || []).length, c = (x.comps || []).length, mt = (x.metod || []).length; return m || c || mt ? `<div class="sxi">${m ? `<span>📦 ${m} materiales</span>` : ""}${mt ? `<span>🧭 ${mt} metodologías</span>` : ""}${c ? `<span>⭐ ${c} complementaria${c > 1 ? "s" : ""}</span>` : ""}</div>` : ""; })()}</div>`).join("") || EF.empty("book", "Aún no hay SdAs en esta programación.")}
        <div class="row" style="margin-top:10px"><button class="btn sm" data-act="pdAddNew">${I("plus")}Crear SdA de un contenido</button>${S().sdas.filter(a => !p.units.some(u => u.sdaId === a.id)).length ? `<button class="btn sm" data-act="pdAddEx">${I("plus")}Añadir SdA existente</button>` : ""}<button class="btn sm" data-act="pdFit">${I("sparkle")}Ajustar sesiones al periodo</button></div></div>
        <div class="panel"><div class="head"><h3>Temporalización</h3></div>${timelineSvg(p, sch, th)}</div>
        <div class="panel"><div class="head"><h3>Llevar a mi agenda</h3></div><p class="mut sm">Coloca todas las sesiones en los tramos de tus clases, por orden y desde el inicio del periodo. No toca las sesiones que ya tengan contenido.</p>
        ${p.classIds.length ? `<button class="btn pri" data-act="pdToAgenda">${I("sparkle")}Colocar ${sch.total} sesiones en la agenda</button>` : `<p class="sm">Elige al menos una clase en «Resumen».</p>`}</div>`;
    } else if (part === "notas") {
      out += EF.progGradesView(p, sch);
    } else if (part === "curriculo") {
      out += `<div class="panel"><div class="head"><h3>Criterios de evaluación × SdAs</h3><span class="tag">${h(EF_CURR.REG[reg].nombre)} · ${EF.cursoTxt(p.curso)}</span></div><p class="mut sm">Toca una casilla para añadir o quitar ese criterio de la SdA.</p>
        <div class="tbl-wrap"><table class="tbl pd-mx"><thead><tr><th>Criterio</th>${sch.units.map((r, i) => `<th title="${h(r.a.title)}"><span class="ux" style="--uc:${UNIT_COL[i % UNIT_COL.length]}">${i + 1}</span></th>`).join("")}<th>Total</th></tr></thead><tbody>
        ${crit.map(c => { const n = sch.units.filter(r => r.a.crits.includes(c.id)).length; return `<tr class="${n ? "" : "miss"}"><td><b>${c.id}</b> ${h(c.brief)}</td>${sch.units.map(r => `<td><button class="mx ${r.a.crits.includes(c.id) ? "on" : ""}" data-act="pdMx" data-s="${r.a.id}" data-c="${c.id}" aria-label="${c.id} en ${h(r.a.title)}"></button></td>`).join("")}<td><b>${n}</b></td></tr>`; }).join("")}</tbody></table></div></div>
        <div class="panel"><div class="head"><h3>Competencias específicas</h3></div>${EF_CURR.COMPS.map(cp => { const n = sch.units.filter(r => r.a.crits.some(c => +c[0] === cp.n)).length; return `<div class="pd-bar"><span>CE${cp.n}. ${h(cp.t)}</span><i style="--w:${sch.units.length ? Math.round(n / sch.units.length * 100) : 0}%"></i><b>${n}</b></div>`; }).join("")}</div>
        <div class="panel"><div class="head"><h3>Saberes básicos</h3></div>${Object.entries(EF_CURR.SABERES).map(([k, t]) => { const n = sch.units.filter(r => r.a.crits.some(c => (COMP_SABER[+c[0]] || []).includes(k))).length; return `<div class="pd-bar"><span>${k}. ${h(t)}</span><i style="--w:${sch.units.length ? Math.round(n / sch.units.length * 100) : 0}%"></i><b>${n}</b></div>`; }).join("")}</div>`;
    } else if (part === "metodo") {
      const tot = sch.units.reduce((s, r) => s + pesoOf(p, r, sch), 0);
      out += `<div class="panel"><div class="head"><h3>Modelos y metodologías</h3></div><div class="chips">${METOD.map(m => `<button class="chip" data-act="pdMet" data-v="${m[0]}" aria-pressed="${p.metod.includes(m[0])}">${h(m[1])}</button>`).join("")}</div></div>
        <div class="panel"><div class="head"><h3>Criterios de calificación</h3></div>${EF.chipsHtml([["crit", "Por criterios de evaluación"], ["sda", "Por situaciones de aprendizaje"]], p.calif, "pdCalif")}
        ${p.calif === "sda" ? `<p class="mut sm" style="margin-top:8px">Peso de cada SdA en la nota del área. Por defecto, proporcional a sus sesiones.</p>${sch.units.map(r => `<div class="row nw" style="margin-top:6px"><span class="grow sm">${h(r.a.title)}</span><input class="in" style="width:80px;text-align:center" type="number" min="0" max="100" data-ch="pdPeso" data-id="${r.a.id}" value="${pesoOf(p, r, sch)}"><span>%</span></div>`).join("")}<p class="sm" style="margin-top:6px">Total: <b style="color:${Math.round(tot) === 100 ? "var(--verde)" : "var(--rojo)"}">${Math.round(tot)} %</b></p>`
          : `<p class="mut sm" style="margin-top:8px">Todos los criterios de evaluación del curso tienen el mismo peso. La nota de cada criterio es la media de las evaluaciones en las que aparece (lo calcula la app en Evaluar › Notas por criterio).</p>`}</div>`;
    } else if (part === "material") {
      if (!Array.isArray(p.mat)) p.mat = [];
      const have = new Set(p.mat.map(m => EF.matParse(m).key));
      const fromSda = [...new Set(sch.units.flatMap(r => (r.a.x && r.a.x.mat) || []))].filter(m => !have.has(EF.matParse(m).key));
      U.matSug = fromSda;
      out += `<div class="panel sx"><div class="head"><h3>${I("box")}Material de la programación</h3><span class="tag">${p.mat.length}</span></div>
        <p class="mut sm">Es el material que aparece en el apartado «Recursos» del documento. Toca un material para cambiar la cantidad o quitarlo.</p>
        ${EF.matBlock("prog", p.mat, fromSda, "Está en las SdAs de esta programación:")}</div>
        ${!p.mat.length ? `<p class="xs mut">Mientras esta lista esté vacía, el documento usa el material de las SdAs${fromSda.length ? "" : " o, si no tienen, el de tu inventario"}.</p>` : ""}`;
    } else if (part === "textos") {
      out += `<div class="panel"><p class="mut sm">Estos apartados se escriben solos a partir de tus datos. Puedes cambiar cualquier texto; si lo borras, vuelve el automático. Las líneas que empiezan por «- » se convierten en listas.</p></div>
        ${EDIT.map(k => { const own = p.txt[k] != null; return `<div class="panel"><div class="head"><h3>${h(SEC_T[k])}</h3>${own ? `<button class="btn sm" data-act="pdTxtReset" data-k="${k}">Volver al automático</button>` : `<span class="tag">Automático</span>`}</div><textarea class="in" rows="7" data-ch="pdTxt" data-k="${k}">${h(secText(p, k))}</textarea></div>`; }).join("")}`;
    }
    return out;
  }
  const pesoOf = (p, r, sch) => p.pesos[r.a.id] != null ? +p.pesos[r.a.id] : Math.round(r.n / Math.max(1, sch.total) * 1000) / 10;

  /* ----- acciones ----- */
  A.pdSet = (d, el) => { pCur()[d.k] = el.value; EF.save(); if (d.k === "title" || d.k === "hilo" || d.k === "desc") EF.rerender(); };
  A.pdTheme = (d, el) => { pCur().theme = el.value; EF.save(); EF.rerender(); };
  A.pdCurso = (d, el) => { pCur().curso = +el.value; EF.save(); EF.rerender(); };
  A.pdCls = d => { const p = pCur(); p.classIds = p.classIds.includes(d.id) ? p.classIds.filter(x => x !== d.id) : p.classIds.concat(d.id); EF.save(); EF.rerender(); };
  A.pdPer = d => { const p = pCur(); p.periodo = d.v; [p.ini, p.fin] = periodoFechas(d.v, p.y || yearStart(), p.ini, p.fin); EF.save(); EF.rerender(); };
  A.pdDate = (d, el) => { const p = pCur(); if (!el.value) return; p[d.k] = el.value; p.periodo = "custom"; EF.save(); EF.rerender(); };
  A.pdSes = (d, el) => { pCur().sesSem = +el.value; EF.save(); EF.rerender(); };
  A.pdCover = () => { coverAll(pCur()); EF.save(); EF.toast("Criterios repartidos"); EF.rerender(); };
  A.pdFit = () => {
    const p = pCur(), sch = schedule(p), n = sch.units.length; if (!n) return;
    if (!sch.dates.length) { EF.toast("No hay días de clase en el periodo: revisa las fechas"); return; }
    const per = Math.max(2, Math.floor(sch.dates.length / n)); let extra = sch.dates.length - per * n;
    sch.units.forEach(r => { let want = per + (extra-- > 0 ? 1 : 0); const ss = r.a.sessions; while (ss.length > want) { if (EF.sdaSesRemoved) EF.sdaSesRemoved(r.a, ss.length - 2); ss.splice(ss.length - 2, 1); } while (ss.length < want) ss.splice(ss.length - 1, 0, { title: `${ss.length}. ${r.a.cont ? EF.contName(r.a.cont) : "Sesión"}`, games: [] }); ss.forEach((s, k) => { s.title = s.title.replace(/^\d+\.\s*/, (k + 1) + ". "); }); });
    EF.save(); EF.toast(`Cada SdA tiene ahora unas ${per} sesiones`); EF.rerender();
  };
  A.pdMove = d => { const p = pCur(), i = +d.i, j = i + +d.d; if (j < 0 || j >= p.units.length) return; [p.units[i], p.units[j]] = [p.units[j], p.units[i]]; EF.save(); EF.rerender(); };
  A.pdUnitDel = d => { const p = pCur(); p.units.splice(+d.i, 1); EF.save(); EF.toast("Quitada de la programación (la SdA sigue en SdAs)"); EF.rerender(); };
  A.pdSesN = d => { const a = EF.sda(d.id), k = +d.d; if (k > 0) a.sessions.splice(Math.max(0, a.sessions.length - 1), 0, { title: `${a.sessions.length}. Sesión`, games: [] }); else if (a.sessions.length > 1) { if (EF.sdaSesRemoved) EF.sdaSesRemoved(a, a.sessions.length - 2); a.sessions.splice(a.sessions.length - 2, 1); } a.sessions.forEach((s, i) => { s.title = s.title.replace(/^\d+\.\s*/, (i + 1) + ". "); }); EF.save(); EF.rerender(); };
  A.pdMx = d => { const a = EF.sda(d.s); a.crits = a.crits.includes(d.c) ? a.crits.filter(x => x !== d.c) : a.crits.concat(d.c).sort(); EF.save(); EF.rerender(); };
  A.pdMet = (d, el) => { const p = pCur(); p.metod = p.metod.includes(d.v) ? p.metod.filter(x => x !== d.v) : p.metod.concat(d.v); el.setAttribute("aria-pressed", p.metod.includes(d.v)); EF.save(); };
  A.pdCalif = d => { pCur().calif = d.v; EF.save(); EF.rerender(); };
  A.pdPeso = (d, el) => { pCur().pesos[d.id] = +el.value; EF.save(); EF.rerender(); };
  A.pdTxt = (d, el) => { const p = pCur(); if (el.value.trim()) p.txt[d.k] = el.value; else delete p.txt[d.k]; EF.save(); EF.rerender(); };
  A.pdTxtReset = d => { delete pCur().txt[d.k]; EF.save(); EF.rerender(); };
  A.pdAddNew = () => { EF.sheet("Nueva SdA para la programación", `<p class="mut sm">Elige el contenido. Se crea con el nombre del tema, criterios, producto final y sesiones con juegos.</p><div class="chips">${EF.CONT.map(c => `<button class="chip" data-act="pdAddCont" data-v="${c[0]}">${h(c[1])}</button>`).join("")}</div>`); };
  A.pdAddCont = d => { const p = pCur(), a = buildUnit(p, d.v, 6, thOf(p), { games: true, rubric: false }); p.units.push({ sdaId: a.id }); EF.save(); EF.closeSheet(); EF.rerender(); };
  A.pdAddEx = () => { const p = pCur(); EF.sheet("Añadir SdA existente", `<ul class="list">${S().sdas.filter(a => !p.units.some(u => u.sdaId === a.id)).map(a => `<li class="tap" data-act="pdAddExOk" data-id="${a.id}"><div class="grow"><div class="t">${h(a.title)}</div><div class="s">${a.curso}.º · ${a.sessions.length} sesiones</div></div>${I("plus")}</li>`).join("")}</ul>`); };
  A.pdAddExOk = d => { pCur().units.push({ sdaId: d.id }); EF.save(); EF.closeSheet(); EF.rerender(); };
  A.pdDup = () => { const p = pCur(), c = JSON.parse(JSON.stringify(p)); c.id = uid(); c.title += " (copia)"; S().progs.unshift(c); EF.save(); EF.go("agenda/prog/" + c.id); };
  A.pdProjU = d => {
    const a = EF.sda(d.id);
    EF.sheet("Proyectar · " + a.title, `<ul class="list">${a.sessions.map((ss, i) => `<li class="${ss.games.length ? "tap" : ""}" ${ss.games.length ? `data-act="pdProjS" data-id="${a.id}" data-i="${i}"` : ""}><span class="code">${i + 1}</span><div class="grow"><div class="t">${h(ss.title.replace(/^\d+\.\s*/, ""))}</div><div class="s">${ss.games.length ? ss.games.length + " juegos" : "Sin juegos: añádelos en la SdA"}</div></div>${ss.games.length ? I("full") : ""}</li>`).join("")}</ul>`);
  };
  A.pdProjS = d => { const a = EF.sda(d.id), i = +d.i, ss = a.sessions[i], p = pCur(); EF.projector({ title: ss.title.replace(/^\d+\.\s*/, ""), games: ss.games, classId: (p && p.classIds[0]) || a.classIds[0], sdaId: a.id, sdaN: i + 1, day: EF.iso() }); };
  A.pdDelL = d => { U.progId = d.id; A.pdDel(); };
  A.pdDel = () => { const p = pCur(); if (!p) return; EF.confirm("Borrar programación", `¿Borrar «${h(p.title)}»?`, "Borrar", v => { const ids = new Set(p.units.map(u => u.sdaId));
      if (v && v["pd-del-ins"]) { const iids = new Set(S().insts.filter(i => i.progId === p.id || S().sdas.some(a => ids.has(a.id) && a.instId === i.id)).map(i => i.id)); S().insts = S().insts.filter(i => !iids.has(i.id)); S().evals = S().evals.filter(e => !iids.has(e.instId)); S().sdas.forEach(a => { if (iids.has(a.instId)) a.instId = ""; }); }
      if (v && v["pd-del-sdas"]) S().sdas = S().sdas.filter(a => !ids.has(a.id)); S().progs = S().progs.filter(x => x.id !== p.id); EF.save(); if (location.hash === "#/agenda/prog") EF.rerender(); else EF.go("agenda/prog"); EF.toast("Programación borrada"); }, true, `<label class="check" style="margin-top:8px"><input type="checkbox" id="pd-del-sdas"> Borrar también sus ${p.units.length} SdAs</label>${(() => { const ids = new Set(p.units.map(u => u.sdaId)); const n = S().insts.filter(i => i.progId === p.id || S().sdas.some(a => ids.has(a.id) && a.instId === i.id)).length; return n ? `<label class="check"><input type="checkbox" id="pd-del-ins"> Borrar también sus ${n} instrumentos de evaluación (y las evaluaciones hechas con ellos)</label>` : ""; })()}`); };
  A.pdToAgenda = () => {
    const p = pCur(), sch = schedule(p); let n = 0;
    p.classIds.forEach(cid => {
      let from = p.ini;
      sch.units.forEach(r => { const res = EF.fillSda(r.a, cid, from); n += res.n; from = res.next; });
    });
    EF.save(); EF.toast(n ? `Colocadas ${n} sesiones en la agenda` : "No hay tramos libres de esas clases en el periodo");
  };

  /* ----- temporalización: trimestres, barras por SdA y calendario de sesiones ----- */
  function festSet() { return new Set(S().events.filter(e => e.type === "festivo").flatMap(e => { const out = []; let d = e.date; const end = e.end || e.date; let g = 0; while (d <= end && g < 60) { out.push(d); d = addDays(d, 1); g++; } return out; })); }
  function timelineSvg(p, sch, th, opts = {}) {
    if (!sch.units.length) return `<p class="mut sm">Añade SdAs para ver la temporalización.</p>`;
    const T = TRI(p.y || yearStart()), fest = festSet(), today = opts.doc ? "" : iso();
    const vac = s => s < T.t1[0] || (s > T.t1[1] && s < T.t2[0]) || (s > T.t2[1] && s < T.t3[0]) || s > T.t3[1];
    const t0 = parse(p.ini).getTime(), span = Math.max(1, parse(p.fin).getTime() - t0 + 864e5);
    const pc = s => Math.max(0, Math.min(100, (parse(s).getTime() - t0) / span * 100));
    const pcEnd = s => Math.max(0, Math.min(100, (parse(s).getTime() + 864e5 - t0) / span * 100));
    /* sesiones de cada SdA y días con actividades complementarias */
    const byDay = {}; let k = 0;
    sch.units.forEach((r, ui) => { for (let n = 0; n < r.n; n++) { const d = sch.dates[k + n]; if (d) (byDay[d] = byDay[d] || []).push(ui); } k += r.n; });
    const comp = {}; sch.units.forEach((r, ui) => ((r.a.x && r.a.x.comps) || []).forEach(c => { if (c.date) (comp[c.date] = comp[c.date] || []).push(c.title); }));
    const col = ui => UNIT_COL[ui % UNIT_COL.length];
    /* trimestres */
    const tris = ["t1", "t2", "t3"].map((key, i) => { const a = T[key][0] < p.ini ? p.ini : T[key][0], b = T[key][1] > p.fin ? p.fin : T[key][1]; if (a > b) return null; const us = sch.units.map((r, ui) => r.ini && r.ini <= b && r.fin >= a ? ui : -1).filter(x => x >= 0); const ns = sch.dates.filter(d => d >= a && d <= b).length, used = Object.keys(byDay).filter(d => d >= a && d <= b).reduce((s, d) => s + byDay[d].length, 0); return { i, a, b, us, ns, used }; }).filter(Boolean);
    const triHtml = `<div class="tl2-tris">${tris.map(t => `<div class="tl2-tri"><b>${t.i + 1}.${t.i === 1 ? "º" : "er"} trim.</b><span>${fmtDc(t.a)} – ${fmtDc(t.b)}</span><span><b class="tl2-ses">${t.used}</b>/${t.ns} ses.</span><div class="tl2-dots">${t.us.map(ui => `<i style="background:${col(ui)}">${ui + 1}</i>`).join("")}</div></div>`).join("")}</div>`;
    /* barras */
    const months = []; const d = parse(p.ini); d.setDate(1); while (iso(d) <= p.fin) { const s = iso(d); months.push(s < p.ini ? p.ini : s); d.setMonth(d.getMonth() + 1); }
    const vacBands = [[T.t1[1], T.t2[0]], [T.t2[1], T.t3[0]]].filter(([a, b]) => b > p.ini && a < p.fin).map(([a, b]) => `<i class="tl2-vac" style="left:${pc(addDays(a, 1))}%;width:${pc(b) - pc(addDays(a, 1))}%"></i>`).join("");
    const todayM = today >= p.ini && today <= p.fin ? `<i class="tl2-today" style="left:${pc(today) + (pcEnd(today) - pc(today)) / 2}%"></i>` : "";
    let lastX = -99; const axis = `<div class="tl2-axis">${months.map(m => { const x = pc(m); if (x - lastX < 8.5 || x > 95) return ""; lastX = x; return `<span style="left:${x}%">${MESES[parse(m).getMonth()].slice(0, 3)}</span>`; }).join("")}</div>`;
    const grid = months.map(m => `<i class="tl2-m" style="left:${pc(m)}%"></i>`).join("");
    const rows = sch.units.map((r, ui) => `<div class="tl2-row" style="--uc:${col(ui)}"><div class="tl2-lab"><span class="tl2-n">${ui + 1}</span><b>${h(r.a.title)}</b><small>${r.ini ? `${fmtDc(r.ini)} – ${fmtDc(r.fin)} · ${r.n} ses.` : "No cabe en el periodo"}${r.partial ? " · no cabe entera" : ""}</small></div>
      <div class="tl2-track">${grid}${vacBands}${r.ini ? `<i class="tl2-bar${r.partial ? " part" : ""}" style="left:${pc(r.ini)}%;width:${Math.max(1.5, pcEnd(r.fin) - pc(r.ini))}%"></i>` : ""}${todayM}</div></div>`).join("");
    /* calendario mensual */
    const cal = opts.noCal ? "" : `<div class="tl2-cal">${months.map(m0 => {
      const m = m0.slice(0, 7) + "-01", dm = parse(m), y = dm.getFullYear(), mo = dm.getMonth(), last = new Date(y, mo + 1, 0).getDate();
      const lead = (dm.getDay() + 6) % 7; let cells = "", nS = 0;
      for (let i = 0; i < (lead > 4 ? 0 : lead); i++) cells += `<i></i>`;
      for (let dd = 1; dd <= last; dd++) {
        const s = iso(new Date(y, mo, dd)), w = (new Date(y, mo, dd).getDay() + 6) % 7; if (w > 4) continue;
        const out = s < p.ini || s > p.fin, us = byDay[s] || [], off = !out && (fest.has(s) || vac(s)), cp = comp[s];
        if (us.length) nS += us.length;
        const bg = us.length ? (new Set(us).size > 1 ? `background:linear-gradient(135deg,${col(us[0])} 50%,${col(us[us.length - 1])} 50%)` : `background:${col(us[0])}`) : "";
        cells += `<i class="${out ? "o" : off ? "f" : us.length ? "s" : ""}${s === today ? " t" : ""}${cp ? " c" : ""}" style="${bg}" title="${s}${us.length ? " · SdA " + [...new Set(us)].map(u => u + 1).join(", ") : ""}${cp ? " · " + h(cp.join(", ")) : ""}">${dd}${us.length > 1 && new Set(us).size === 1 ? `<sup>${us.length}</sup>` : ""}</i>`;
      }
      return `<div class="tl2-mo"><div class="tl2-mh"><b>${MESES[mo]}</b><span>${nS ? nS + " ses." : ""}</span></div><div class="tl2-wd">${["L", "M", "X", "J", "V"].map(x => `<span>${x}</span>`).join("")}</div><div class="tl2-days">${cells}</div></div>`;
    }).join("")}</div>
    <div class="tl2-leg"><span><i class="s"></i>Sesión (color de la SdA)</span><span><i class="f"></i>Festivo o vacaciones</span>${Object.keys(comp).length ? `<span><i class="c"></i>Actividad complementaria</span>` : ""}${todayM ? `<span><i class="t"></i>Hoy</span>` : ""}</div>`;
    return `<div class="tl2">${triHtml}<div class="tl2-gantt">${axis}${rows}</div>${cal}</div>`;
  }

  /* ================= TEXTOS DE LOS APARTADOS ================= */
  const SEC_T = { intro: "Introducción y justificación", contexto: "Contextualización", hilo: "Hilo conductor y ambientación", metodo: "Metodología", diversidad: "Atención a la diversidad e inclusión", evaluacion: "Evaluación del aprendizaje", recursos: "Recursos, materiales y espacios", complementarias: "Actividades complementarias y extraescolares", transversales: "Elementos transversales y plan lector", evalprog: "Evaluación de la programación y de la práctica docente" };
  const EDIT = Object.keys(SEC_T);
  function secText(p, k) { return p.txt[k] != null ? p.txt[k] : autoText(p, k); }
  function autoText(p, k) {
    const th = thOf(p), w = EF.pdWords(th), reg = p.reg || EF.region(), sch = schedule(p), per = perTxt(p).toLowerCase();
    const cls = p.classIds.map(id => EF.cls(id)).filter(Boolean), nAl = cls.reduce((s, c) => s + c.students.length, 0), nSalud = cls.reduce((s, c) => s + c.students.filter(x => x.med).length, 0);
    const regN = EF_CURR.REG[reg].nombre;
    switch (k) {
      case "intro": return `La Educación Física contribuye de forma decisiva al desarrollo integral del alumnado: mejora su competencia motriz, favorece un estilo de vida activo y saludable, y ofrece un espacio privilegiado para aprender a convivir, cooperar y gestionar las emociones.
Esta programación concreta el currículo de ${regN} para ${EF.cursoTxt(p.curso, true)} durante ${per} (curso ${p.cursoEsc}). Se organiza en ${sch.units.length} situaciones de aprendizaje secuenciadas, contextualizadas y con un producto final cada una, de modo que el alumnado aplique lo aprendido en situaciones reales y significativas.${p.hilo ? `\nTodas ellas comparten el hilo conductor «${p.hilo}», que da sentido y continuidad a la propuesta y aumenta la motivación.` : ""}${p.desc ? "\n" + p.desc : ""}
El perfil de salida del alumnado al término de la enseñanza básica y los descriptores operativos de las competencias clave son el referente de las decisiones que se toman en este documento.`;
      case "contexto": return `Centro: ${p.centro || "[nombre y localidad del centro]"}.
Grupos: ${cls.length ? cls.map(c => `${c.name} (${c.students.length} alumnos)`).join(", ") : EF.cursoTxt(p.curso, true)}${nAl ? `, con un total de ${nAl} alumnos y alumnas` : ""}.
${nSalud ? `Hay ${nSalud} alumnos con avisos de salud registrados (asma, lesiones, alergias…), que se tienen en cuenta en la planificación de la intensidad, las pausas y los protocolos de actuación.\n` : ""}Sesiones de Educación Física: ${sesPorSemana(p)} por semana.
Espacios disponibles: pista exterior, gimnasio o sala polivalente y aula ordinaria para las sesiones de lluvia.
[Completa con las características del entorno socioeconómico, las líneas del Proyecto Educativo y los planes y programas del centro.]`;
      case "hilo": return p.hilo ? `Durante ${per}, el alumnado se convierte en ${w.alumno}s que viven la aventura «${p.hilo}». Cada situación de aprendizaje es una nueva ${w.mision} que hay que superar en ${w.equipo}.
- Al empezar cada SdA se presenta el reto con una breve historia, un vídeo o un mensaje misterioso.
- Los equipos son estables durante la SdA y cada miembro asume un rol (capitanía, material, ánimo, observación).
- Los logros se reconocen con ${w.premio} que se reflejan en un panel de progreso de la clase. Se premian el esfuerzo, la cooperación y el juego limpio, nunca solo el resultado.
- La ambientación (música, nombres de los juegos, carteles) se mantiene en todas las sesiones para dar continuidad.` : `Esta programación no tiene un hilo narrativo. Las situaciones de aprendizaje se conectan por su progresión: de la exploración de las propias posibilidades a la aplicación en situaciones de juego cada vez más complejas y cooperativas.`;
      case "metodo": return `Principios metodológicos: aprendizaje activo y significativo, globalización, inclusión, atención a la diversidad desde el Diseño Universal para el Aprendizaje (DUA), máximo tiempo de compromiso motor y evaluación formativa.
${METOD.filter(m => p.metod.includes(m[0])).map(m => `- ${m[1]}: ${m[2]}`).join("\n")}
Estilos de enseñanza, según la tarea y el momento de la SdA:
${ESTILOS.map(e => "- " + e).join("\n")}
Estructura de la sesión: ritual de entrada y calentamiento; parte principal con progresión de tareas; vuelta a la calma y reflexión final («¿Qué hemos aprendido? ¿Cómo nos hemos sentido?»).
Agrupamientos variados (individual, parejas, pequeños grupos y gran grupo), heterogéneos y flexibles, evitando que el alumnado haga sus propios equipos.`;
      case "diversidad": return `Se parte de los principios del Diseño Universal para el Aprendizaje (DUA):
- Múltiples formas de implicación: retos con varios niveles de dificultad, elección de tareas y metas personales.
- Múltiples formas de representación: explicación oral, demostración, pictogramas, fichas visuales y vídeos.
- Múltiples formas de acción y expresión: posibilidad de mostrar lo aprendido de diferentes maneras (práctica, explicación, dibujo, grabación).
Medidas generales: agrupamientos flexibles, tutoría entre iguales, adaptación de reglas, material (balones más blandos o grandes, distancias menores) y espacios, y refuerzo positivo.
Medidas específicas para el alumnado con necesidad específica de apoyo educativo, según su informe: adaptaciones de acceso, roles alternativos con participación activa y coordinación con el equipo de orientación y las familias.${nSalud ? `\nAlumnado con avisos de salud (${nSalud}): se conocen los protocolos, se adaptan intensidad y pausas, y se ofrecen alternativas cuando no puedan realizar alguna tarea.` : ""}
Alumnado con altas capacidades o alto nivel motor: tareas de ampliación, roles de liderazgo y diseño de variantes.`;
      case "evaluacion": {
        const insts = [...new Set(sch.units.map(r => r.a.instId).filter(Boolean))].map(id => EF.inst(id)).filter(Boolean);
        return `La evaluación es continua, formativa e integradora, y toma como referente los criterios de evaluación de las competencias específicas.
Momentos:
- Evaluación inicial al comienzo del curso y de cada SdA, para ajustar la planificación.
- Evaluación formativa durante las sesiones, con retroalimentación inmediata.
- Evaluación final o sumativa al terminar cada SdA, a partir del producto final y de los registros.
Procedimientos e instrumentos:
- Observación sistemática: registro diario de participación, esfuerzo, juego limpio y cooperación.
- Rúbricas, listas de cotejo y escalas de valoración vinculadas a los criterios${insts.length ? ` (${insts.map(i => i.name).join("; ")})` : ""}.
- Pruebas prácticas y de condición física${SEC ? " con baremos de referencia (batería ALPHA-Fitness) y comparación del alumno consigo mismo" : ", en las que cada alumno se compara consigo mismo"}.${SEC ? "\n- Cuaderno o portfolio del alumnado, trabajos y pruebas teóricas breves sobre los saberes conceptuales.\n- Fichas de retos con autoevaluación, coevaluación firmada por un compañero o compañera y heteroevaluación del docente." : ""}
- Autoevaluación y coevaluación al final de cada SdA.
Criterios de calificación: ${p.calif === "sda" ? `cada SdA aporta a la nota del área el peso indicado en la tabla de calificación; dentro de cada SdA, la nota sale de las rúbricas vinculadas a sus criterios.` : `todos los criterios de evaluación del curso tienen el mismo peso. La nota de cada criterio es la media de los instrumentos en los que se ha evaluado y la nota del área es la media de los criterios.`}
Escala: Insuficiente (1-4), Suficiente (5), Bien (6), Notable (7-8) y Sobresaliente (9-10).
Los procedimientos, instrumentos y criterios de calificación se dan a conocer al alumnado y a las familias al comienzo del curso.`;
      }
      case "recursos": { const sm = [...new Set(sch.units.flatMap(r => (r.a.x && r.a.x.mat) || []))], mat = (p.mat || []).length ? p.mat : sm.length ? sm : (S().material || []).map(m => m.name).filter(Boolean); return `Materiales: ${mat.length ? mat.slice(0, 40).join(", ") : "balones de distintos tamaños y pesos, aros, conos, picas, cuerdas, petos, colchonetas, bancos suecos, indiacas, discos voladores y material alternativo"}.
Material elaborado por el alumnado y reciclado cuando la SdA lo permita.
Espacios: ${(() => { const e = [...new Set(sch.units.flatMap(r => (r.a.x && r.a.x.esp) || []))]; return e.length && EF.SDA_LISTS ? e.map(k => EF.sdaLab(EF.SDA_LISTS.ESP, k).toLowerCase()).join(", ") + " y aula para las sesiones de lluvia" : "pista polideportiva, gimnasio, aula (sesiones de lluvia) y entorno próximo del centro"; })()}.
Recursos digitales: cronómetros e intervalos, marcador, pizarra táctica, generador de equipos y registro de evaluación (app EFicaz), altavoz para la música y, si procede, tableta para grabar y analizar la práctica.`; }
      case "complementarias": { const ev = S().events.filter(e => (e.type === "excursion" || e.type === "competicion") && e.date >= p.ini && e.date <= p.fin); const dia = { AND: "Día de Andalucía (28 de febrero): jornada de juegos populares andaluces.", MAD: "Día de la Comunidad de Madrid (2 de mayo): juegos tradicionales madrileños.", CLM: "Día de Castilla-La Mancha (31 de mayo): jornada de juegos y deportes tradicionales de la región.", EXT: "Día de Extremadura (8 de septiembre): juegos populares extremeños." }[reg];
        const sc = sch.units.flatMap((r, i) => ((r.a.x && r.a.x.comps) || []).map(c => `- ${c.title}${c.date ? ` (${fmtD(c.date)})` : ""}, vinculada a la SdA ${i + 1}${c.ses.length ? `, sesión ${c.ses.map(k => k + 1).join(", ")}` : ""}${c.desc ? `: ${c.desc}` : "."}`));
        return `${sc.length ? sc.join("\n") + "\n" : ""}${ev.length ? ev.map(e => `- ${fmtD(e.date)}: ${e.title}`).join("\n") + "\n" : ""}- Día Escolar de la No Violencia y la Paz (30 de enero): juegos cooperativos para todo el centro.
- Día Mundial de la Actividad Física (6 de abril): recreos activos organizados por el alumnado.
- ${dia}
- Salida al entorno natural o urbano próximo para aplicar la orientación y la movilidad segura.
- Jornada de cierre${p.hilo ? ` de «${p.hilo}»` : ""} con las familias, en la que se presentan los productos finales.
Todas las actividades son inclusivas y se adaptan para que pueda participar todo el alumnado.`; }
      case "transversales": return `- Igualdad entre ${SEC ? "chicos y chicas" : "niños y niñas"}: equipos mixtos, referentes deportivos de ambos sexos y rechazo de estereotipos.
- Educación para la salud: hábitos de higiene, hidratación, alimentación y descanso.
- Educación vial y movilidad activa: desplazamientos seguros y sostenibles al centro.
- Convivencia y educación emocional: resolución pacífica de conflictos y juego limpio.
- Sostenibilidad: cuidado del material y del entorno, y reutilización de materiales.
- Competencia digital: uso responsable de aplicaciones para registrar y analizar la práctica.
Plan lector: lectura de fichas de juegos y reglas, retos escritos${p.hilo ? ` ambientados en «${p.hilo}»` : ""}, lectura de noticias deportivas y redacción de normas consensuadas en clase.${reg === "AND" ? " Se contribuye así al tiempo diario de lectura planificada que establece la normativa andaluza." : ""}
Interdisciplinariedad: conexión con Matemáticas (medidas, tiempos, puntuaciones), ${SEC ? "Biología y Geología (anatomía y fisiología del ejercicio), Física y Química (fuerzas y palancas)" : "Ciencias de la Naturaleza (el cuerpo humano)"}, Música (ritmo y danza) y Lengua (expresión oral y escrita).`;
      case "evalprog": return `La programación se revisa al final de cada trimestre y se ajusta tras la evaluación inicial. Indicadores:
- Grado de consecución de los criterios de evaluación por el alumnado.
- Adecuación de la temporalización y de las situaciones de aprendizaje al grupo.
- Eficacia de la metodología, los agrupamientos y los recursos.
- Eficacia de las medidas de atención a la diversidad.
- Clima de aula, participación e implicación del alumnado.
- Coordinación con el ${equipoDoc} y comunicación con las familias.
Instrumentos: diario del docente, cuestionario de satisfacción del alumnado al terminar cada SdA, análisis de los resultados de evaluación y autoevaluación de la práctica docente con una escala de 1 a 4 para cada indicador. Las propuestas de mejora se recogen en la memoria final.`;
    }
    return "";
  }

  /* ================= DOCUMENTO (bloques comunes a pantalla, PDF y Word) ================= */
  function blocks(p) {
    const th = thOf(p), reg = p.reg || EF.region(), sch = schedule(p), crit = EF_CURR.criterios(reg, p.curso), B = [];
    const H1 = (n, t) => B.push({ t: "h1", n, text: t });
    const txt = s => { const lines = s.split("\n"); let ul = null; lines.forEach(l => { if (/^- /.test(l)) { if (!ul) { ul = { t: "ul", items: [] }; B.push(ul); } ul.items.push(l.slice(2)); } else { ul = null; if (l.trim()) B.push({ t: "p", text: l }); } }); };
    let n = 0;
    H1(++n, SEC_T.intro); txt(secText(p, "intro"));
    H1(++n, "Marco normativo"); B.push({ t: "ul", items: NORMAS.comun.concat(NORMAS[reg] || []) });
    H1(++n, SEC_T.contexto); txt(secText(p, "contexto"));
    H1(++n, SEC_T.hilo); txt(secText(p, "hilo"));
    H1(++n, "Objetivos de etapa"); B.push({ t: "p", text: "Esta programación contribuye especialmente a los siguientes objetivos de la etapa (artículo 7 del " + rdOf(p) + "):" }); B.push({ t: "ul", items: objOf(p).map(o => `${o.join(") ")}`) });
    H1(++n, "Contribución a las competencias clave"); B.push({ t: "table", head: ["Competencia clave", "Contribución desde la Educación Física"], rows: CCLAVE.map(c => [`${c[0]} · ${c[1]}`, c[2]]), w: [35, 65] });
    H1(++n, "Competencias específicas, criterios de evaluación y saberes básicos");
    B.push({ t: "table", head: ["Competencia específica", "Descripción"], rows: EF_CURR.COMPS.map((c, k) => [`CE${c.n}. ${c.t}`, SEC && +p.curso >= 5 ? EF_CURR.COMPS_BACH[k] : c.d]), w: [30, 70] });
    B.push({ t: "h2", text: `Criterios de evaluación de ${EF.cursoTxt(p.curso, true)} y SdAs en las que se trabajan` });
    B.push({ t: "table", head: ["Criterio", "Descripción", "SdAs"], rows: crit.map(c => [c.id, c.txt, sch.units.map((r, i) => r.a.crits.includes(c.id) ? String(i + 1) : "").filter(Boolean).join(", ") || "—"]), w: [10, 75, 15] });
    B.push({ t: "h2", text: "Saberes básicos" }); B.push({ t: "ul", items: Object.entries(EF_CURR.SABERES).map(([k, t]) => { const it = SEC && EF_CURR.SAB_ITEMS ? (EF_CURR.SAB_ITEMS[String(EF_CURR.cicloDe(p.curso))] || {})[k] : null; return `${k}. ${t}${it ? ": " + it.join("; ") + "." : ""}`; }) });
    if (!EF_CURR.REG[reg].literal) B.push({ t: "p", text: `Nota: en ${EF_CURR.REG[reg].nombre} los criterios se muestran resumidos. Para el documento oficial, usa la redacción literal de la norma.`, small: true });
    H1(++n, "Situaciones de aprendizaje");
    sch.units.forEach((r, i) => B.push({ t: "sda", i, r, crit, col: UNIT_COL[i % UNIT_COL.length] }));
    H1(++n, "Temporalización");
    B.push({ t: "timeline", sch });
    B.push({ t: "table", head: ["SdA", "Trimestre", "Fechas", "Sesiones"], rows: sch.units.map((r, i) => [`${i + 1}. ${r.a.title}`, r.ini ? trimestreDe(r.ini, p.y || yearStart()) + ".º" : "—", r.ini ? `${fmtDc(r.ini)} – ${fmtDc(r.fin)}` : "No cabe en el periodo", String(r.n)]), w: [50, 14, 24, 12] });
    H1(++n, SEC_T.metodo); txt(secText(p, "metodo"));
    H1(++n, SEC_T.diversidad); txt(secText(p, "diversidad"));
    H1(++n, SEC_T.evaluacion); txt(secText(p, "evaluacion"));
    if (p.calif === "sda") B.push({ t: "table", head: ["Situación de aprendizaje", "Peso en la calificación"], rows: sch.units.map(r => [r.a.title, pesoOf(p, r, sch) + " %"]), w: [75, 25] });
    H1(++n, SEC_T.recursos); txt(secText(p, "recursos"));
    H1(++n, SEC_T.complementarias); txt(secText(p, "complementarias"));
    H1(++n, SEC_T.transversales); txt(secText(p, "transversales"));
    H1(++n, SEC_T.evalprog); txt(secText(p, "evalprog"));
    return { th, sch, B };
  }
  const sdaInfo = (r, crit) => {
    const a = r.a, saber = [...new Set(a.crits.flatMap(c => COMP_SABER[+c[0]] || []))].sort();
    const games = [...new Set(a.sessions.flatMap(s => s.games))].map(id => EF.game(id)).filter(Boolean).slice(0, 8).map(g => g.name);
    return { comps: [...new Set(a.crits.map(c => "CE" + c[0]))].join(", "), crits: a.crits.map(c => { const x = crit.find(y => y.id === c); return c + (x ? " " + x.brief : ""); }), saber: saber.map(k => k + ". " + EF_CURR.SABERES[k]), games, inst: a.instId && EF.inst(a.instId) ? EF.inst(a.instId).name : "Rúbrica y registro de observación", extra: EF.sdaXRows ? EF.sdaXRows(a) : [] };
  };

  /* ----- HTML ----- */
  function docHtml(p) {
    const { th, sch, B } = blocks(p), cls = p.classIds.map(id => (EF.cls(id) || {}).name).filter(Boolean).join(", ");
    const light = th.dark && p.claro, pal = light ? Object.assign({}, th.pal, { paper: "#FFFFFF", ink: "#1E2233", head: th.pal.bg, acc: th.pal.bg === "#0B1033" ? "#4B3FC9" : "#5B2C8F" }) : th.pal;
    const bgUri = light ? "none" : EF.pdBgUri(th);
    const css = `.pd-doc{--ink:${pal.ink};--paper:${pal.paper};--acc:${pal.acc};--acc2:${pal.acc2};--acc3:${pal.acc3};--head:${pal.head};--fd:${th.font},'Barlow Condensed',sans-serif;background:${pal.paper} ${bgUri} repeat;color:${pal.ink}}
      .pd-doc .pd-frame{border-image:${EF.pdFrameUri(th)} 30 round}
      .pd-pframe{border-image:${EF.pdFrameUri(th)} 30 round}
      .pd-pbg{background:${pal.paper} ${bgUri} repeat}`;
    const ic = i => EF.pdIcon(th, 30, "h" + i);
    const tbl = b => `<table class="pd-t"><thead><tr>${b.head.map((x, i) => `<th style="width:${(b.w || [])[i] || ""}%">${h(x)}</th>`).join("")}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${h(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const toc = B.filter(b => b.t === "h1");
    const body = B.map(b => {
      if (b.t === "h1") return `<h2 class="pd-h1">${ic(b.n)}<span>${b.n}. ${h(b.text)}</span></h2>`;
      if (b.t === "h2") return `<h3 class="pd-h2">${h(b.text)}</h3>`;
      if (b.t === "p") return `<p${b.small ? ' class="pd-small"' : ""}>${h(b.text)}</p>`;
      if (b.t === "ul") return `<ul>${b.items.map(x => `<li>${h(x)}</li>`).join("")}</ul>`;
      if (b.t === "table") return tbl(b);
      if (b.t === "timeline") return `<div class="pd-tlw">${timelineSvg(p, b.sch, th, { doc: true })}</div>`;
      if (b.t === "sda") { const r = b.r, a = r.a, x = sdaInfo(r, b.crit); return `<div class="pd-sda" style="--uc:${b.col}"><div class="pd-sda-h"><span>${b.i + 1}</span><div><b>${h(a.title)}</b><small>${r.n} sesiones${r.ini ? ` · ${fmtDc(r.ini)} – ${fmtDc(r.fin)}` : ""}</small></div></div>
        <p>${h(a.desc || "")}</p>${a.producto ? `<p><b>Producto final:</b> ${h(a.producto)}</p>` : ""}
        <div class="pd-sda-g"><div><b>Competencias específicas</b><p>${h(x.comps || "—")}</p></div><div><b>Instrumento</b><p>${h(x.inst)}</p></div></div>
        <b>Criterios de evaluación</b><ul>${x.crits.map(c => `<li>${h(c)}</li>`).join("")}</ul><b>Saberes básicos</b><ul>${x.saber.map(c => `<li>${h(c)}</li>`).join("")}</ul>
        ${x.games.length ? `<b>Juegos y tareas</b><p>${h(x.games.join(" · "))}</p>` : ""}
        ${x.extra.length ? `<table class="pd-t pd-sx">${x.extra.map(e => `<tr><th>${h(e[0])}</th><td>${h(e[1]).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>` : ""}</div>`; }
      return "";
    }).join("");
    const cover = `<section class="pd-cover"><div class="pd-cover-art">${EF.pdCover(th, p.id, 800, 1130)}</div><div class="pd-cover-box">
      <div class="pd-kicker">Programación didáctica · Educación Física</div><h1>${h(p.title)}</h1>${p.hilo && p.hilo !== p.title ? `<p class="pd-sub">${h(p.hilo)}</p>` : ""}
      <table class="pd-data"><tr><td>Curso</td><td>${EF.cursoTxt(p.curso, true)}${cls ? " · " + h(cls) : ""}</td></tr><tr><td>Periodo</td><td>${h(perTxt(p))} (${fmtD(p.ini)} – ${fmtD(p.fin)})</td></tr><tr><td>Curso escolar</td><td>${h(p.cursoEsc)}</td></tr>${p.centro ? `<tr><td>Centro</td><td>${h(p.centro)}</td></tr>` : ""}${p.docente ? `<tr><td>Docente</td><td>${h(p.docente)}</td></tr>` : ""}<tr><td>Normativa</td><td>${h(EF_CURR.REG[p.reg || EF.region()].nombre)} · LOMLOE</td></tr></table></div></section>`;
    const index = `<section class="pd-index"><h2 class="pd-h1">${ic(0)}<span>Índice</span></h2><ol>${toc.map(t => `<li>${h(t.text)}</li>`).join("")}</ol></section>`;
    return { css, html: `<div class="pd-doc ${th.dark && !light ? "dark" : ""}" data-th="${th.k}">${cover}<table class="pd-flow"><thead><tr><td><div class="pd-sp"></div></td></tr></thead><tbody><tr><td><div class="pd-frame pd-content">${index}${body}</div></td></tr></tbody><tfoot><tr><td><div class="pd-sp"></div></td></tr></tfoot></table><div class="pd-pframe" aria-hidden="true"></div><div class="pd-pbg" aria-hidden="true"></div></div>` };
  }
  A.pdDoc = () => {
    const p = pCur(), d = docHtml(p);
    EF.closeStage(true);
    const v = document.createElement("div"); v.id = "stage"; v.className = "pd-view";
    v.innerHTML = `<div class="bar"><button class="ibtn" data-act="closeStage" aria-label="Cerrar">${I("left")}</button><h2 class="grow">${h(p.title)}</h2>${thOf(p).dark ? `<button class="btn sm" data-act="pdClaro" title="Fondo claro para imprimir">${p.claro ? "Fondo oscuro" : "Ahorrar tinta"}</button>` : ""}<button class="btn sm" data-act="pdPrint">${I("down")}PDF</button><button class="btn sm" data-act="pdDocx">${I("down")}Word</button></div><style>${d.css}</style><div class="pd-scroll">${d.html}</div>`;
    document.getElementById("layer").appendChild(v);
    EF.ui.stageStop = null;
  };
  A.pdClaro = () => { const p = pCur(); p.claro = !p.claro; EF.save(); A.pdDoc(); };
  /* imprime (o guarda en PDF) un documento HTML aislado del resto de la app */
  EF.printDoc = (css, html, name) => {
    let r = document.getElementById("print-root"); if (r) r.remove();
    r = document.createElement("div"); r.id = "print-root"; r.innerHTML = `<style>${css}</style>${html}`; document.body.appendChild(r);
    document.documentElement.classList.add("printing");
    const done = () => { document.documentElement.classList.remove("printing"); };
    const N = EF.native();
    setTimeout(() => {
      if (N && N.print) { N.print(EF.fname(name, "").replace(/\.$/, "")); setTimeout(done, 4000); EF.toast("Elige «Guardar como PDF» en la impresora"); }
      else { window.print(); setTimeout(done, 500); }
    }, 300);
  };
  A.pdPrint = () => { const p = pCur(), d = docHtml(p); EF.printDoc(d.css, d.html, p.title); };
  /* ----- Word (.docx) ----- */
  const WORD_BORDER = { espacio: "stars", mar: "compass", selva: "palmsColor", heroes: "lightning1", medieval: "celticKnotwork", olimpo: "classicalWave", prehistoria: "papyrus", circo: "circlesRectangles", invierno: "snowflakes", mundo: "earth2", detectives: "film", magia: "moons", egipto: "pyramids", musica: "musicNotes", robots: "weavingAngles", salud: "apples", naturaleza: "mapleLeaf", ef: "" };
  const WORD_FONT = { "'Orbitron'": "Bahnschrift", "'Cinzel'": "Georgia", "'Bangers'": "Impact", "'Pirata One'": "Georgia", "'Fredoka'": "Arial Rounded MT Bold", "'Barlow Condensed'": "Arial Narrow" };
  const xe = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const hx = c => c.replace("#", "").toUpperCase();
  async function coverPng(th, seed) {
    const svg = EF.pdCover(th, seed, 1600, 900).replace('preserveAspectRatio="xMidYMid slice"', 'width="1600" height="900"');
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
      const img = new Image(); await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
      const c = document.createElement("canvas"); c.width = 1600; c.height = 900; c.getContext("2d").drawImage(img, 0, 0, 1600, 900);
      const b = await new Promise(res => c.toBlob(res, "image/png")); return new Uint8Array(await b.arrayBuffer());
    } catch (e) { return null; } finally { URL.revokeObjectURL(url); }
  }
  function docxXml(p, hasImg) {
    const { th, sch, B } = blocks(p), pal = th.pal, font = WORD_FONT[th.font] || "Arial", acc = hx(pal.dark || th.dark ? pal.acc : pal.acc);
    const ink = th.dark ? "1F1F1F" : hx(pal.ink);
    const run = (t, o) => `<w:r><w:rPr>${o && o.b ? "<w:b/>" : ""}${o && o.font ? `<w:rFonts w:ascii="${o.font}" w:hAnsi="${o.font}"/>` : ""}${o && o.c ? `<w:color w:val="${o.c}"/>` : ""}${o && o.sz ? `<w:sz w:val="${o.sz}"/>` : ""}</w:rPr><w:t xml:space="preserve">${xe(t)}</w:t></w:r>`;
    const P = (inner, ppr) => `<w:p>${ppr ? `<w:pPr>${ppr}</w:pPr>` : ""}${inner}</w:p>`;
    const cell = (t, w, o) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="pct"/>${o && o.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>` : ""}</w:tcPr>${P(run(t, o && o.head ? { b: true, c: "FFFFFF" } : null), '<w:spacing w:after="40"/>')}</w:tc>`;
    const table = b => { const ws = (b.w || b.head.map(() => 100 / b.head.length)).map(x => Math.round(x * 50)); return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map(k => `<w:${k} w:val="single" w:sz="4" w:color="BFBFBF"/>`).join("")}</w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr>
      <w:tr><w:trPr><w:tblHeader/></w:trPr>${b.head.map((x, i) => cell(x, ws[i], { fill: acc, head: true })).join("")}</w:tr>${b.rows.map((r, k) => `<w:tr>${r.map((x, i) => cell(x, ws[i], k % 2 ? { fill: "F4F4F4" } : null)).join("")}</w:tr>`).join("")}</w:tbl>${P("")}`; };
    const li = t => P(run("•  " + t), '<w:ind w:left="360" w:hanging="220"/><w:spacing w:after="60"/>');
    let body = "";
    if (hasImg) body += P(`<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="5760000" cy="3240000"/><wp:docPr id="1" name="Portada"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="portada.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rImg"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="5760000" cy="3240000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`, '<w:jc w:val="center"/>');
    body += P(run("PROGRAMACIÓN DIDÁCTICA · EDUCACIÓN FÍSICA", { b: true, c: hx(pal.acc2), sz: 22 }), '<w:jc w:val="center"/><w:spacing w:before="240"/>');
    body += P(run(p.title, { b: true, c: acc, sz: 56, font }), '<w:jc w:val="center"/><w:spacing w:after="120"/>');
    if (p.hilo && p.hilo !== p.title) body += P(run(p.hilo, { c: ink, sz: 28 }), '<w:jc w:val="center"/>');
    const cls = p.classIds.map(id => (EF.cls(id) || {}).name).filter(Boolean).join(", ");
    body += table({ head: ["Dato", ""], rows: [["Curso", `${EF.cursoTxt(p.curso, true)}${cls ? " · " + cls : ""}`], ["Periodo", `${perTxt(p)} (${fmtD(p.ini)} – ${fmtD(p.fin)})`], ["Curso escolar", p.cursoEsc]].concat(p.centro ? [["Centro", p.centro]] : []).concat(p.docente ? [["Docente", p.docente]] : []), w: [25, 75] });
    body += P(`<w:r><w:br w:type="page"/></w:r>`);
    body += P(run("Índice", { b: true, c: acc, sz: 36, font }));
    B.filter(b => b.t === "h1").forEach(b => { body += P(run(`${b.n}. ${b.text}`), '<w:spacing w:after="40"/>'); });
    B.forEach(b => {
      if (b.t === "h1") body += P(run(`${b.n}. ${b.text}`, { b: true, c: acc, sz: 32, font }), '<w:pStyle w:val="Heading1"/><w:spacing w:before="360" w:after="120"/><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="2" w:color="' + hx(pal.acc2) + '"/></w:pBdr>');
      else if (b.t === "h2") body += P(run(b.text, { b: true, c: hx(pal.acc2), sz: 26 }), '<w:pStyle w:val="Heading2"/><w:spacing w:before="200" w:after="80"/>');
      else if (b.t === "p") body += P(run(b.text, b.small ? { sz: 18, c: "666666" } : null), '<w:spacing w:after="100"/><w:jc w:val="both"/>');
      else if (b.t === "ul") b.items.forEach(x => { body += li(x); });
      else if (b.t === "table") body += table(b);
      else if (b.t === "timeline") { /* en Word va como tabla, justo después */ }
      else if (b.t === "sda") { const r = b.r, a = r.a, x = sdaInfo(r, b.crit);
        body += P(run(`SdA ${b.i + 1}. ${a.title}`, { b: true, c: hx(b.col), sz: 28, font }), '<w:spacing w:before="240" w:after="60"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/>');
        body += table({ head: ["Elemento", "Concreción"], rows: [["Temporalización", `${r.n} sesiones${r.ini ? ` · ${fmtDc(r.ini)} – ${fmtDc(r.fin)}` : ""}`], ["Descripción", a.desc || ""], ["Producto final", a.producto || "—"], ["Competencias específicas", x.comps || "—"], ["Criterios de evaluación", x.crits.join("\n") || "—"], ["Saberes básicos", x.saber.join("\n")], ["Instrumento de evaluación", x.inst]].concat(x.games.length ? [["Juegos y tareas", x.games.join(" · ")]] : []).concat(x.extra), w: [28, 72] }); }
    });
    const border = WORD_BORDER[th.k];
    const pgB = border ? `<w:pgBorders w:offsetFrom="page">${["top", "left", "bottom", "right"].map(k => `<w:${k} w:val="${border}" w:sz="20" w:space="24" w:color="${acc}"/>`).join("")}</w:pgBorders>` : `<w:pgBorders w:offsetFrom="page">${["top", "left", "bottom", "right"].map(k => `<w:${k} w:val="double" w:sz="6" w:space="24" w:color="${acc}"/>`).join("")}</w:pgBorders>`;
    /* los saltos de línea dentro de una celda se convierten en párrafos */
    body = body.replace(/<w:t xml:space="preserve">([^<]*)\n([^<]*)<\/w:t>/g, (m) => m.split("\n").join(`</w:t><w:br/><w:t xml:space="preserve">`));
    while (/<w:t xml:space="preserve">[^<]*\n/.test(body)) body = body.replace(/(<w:t xml:space="preserve">[^<]*)\n/, `$1</w:t><w:br/><w:t xml:space="preserve">`);
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1300" w:right="1300" w:bottom="1300" w:left="1300" w:header="600" w:footer="600" w:gutter="0"/>${pgB}</w:sectPr></w:body></w:document>`;
  }
  /* zip sin compresión (suficiente para .docx) */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }; })();
  function zip(files) {
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    files.forEach(f => {
      const name = enc.encode(f.name), data = typeof f.data === "string" ? enc.encode(f.data) : f.data, crc = CRC(data);
      const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true); lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
      cen.push(new Uint8Array(ch.buffer), name); off += 30 + name.length + data.length;
    });
    const csize = cen.reduce((s, x) => s + x.length, 0), end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
    return new Blob(parts.concat(cen, [new Uint8Array(end.buffer)]), { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  EF.pdDocxBlob = async p => {
    const th = thOf(p), png = await coverPng(th, p.id);
    const files = [
      { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>` },
      { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>` },
      { name: "word/_rels/document.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rSt" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${png ? `<Relationship Id="rImg" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/portada.png"/>` : ""}</Relationships>` },
      { name: "word/styles.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:lang w:val="es-ES"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:outlineLvl w:val="0"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:outlineLvl w:val="1"/></w:pPr></w:style></w:styles>` },
      { name: "word/document.xml", data: docxXml(p, !!png) }
    ];
    if (png) files.push({ name: "word/media/portada.png", data: png });
    return zip(files);
  };
  A.pdDocx = async () => { const p = pCur(); EF.toast("Preparando el documento de Word…"); const b = await EF.pdDocxBlob(p); EF.saveBlob(b, EF.fname("Programacion " + p.title, "docx")); };

  /* exportado para pruebas */
  EF.pdBlocks = blocks; EF.pdDocHtml = docHtml; EF.pdSchedule = schedule; EF.pdThemeOf = thOf; EF.pdTri = TRI; EF.pdYear = yearStart; EF.pdTrimOf = trimestreDe; EF.pdPesoOf = pesoOf;
})();
