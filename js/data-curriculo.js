/* EFicaz · Currículo de Educación Física (Primaria, LOMLOE) para Andalucía, Madrid, Extremadura y Castilla-La Mancha.
   Castilla-La Mancha: criterios del RD 157/2022 por ciclo (texto literal), que el Decreto 81/2022 incorpora.
   Andalucía: texto oficial por curso (a = 1.º del ciclo, b = 2.º del ciclo), Orden de 30 de mayo de 2023.
   Madrid (Decreto 61/2022) y Extremadura (Decreto 107/2022): redacción resumida y fiel de cada criterio por ciclo.
   Para documentos oficiales, consulta siempre la norma enlazada. */
window.EF_CURR_PRI = window.EF_CURR = (function () {
  const COMPS = [
    { n: 1, t: "Vida activa y saludable", d: "Adoptar un estilo de vida activo y saludable: actividad física regular, cuidado de la salud física, mental y social, y medidas de responsabilidad y seguridad en la práctica motriz." },
    { n: 2, t: "Adaptar el movimiento y decidir", d: "Adaptar el esquema corporal, las capacidades físicas y las habilidades motrices a cada situación: percibir, decidir y ejecutar según la lógica del juego o del proyecto motor." },
    { n: 3, t: "Emociones, convivencia y deportividad", d: "Autorregularse e interactuar en la práctica motriz con empatía, cooperación, respeto, trabajo en equipo y deportividad, sin importar las diferencias." },
    { n: 4, t: "Cultura motriz: juego, deporte y expresión", d: "Reconocer y practicar manifestaciones lúdicas, físico-deportivas y artístico-expresivas, valorando su aportación cultural y el deporte como fenómeno social." },
    { n: 5, t: "Entorno natural y urbano", d: "Valorar los medios naturales y urbanos como contextos de práctica motriz, actuando de forma segura, responsable y sostenible." }
  ];
  const SABERES = {
    A: "Vida activa y saludable",
    B: "Organización y gestión de la actividad física",
    C: "Resolución de problemas en situaciones motrices",
    D: "Autorregulación emocional e interacción social en situaciones motrices",
    E: "Manifestaciones de la cultura motriz",
    F: "Interacción eficiente y sostenible con el entorno"
  };
  /* Breve descripción común de cada criterio (sirve para nombrar columnas de rúbricas y hojas de cálculo) */
  const BRIEF = {
    "1.1": "Actividad física saludable y sus beneficios",
    "1.2": "Hábitos: higiene, postura, alimentación, rutinas",
    "1.3": "Calentamiento, vuelta a la calma y seguridad",
    "1.4": "Imagen corporal, respeto y rechazo a la discriminación",
    "2.1": "Proyectos motores: metas y valoración",
    "2.2": "Toma de decisiones en el juego",
    "2.3": "Control y dominio corporal",
    "3.1": "Gestión de emociones y esfuerzo",
    "3.2": "Normas, reglas y juego limpio",
    "3.3": "Cooperación, inclusión y resolución de conflictos",
    "3.4": "Convivencia, diálogo e igualdad",
    "4.1": "Juegos y manifestaciones culturales",
    "4.2": "Deporte, referentes y estereotipos",
    "4.3": "Expresión corporal y ritmo",
    "4.4": "Recursos digitales / composiciones",
    "4.5": "Coreografías y expresión",
    "5.1": "Práctica segura en el entorno natural y urbano",
    "5.2": "Actividades en el medio y su conservación",
    "5.3": "Movilidad segura y sostenible",
    "5.4": "Uso responsable del material"
  };

  /* ---------- ANDALUCÍA (texto oficial, por curso) ---------- */
  const AND = {
    "1": {
      "1.1": ["Identificar los desplazamientos activos como práctica saludable, buscando la posibilidad de integrar normas de seguridad y hábitos de higiene en prácticas motrices cotidianas, conociendo sus beneficios para el establecimiento de un estilo de vida activo.", "Identificar los desplazamientos activos como práctica saludable, integrando normas de seguridad y hábitos de higiene en prácticas motrices cotidianas, conociendo sus beneficios físicos para el establecimiento de un estilo de vida activo."],
      "1.2": ["Explorar las posibilidades de la propia motricidad a través del juego, practicando en distintas situaciones cotidianas, medidas básicas de cuidado de la salud personal a través de la higiene corporal y la educación postural.", "Explorar las posibilidades de la propia motricidad a través del juego, aplicando en distintas situaciones cotidianas, medidas básicas de cuidado de la salud personal a través de la higiene corporal y la educación postural."],
      "1.3": ["Vivenciar juegos de activación y vuelta a la calma identificando su utilidad para adaptar el cuerpo a la actividad física y evitar lesiones, manteniendo la calma y sabiendo cómo actuar en caso de que se produzca algún accidente en contextos de práctica motriz.", "Participar en juegos de activación y vuelta a la calma reconociendo su utilidad para adaptar el cuerpo a la actividad física y evitar lesiones, manteniendo la calma y sabiendo cómo actuar en caso de que se produzca algún accidente en contextos de práctica motriz."],
      "1.4": ["Identificar los valores positivos que fomenta la práctica motriz compartida, vivenciando y disfrutando sus beneficios en contextos variados e inclusivos y respetando a todos los participantes con independencia de sus diferencias individuales.", "Conocer los valores positivos que fomenta la práctica motriz compartida, reconociendo, vivenciando y disfrutando sus beneficios en contextos variados e inclusivos y respetando a todos los participantes con independencia de sus diferencias individuales."],
      "2.1": ["Vivenciar la importancia de establecer metas claras a la hora de desarrollar proyectos motores de carácter individual, cooperativo o colaborativo, identificando su consecución a partir de un análisis de los resultados obtenidos.", "Reconocer la importancia de establecer metas claras a la hora de desarrollar proyectos motores de carácter individual, cooperativo o colaborativo, valorando su consecución a partir de un análisis de los resultados obtenidos."],
      "2.2": ["Explorar situaciones variadas en contextos de práctica motriz de manera ajustada según las circunstancias.", "Adoptar decisiones en contextos de práctica motriz de manera ajustada según las circunstancias."],
      "2.3": ["Vivenciar y emplear los componentes cualitativos y cuantitativos de la motricidad de manera lúdica e integrada en diferentes situaciones y contextos, mejorando progresivamente su control y su dominio corporal.", "Descubrir, reconocer y emplear los componentes cualitativos y cuantitativos de la motricidad de manera lúdica e integrada en diferentes situaciones y contextos, mejorando progresivamente su control y su dominio corporal."],
      "3.1": ["Vivenciar las emociones que se producen durante el juego y la actividad física, iniciándose en la gestión positiva de las mismas.", "Identificar las emociones que se producen durante el juego, intentando gestionarlas y disfrutando de la actividad física."],
      "3.2": ["Acordar normas y reglas de juegos consensuadas en clase, interactuando con diálogo y aceptando las diferencias individuales.", "Respetar las normas consensuadas en clase, así como las reglas de juego y actuar desde los parámetros de la deportividad y el juego limpio, aceptando las características y niveles de los participantes."],
      "3.3": ["Iniciarse en prácticas motrices cotidianas cooperativas, mostrando actitudes de respeto y responsabilidad.", "Participar en las prácticas motrices cotidianas, comenzando a desarrollar habilidades sociales de acogida, inclusión, ayuda y cooperación, iniciándose en la resolución de conflictos personales de forma dialógica y justa, y mostrando un compromiso activo frente a las actuaciones contrarias a la convivencia."],
      "4.1": ["Vivenciar juegos y manifestaciones artístico-expresivas de carácter cultural del entorno cercano, valorando su componente lúdico y disfrutando de su puesta en práctica.", "Participar activamente en juegos y otras manifestaciones artístico-expresivas de carácter cultural propias del entorno, valorando su componente lúdico-festivo y disfrutando de su puesta en práctica."],
      "4.2": ["Conocer a referentes del deporte de ambos géneros del entorno cercano, reconociendo el esfuerzo y la dedicación requeridos para alcanzar el éxito.", "Conocer y valorar los logros de distintos referentes del deporte andaluz de ambos géneros, reconociendo el esfuerzo, la dedicación y los sacrificios requeridos para alcanzar dichos éxitos."],
      "4.3": ["Explorar las posibilidades expresivas del cuerpo y del movimiento en actividades rítmico-musicales de carácter expresivo.", "Adecuar los distintos usos comunicativos de la corporalidad y sus manifestaciones a diferentes ritmos y contextos expresivos."],
      "5.1": ["Explorar el entorno natural y urbano, aprendiendo a utilizarlo de forma segura, conociendo otros usos desde la motricidad, adoptando actitudes de respeto hacia ellos durante el desarrollo de distintas prácticas lúdico-recreativas en contextos terrestres o acuáticos e iniciándose en su cuidado y conservación.", "Participar en actividades lúdicos-recreativas de forma segura en los entornos natural y urbano y en contextos terrestres o acuáticos, conociendo otros usos desde la motricidad y adoptando actitudes de respeto, cuidado y conservación de dichos entornos."]
    },
    "2": {
      "1.1": ["Reconocer la actividad física como alternativa de ocio saludable, practicando desplazamientos activos y sostenibles e identificando los efectos beneficiosos a nivel físico y mental que posee adoptar un estilo de vida activo.", "Reconocer la actividad física como alternativa de ocio saludable, identificando desplazamientos activos y sostenibles y conociendo los efectos beneficiosos a nivel físico y mental que posee adoptar un estilo de vida activo."],
      "1.2": ["Practicar medidas de educación postural, alimentación saludable, higiene corporal, normas de seguridad y preparación de la práctica motriz, asumiendo responsabilidades y generando hábitos y rutinas en situaciones cotidianas.", "Aplicar medidas de educación postural, alimentación saludable, higiene corporal, normas de seguridad y preparación de la práctica motriz, asumiendo responsabilidades y generando hábitos y rutinas en situaciones cotidianas."],
      "1.3": ["Ejecutar medidas de precaución y prevención de lesiones en relación con la conservación y mantenimiento del material en el marco de distintas prácticas físico-deportivas y lúdicas, vivenciando protocolos básicos de actuación ante accidentes que se puedan producir en este contexto.", "Tomar medidas de precaución y prevención de lesiones en relación con la conservación y el mantenimiento del material en el marco de distintas prácticas físico-deportivas y lúdicas, conociendo protocolos básicos de actuación ante accidentes que se puedan producir en este contexto."],
      "1.4": ["Reconocer la propia imagen corporal y la de los demás, aceptando y respetando las diferencias individuales que puedan existir, identificando y rechazando las conductas discriminatorias que se puedan producir en contextos de práctica motriz.", "Reconocer la propia imagen corporal y la de los demás, aceptando y respetando las diferencias individuales que puedan existir, superando y rechazando las conductas discriminatorias que se puedan producir en contextos de práctica motriz."],
      "2.1": ["Vivenciar la importancia de establecer metas claras a la hora de desarrollar proyectos motores de carácter individual, cooperativo o colaborativo, identificando su consecución a partir de un análisis de los resultados obtenidos.", "Llevar a cabo proyectos motores de carácter individual, cooperativo o colaborativo, empleando estrategias de monitorización y seguimiento que permitan analizar los resultados obtenidos."],
      "2.2": ["Participar en proyectos motores de carácter individual, cooperativo o colaborativo identificando estrategias de monitorización y seguimiento que permitan analizar los resultados obtenidos.", "Adoptar decisiones en situaciones lúdicas, juegos y actividades deportivas, ajustándose a las demandas derivadas de los objetivos motores, de las características del grupo y de la lógica interna de situaciones individuales, de cooperación, de oposición y de colaboración-oposición, en contextos simulados de actuación."],
      "2.3": ["Participar en proyectos motores de carácter individual, cooperativo o colaborativo, definiendo metas, secuenciando acciones, analizando si es preciso cambios durante el proceso y generando producciones motrices de calidad, a través del análisis del grado de ajuste al proceso seguido y al resultado obtenido.", "Emplear los componentes cualitativos y cuantitativos de la motricidad de manera eficiente y creativa en distintos contextos y situaciones motrices, lúdicas y deportivas, adquiriendo un progresivo control y dominio corporal sobre ellos."],
      "3.1": ["Mostrar una disposición positiva hacia el juego, controlando las emociones negativas en contextos lúdicos de práctica motriz.", "Mostrar una disposición positiva hacia la práctica física y hacia el esfuerzo, controlando la impulsividad y las emociones negativas que surjan en contextos de actividad motriz."],
      "3.2": ["Respetar las normas consensuadas en clase, así como las reglas de juego, actuando con deportividad y juego limpio desde el diálogo y el debate, expresando y escuchando propuestas y pensamientos de manera activa.", "Respetar las normas consensuadas en clase, así como las reglas de juego, y actuar desde los parámetros de la deportividad y el juego limpio, valorando la aportación de los participantes."],
      "3.3": ["Identificar en prácticas motrices variadas habilidades sociales de acogida, inclusión, ayuda y cooperación, proponiendo soluciones a conflictos individuales y colectivos de forma dialógica y justa, y mostrando un compromiso activo frente a los estereotipos, las actuaciones discriminatorias y cualquier tipo de violencia.", "Desarrollar habilidades sociales de acogida, inclusión, ayuda y cooperación al participar en prácticas motrices variadas, resolviendo los conflictos individuales y colectivos de forma dialógica y justa, y mostrando un compromiso activo frente a los estereotipos, las actuaciones discriminatorias y cualquier tipo de violencia."],
      "4.1": ["Participar activamente en juegos motores y otras manifestaciones artístico-expresivas con arraigo en la cultura andaluza, tradicional o actual, contextualizando su origen, su aparición y su transmisión a lo largo del tiempo.", "Participar activamente en juegos motores y otras manifestaciones artístico-expresivas con arraigo en la cultura andaluza, tradicional o actual, así como otros procedentes de diversas culturas, contextualizando su origen, su aparición y su transmisión a lo largo del tiempo y valorando su importancia, repercusión e influencia en las sociedades pasadas y presentes."],
      "4.2": ["Experimentar prácticas deportivas individuales, colectivas y mixtas, disfrutando de su práctica y conociendo las distintas posibilidades de deporte federado que existen en su entorno cercano.", "Asumir una visión abierta del deporte a partir del conocimiento de distintas ligas femeninas, masculinas o mixtas, acercándose al deporte federado e identificando y rechazando comportamientos contrarios a la convivencia independientemente del contexto en el que tengan lugar."],
      "4.3": ["Aplicar de forma espontánea y creativa distintas combinaciones de movimientos que incorporen prácticas comunicativas que transmitan sentimientos, emociones o ideas a través del cuerpo, empleando los distintos recursos expresivos y rítmicos de la corporalidad.", "Reproducir distintas combinaciones de movimientos o coreografías individuales y grupales que incorporen prácticas comunicativas que transmitan sentimientos, emociones o ideas a través del cuerpo, empleando los distintos recursos expresivos y rítmicos de la corporalidad."],
      "5.1": ["Fomentar una práctica motriz teniendo en cuenta las posibles dificultades en contextos naturales y urbanos de carácter terrestre o acuático, observando cada situación antes de realizar las acciones y atendiendo a las medidas de conservación ambiental existentes.", "Desarrollar una práctica motriz segura en contextos naturales y urbanos de carácter terrestre o acuático, adecuando las acciones al análisis de cada situación y aplicando medidas de conservación ambiental."]
    },
    "3": {
      "1.1": ["Identificar los efectos beneficiosos a nivel físico y mental de la actividad física, lúdica y deportiva como paso previo para su integración en la vida diaria, analizando situaciones cotidianas.", "Reconocer los efectos beneficiosos a nivel físico y mental de la actividad física, lúdica y deportiva, como paso previo para su integración en la vida diaria, analizando situaciones cotidianas."],
      "1.2": ["Implementar los procesos de activación corporal, dosificación del esfuerzo, relajación e higiene y seguridad en la práctica de actividades motrices, lúdicas y deportivas, integrando las propias rutinas de una práctica motriz saludable y responsable.", "Integrar los procesos de activación corporal, dosificación del esfuerzo, relajación e higiene y seguridad en la práctica de actividades motrices, interiorizando las rutinas propias de una práctica motriz saludable y responsable."],
      "1.3": ["Ejecutar medidas de seguridad antes, durante y después de la práctica de actividad física, lúdica y deportiva, identificando los contextos de riesgo y actuando con precaución ante ellos.", "Adoptar medidas de seguridad antes, durante y después de la práctica de actividad física, lúdica y deportiva, reconociendo los contextos de riesgo y actuando con precaución ante ellos."],
      "1.4": ["Reconocer conductas inapropiadas vinculadas al ámbito corporal, la actividad física, lúdica y deportiva, que resultan perjudiciales para la salud o afectan negativamente a la convivencia, integrando posturas de rechazo a la violencia, a la discriminación y a los estereotipos de género, y evitando activamente su reproducción.", "Identificar y abordar conductas inapropiadas vinculadas al ámbito corporal, la actividad lúdica y deportiva, que resultan perjudiciales para la salud o afectan negativamente a la convivencia, adoptando posturas de rechazo a la violencia, a la discriminación y a los estereotipos de género, y evitando activamente su reproducción."],
      "2.1": ["Participar en proyectos motores de carácter individual, cooperativo o colaborativo, definiendo metas, secuenciando acciones, observando los cambios durante el proceso y generando producciones motrices de calidad, analizando el grado de ajuste al proceso seguido y al resultado obtenido.", "Desarrollar proyectos motores de carácter individual, cooperativo o colaborativo, definiendo metas, secuenciando acciones, introduciendo cambios, si es preciso, durante el proceso, y generando producciones motrices de calidad, valorando el grado de ajuste al proceso seguido y al resultado obtenido."],
      "2.2": ["Vivenciar principios básicos de toma de decisiones en situaciones lúdicas, juegos modificados y actividades deportivas a partir de la anticipación, ajustándolos a las demandas derivadas de los objetivos motores y a la lógica interna de situaciones individuales, de cooperación, de oposición y de colaboración oposición, en contextos reales o simulados de actuación.", "Aplicar principios básicos de toma de decisiones en situaciones lúdicas, juegos modificados y actividades deportivas a partir de la anticipación, ajustándolos a las demandas derivadas de los objetivos motores y a la lógica interna de situaciones individuales, de cooperación, de oposición y de colaboración-oposición, en contextos reales o simulados de actuación, reflexionando sobre las soluciones obtenidas."],
      "2.3": ["Adquirir un progresivo control y dominio corporal, empleando los componentes cualitativos y cuantitativos de la motricidad de manera eficiente y creativa, y haciendo frente a las demandas de resolución de problemas en situaciones motrices transferibles a su espacio vivencial.", null],
      "3.1": ["Participar en actividades de carácter motor, autorregulando su actuación, controlando y gestionando las emociones negativas, expresándolas de manera adecuada ante sus iguales.", "Participar en actividades de carácter motor, desde la autorregulación de su actuación, con predisposición, esfuerzo, perseverancia y mentalidad de crecimiento, controlando la impulsividad, gestionando las emociones y expresándolas de forma asertiva."],
      "3.2": ["Respetar las normas consensuadas, así como las reglas de juego, actuando con deportividad y juego limpio, afrontando los conflictos de forma dialógica y con asertividad.", "Respetar las normas consensuadas, así como las reglas de juego, y actuar desde los parámetros de la deportividad y el juego limpio, reconociendo las actuaciones de compañeros y compañeras y rivales."],
      "3.3": ["Poner en juego en situaciones de prácticas motrices habilidades sociales de diálogo y resolución pacífica de conflictos, respetando cualquier tipo de diversidad, demostrando una actitud crítica y un compromiso activo frente a los estereotipos, las actuaciones discriminatorias y la violencia, teniendo en cuenta el fomento de la igualdad de género.", "Convivir mostrando en el contexto de las prácticas motrices habilidades sociales, diálogo en la resolución de conflictos y respeto a la diversidad, ya sea de género, de origen nacional, étnica, socioeconómica o de competencia motriz, y mostrando una actitud crítica y un compromiso activo frente a los estereotipos, las actuaciones discriminatorias y la violencia, haciendo especial hincapié en el fomento de la igualdad de género."],
      "4.1": ["Participar activamente en juegos, deportes, danzas y otras manifestaciones artístico-expresivas con arraigo en la cultura andaluza, tradicional o actual, así como otros procedentes de diversas culturas, asumiendo que forman parte del patrimonio cultural y favoreciendo su transmisión.", "Participar activamente en juegos motores y otras manifestaciones artístico-expresivas con arraigo en la cultura andaluza, tradicional o actual, así como otros procedentes de diversas culturas, reconociendo y transmitiendo su valor cultural y su potencial como espacio generador de interacciones constructivas entre personas con orígenes diferentes y entendiendo las ventajas de su conservación."],
      "4.2": ["Practicar juegos y deportes de otras culturas, debatiendo sobre los estereotipos de género o capacidad y adoptando una actitud crítica ante comportamientos sexistas.", "Valorar el deporte como fenómeno cultural analizando críticamente los estereotipos de género o capacidad y los comportamientos sexistas que a veces suceden en su contexto, rechazándolos y adoptando actitudes que eviten su reproducción en el futuro."],
      "4.3": ["Ejecutar composiciones, con o sin soporte musical, y comunicar diferentes sensaciones, emociones e ideas, de forma estética y creativa, usando los recursos rítmicos y expresivos de la motricidad.", "Reproducir y crear composiciones con o sin soporte musical, y comunicar diferentes sensaciones, emociones e ideas, de forma estética y creativa, desde el uso de los recursos rítmicos y expresivos de la motricidad."],
      "5.1": ["Ajustar las acciones motrices del medio valorando los riesgos del medio natural y urbano en contextos terrestres o acuáticos, salvando los obstáculos, practicando las actividades físicas propuestas y actuando respetuosamente en el entorno.", "Adaptar las acciones motrices a la incertidumbre propia del medio natural y urbano en contextos terrestres o acuáticos de forma eficiente y segura, valorando sus posibilidades para la práctica de actividad física y actuando desde una perspectiva ecosostenible del entorno y comunitaria."]
    }
  };

  /* ---------- MADRID (Decreto 61/2022) · redacción resumida por ciclo ---------- */
  const MAD = {
    "1": {
      "1.1": "Reconocer los desplazamientos activos como práctica saludable y conocer sus beneficios físicos y sociales para un estilo de vida activo.",
      "1.2": "Explorar la motricidad propia y la de los demás mediante el juego, aplicando hábitos básicos de higiene, descanso, postura y alimentación.",
      "1.3": "Participar en juegos de activación y vuelta a la calma para evitar lesiones, saber actuar ante accidentes y usar el material con seguridad.",
      "1.4": "Conocer los valores positivos de la práctica motriz individual y compartida, respetando a todos los participantes.",
      "2.1": "Reconocer la importancia de metas claras, recursos, roles y reglas en los proyectos motores, y valorar los resultados obtenidos.",
      "2.2": "Tomar decisiones en la práctica motriz ajustadas a las circunstancias personales, materiales y ambientales.",
      "2.3": "Descubrir y emplear de forma lúdica los componentes cualitativos y cuantitativos de la motricidad, mejorando el control corporal.",
      "3.1": "Identificar las emociones que aparecen en el juego e intentar gestionarlas mientras se disfruta de la actividad física.",
      "3.2": "Respetar normas y reglas con juego limpio, tolerando la frustración y aceptando los niveles y roles de cada participante.",
      "3.3": "Desarrollar habilidades sociales de acogida, ayuda y colaboración, iniciándose en la resolución dialogada de conflictos.",
      "4.1": "Participar en juegos y manifestaciones artístico-expresivas del entorno, valorando su componente lúdico y festivo.",
      "4.2": "Conocer los logros de referentes deportivos de ambos géneros, valorando su esfuerzo, dedicación y actitud ante la derrota.",
      "4.3": "Adaptar los usos comunicativos del cuerpo (gestos, muecas, personajes) a distintos ritmos y contextos expresivos.",
      "5.1": "Participar de forma segura en actividades lúdicas en entornos naturales y urbanos, terrestres o acuáticos, cuidándolos."
    },
    "2": {
      "1.1": "Reconocer la actividad física como ocio saludable, identificando desplazamientos activos y sus beneficios físicos, sociales y mentales.",
      "1.2": "Aplicar medidas de educación postural, alimentación saludable, higiene y preparación de la práctica, creando hábitos y rutinas.",
      "1.3": "Tomar precauciones antes y durante la práctica, prevenir lesiones cuidando el material y conocer protocolos básicos ante accidentes.",
      "1.4": "Reconocer la propia imagen corporal y la de los demás, identificar mensajes nocivos y rechazar conductas discriminatorias.",
      "2.1": "Llevar a cabo proyectos motores individuales o grupales con estrategias de seguimiento que permitan analizar los resultados.",
      "2.2": "Tomar decisiones en juegos y deportes ajustadas a los objetivos motores, al grupo y a la lógica de cooperación y oposición.",
      "2.3": "Usar los componentes de la motricidad de forma eficiente y creativa, logrando control y dominio corporal.",
      "3.1": "Mostrar actitud positiva hacia el esfuerzo, controlando la impulsividad y las emociones con estrategias de regulación.",
      "3.2": "Respetar normas, reglas, adversarios, árbitros y profesorado, actuando con deportividad y valorando las aportaciones de los demás.",
      "3.3": "Desarrollar habilidades de acogida, ayuda y colaboración, resolver conflictos dialogando y comprometerse contra la discriminación y la violencia.",
      "4.1": "Participar en juegos y expresiones de la cultura tradicional, actual o de otras culturas, situando su origen y su influencia social.",
      "4.2": "Apreciar los logros de referentes deportivos, reconociendo el esfuerzo, el sacrificio y la actitud ante la derrota.",
      "4.3": "Valorar el esfuerzo como medio para conseguir un objetivo.",
      "4.4": "Tener una visión abierta del deporte, conociendo distintas ligas e identificando conductas contrarias a la convivencia.",
      "4.5": "Reproducir combinaciones de movimientos o coreografías individuales y grupales que transmitan emociones e ideas con el cuerpo.",
      "5.1": "Desarrollar una práctica motriz segura y respetuosa en entornos naturales y urbanos, aplicando medidas de conservación."
    },
    "3": {
      "1.1": "Reconocer los beneficios físicos, sociales y mentales de la actividad física para integrarla en la vida diaria.",
      "1.2": "Integrar la activación corporal, la dosificación del esfuerzo, la relajación y la higiene en la práctica motriz.",
      "1.3": "Adoptar medidas de seguridad antes, durante y después de la actividad, y conocer primeros auxilios básicos y el protocolo PAS.",
      "1.4": "Detectar conductas que dañan la salud o la convivencia y rechazar la violencia, la discriminación y la desigualdad, en entornos reales y virtuales.",
      "2.1": "Desarrollar proyectos motores definiendo metas, secuenciando acciones, ajustando el proceso y valorando el resultado.",
      "2.2": "Aplicar principios básicos de toma de decisiones en juegos y deportes, anticipándose y reflexionando sobre las soluciones.",
      "2.3": "Alcanzar control corporal usando la motricidad de forma eficiente y creativa en situaciones transferibles a la vida cotidiana.",
      "3.1": "Participar con esfuerzo, perseverancia y mentalidad de crecimiento, gestionando impulsos y emociones de forma asertiva.",
      "3.2": "Respetar normas y reglas, actuar con juego limpio y aceptar la derrota como parte del juego.",
      "3.3": "Oponerse a acciones contrarias a la buena práctica deportiva, como la violencia, los malos hábitos o la manipulación del juego.",
      "3.4": "Convivir con habilidades sociales, diálogo en los conflictos y respeto a toda diversidad, con especial atención a la igualdad.",
      "4.1": "Participar en juegos y expresiones de distintas culturas, valorando su aporte cultural, su capacidad de unir personas y su conservación.",
      "4.2": "Valorar el deporte como fenómeno cultural, rechazar comportamientos discriminatorios en él y buscar la equidad.",
      "4.3": "Reconocer el esfuerzo, la dedicación y los sacrificios de referentes deportivos y su actitud ante el éxito y la derrota.",
      "4.4": "Crear y reproducir composiciones con o sin música para comunicar emociones e ideas con recursos rítmicos y expresivos.",
      "5.1": "Adaptar las acciones motrices a la incertidumbre del medio natural o urbano, terrestre o acuático, con eficiencia, seguridad y cuidado del entorno."
    }
  };

  /* ---------- EXTREMADURA (Decreto 107/2022) · redacción resumida por ciclo ---------- */
  const EXT = {
    "1": {
      "1.1": "Reconocer el ejercicio como práctica saludable y conocer sus beneficios jugando con iguales en entornos cercanos e inclusivos.",
      "1.2": "Explorar la motricidad propia y ajena mediante el juego, aplicando hábitos de higiene, descanso, postura, alimentación e hidratación.",
      "1.3": "Participar en juegos de activación y vuelta a la calma valorando su utilidad, respetar normas de seguridad y actuar con calma ante accidentes.",
      "1.4": "Valorar la práctica motriz compartida, participando con respeto a todos y resolviendo conflictos de forma pacífica.",
      "2.1": "Reconocer la importancia de fijar metas claras en proyectos motores y valorar su logro analizando los resultados.",
      "2.2": "Tomar decisiones en la práctica motriz ajustadas a las circunstancias concretas.",
      "2.3": "Identificar y emplear de forma lúdica los componentes cualitativos y cuantitativos del movimiento, mejorando el control corporal.",
      "3.1": "Detectar las emociones negativas que surgen en el juego, procurar gestionarlas y seguir disfrutando de la actividad física.",
      "3.2": "Cumplir las normas acordadas y las reglas del juego con deportividad, aceptando las diferencias de nivel.",
      "3.3": "Participar con acogida, inclusión, ayuda y cooperación, resolviendo conflictos dialogando y rechazando la discriminación y la violencia.",
      "4.1": "Participar en juegos y expresiones artísticas de la cultura del entorno, valorando su carácter festivo.",
      "4.2": "Conocer y valorar los logros de referentes deportivos de cualquier género, reconociendo su esfuerzo y dedicación.",
      "4.3": "Adaptar los usos comunicativos del cuerpo a distintos ritmos y contextos expresivos.",
      "4.4": "Buscar de forma guiada recursos digitales sobre juegos, deporte y expresión de la cultura motriz.",
      "5.1": "Explorar y disfrutar del entorno natural y urbano, conociendo otros usos desde la motricidad y cuidándolo en juegos terrestres o acuáticos.",
      "5.2": "Realizar actividades lúdico-motrices en entornos naturales o artificiales, respetando el medio y aplicando medidas de seguridad.",
      "5.3": "Reconocer señales viales básicas para desplazarse a pie de forma segura y sostenible por el entorno cercano.",
      "5.4": "Adoptar medidas básicas de uso y conservación del material de la actividad físico-motriz."
    },
    "2": {
      "1.1": "Reconocer la actividad física como hábito y ocio saludable, identificando desplazamientos activos y sostenibles y sus efectos físicos y mentales.",
      "1.2": "Adoptar medidas de educación postural, alimentación saludable, higiene y preparación de la práctica, creando hábitos y rutinas.",
      "1.3": "Prevenir lesiones con calentamiento y vuelta a la calma habituales, cuidar el material y conocer protocolos básicos ante accidentes.",
      "1.4": "Reconocer la imagen corporal propia y ajena, participar activamente, aceptar las diferencias y rechazar conductas discriminatorias.",
      "2.1": "Llevar a cabo proyectos motores individuales o colectivos con estrategias de seguimiento que permitan analizar los resultados.",
      "2.2": "Decidir en juegos y actividades predeportivas según el objetivo motor, el grupo y la lógica de cada situación.",
      "2.3": "Usar los componentes cualitativos y cuantitativos de la motricidad de forma eficiente y creativa, con control corporal progresivo.",
      "3.1": "Mostrar actitud positiva hacia la práctica y el esfuerzo, controlando la impulsividad y las emociones negativas.",
      "3.2": "Respetar normas y reglas con deportividad y juego limpio, valorando la aportación de los demás y la diversidad de ideas.",
      "3.3": "Desarrollar acogida, inclusión, ayuda y cooperación, resolver conflictos con diálogo y lenguaje positivo, y combatir estereotipos y violencia.",
      "4.1": "Participar en juegos y expresiones artísticas propias o de otras culturas, situando su origen y valorando su influencia social.",
      "4.2": "Adoptar una visión abierta del deporte conociendo ligas femeninas, masculinas y mixtas, y rechazar conductas contrarias a la convivencia.",
      "4.3": "Reproducir coreografías sencillas, individuales y grupales, que transmitan sentimientos e ideas con recursos expresivos y rítmicos.",
      "4.4": "Buscar y seleccionar recursos digitales y aplicaciones útiles para el ámbito motriz.",
      "5.1": "Conocer y disfrutar del entorno natural y urbano, aplicando medidas sencillas de cuidado y conservación en actividades terrestres y acuáticas.",
      "5.2": "Practicar de forma segura tras valorar cada situación en entornos naturales y urbanos, aplicando medidas de conservación ambiental.",
      "5.3": "Reconocer y aplicar señales viales básicas al desplazarse a pie o en bicicleta de forma sostenible.",
      "5.4": "Identificar y valorar el material necesario para la actividad motriz, siendo conscientes del impacto ambiental de su fabricación y consumo."
    },
    "3": {
      "1.1": "Reconocer los beneficios físicos, psicológicos y sociales de la actividad física para integrarla en el ocio diario de forma sostenible.",
      "1.2": "Integrar activación, dosificación del esfuerzo, relajación e higiene en la práctica motriz, interiorizando rutinas saludables.",
      "1.3": "Adoptar medidas de seguridad antes, durante y después de la actividad, reconociendo riesgos y sabiendo actuar ante accidentes.",
      "1.4": "Detectar y rechazar conductas inapropiadas que dañan la salud o la convivencia, incluidos los estereotipos de género.",
      "2.1": "Desarrollar proyectos motores definiendo metas, secuenciando acciones, ajustando el proceso y valorando el resultado.",
      "2.2": "Decidir con anticipación en juegos y deportes según los objetivos y la lógica de cada situación, reflexionando sobre las soluciones.",
      "2.3": "Lograr control corporal progresivo con una motricidad eficiente y creativa para resolver problemas transferibles a la vida diaria.",
      "3.1": "Participar con autorregulación, esfuerzo, perseverancia y mentalidad de crecimiento, expresando las emociones de forma asertiva.",
      "3.2": "Respetar normas y reglas con deportividad, aceptar victoria y derrota de forma saludable y reconocer las acciones de todos.",
      "3.3": "Convivir con habilidades sociales, diálogo y respeto a la diversidad, actuando críticamente contra estereotipos, discriminación y violencia.",
      "4.1": "Participar en juegos y expresiones artísticas de la cultura propia o ajena, valorándolas como espacio de interacción constructiva.",
      "4.2": "Valorar el deporte como fenómeno cultural, analizando críticamente estereotipos y conductas sexistas en medios y redes.",
      "4.3": "Crear y reproducir composiciones con o sin música que comuniquen emociones e ideas con recursos rítmicos y expresivos.",
      "4.4": "Buscar con sentido crítico y seleccionar recursos y aplicaciones digitales de práctica motriz adecuados al contexto educativo.",
      "5.1": "Valorar los espacios naturales y artificiales de práctica físico-deportiva, actuando con perspectiva ecosostenible y comunitaria.",
      "5.2": "Adaptar las acciones motrices a la incertidumbre del medio natural y urbano, terrestre o acuático, de forma eficiente y segura.",
      "5.3": "Desarrollar hábitos de movilidad sostenible, conociendo las normas de seguridad vial urbana e interurbana.",
      "5.4": "Valorar el material antes de usarlo con actitud no consumista, aprovechándolo al máximo y dándole otros usos."
    }
  };

  /* ---------- CASTILLA-LA MANCHA (Decreto 81/2022): criterios del RD 157/2022 por ciclo, texto literal ---------- */
  const CLM = {
    "1": {
      "1.1": "Identificar los desplazamientos activos como práctica saludable, conociendo sus beneficios físicos para el establecimiento de un estilo de vida activo.",
      "1.2": "Explorar las posibilidades de la propia motricidad a través del juego, aplicando en distintas situaciones cotidianas medidas básicas de cuidado de la salud personal a través de la higiene corporal y la educación postural.",
      "1.3": "Participar en juegos de activación y vuelta a la calma, reconociendo su utilidad para adaptar el cuerpo a la actividad física y evitar lesiones, manteniendo la calma y sabiendo cómo actuar en caso de que se produzca algún accidente en contextos de práctica motriz.",
      "1.4": "Conocer los valores positivos que fomenta la práctica motriz compartida, reconociendo, vivenciando y disfrutando sus beneficios en contextos variados e inclusivos y respetando a todos los participantes con independencia de sus diferencias individuales.",
      "2.1": "Reconocer la importancia de establecer metas claras a la hora de desarrollar proyectos motores de carácter individual, cooperativo o colaborativo, valorando su consecución a partir de un análisis de los resultados obtenidos.",
      "2.2": "Adoptar decisiones en contextos de práctica motriz de manera ajustada según las circunstancias.",
      "2.3": "Descubrir, reconocer y emplear los componentes cualitativos y cuantitativos de la motricidad de manera lúdica e integrada en diferentes situaciones y contextos, mejorando progresivamente su control y su dominio corporal.",
      "3.1": "Identificar las emociones que se producen durante el juego, intentando gestionarlas y disfrutando de la actividad física.",
      "3.2": "Respetar las normas consensuadas, así como las reglas de juego, y actuar desde los parámetros de la deportividad y el juego limpio, aceptando las características y niveles de los participantes.",
      "3.3": "Participar en las prácticas motrices cotidianas, comenzando a desarrollar habilidades sociales de acogida, inclusión, ayuda y cooperación, iniciándose en la resolución de conflictos personales de forma dialógica y justa, y mostrando un compromiso activo frente a las actuaciones contrarias a la convivencia.",
      "4.1": "Participar activamente en juegos y otras manifestaciones artístico-expresivas de carácter cultural propias del entorno, valorando su componente lúdico-festivo y disfrutando de su puesta en práctica.",
      "4.2": "Conocer y valorar los logros de distintos referentes del deporte de ambos géneros, reconociendo el esfuerzo, la dedicación y los sacrificios requeridos para alcanzar dichos éxitos.",
      "4.3": "Adecuar los distintos usos comunicativos de la corporalidad y sus manifestaciones a diferentes ritmos y contextos expresivos.",
      "5.1": "Participar en actividades lúdico-recreativas de forma segura en los entornos natural y urbano y en contextos terrestres o acuáticos, conociendo otros usos desde la motricidad y adoptando actitudes de respeto, cuidado y conservación de dichos entornos."
    },
    "2": {
      "1.1": "Reconocer la actividad física como alternativa de ocio saludable, identificando desplazamientos activos y sostenibles y conociendo los efectos beneficiosos a nivel físico y mental que posee adoptar un estilo de vida activo.",
      "1.2": "Aplicar medidas de educación postural, alimentación saludable, higiene corporal y preparación de la práctica motriz, asumiendo responsabilidades y generando hábitos y rutinas en situaciones cotidianas.",
      "1.3": "Tomar medidas de precaución y prevención de lesiones en relación con la conservación y el mantenimiento del material en el marco de distintas prácticas físico-deportivas, conociendo protocolos básicos de actuación ante accidentes que se puedan producir en este contexto.",
      "1.4": "Reconocer la propia imagen corporal y la de los demás, aceptando y respetando las diferencias individuales que puedan existir, superando y rechazando las conductas discriminatorias que se puedan producir en contextos de práctica motriz.",
      "2.1": "Llevar a cabo proyectos motores de carácter individual, cooperativo o colaborativo, empleando estrategias de monitorización y seguimiento que permitan analizar los resultados obtenidos.",
      "2.2": "Adoptar decisiones en situaciones lúdicas, juegos y actividades deportivas, ajustándose a las demandas derivadas de los objetivos motores, de las características del grupo y de la lógica interna de situaciones individuales, de cooperación, de oposición y de colaboración-oposición, en contextos simulados de actuación.",
      "2.3": "Emplear los componentes cualitativos y cuantitativos de la motricidad de manera eficiente y creativa en distintos contextos y situaciones motrices, adquiriendo un progresivo control y dominio corporal sobre ellos.",
      "3.1": "Mostrar una disposición positiva hacia la práctica física y hacia el esfuerzo, controlando la impulsividad y las emociones negativas que surjan en contextos de actividad motriz.",
      "3.2": "Respetar las normas consensuadas en clase, así como las reglas de juego, y actuar desde los parámetros de la deportividad y el juego limpio, valorando la aportación de los participantes.",
      "3.3": "Desarrollar habilidades sociales de acogida, inclusión, ayuda y cooperación al participar en prácticas motrices variadas, resolviendo los conflictos individuales y colectivos de forma dialógica y justa, mostrando un compromiso activo frente a los estereotipos, las actuaciones discriminatorias y cualquier tipo de violencia.",
      "4.1": "Participar activamente en juegos motores y otras manifestaciones artístico-expresivas con arraigo en la cultura propia, tradicional o actual, así como otros procedentes de diversas culturas, contextualizando su origen, su aparición y su transmisión a lo largo del tiempo y valorando su importancia, repercusión e influencia en las sociedades pasadas y presentes.",
      "4.2": "Asumir una visión abierta del deporte a partir del conocimiento de distintas ligas femeninas, masculinas o mixtas, acercándose al deporte federado e identificando comportamientos contrarios a la convivencia independientemente del contexto en el que tengan lugar.",
      "4.3": "Reproducir distintas combinaciones de movimientos o coreografías individuales y grupales que incorporen prácticas comunicativas que transmitan sentimientos, emociones o ideas a través del cuerpo, empleando los distintos recursos expresivos y rítmicos de la corporalidad.",
      "5.1": "Desarrollar una práctica motriz segura en contextos naturales y urbanos de carácter terrestre o acuático, adecuando las acciones al análisis de cada situación y aplicando medidas de conservación ambiental."
    },
    "3": {
      "1.1": "Reconocer los efectos beneficiosos a nivel físico y mental de la actividad física como paso previo para su integración en la vida diaria.",
      "1.2": "Integrar los procesos de activación corporal, dosificación del esfuerzo, relajación e higiene en la práctica de actividades motrices, interiorizando las rutinas propias de una práctica motriz saludable y responsable.",
      "1.3": "Adoptar medidas de seguridad antes, durante y después de la práctica de actividad física, reconociendo los contextos de riesgo y actuando con precaución ante ellos.",
      "1.4": "Identificar y abordar conductas vinculadas al ámbito corporal, la actividad física y el deporte que resultan perjudiciales para la salud o afectan negativamente a la convivencia, adoptando posturas de rechazo a la violencia, a la discriminación y a los estereotipos de género, y evitando activamente su reproducción.",
      "2.1": "Desarrollar proyectos motores de carácter individual, cooperativo o colaborativo, definiendo metas, secuenciando acciones, introduciendo cambios, si es preciso, durante el proceso, y generando producciones motrices de calidad, valorando el grado de ajuste al proceso seguido y al resultado obtenido.",
      "2.2": "Aplicar principios básicos de toma de decisiones en situaciones lúdicas, juegos modificados y actividades deportivas a partir de la anticipación, ajustándolos a las demandas derivadas de los objetivos motores y a la lógica interna de situaciones individuales, de cooperación, de oposición y de colaboración-oposición, en contextos reales o simulados de actuación, reflexionando sobre las soluciones obtenidas.",
      "2.3": "Adquirir un progresivo control y dominio corporal, empleando los componentes cualitativos y cuantitativos de la motricidad de manera eficiente y creativa y haciendo frente a las demandas de resolución de problemas en situaciones motrices transferibles a su espacio vivencial.",
      "3.1": "Participar en actividades motrices, desde la autorregulación de su actuación, con predisposición, esfuerzo, perseverancia y mentalidad de crecimiento, controlando la impulsividad, gestionando las emociones y expresándolas de forma asertiva.",
      "3.2": "Respetar las normas consensuadas, así como las reglas de juego, y actuar desde los parámetros de la deportividad y el juego limpio, reconociendo las actuaciones de compañeros y rivales.",
      "3.3": "Convivir mostrando en el contexto de las prácticas motrices habilidades sociales, diálogo en la resolución de conflictos y respeto a la diversidad, ya sea de género, afectivo-sexual, de origen nacional, étnica, socio-económica o de competencia motriz, así como una actitud crítica y un compromiso activo frente a los estereotipos, las actuaciones discriminatorias y la violencia, haciendo especial hincapié en el fomento de la igualdad de género.",
      "4.1": "Participar activamente en juegos motores y otras manifestaciones artístico-expresivas con arraigo en la cultura propia, tradicional o actual, así como otros procedentes de diversas culturas, reconociendo y transmitiendo su valor cultural y su potencial como espacio generador de interacciones constructivas entre personas con orígenes diferentes y entendiendo las ventajas de su conservación.",
      "4.2": "Valorar el deporte como fenómeno cultural, analizando los estereotipos de género o capacidad y los comportamientos sexistas que a veces suceden en su contexto, rechazándolos y adoptando actitudes que eviten su reproducción en el futuro.",
      "4.3": "Reproducir y crear composiciones con o sin soporte musical, y comunicar diferentes sensaciones, emociones e ideas, de forma estética y creativa, desde el uso de los recursos rítmicos y expresivos de la motricidad.",
      "5.1": "Adaptar las acciones motrices a la incertidumbre propia del medio natural y urbano en contextos terrestres o acuáticos de forma eficiente y segura, valorando sus posibilidades para la práctica de actividad física y actuando desde una perspectiva ecosostenible del entorno y comunitaria."
    }
  };

  const REG = {
    AND: { id: "AND", nombre: "Andalucía", norma: "Orden de 30 de mayo de 2023 (BOJA)", plataforma: "Séneca", literal: true, data: AND,
      url: "https://www.juntadeandalucia.es/boja/2023/104/39" },
    MAD: { id: "MAD", nombre: "Comunidad de Madrid", norma: "Decreto 61/2022, de 13 de julio (BOCM 18/07/2022)", plataforma: "Raíces", literal: false, data: MAD,
      url: "https://www.bocm.es/boletin/CM_Orden_BOCM/2022/07/18/BOCM-20220718-1.PDF" },
    EXT: { id: "EXT", nombre: "Extremadura", norma: "Decreto 107/2022, de 28 de julio (DOE 05/08/2022)", plataforma: "Rayuela", literal: false, data: EXT,
      url: "https://doe.juntaex.es/pdfs/doe/2022/1510o/22040159C.pdf" },
    CLM: { id: "CLM", nombre: "Castilla-La Mancha", norma: "Decreto 81/2022, de 12 de julio (DOCM 14/07/2022)", plataforma: "EducamosCLM", literal: true, data: CLM,
      url: "https://docm.jccm.es/" }
  };

  /* curso (1..6) -> ciclo (1..3) y posición dentro del ciclo (0 = a, 1 = b) */
  const cicloDe = curso => Math.ceil((+curso || 1) / 2);
  /* Lista de criterios de una región para un curso o ciclo */
  function criterios(reg, curso, porCiclo) {
    const R = REG[reg] || REG.AND, ci = porCiclo ? +curso : cicloDe(curso), pos = porCiclo ? 0 : ((+curso || 1) - 1) % 2;
    const block = R.data[String(ci)] || {};
    return Object.keys(block).map(id => {
      const v = block[id];
      const txt = Array.isArray(v) ? (v[pos] || v[0]) : v;
      return { id, comp: +id.split(".")[0], txt, brief: BRIEF[id] || "", ciclo: ci };
    });
  }
  return { COMPS, SABERES, BRIEF, REG, criterios, cicloDe, CICLO_N: { 1: "1.er ciclo", 2: "2.º ciclo", 3: "3.er ciclo" }, CURSOS: [1, 2, 3, 4, 5, 6] };
})();
