/* EFicaz · configuración del acceso de Google para la versión web.
   webUrl: "https://eficaz-ef.github.io",
  googleClientId: «ID de cliente» de tipo «Aplicación web» creado en Google Cloud (termina en .apps.googleusercontent.com).
   En la app de Android no hace falta: allí se usa el cliente de tipo Android (paquete es.eficaz.app + huella SHA-1). */
window.EF = window.EF || {};
EF.CONFIG = Object.assign(EF.CONFIG || {}, {
  webUrl: "https://eficaz-ef.github.io",
  privacyUrl: "https://eficaz-ef.github.io/privacidad.html",
  playUrl: "https://play.google.com/store/apps/details?id=es.eficaz.app",
  googleClientId: "435074626392-h72fu0tmbjlp0s5p6ljjbbmcqie23n75.apps.googleusercontent.com"
});
