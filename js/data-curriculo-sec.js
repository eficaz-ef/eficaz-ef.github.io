/* EFicaz · Currículo de Educación Física para SECUNDARIA (ESO y 1.º de Bachillerato), LOMLOE.
   Texto literal del Real Decreto 217/2022 (ESO: cursos 1.º-2.º y 3.º-4.º) y del Real Decreto 243/2022 (Bachillerato),
   que incorporan los currículos de Andalucía, Madrid, Extremadura y Castilla-La Mancha. Algunas comunidades concretan
   los criterios curso a curso: para documentos oficiales, consulta siempre la norma de tu comunidad.
   Curso interno: 1-4 = 1.º-4.º ESO, 5 = 1.º Bachillerato. */
window.EF_CURR_SEC = (function () {
  const COMPS = [
    { n: 1, t: "Vida activa y saludable", d: "Adoptar un estilo de vida activo y saludable, seleccionando e incorporando intencionalmente actividades físicas y deportivas en las rutinas diarias a partir de un análisis crítico de los modelos corporales y del rechazo de las prácticas que carezcan de base científica, para hacer un uso saludable y autónomo del tiempo libre y así mejorar la calidad de vida." },
    { n: 2, t: "Resolver situaciones motrices", d: "Adaptar, con progresiva autonomía en su ejecución, las capacidades físicas, perceptivo-motrices y coordinativas, así como las habilidades y destrezas motrices, aplicando procesos de percepción, decisión y ejecución adecuados a la lógica interna y a los objetivos de diferentes situaciones con dificultad variable, para resolver situaciones de carácter motor vinculadas con distintas actividades físicas funcionales, deportivas, expresivas y recreativas, y para consolidar actitudes de superación, crecimiento y resiliencia al enfrentarse a desafíos físicos." },
    { n: 3, t: "Convivencia, respeto y autorregulación", d: "Compartir espacios de práctica físico-deportiva con independencia de las diferencias culturales, sociales, de género y de habilidad, priorizando el respeto entre participantes y a las reglas sobre los resultados, adoptando una actitud crítica ante comportamientos antideportivos o contrarios a la convivencia y desarrollando procesos de autorregulación emocional que canalicen el fracaso y el éxito en estas situaciones, para contribuir con progresiva autonomía al entendimiento social y al compromiso ético en los diferentes espacios en los que se participa." },
    { n: 4, t: "Cultura motriz y deporte como fenómeno social", d: "Practicar, analizar y valorar distintas manifestaciones de la cultura motriz aprovechando las posibilidades y recursos expresivos que ofrecen el cuerpo y el movimiento y profundizando en las consecuencias del deporte como fenómeno social, analizando críticamente sus manifestaciones desde la perspectiva de género y desde los intereses económico-políticos que lo rodean, para alcanzar una visión más realista, contextualizada y justa de la motricidad en el marco de las sociedades actuales." },
    { n: 5, t: "Entorno natural y urbano sostenible", d: "Adoptar un estilo de vida sostenible y ecosocialmente responsable aplicando medidas de seguridad individuales y colectivas en la práctica físico-deportiva según el entorno y desarrollando colaborativa y cooperativamente acciones de servicio a la comunidad vinculadas a la actividad física y al deporte, para contribuir activamente a la conservación del medio natural y urbano." }
  ];
  /* Competencias específicas de 1.º de Bachillerato (RD 243/2022) */
  const COMPS_BACH = [
    "Interiorizar el desarrollo de un estilo de vida activo y saludable, planificando responsable y conscientemente su actividad física a partir de la autoevaluación personal en base a parámetros científicos y evaluables, para satisfacer sus demandas de ocio activo y de bienestar personal, así como conocer posibles salidas profesionales asociadas a la actividad física.",
    "Adaptar autónomamente las capacidades físicas, perceptivo-motrices y coordinativas así como las habilidades y destrezas motrices específicas de algunas modalidades practicadas a diferentes situaciones con distintos niveles de dificultad, aplicando eficientemente procesos de percepción, decisión y ejecución adecuados a la lógica interna de las mismas para resolver situaciones motrices vinculadas con distintas actividades físicas funcionales, deportivas, expresivas y recreativas, y consolidar actitudes de superación, crecimiento y resiliencia al enfrentarse a desafíos físicos.",
    "Difundir y promover nuevas prácticas motrices, compartiendo espacios de actividad físico-deportiva con independencia de las diferencias culturales, sociales, de género y de habilidad, priorizando el respeto hacia los participantes y a las reglas sobre los resultados, adoptando una actitud crítica y proactiva ante comportamientos antideportivos o contrarios a la convivencia y desarrollando procesos de autorregulación emocional que canalicen el fracaso y el éxito en estas situaciones, para contribuir autónomamente al entendimiento social y al compromiso ético en los diferentes espacios en los que se participa, fomentando la detección precoz y el conocimiento de las estrategias para abordar cualquier forma de discriminación o violencia.",
    "Analizar críticamente e investigar acerca de las prácticas y manifestaciones culturales vinculadas con la motricidad según su origen y su evolución desde la perspectiva de género y desde los intereses económicos, políticos y sociales que hayan condicionado su desarrollo, practicándolas y fomentando su conservación para ser capaz de defender desde una postura ética y contextualizada los valores que transmiten.",
    "Implementar un estilo de vida sostenible y comprometido con la conservación y mejora del entorno, organizando y desarrollando acciones de servicio a la comunidad vinculadas a la actividad física y al deporte, y asumiendo responsabilidades en la seguridad de las prácticas, para contribuir activamente al mantenimiento y cuidado del medio natural y urbano y dar a conocer su potencial entre los miembros de la comunidad."
  ];
  const SABERES = {
    A: "Vida activa y saludable",
    B: "Organización y gestión de la actividad física",
    C: "Resolución de problemas en situaciones motrices",
    D: "Autorregulación emocional e interacción social en situaciones motrices",
    E: "Manifestaciones de la cultura motriz",
    F: "Interacción eficiente y sostenible con el entorno"
  };
  /* Saberes básicos (enunciados principales de cada bloque) por tramo */
  const SAB_ITEMS = {
    "1": {
      A: ["Salud física: tasa mínima de actividad física, volumen e intensidad, alimentación saludable, educación postural, core, calentamiento general autónomo", "Salud social: malos hábitos y análisis crítico de estereotipos corporales, de género y de competencia motriz", "Salud mental: aceptación de limitaciones, disfrute, superación y trastornos alimenticios"],
      B: ["Elección de la práctica física y gestión de la competición", "Autoconstrucción de materiales", "La higiene en la práctica", "Planificación y autorregulación de proyectos motores; herramientas digitales", "Prevención de accidentes: calzado, ergonomía y seguridad", "Actuación ante accidentes: conducta PAS, protocolo 112 y soporte vital básico"],
      C: ["Toma de decisiones en situaciones individuales, cooperativas, de oposición y de colaboración-oposición", "Capacidades perceptivo-motrices", "Capacidades condicionales: desarrollo de las capacidades físicas básicas", "Habilidades motrices específicas de las actividades físico-deportivas", "Creatividad motriz", "Accesibilidad universal y movilidad activa"],
      D: ["Gestión emocional: estrés, perseverancia y tolerancia a la frustración", "Conductas prosociales", "Las reglas de juego y funciones de arbitraje", "Rechazo de conductas contrarias a la convivencia; asertividad y autocuidado"],
      E: ["Cultura motriz y herencia cultural: juegos y danzas", "Usos comunicativos de la corporalidad y técnicas de interpretación", "Actividades rítmico-musicales artístico-expresivas", "Deporte y perspectiva de género", "El deporte como fenómeno de masas"],
      F: ["Normas viales y movilidad segura", "La bicicleta como medio de transporte", "Nuevos espacios y prácticas (parkour, skate…)", "Análisis del riesgo en el medio natural y urbano", "Consumo responsable y autoconstrucción", "Diseño de actividades en el medio natural y urbano", "Cuidado del entorno como servicio a la comunidad"]
    },
    "2": {
      A: ["Salud física: planificación y autorregulación de la actividad física", "Salud social: efectos de los hábitos sociales y de los estereotipos", "Salud mental: autoconcepto, autoestima y gestión emocional"],
      B: ["Elección de la práctica física", "Preparación de la práctica motriz", "Medidas y pautas de higiene en la práctica", "Planificación y autorregulación de proyectos motores", "Prevención de accidentes", "Actuaciones ante accidentes"],
      C: ["Toma de decisiones", "Capacidades perceptivo-motrices", "Capacidades condicionales", "Habilidades motrices específicas", "Creatividad motriz", "Barreras arquitectónicas y obstáculos del entorno"],
      D: ["Autorregulación emocional", "Habilidades sociales", "Respeto a las reglas", "Rechazo de conductas contrarias a la convivencia"],
      E: ["Aportaciones de la cultura motriz a la herencia cultural", "Usos comunicativos de la corporalidad", "Actividades rítmico-musicales artístico-expresivas", "Deporte y perspectiva de género", "Influencia del deporte en la cultura actual"],
      F: ["Normas de uso", "La bicicleta como medio de transporte", "Prácticas deportivas urbanas (calistenia, circuitos…)", "Gestión del riesgo propio y de los demás", "Consumo responsable", "Diseño y organización de actividades en el medio natural y urbano", "Cuidado del entorno como servicio a la comunidad"]
    },
    "3": {
      A: ["Salud física: programa personal de actividad física y autoevaluación de las capacidades", "Salud social: prácticas con efectos negativos y positivos; deporte profesional", "Salud mental: respiración, visualización, relajación y trastornos de la imagen corporal"],
      B: ["Planificación de la actividad física y deportiva", "Selección responsable del material y análisis de la publicidad", "Autogestión de proyectos motores", "Prevención de accidentes y gestión del riesgo", "Actuaciones críticas ante accidentes: PAS, RCP, DEA/DESA, Heimlich", "Protocolos ante alertas escolares"],
      C: ["Toma de decisiones en todo tipo de situaciones motrices", "Capacidades perceptivo-motrices", "Planificación del desarrollo de fuerza y resistencia: sistemas de entrenamiento", "Perfeccionamiento de habilidades específicas", "Creatividad motriz: creación de retos"],
      D: ["Gestión del éxito y la fama", "Estrategias de integración en el grupo", "Normas extradeportivas para la igualdad", "Roles: arbitraje, entrenador, participante, espectador", "Rechazo de conductas contrarias a la convivencia"],
      E: ["Juegos y deportes tradicionales y autóctonos", "Técnicas específicas de expresión corporal", "Actividades rítmico-musicales con intencionalidad estética", "Buenas prácticas profesionales en el deporte", "Deporte y perspectiva de género", "Deporte, política y economía; profesiones del deporte"],
      F: ["Movilidad activa, segura y sostenible; práctica ciclista segura", "Posibilidades del entorno natural y urbano", "Mejora del entorno urbano desde la motricidad", "Previsión de riesgos y uso de equipamientos", "Uso sostenible de recursos urbanos y naturales", "Cuidado y mejora del entorno como servicio a la comunidad"]
    }
  };
  const BRIEF_ESO = {
    "1.1": "Actividad física saludable planificada",
    "1.2": "Rutinas saludables: activación, esfuerzo, postura, higiene",
    "1.3": "Prevención de lesiones y seguridad",
    "1.4": "Protocolos y primeros auxilios",
    "1.5": "Análisis crítico de hábitos y estereotipos",
    "1.6": "Recursos y aplicaciones digitales",
    "2.1": "Proyectos motores y autoevaluación",
    "2.2": "Toma de decisiones en contextos variados",
    "2.3": "Control y dominio corporal",
    "3.1": "Deportividad y rechazo a lo antideportivo",
    "3.2": "Cooperación y roles en producciones motrices",
    "3.3": "Habilidades sociales, diversidad e igualdad",
    "4.1": "Cultura motriz y deporte en la sociedad",
    "4.2": "Estereotipos de género en el deporte",
    "4.3": "Composiciones expresivas",
    "5.1": "Actividades en el medio natural sostenibles",
    "5.2": "Actividades en el medio natural y urbano seguras"
  };
  const BRIEF_BACH = {
    "1.1": "Programa personal de actividad física",
    "1.2": "Rutinas saludables y salidas profesionales",
    "1.3": "Prevención de lesiones y primeros auxilios",
    "1.4": "Actitud crítica ante estereotipos y riesgos",
    "1.5": "Aplicaciones y dispositivos digitales",
    "2.1": "Proyectos motores autónomos",
    "2.2": "Resolución de situaciones motrices",
    "2.3": "Análisis técnico y corrección de errores",
    "3.1": "Organización de actividades y liderazgo",
    "3.2": "Cooperación e iniciativa",
    "3.3": "Convivencia, diversidad y prevención de la violencia",
    "4.1": "Manifestaciones motrices en la sociedad",
    "4.2": "Composiciones corporales",
    "5.1": "Medio natural sostenible",
    "5.2": "Organización segura en el medio natural y urbano"
  };
  const BRIEF = Object.assign({}, BRIEF_ESO);

  /* ---------- Criterios (texto literal) ---------- */
  const DATA = {
    "1": {
      "1.1": "Establecer y organizar secuencias sencillas de actividad física orientada al concepto integral de salud y al estilo de vida activo, a partir de una valoración del nivel inicial y respetando la propia realidad e identidad corporal.",
      "1.2": "Comenzar a incorporar con progresiva autonomía procesos de activación corporal, dosificación del esfuerzo, alimentación saludable, educación postural, relajación e higiene durante la práctica de actividades motrices, interiorizando las rutinas propias de una práctica motriz saludable y responsable.",
      "1.3": "Adoptar de manera responsable y con progresiva autonomía medidas generales para la prevención de lesiones antes, durante y después de la práctica de actividad física, aprendiendo a reconocer situaciones de riesgo para actuar preventivamente.",
      "1.4": "Actuar de acuerdo a los protocolos de intervención ante accidentes derivados de la práctica de actividad física, aplicando medidas básicas de primeros auxilios.",
      "1.5": "Analizar y valorar la incidencia que ciertas prácticas y comportamientos tienen en nuestra salud y en la convivencia, valorando su impacto y evitando activamente su reproducción.",
      "1.6": "Explorar diferentes recursos y aplicaciones digitales reconociendo su potencial, así como los riesgos para su uso en el ámbito de la actividad física y el deporte.",
      "2.1": "Desarrollar proyectos motores de carácter individual, cooperativo o colaborativo, estableciendo mecanismos para reconducir los procesos de trabajo, incluyendo estrategias de autoevaluación y coevaluación tanto del proceso como del resultado.",
      "2.2": "Interpretar y actuar correctamente en contextos motrices variados, aplicando principios básicos de toma de decisiones en situaciones lúdicas, juegos modificados y actividades deportivas a partir de la anticipación, adecuándose a las demandas motrices, a la actuación del compañero o de la compañera y de la persona oponente (si la hubiera) y a la lógica interna en contextos reales o simulados de actuación, reflexionando sobre las soluciones y los resultados obtenidos.",
      "2.3": "Evidenciar control y dominio corporal al emplear los componentes cualitativos y cuantitativos de la motricidad de manera eficiente y creativa, haciendo frente a las demandas de resolución de problemas en situaciones motrices transferibles a su espacio vivencial con progresiva autonomía.",
      "3.1": "Practicar una gran variedad de actividades motrices, valorando las implicaciones éticas de las actitudes antideportivas, evitando la competitividad desmedida y actuando con deportividad al asumir los roles de público, participante u otros.",
      "3.2": "Cooperar o colaborar en la práctica de diferentes producciones motrices para alcanzar el logro individual y grupal, participando en la toma de decisiones y asumiendo distintos roles asignados y responsabilidades.",
      "3.3": "Hacer uso con progresiva autonomía de habilidades sociales, diálogo en la resolución de conflictos y respeto ante la diversidad, ya sea de género, afectivo-sexual, de origen nacional, étnica, socio-económica o de competencia motriz, mostrando una actitud crítica y un compromiso activo frente a los estereotipos, las actuaciones discriminatorias y cualquier tipo de violencia, haciendo respetar el propio cuerpo y el de los demás.",
      "4.1": "Gestionar la participación en juegos motores y otras manifestaciones artístico-expresivas vinculadas tanto con la cultura propia como con otras, favoreciendo su conservación y valorando sus orígenes, evolución e influencia en las sociedades contemporáneas.",
      "4.2": "Analizar objetivamente las diferentes actividades y modalidades deportivas según sus características y requerimientos, evitando los posibles estereotipos de género o capacidad o los comportamientos sexistas vinculados a dichas manifestaciones.",
      "4.3": "Participar activamente en la creación y representación de composiciones de expresión corporal individuales o colectivas con y sin base musical, utilizando intencionadamente y con progresiva autonomía el cuerpo como herramienta de expresión y comunicación a través de diversas técnicas expresivas.",
      "5.1": "Participar en actividades físico-deportivas en entornos naturales, terrestres o acuáticos, disfrutando del entorno de manera sostenible, minimizando el impacto ambiental que estas puedan producir y siendo conscientes de su huella ecológica.",
      "5.2": "Practicar actividades físico-deportivas en el medio natural y urbano, aplicando normas de seguridad individuales y colectivas."
    },
    "2": {
      "1.1": "Planificar y autorregular la práctica de actividad física orientada al concepto integral de salud y al estilo de vida activo, según las necesidades e intereses individuales y respetando la propia realidad e identidad corporal.",
      "1.2": "Incorporar de forma autónoma los procesos de activación corporal, autorregulación y dosificación del esfuerzo, alimentación saludable, educación postural, relajación e higiene durante la práctica de actividades motrices, interiorizando las rutinas propias de una práctica motriz saludable y responsable.",
      "1.3": "Adoptar de manera responsable y autónoma medidas específicas para la prevención de lesiones antes, durante y después de la práctica de actividad física, aprendiendo a reconocer situaciones de riesgo para actuar preventivamente.",
      "1.4": "Actuar de acuerdo a los protocolos de intervención ante situaciones de emergencia o accidentes aplicando medidas específicas de primeros auxilios.",
      "1.5": "Adoptar actitudes comprometidas y transformadoras que rechacen los estereotipos sociales asociados al ámbito de lo corporal, al género y a la diversidad sexual, y los comportamientos que pongan en riesgo la salud, contrastando con autonomía e independencia cualquier información en base a criterios científicos de validez, fiabilidad y objetividad.",
      "1.6": "Planificar, desarrollar y compartir con seguridad la práctica física cotidiana manejando recursos y aplicaciones digitales vinculados al ámbito de la actividad física y el deporte.",
      "2.1": "Desarrollar proyectos motores de carácter individual, cooperativo o colaborativo, estableciendo mecanismos para reconducir los procesos de trabajo y asegurar una participación equilibrada, incluyendo estrategias de autoevaluación y coevaluación tanto del proceso como del resultado.",
      "2.2": "Mostrar habilidades para la adaptación y la actuación ante situaciones con una elevada incertidumbre, aprovechando eficientemente las propias capacidades y aplicando de manera automática procesos de percepción, decisión y ejecución en contextos reales o simulados de actuación, reflexionando sobre las soluciones y resultados obtenidos.",
      "2.3": "Evidenciar control y dominio corporal al emplear los componentes cualitativos y cuantitativos de la motricidad de manera eficiente y creativa, resolviendo problemas en todo tipo de situaciones motrices transferibles a su espacio vivencial con autonomía.",
      "3.1": "Practicar y participar activamente asumiendo responsabilidades en la organización de una gran variedad de actividades motrices, valorando las implicaciones éticas de las prácticas antideportivas, evitando la competitividad desmedida y actuando con deportividad al asumir los roles de público, participante u otros.",
      "3.2": "Cooperar o colaborar en la práctica de diferentes producciones motrices y proyectos para alcanzar el logro individual y grupal, participando con autonomía en la toma de decisiones vinculadas a la asignación de roles, la gestión del tiempo de práctica y la optimización del resultado final.",
      "3.3": "Relacionarse y entenderse con el resto de participantes durante el desarrollo de diversas prácticas motrices con autonomía y haciendo uso efectivo de habilidades sociales de diálogo en la resolución de conflictos y respeto ante la diversidad, ya sea de género, afectivo-sexual, de origen nacional, étnica, socio-económica o de competencia motriz, y posicionándose activamente frente a los estereotipos, las actuaciones discriminatorias y cualquier tipo de violencia, haciendo respetar el propio cuerpo y el de los demás.",
      "4.1": "Comprender y practicar diversas modalidades relacionadas con la cultura propia, la tradicional o las procedentes de otros lugares del mundo, identificando y contextualizando la influencia social del deporte en las sociedades actuales y valorando sus orígenes, evolución, distintas manifestaciones e intereses económico-políticos.",
      "4.2": "Adoptar actitudes comprometidas y conscientes acerca de los distintos estereotipos de género y comportamientos sexistas que se siguen produciendo en algunos contextos de la motricidad, identificando los factores que contribuyen a su mantenimiento y ayudando a difundir referentes de distintos géneros en el ámbito físico-deportivo.",
      "4.3": "Crear y representar composiciones individuales o colectivas con y sin base musical y de manera coordinada, utilizando intencionadamente y con autonomía el cuerpo y el movimiento como herramienta de expresión y comunicación a través de técnicas expresivas específicas, y ayudando a difundir y compartir dichas prácticas culturales entre compañeros y compañeras u otros miembros de la comunidad.",
      "5.1": "Participar en actividades físico-deportivas en entornos naturales terrestres o acuáticos, disfrutando del entorno de manera sostenible, minimizando el impacto ambiental que estas puedan producir, siendo conscientes de su huella ecológica, y desarrollando actuaciones intencionadas dirigidas a la conservación y mejora de las condiciones de los espacios en los que se desarrollen.",
      "5.2": "Diseñar y organizar actividades físico-deportivas en el medio natural y urbano, asumiendo responsabilidades y aplicando normas de seguridad individuales y colectivas."
    },
    "3": {
      "1.1": "Planificar, elaborar y poner en práctica de manera autónoma un programa personal de actividad física dirigido a la mejora o al mantenimiento de la salud, aplicando los diferentes sistemas de desarrollo de las capacidades físicas implicadas, según las necesidades e intereses individuales y respetando la propia realidad e identidad corporal, evaluando los resultados obtenidos.",
      "1.2": "Incorporar de forma autónoma, y según sus preferencias personales, los procesos de activación corporal, autorregulación y dosificación del esfuerzo, alimentación saludable, educación postural y relajación e higiene durante la práctica de actividades motrices, reflexionando sobre su relación con posibles estudios posteriores o futuros desempeños profesionales.",
      "1.3": "Conocer y aplicar de manera responsable y autónoma medidas específicas para la prevención de lesiones antes, durante y después de la actividad física, así como para la aplicación de primeros auxilios ante situaciones de emergencia o accidente, identificando las posibles transferencias que estos conocimientos tienen al ámbito profesional y ocupacional.",
      "1.4": "Actuar de forma crítica, comprometida y responsable ante los estereotipos sociales asociados al ámbito de lo corporal y los comportamientos que pongan en riesgo la salud, aplicando con autonomía e independencia criterios científicos de validez, fiabilidad y objetividad a la información recibida.",
      "1.5": "Emplear de manera autónoma aplicaciones y dispositivos digitales relacionados con la gestión de la actividad física, respetando la privacidad y las medidas básicas de seguridad vinculadas a la difusión pública de datos personales.",
      "2.1": "Desarrollar proyectos motores de carácter individual, cooperativo o colaborativo, gestionando autónomamente cualquier imprevisto o situación que pueda ir surgiendo a lo largo del proceso de forma eficiente, creativa y ajustada a los objetivos que se pretendan alcanzar.",
      "2.2": "Solucionar de forma autónoma situaciones de oposición, colaboración o colaboración-oposición en contextos deportivos o recreativos con fluidez, precisión y control, aplicando de manera automática procesos de percepción, decisión y ejecución en contextos reales o simulados de actuación y adaptando las estrategias a las condiciones cambiantes que se producen en la práctica.",
      "2.3": "Identificar, analizar y comprender los factores clave que condicionan la intervención de los componentes cualitativos y cuantitativos de la motricidad en la realización de gestos técnicos o situaciones motrices variadas, identificando errores comunes y proponiendo soluciones a los mismos.",
      "3.1": "Organizar y practicar diversas actividades motrices, valorando su potencial como posible salida profesional y analizando sus beneficios desde la perspectiva de la salud, el disfrute, la autosuperación y las posibilidades de interacción social, adoptando actitudes de interés, esfuerzo, liderazgo y empatía al asumir y desempeñar distintos roles relacionados con ellas.",
      "3.2": "Cooperar o colaborar mostrando iniciativa durante el desarrollo de proyectos y producciones motrices, solventando de forma coordinada cualquier imprevisto o situación que pueda ir surgiendo a lo largo del proceso.",
      "3.3": "Establecer mecanismos de relación y entendimiento con el resto de participantes durante el desarrollo de diversas prácticas motrices con autonomía, haciendo uso efectivo de habilidades sociales de diálogo en la resolución de conflictos y respeto ante la diversidad, ya sea de género, afectivo-sexual, de origen nacional, étnico, socio-económica o de competencia motriz, y posicionándose activa, reflexiva y críticamente frente a los estereotipos, las actuaciones discriminatorias y la violencia, así como conocer las estrategias para la prevención, la detección precoz y el abordaje de las mismas.",
      "4.1": "Comprender y contextualizar la influencia cultural y social de las manifestaciones motrices más relevantes en el panorama actual, analizando sus orígenes y su evolución hasta la actualidad y rechazando aquellos componentes que no se ajusten a los valores de una sociedad abierta, inclusiva, diversa e igualitaria.",
      "4.2": "Crear y representar composiciones corporales individuales o colectivas, con y sin base musical, aplicando con precisión, idoneidad y coordinación escénica las técnicas expresivas más apropiadas a cada composición para representarlas ante sus compañeros y compañeras u otros miembros de la comunidad.",
      "5.1": "Promover y participar en actividades físico-deportivas en entornos naturales terrestres o acuáticos, interactuando con el entorno de manera sostenible, minimizando el impacto ambiental que estas puedan producir, reduciendo al máximo su huella ecológica y desarrollando actuaciones dirigidas a la conservación y mejora de las condiciones de los espacios en los que se desarrollen.",
      "5.2": "Practicar y organizar actividades físico-deportivas en el medio natural y urbano, asumiendo responsabilidades y aplicando normas de seguridad individuales y colectivas para prever y controlar los riesgos intrínsecos a la propia actividad derivados de la utilización de los equipamientos, el entorno o la propia actuación de los participantes."
    }
  };

  const REG = {
    AND: { id: "AND", nombre: "Andalucía", norma: "Decreto 102/2023 (ESO) y Decreto 103/2023 (Bachillerato), de 9 de mayo; Órdenes de 30 de mayo de 2023", plataforma: "Séneca", literal: true, data: DATA, url: "https://www.juntadeandalucia.es/eboja/2023/104/BOJA23-104-00289-9727-01_00284752.pdf" },
    MAD: { id: "MAD", nombre: "Comunidad de Madrid", norma: "Decreto 65/2022 (ESO) y Decreto 64/2022 (Bachillerato), de 20 de julio", plataforma: "Raíces", literal: true, data: DATA, url: "https://www.bocm.es/" },
    EXT: { id: "EXT", nombre: "Extremadura", norma: "Decreto 110/2022 (ESO) y Decreto 109/2022 (Bachillerato), de 22 de agosto", plataforma: "Rayuela", literal: true, data: DATA, url: "https://doe.juntaex.es/" },
    CLM: { id: "CLM", nombre: "Castilla-La Mancha", norma: "Decreto 82/2022 (ESO) y Decreto 83/2022 (Bachillerato), de 12 de julio", plataforma: "EducamosCLM", literal: true, data: DATA, url: "https://docm.jccm.es/" }
  };

  /* curso 1-5 -> tramo: 1.º-2.º ESO = 1, 3.º-4.º ESO = 2, 1.º Bachillerato = 3 */
  const cicloDe = curso => { const c = +curso || 1; return c >= 5 ? 3 : c >= 3 ? 2 : 1; };
  const CICLO_N = { 1: "1.º y 2.º ESO", 2: "3.º y 4.º ESO", 3: "1.º Bachillerato" };
  function criterios(reg, curso, porCiclo) {
    const R = REG[reg] || REG.AND, ci = porCiclo ? +curso : cicloDe(curso);
    const block = R.data[String(ci)] || {}, B = ci === 3 ? BRIEF_BACH : BRIEF_ESO;
    return Object.keys(block).map(id => ({ id, comp: +id.split(".")[0], txt: block[id], brief: B[id] || "", ciclo: ci }));
  }
  return { SEC: true, COMPS, COMPS_BACH, SABERES, SAB_ITEMS, BRIEF, BRIEF_BACH, REG, criterios, cicloDe, CICLO_N, CURSOS: [1, 2, 3, 4, 5] };
})();
/* La especialidad elegida decide qué currículo usa toda la app */
(function () { try { if ((JSON.parse(localStorage.getItem("eficaz_meta") || "{}").esp) === "sec") window.EF_CURR = window.EF_CURR_SEC; } catch (e) { } })();
