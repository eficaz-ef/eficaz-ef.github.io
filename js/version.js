/* EFicaz · versión de las pantallas y novedades.
   Al publicar una actualización: sube BUILD en 1, cambia VERSION y añade sus novedades ARRIBA del todo. */
(function () {
  "use strict";
  window.EF = window.EF || {};
  EF.VERSION = "2.7";
  EF.BUILD = 19;
  EF.CHANGELOG = [
    {
      build: 19, version: "2.7", date: "2026-12-22", title: "Más segura, más clara y con curso nuevo",
      items: [
        ["cloud", "Tus datos, a salvo", "La sincronización ya no pierde lo que creas mientras trabaja, las copias incluyen las notas de voz y casi todo lo que borras se puede deshacer."],
        ["chart", "Notas con dos decimales", "Un 4,96 se ve como 4,96 y la calificación siempre coincide con la nota. Si la cambias en el Excel, la calificación se actualiza sola."],
        ["agenda", "Festivos de verdad", "Ni avisos ni sesiones en festivos, también en los de varios días."],
        ["sparkle", "Empezar curso nuevo", "En Más › Copias: archiva el curso, pasa a tu alumnado de curso y empieza de cero sin perder tus juegos ni tus SdAs."],
        ["alert", "Privacidad", "Bloqueo con PIN o huella, y los avisos de salud solo se ven al tocarlos."]
      ]
    },
    {
      build: 18, version: "2.6", date: "2026-12-21", title: "Lista para Google Play",
      items: [
        ["book", "Privacidad y fuentes", "Tienes la política de privacidad y las licencias en Más › Ajustes, y los enlaces a la norma oficial en Más › Currículo."],
        ["sparkle", "Preparada para Android 16", "La app se adapta a las pantallas de borde a borde de las versiones nuevas de Android."]
      ]
    },
    {
      build: 17, version: "2.5", date: "2026-12-21", title: "Más retos y filtros al elegir juegos",
      items: [
        ["clip", "Más retos", "40 retos nuevos en Primaria y otros 40 en Secundaria, que se añaden a tu banco sin tocar los tuyos."],
        ["juegos", "Contenido «Deportes»", "En el banco de juegos puedes filtrar por cada deporte: fútbol, baloncesto, voleibol, bádminton, hockey, ultimate, kin-ball y muchos más. El antiguo «Deportes y predeportivos» pasa a llamarse «Modalidades deportivas»."],
        ["list", "Filtros al añadir juegos", "Al añadir un juego a una sesión o a una SdA puedes filtrar por parte de la sesión, curso, espacio, contenido, aspecto, intensidad, agrupamiento y material."],
        ["sparkle", "Arreglos visuales", "El título de las SdAs se ve bien en el móvil, el botón «Crear ficha» de los retos ya se ve y en la web puedes ver todas las pestañas y filtros sin que queden ocultos."]
      ]
    },
    {
      build: 16, version: "2.4", date: "2026-12-20", title: "Material con cantidades y EFicaz en el ordenador",
      items: [
        ["box", "Material con cantidades", "En las SdAs y en la nueva pestaña «Material» de cada programación puedes añadir el material de tu inventario indicando cuántos (20 conos, 5 balones…). Toca un material para cambiar la cantidad o quitarlo."],
        ["share", "EFicaz en el ordenador", "En la Agenda y en Ajustes tienes la dirección de la versión web con un botón para compartirla o enviarla directamente a tu ordenador."],
        ["agenda", "Mi horario, en Más", "La pestaña «Automático» desaparece: tu horario está ahora en Más › Mi horario, cada SdA tiene su botón «Repartir en mi horario» y «Copiar semana anterior» está en la vista de la semana."],
        ["edit", "Formularios más claros", "Los nombres de cada campo (Curso, Clases, Descripción…) se distinguen mejor del texto."]
      ]
    },
    {
      build: 15, version: "2.3", date: "2026-12-20", title: "Sincronización a mano",
      items: [
        ["cloud", "Conecta desde la Agenda", "Si aún no has conectado tu cuenta de Google, lo verás nada más abrir la Agenda. Puedes dejarlo para mañana con «Hoy no»."],
        ["reset", "Estado siempre a la vista", "Una vez conectada, queda una línea discreta arriba de la Agenda que indica cuándo se sincronizó por última vez. Tócala para sincronizar al momento."]
      ]
    },
    {
      build: 14, version: "2.2", date: "2026-12-20", title: "Sincronización con Google Drive",
      items: [
        ["cloud", "Tus datos en todos tus dispositivos", "En Más › Ajustes › Sincronizar con Google Drive conecta tu cuenta de Google: lo que crees en el móvil, la tablet o la web de EFicaz aparecerá en los demás. Se guarda en una carpeta privada de tu Drive que solo ve EFicaz."],
        ["reset", "Automática y sin perder nada", "Se sincroniza al abrir la app, al volver a ella y tras cada cambio. Si cambias cosas en dos dispositivos, se juntan elemento a elemento. El icono de la nube de arriba indica si está todo al día."],
        ["book", "Versión web", "Puedes usar EFicaz desde el navegador del ordenador, con tus mismos datos."]
      ]
    },
    {
      build: 13, version: "2.1", date: "2026-12-20", title: "Banco de juegos renovado",
      items: [
        ["list", "Descripciones nuevas", "Todos los juegos del banco tienen descripciones reescritas y algunos estrenan nombre (por ejemplo, «Asalto a las tres torres» o «Concurso de las cuatro esquinas»). Los juegos que has creado tú no cambian."],
        ["down", "Copias de seguridad más claras", "La pantalla de copias se centra en guardar y recuperar tus copias de EFicaz."]
      ]
    },
    {
      build: 12, version: "2.0", date: "2026-12-19", title: "Secundaria, Castilla-La Mancha y evaluación renovada",
      items: [
        ["book", "Especialidad de Secundaria", "EFicaz sirve ahora para ESO y 1.º de Bachillerato: currículo literal, programaciones, SdAs, horario de institutos y banco de juegos propio. Elige tu especialidad en Más › Ajustes; si das clase en las dos, cada una guarda sus datos aparte."],
        ["flag", "Castilla-La Mancha", "Nueva comunidad para Primaria y Secundaria, con sus decretos y órdenes de evaluación en la programación."],
        ["evaluar", "Crear instrumentos es más fácil", "Eliges el tipo con un toque y lo creas desde los criterios, desde una plantilla o en blanco. Las rúbricas salen con descriptores redactados a partir de cada criterio."],
        ["clip", "Nuevos instrumentos", "Diana, portfolio o cuaderno, proyecto, examen o cuestionario, prueba física con baremo y registro anecdótico. Todos se pueden editar."],
        ["down", "PDF de instrumentos y evaluaciones", "Imprime cualquier instrumento (con la lista de tu clase o una diana por alumno) y las evaluaciones, con una hoja por alumno para las familias si quieres."],
        ["trash", "Borrar es más rápido", "Papelera en cada instrumento, evaluación y SdA, y botón «Seleccionar» para borrar varios a la vez, también los que crea una programación."],
        ["trophy", "Retos y fichas de retos", "Banco de retos para Primaria y Secundaria y fichas imprimibles: el alumno tacha su casilla, un compañero o compañera firma y tú marcas la tuya. Lo que marcas se puede pasar a evaluación."],
        ["chart", "Condición física con ALPHA-Fitness", "Batería con baremos por edad y sexo, nivel de cada alumno y su evolución a lo largo de los cursos."]
      ]
    },
    {
      build: 11, version: "1.6", date: "2026-12-18", title: "SdAs más completas y nueva temporalización",
      items: [
        ["box", "Material y espacios en cada SdA", "Añade el material a mano, desde tu inventario o con las sugerencias que salen de los juegos de sus sesiones. Elige también los espacios."],
        ["book", "Metodología de la SdA", "Modelos pedagógicos, estilos de enseñanza, agrupamientos y tipo de evaluación, con un toque."],
        ["flag", "Actividades complementarias", "Salidas, jornadas o actividades con familias, con fecha y lugar, vinculadas a una o varias sesiones. Aparecen en la sesión y con una estrella en el calendario."],
        ["team", "Inclusión y conexiones", "Medidas de atención a la diversidad, relación con otras áreas, elementos transversales y un objetivo para cada sesión. Todo pasa al documento de la programación."],
        ["chart", "Temporalización nueva", "Resumen por trimestres, una barra por SdA que se lee entera y un calendario mes a mes con cada sesión coloreada, festivos y el día de hoy."],
        ["trophy", "Equipos en los torneos", "Los nombres de los equipos se guardan para el siguiente torneo. Puedes repetir los equipos de un torneo anterior o traerlos de Clases › Historial de equipos, con sus integrantes."]
      ]
    },
    {
      build: 10, version: "1.5", date: "2026-12-17", title: "Actualizaciones automáticas",
      items: [
        ["sparkle", "La app se actualiza sola", "Cuando hay una versión nueva, se descarga al abrir la app con internet y se aplica la próxima vez que la abras. Tus datos no se tocan."],
        ["list", "Ventana de novedades", "Después de cada actualización verás esta ventana con lo que ha cambiado. La puedes volver a ver en Más › Ajustes › Actualizaciones."],
        ["gear", "Buscar actualizaciones", "En Más › Ajustes › Actualizaciones puedes ver tu versión y buscar una nueva en cualquier momento."]
      ]
    },
    {
      build: 9, version: "1.4.2", date: "2026-12-16", title: "Descansos y proyector",
      items: [
        ["timer", "Descansos entre juegos", "Al añadir juegos a una sesión puedes poner descansos de 30 s a 3 min. En el proyector salen con fondo azul y su propio cronómetro."],
        ["full", "Proyector más claro", "El lateral muestra toda la sesión y puedes tocar cualquier juego para saltar a él."],
        ["agenda", "Recreo en la agenda", "Toca un tramo libre y márcalo como recreo para todos los días."],
        ["check", "Arreglado", "Borrar un evento de la agenda ya no te lleva a Evaluaciones."]
      ]
    },
    {
      build: 7, version: "1.4", date: "2026-12-16", title: "Notas de voz, informes y proyector",
      items: [
        ["mic", "Botón «Grabar nota»", "En la Agenda, un botón rojo graba una nota de voz al instante y la guarda en Notas."],
        ["evaluar", "Calificaciones de la programación", "Notas por SdA, por trimestre y final, con descarga en Excel."],
        ["down", "Informe para las familias", "PDF por alumno con calificación, asistencia, pruebas físicas y comentario."],
        ["full", "Modo proyector", "La sesión en grande para la pizarra digital, con cronómetro y silbato."]
      ]
    }
  ];
})();
