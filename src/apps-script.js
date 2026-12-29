/** @OnlyCurrentDoc */
// Push On Through: avisos y pulso. Pega esto en Extensiones > Apps Script y pulsa Ejecutar una vez.
function activar() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('avisos').timeBased().everyMinutes(10).create();
  console.log(enviar());
}
function codigo() {
  return (0, eval)(UrlFetchApp.fetch('https://locust033.github.io/push_on_through/avisos.js').getContentText());
}
function enviar() {
  return codigo().run(SpreadsheetApp.getActive(), UrlFetchApp, Utilities, CacheService.getScriptCache(), LockService.getScriptLock());
}
function avisos() {
  try { enviar(); } catch (e) { console.warn(e.message); }
}
// Aquí llega el pulso que manda el atajo del iPhone
function doPost(e) {
  var hoja = null, r;
  try { hoja = SpreadsheetApp.getActive(); } catch (x) {}
  try { r = codigo().pulso(e, hoja, Utilities, CacheService.getScriptCache(), LockService.getScriptLock()); } catch (x) { r = 'Error: ' + x.message; }
  return ContentService.createTextOutput(r);
}
function doGet() {
  return ContentService.createTextOutput('Funciona. Ya puedes cerrar esta página.');
}
