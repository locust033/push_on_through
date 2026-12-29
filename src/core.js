// ===== ESTADO =====
// Todo se guarda en el móvil y, si entras con Google, en tu hoja privada. El código no lleva datos personales.
const LS_KEY = 'pushon-v1', AUTH_KEY = 'pushon-auth', STATE_KEY = 'pushon-oauth', SILENT_FAIL = 'pushon-silent-fail';
const CFG_UI = { theme: 'lima', mode: 'auto', shape: 'round', accent: '#8a3ffc', timer: { style: 'redondo', dyn: true, pal: 'arco', solid: '#00a99d', mine: ['#e4002b', '#ffc400', '#0091e6'], own: [], phr: true, sound: true }, phrases: DEFAULT_PHRASES.slice(), leg: '', spot: {}, music: null, foods: [], showK: true, autoRest: true, yt: {}, stats: '', phys: 0, game: 'salta' };
const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
let S = { d: {}, t: {}, cfg: {}, ct: {}, tests: {}, tt: {}, dirty: {}, loc: { db: '', best: {}, timer: null, asked: 0 } };
{ const raw = ls.get(LS_KEY); if (raw && raw.d) S = { ...S, ...raw, loc: { ...S.loc, ...raw.loc } }; }
const deep = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? { ...a[k], ...b[k] } : b[k]; return o; };
let C = {}; const refreshC = () => { C = deep({ ...CFG0, ...CFG_UI }, S.cfg); }; refreshC();
// Modo prueba: todo funciona, pero no se guarda ni se sube nada. Al salir (o al cerrar la app) vuelve lo que había.
let DEMO = false;
let saveT = null;
function persist(now) { if (DEMO) return; clearTimeout(saveT); const f = () => ls.set(LS_KEY, S); if (now) f(); else saveT = setTimeout(f, 200); }
const today = () => isoD(new Date());
const day = d => S.d[d] || {};
function setDay(date, field, val) { (S.d[date] = S.d[date] || {})[field] = val; (S.t[date] = S.t[date] || {})[field] = Date.now(); S.dirty['d:' + date] = 1; persist(); queueSync(); }
function setCfg(field, val) { S.cfg[field] = val; S.ct[field] = Date.now(); S.dirty.cfg = 1; refreshC(); persist(); queueSync(); }
function setTest(date, id, val) { (S.tests[date] = S.tests[date] || {})[id] = val; S.tt[date + '|' + id] = Date.now(); S.dirty.tests = 1; persist(); queueSync(); }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : null; };
const f1 = n => n == null ? '' : (Math.round(n * 10) / 10).toLocaleString('es-ES');
const f0 = n => n == null ? '' : Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' });
const plural = (n, a, b) => `${f0(n)} ${n === 1 ? a : b}`;

// ----- Cuentas -----
const foodSum = d => (day(d).food || []).reduce((s, x) => ({ k: s.k + (+x.k || 0), p: s.p + (+x.p || 0) }), { k: 0, p: 0 });
const e1rm = (kg, reps) => kg && reps ? kg * (1 + Math.min(reps, 12) / 30) : null;
const setsOf = (d, id) => ((day(d).log || {})[id] || []).filter(x => x && x.ok);
// Última vez que se hizo un ejercicio antes de un día
function lastLog(id, before) { const ds = Object.keys(S.d).filter(d => d < before && setsOf(d, id).length).sort(); const d = ds[ds.length - 1]; return d ? { d, sets: setsOf(d, id) } : null; }
// Propuesta de peso. Sin historial, uno orientativo. Con historial: si llegaste al tope en todas las series, sube; si te quedaste lejos del mínimo
// (o has cambiado de objetivo y tocan más repeticiones), baja lo justo.
function suggest(id, before) {
  const e = EX[id], l = lastLog(id, before), q = rx(C, id); if (e.bw) return l ? { kg: null, l } : null; if (!l) return { kg: startKg(C, id), first: true };
  const help = RX[id] && RX[id][2] === 'h', ks = l.sets.map(x => +x.kg || 0).filter(Boolean); if (!ks.length) return { kg: startKg(C, id), l };
  const kg = help ? Math.min(...ks) : Math.max(...ks), rs = l.sets.filter(x => +x.kg === kg).map(x => +x.r || 0), m = avg(rs), top = l.sets.length >= Math.min(q.s, 2) && l.sets.every(x => +x.r >= q.r[1]), good = kneeState(before) === 'g', inc = Math.abs(e.inc);
  if (help) { const n = top && good ? Math.max(0, kg - inc) : m < q.r[0] - 1.5 ? kg + inc : kg; return { kg: n, up: n < kg, down: n > kg, l }; }
  const fit = Math.floor(kg * (1 + (m + 2) / 30) / (1 + ((q.r[0] + q.r[1]) / 2 + 2) / 30) / inc) * inc;
  const n = top ? (good ? Math.max(kg + inc, m > q.r[1] + 3 ? fit : 0) : kg) : m < q.r[0] - 1.5 ? Math.max(inc, Math.min(kg, fit)) : kg;
  return { kg: n, up: n > kg, down: n < kg, l };
}
// Rodilla: manda lo peor de los dos últimos días
function kneeState(d) { const v = [0, -1].map(i => day(addD(d, i)).knee).filter(Boolean); return v.includes('r') ? 'r' : v.includes('a') ? 'a' : 'g'; }
const needKnee = d => { const p = planOf(S.d, C, d), y = addD(d, -1), py = planOf(S.d, C, y), x = day(y); return !p.before && !day(d).knee && ((SES[py.ses].k === 'leg' && x.went) || (py.foot && !py.before) || py.match || !!day(d).went); };
const streak = () => streakOf(S.d, C, today());
const waterStreak = () => habitStreak(S.d, C, today(), d => (day(d).water || 0) >= waterGoal(S.d, C, d));
const creaStreak = () => habitStreak(S.d, C, today(), d => !!day(d).crea);
function progress() { // mejor serie de cada ejercicio por día
  const out = {};
  for (const d of Object.keys(S.d).sort()) for (const id in (S.d[d].log || {})) { const ss = setsOf(d, id); if (!ss.length || !EX[id]) continue;
    const b = ss.reduce((a, x) => { const v = EX[id].u || EX[id].bw ? +x.r || 0 : e1rm(+x.kg, +x.r) || 0; return v > a.v ? { v, kg: +x.kg || 0, r: +x.r || 0 } : a; }, { v: 0, kg: 0, r: 0 });
    if (b.v) (out[id] = out[id] || []).push({ d, ...b, vol: ss.reduce((s, x) => s + (+x.kg || 0) * (+x.r || 0), 0) }); }
  return out;
}
function groupSets(from, to) { const o = {}; for (let d = from; d <= to; d = addD(d, 1)) for (const id in (day(d).log || {})) { const g = EX[id] && EX[id].g; if (g && g !== 'Movilidad') o[g] = (o[g] || 0) + setsOf(d, id).length; } return o; }
function weeksData(nw) { const out = []; let m = monday(today()); for (let i = nw - 1; i >= 0; i--) { const a = addD(m, -7 * i); if (a < monday(C.start)) continue; const w = { a, torso: 0, leg: 0, plan: 0, water: [], k: [], p: [] };
  for (let j = 0; j < 7; j++) { const d = addD(a, j), p = planOf(S.d, C, d), x = day(d); if (isGym(p.ses)) { w.plan++; if (x.went) w[SES[p.ses].k]++; } if (x.water) w.water.push(x.water); const f = foodSum(d); if (f.k > 800) { w.k.push(f.k); w.p.push(f.p); } } out.push(w); } return out; }
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
// Test: simetría (pierna a vigilar ÷ la otra)
function testRes(t, v) {
  if (t.ok) return { done: v != null, pass: v === true };
  const i = num(v && v.i), d = num(v && v.d); if (i == null || d == null || !i || !d) return { done: false };
  const op = C.leg === 'i' ? i : C.leg === 'd' ? d : Math.min(i, d), ot = C.leg === 'i' ? d : C.leg === 'd' ? i : Math.max(i, d);
  if (t.min) return { done: true, pass: i > t.min && d > t.min, sym: op / ot * 100 };
  const sym = op / ot * 100; return { done: true, sym, pass: t.ge ? sym >= t.thr : sym > t.thr };
}

// ----- Datos del reloj: texto que deja el atajo del iPhone -----
function parseHealth(txt) {
  const s = String(txt || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), o = {};
  const get = (keys, lo, hi) => { for (const k of keys) { const m = s.match(new RegExp('(?:^|[^a-z])' + k + '[a-z ]*[=:\\s]+([\\d.,]+)')); if (m) { let t = m[1].replace(/[.,]$/, ''); if (/^\d{1,3}[.,]\d{3}$/.test(t) && hi > 1000) t = t.replace(/[.,]/, ''); const v = num(t); if (v != null && v >= lo && v <= hi) return Math.round(v); } } return null; };
  o.avg = get(['fcmedia', 'fc media', 'media', 'promedio', 'avg'], 35, 230); o.max = get(['fcmax', 'fc max', 'maxima', 'maximo', 'max'], 40, 240);
  o.kcal = get(['kcal', 'calorias', 'energia'], 1, 5000); o.min = get(['minutos', 'min', 'duracion'], 1, 600); o.steps = get(['pasos', 'steps'], 1, 99999); o.sleep = get(['sueno', 'dormido'], 1, 24);
  for (const k in o) if (o[k] == null) delete o[k];
  return Object.keys(o).length ? o : null;
}
// Todas las medidas de pulso que copia el atajo, con su hora. Vale una lista de fechas y otra de valores, o cada fecha con su valor.
const MON = { ene: 1, jan: 1, feb: 2, mar: 3, abr: 4, apr: 4, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, sep: 9, oct: 10, nov: 11, dic: 12, dec: 12 };
function parseSamples(txt) {
  const T_ = [], V = [], bpm = q => { const m = /^\D{0,3}(\d{2,3})(?:[.,]\d+)?(?:\s*(?:[a-z\/ .]+))?$/i.exec(q.trim()), v = m ? +m[1] : 0; return v >= 30 && v <= 240 ? v : null; };
  for (const raw of String(txt || '').split(/\r?\n/)) {
    const l = raw.replace(/[\u00a0\u202f\u200e\u200f]/g, ' ').trim(); if (!l) continue; const h = /(\d{1,2}):(\d{2})(?::\d{2})?(?:[.,]\d+)?\s*([ap])?\.?\s?(?:m\b\.?)?/i.exec(l); if (!h) { const v = bpm(l); if (v) V.push(v); continue; }
    let H = +h[1]; const ap = (h[3] || '').toLowerCase(); if (ap === 'p' && H < 12) H += 12; if (ap === 'a' && H === 12) H = 0; let date = today(); const iso = /(\d{4})-(\d{2})-(\d{2})/.exec(l), num_ = /(\d{1,2})[\/.](\d{1,2})[\/.](\d{2,4})/.exec(l), w = l.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), wd = /(\d{1,2})(?: de)? ([a-z]{3})[a-z]*\.?(?: de)?,? (\d{4})/.exec(w), us = /([a-z]{3})[a-z]* (\d{1,2}), (\d{4})/.exec(w), z = n => String(n).padStart(2, '0');
    if (iso) date = iso[0]; else if (wd && MON[wd[2]]) date = `${wd[3]}-${z(MON[wd[2]])}-${z(wd[1])}`; else if (us && MON[us[1]]) date = `${us[3]}-${z(MON[us[1]])}-${z(us[2])}`; else if (num_) date = `${num_[3].length < 4 ? '20' + num_[3] : num_[3]}-${z(num_[2])}-${z(num_[1])}`;
    const rest = l.slice(h.index + h[0].length).replace(/^[+-]\d{2}:?\d{2}/, '').replace(/^[^\d]*/, ''), v = rest ? bpm(rest) : null, [Y, M, D_] = date.split('-').map(Number); T_.push({ t: new Date(Y, M - 1, D_, H, +h[2]).getTime(), v });
  }
  if (T_.length && T_.every(q => q.v)) return T_; const n = Math.min(T_.length, V.length); if (!n || Math.abs(T_.length - V.length) > Math.max(2, n * .02)) return []; return T_.slice(0, n).map((q, i) => ({ t: q.t, v: V[i] }));
}
// Los minutos a medias del principio y del final no cuentan. Resumen de un rato: se hace la media de cada minuto y luego la media de los minutos, para que un tramo con más medidas no pese más
function hrOf(list, a, b) {
  const long = b - a > 6e5, A = long ? Math.ceil(a / 6e4) : Math.floor(a / 6e4), n = (long ? Math.floor(b / 6e4) : Math.ceil(b / 6e4)) - A, B = {}; let max = 0, lo = 999, k = 0; if (n < 1 || n > 600) return null;
  for (const q of list) { const m = Math.floor(q.t / 6e4) - A; if (m < 0 || m >= n) continue; (B[m] = B[m] || []).push(q.v); max = Math.max(max, q.v); lo = Math.min(lo, q.v); k++; }
  if (!k) return null; const c_ = Array.from({ length: n }, (_, i) => B[i] ? Math.round(avg(B[i])) : 0); return { avg: Math.round(avg(c_.filter(Boolean))), max, lo, min: n, n: k, c: c_ };
}
const ytId = u => { const m = String(u || '').match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : ''; };
const spotUrl = u => { const m = String(u || '').match(/open\.spotify\.com\/(?:intl-\w+\/)?(playlist|album|track|artist)\/([A-Za-z0-9]+)/) || String(u || '').match(/spotify:(playlist|album|track|artist):([A-Za-z0-9]+)/); if (m) return `https://open.spotify.com/${m[1]}/${m[2]}`; const s = String(u || '').match(/https:\/\/spotify\.link\/([A-Za-z0-9]+)/); return s ? s[0] : ''; };
// Música por estilos. Los enlaces antiguos (torso, pierna, cualquier día) se conservan como un estilo más
const music = () => C.music || [...['Reggaetón', 'Chill', 'Disco'].map(n => ({ n, u: '' })), ...[['torso', 'Torso'], ['leg', 'Pierna'], ['any', 'Cualquier día']].filter(([k]) => C.spot[k]).map(([k, n]) => ({ n, u: C.spot[k] }))];
const sheetId = u => { const m = String(u || '').match(/\/d\/([\w-]{20,})/) || String(u || '').match(/^([\w-]{20,})$/); return m ? m[1] : ''; };

// ===== GOOGLE =====
// Mismo identificador de Google que usa la app de Apolo (es público por diseño)
const CLIENT_ID = '634935377819-d73m1hp8oqbo1c6mc2mhr7qr17b7aptl.apps.googleusercontent.com';
const SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
const AUTH = Object.assign({ token: null, exp: 0, ever: false }, ls.get(AUTH_KEY) || {});
const ready = () => !!AUTH.token && AUTH.exp > Date.now() + 20000;
const SYNC = { st: 'off', msg: '', at: 0 };
function captureRedirect() {
  const h = location.hash.slice(1); if (!/access_token=|error=/.test(h)) return '';
  const p = new URLSearchParams(h), st = ls.get(STATE_KEY) || {}; ls.del(STATE_KEY); history.replaceState(null, '', location.pathname + location.search);
  if (!st.s || p.get('state') !== st.s) return '';
  if (p.get('access_token')) { AUTH.token = p.get('access_token'); AUTH.exp = Date.now() + (+p.get('expires_in') || 3600) * 1000; AUTH.ever = true; ls.set(AUTH_KEY, AUTH); ls.del(SILENT_FAIL); return 'in'; }
  if (st.silent) { ls.set(SILENT_FAIL, Date.now()); return ''; }
  SYNC.msg = 'Google no ha dado acceso (' + p.get('error') + ').'; return 'err';
}
function signIn(silent) {
  const s = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); ls.set(STATE_KEY, { s, silent: !!silent }); persist(true);
  const o = { client_id: CLIENT_ID, redirect_uri: location.origin + location.pathname, response_type: 'token', scope: SCOPE, state: s, prompt: silent ? 'none' : 'select_account' };
  location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams(o);
}
const canSilent = () => AUTH.ever && S.loc.db && navigator.onLine !== false && Date.now() - (ls.get(SILENT_FAIL) || 0) > 10 * 60e3 && !S.loc.timer;
// El permiso de Google dura una hora. Se renueva solo al abrir o volver a la app, o cuando llevas un rato sin tocarla; nunca en mitad de una sesión.
let renewing = false, lastAct = 0;
const netOk = () => fetch('manifest.webmanifest?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(4000) : undefined }).then(r => r.ok).catch(() => false);
const inUse = () => UI.ses || UI.test || UI.sheet || T.el || S.loc.timer || document.hidden || (document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName));
const setSt = s => { SYNC.st = s; paintSync(); return false; };
async function renew() {
  if (!S.loc.db || ready() || renewing || DEMO) return false;
  if (!canSilent() || inUse()) return setSt('auth');
  renewing = true; const ok = await netOk(); renewing = false;
  if (!ok) return setSt('net'); if (inUse()) return setSt('auth');
  try { sessionStorage.setItem('pushon-ui', JSON.stringify({ tab: UI.tab, cal: UI.cal, calDay: UI.calDay, food: UI.food, foodView: UI.foodView, y: scrollY })); } catch (e) {}
  signIn(true); return true;
}
function signOut() { Object.assign(AUTH, { token: null, exp: 0, ever: false }); ls.set(AUTH_KEY, AUTH); SYNC.st = 'off'; render(); }
async function gapi(path, method = 'GET', body) {
  if (!ready()) throw { code: 'auth' };
  let r; try { r = await fetch('https://sheets.googleapis.com/v4/spreadsheets' + path, { method, headers: { Authorization: 'Bearer ' + AUTH.token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); }
  catch (e) { throw { code: 'net' }; }
  if (r.status === 401) { AUTH.token = null; ls.set(AUTH_KEY, AUTH); throw { code: 'auth' }; }
  if (!r.ok) { let m = ''; try { m = (await r.json()).error.message; } catch (e) {} throw { code: r.status === 404 ? 'gone' : r.status === 403 ? 'denied' : 'api', msg: m || 'HTTP ' + r.status }; }
  return r.json();
}
const errTxt = e => /parse range/i.test((e && e.msg) || '') ? 'Esa no es la hoja privada. Copia el enlace desde Ajustes en tu otro dispositivo.' : ({ auth: 'La sesión de Google ha caducado. Entra otra vez.', net: 'Sin conexión. Todo queda guardado aquí y se subirá luego.', gone: 'No encuentro la hoja. Revisa el enlace en Ajustes.', denied: 'Tu cuenta no puede editar esa hoja.' }[e && e.code] || 'Google Sheets: ' + ((e && (e.msg || e.message)) || 'error desconocido'));
const RQ = encodeURIComponent;

// ----- Hoja privada: una fila por día, gana lo último que se tocó -----
async function createDb() {
  const r = await gapi('', 'POST', { properties: { title: 'Push On Through · Datos de la app (privado)', locale: 'es_ES', timeZone: 'Europe/Madrid' }, sheets: [{ properties: { sheetId: 1, title: 'DATOS', gridProperties: { rowCount: 2000, columnCount: 2, frozenRowCount: 1 } } }, { properties: { sheetId: 2, title: 'AVISOS', gridProperties: { rowCount: 500, columnCount: 3 } } }] });
  await gapi(`/${r.spreadsheetId}/values/${RQ('DATOS!A1:B1')}?valueInputOption=RAW`, 'PUT', { values: [['clave', 'datos']] });
  S.loc.db = r.spreadsheetId; markAll(); persist(true);
}
function merge(lv, lt, rv, rt) { let ch = false, up = false; for (const k of new Set([...Object.keys(lt), ...Object.keys(rt || {})])) { const a = lt[k] || 0, b = (rt || {})[k] || 0; if (b > a) { lv[k] = rv[k]; lt[k] = b; ch = true; } else if (a > b) up = true; } return { ch, up }; }
const flatTests = () => { const v = {}; for (const k in S.tt) { const [d, id] = k.split('|'); v[k] = (S.tests[d] || {})[id]; } return v; };
const markAll = () => { for (const d in S.d) S.dirty['d:' + d] = 1; S.dirty.cfg = 1; if (Object.keys(S.tests).length) S.dirty.tests = 1; };
const dbCode = () => (S.loc.db || '').slice(-5);
// Junta otro estado con este, campo a campo: gana lo último que se tocó
function mergeState(o) {
  for (const d in o.d || {}) if (/^\d{4}-\d\d-\d\d$/.test(d)) { S.d[d] = S.d[d] || {}; S.t[d] = S.t[d] || {}; merge(S.d[d], S.t[d], o.d[d], (o.t || {})[d] || {}); }
  merge(S.cfg, S.ct, o.cfg || {}, o.ct || {});
  for (const k in o.tt || {}) { const [d, id] = k.split('|'); if ((S.tt[k] || 0) < o.tt[k]) { (S.tests[d] = S.tests[d] || {})[id] = ((o.tests || {})[d] || {})[id]; S.tt[k] = o.tt[k]; } }
  refreshC();
}
let syncing = false, again = false, syncT = null;
function queueSync(ms = 2500) { if (!S.loc.db || DEMO) return; if (SYNC.st === 'ok') SYNC.st = 'wait'; clearTimeout(syncT); syncT = setTimeout(() => sync(), ms); }
async function sync() {
  if (!S.loc.db || DEMO) return; if (syncing) { again = true; return; }
  if (!ready()) { SYNC.st = 'auth'; paintSync(); return; }
  syncing = true; SYNC.st = 'busy'; paintSync(); let changed = false; const sent = { ...S.dirty };
  try {
    const rows = (await gapi(`/${S.loc.db}/values/${RQ('DATOS!A1:B6000')}`)).values || [], at = {};
    rows.forEach((r, i) => { if (i && r[0]) at[r[0]] = i + 1; });
    const need = new Set(Object.keys(S.dirty));
    rows.forEach((r, i) => { if (!i || !r[0] || !r[1]) return; let x; try { x = JSON.parse(r[1]); } catch (e) { return; } let m;
      if (r[0] === 'cfg') { m = merge(S.cfg, S.ct, x.v || {}, x.t || {}); }
      else if (r[0] === 'tests') { const v = flatTests(); m = merge(v, S.tt, x.v || {}, x.t || {}); if (m.ch) for (const k in v) { const [d, id] = k.split('|'); (S.tests[d] = S.tests[d] || {})[id] = v[k]; } }
      else if (/^d:\d{4}-\d\d-\d\d$/.test(r[0])) { const d = r[0].slice(2); S.d[d] = S.d[d] || {}; S.t[d] = S.t[d] || {}; m = merge(S.d[d], S.t[d], x.v || {}, x.t || {}); }
      else return;
      if (m.ch) changed = true; if (m.up) need.add(r[0]); else need.delete(r[0]); });
    refreshC();
    const data = []; let next = rows.length + 1; if (next < 2) next = 2;
    for (const k of need) { const o = k === 'cfg' ? { v: S.cfg, t: S.ct } : k === 'tests' ? { v: flatTests(), t: S.tt } : { v: S.d[k.slice(2)] || {}, t: S.t[k.slice(2)] || {} };
      data.push({ range: `DATOS!A${at[k] || next}:B${at[k] || next++}`, values: [[k, JSON.stringify(o)]] }); }
    if (data.length) await gapi(`/${S.loc.db}/values:batchUpdate`, 'POST', { valueInputOption: 'RAW', data });
    for (const k in sent) delete S.dirty[k]; persist(); SYNC.st = 'ok'; SYNC.at = Date.now(); SYNC.msg = '';
    if (C.stats && (data.length || changed)) queueStats();
  } catch (e) { SYNC.st = e.code === 'auth' ? 'auth' : e.code === 'net' ? 'net' : 'err'; SYNC.msg = errTxt(e); if (!e.code) console.error(e); }
  syncing = false; paintSync(); if (changed) render(true);
  if (again || Object.keys(S.dirty).length && SYNC.st === 'ok') { again = false; queueSync(1200); }
}

// ----- Avisos: claves y móvil suscrito, en la hoja privada -----
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
async function enablePush(perm) {
  if (await perm !== 'granted') throw { msg: 'No has dado permiso para los avisos.' };
  const rng = `/${S.loc.db}/values/${RQ('AVISOS!A1:C500')}`; const rows = (await gapi(rng)).values || []; const g = k => (rows.find(r => r[0] === k) || [])[1];
  let pub = g('vapid_public'); const add = [];
  if (!pub || !g('vapid_private')) { const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); pub = b64u(await crypto.subtle.exportKey('raw', kp.publicKey)); add.push(['vapid_public', pub], ['vapid_private', (await crypto.subtle.exportKey('jwk', kp.privateKey)).d]); }
  const reg = await navigator.serviceWorker.ready; const old = await reg.pushManager.getSubscription(); if (old) await old.unsubscribe().catch(() => {});
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unb64(pub) });
  add.push(['sub', JSON.stringify(sub.toJSON()), new Date().toISOString()]);
  await gapi(`/${S.loc.db}/values/${RQ('AVISOS!A1:C1')}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, 'POST', { values: add });
  S.loc.push = true; persist();
}
