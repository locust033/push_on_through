/** @OnlyCurrentDoc */
// Push On Through: avisos. Pega esto en Extensiones > Apps Script y pulsa Ejecutar una vez.
function activar() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('avisos').timeBased().everyMinutes(10).create();
  console.log(enviar());
}
function enviar() {
  var codigo = UrlFetchApp.fetch('https://locust033.github.io/push_on_through/avisos.js').getContentText();
  return (0, eval)(codigo).run(SpreadsheetApp.getActive(), UrlFetchApp, Utilities);
}
function avisos() {
  try { enviar(); } catch (e) { console.warn(e.message); }
}
