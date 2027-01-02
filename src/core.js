// ===== ESTADO =====
// Todo se guarda en el móvil y, si entras con Google, en tu hoja privada. El código no lleva datos personales.
const LS_KEY = 'pushon-v1', AUTH_KEY = 'pushon-auth', STATE_KEY = 'pushon-oauth', SILENT_FAIL = 'pushon-silent-fail';
const CFG_UI = { theme: 'lima', mode: 'auto', shape: 'round', accent: '#8a3ffc', timer: { style: 'redondo', dyn: true, pal: 'arco', solid: '#00a99d', mine: ['#e4002b', '#ffc400', '#0091e6'], own: [], phr: true, sound: true }, phrases: DEFAULT_PHRASES.slice(), leg: '', spot: {}, music: null, foods: [], showK: true, autoRest: true, hrUrl: '', sip: 150, rmInc: 2.5, strLen: 'n', strOff: [], calf2: true, lcaS: 2, lcaOff: {}, emsMin: 10, yt: {}, stats: '', phys: 0, game: 'salta' };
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
const fL = ml => (Math.round((+ml || 0) / 10) / 100).toLocaleString('es-ES', { minimumFractionDigits: 2 }); // agua: de ml a litros, siempre con dos decimales
const f0 = n => n == null ? '' : Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' });
const plural = (n, a, b) => `${f0(n)} ${n === 1 ? a : b}`;

// ----- Cuentas -----
const foodSum = d => (day(d).food || []).reduce((s, x) => ({ k: s.k + (+x.k || 0), p: s.p + (+x.p || 0) }), { k: 0, p: 0 });
const e1rm = (kg, reps) => kg && reps ? kg * (1 + Math.min(reps, 12) / 30) : null;
const setsOf = (d, id) => ((day(d).log || {})[id] || []).filter(x => x && x.ok);
const nSets = a => a.reduce((s, x) => s + (x.m ? .4 : 1), 0); // una ronda del 3-7 cuenta como dos series
// Última vez que se hizo un ejercicio antes de un día
function lastLog(id, before) { const ds = Object.keys(S.d).filter(d => d < before && setsOf(d, id).length).sort(); const d = ds[ds.length - 1]; return d ? { d, sets: setsOf(d, id) } : null; }
// Propuesta de peso. Sin historial, uno orientativo. Con historial: si llegaste al tope en todas las series, sube; si te quedaste lejos del mínimo
// (o has cambiado de objetivo y tocan más repeticiones), baja lo justo.
// En el 3-7 se usa el peso de unas 12 repeticiones, el 70 % del máximo. Con todo marcado, la próxima vez sube
function sug37(id, l, m) {
  const inc = Math.abs(EX[id].inc), k = Math.max(0, ...l.sets.map(x => +x.kg || 0)), was = l.sets.some(x => x.m); if (!k) return { kg: startKg(C, id), l };
  if (m && was) { const all = ((day(l.d).log || {})[id] || []).length, n = l.sets.length >= all ? k + inc : l.sets.length < all / 2 ? Math.max(inc, k - inc) : k; return { kg: n, up: n > k, down: n < k, l }; }
  const q = rx(C, id), one = was ? k / .7 : Math.max(...l.sets.map(x => (+x.kg || 0) * (1 + ((+x.r || 0) + 2) / 30))), kg = m ? one * .7 : one / (1 + ((q.r[0] + q.r[1]) / 2 + 2) / 30);
  return { kg: Math.max(inc, Math.floor(kg / inc + .01) * inc), l, sw: 1 };
}
function suggest(id, before, mt) {
  const e = EX[id], l = lastLog(id, before), q = rx(C, id); if (l && (mt || l.sets.some(x => x.m))) return sug37(id, l, mt); if (e.bw) return l ? { kg: null, l } : null; if (!l) return { kg: startKg(C, id), first: true };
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
// Creatina: cuenta desde el día en que se activa. Aquí no hay comodines
const creaOn = (d = today()) => !!C.crea0 && !C.creaOff && d >= C.crea0 && d <= today();
function creaStat() { let n = 0, tot = 0, all = 0; if (C.crea0) for (let d = C.crea0; d <= today(); d = addD(d, 1)) { const ok = !!day(d).crea; if (!ok && d === today()) break; all++; if (ok) { tot++; n++; } else n = 0; } return { n, tot, all }; }
function progress() { // mejor serie de cada ejercicio por día
  const out = {};
  for (const d of Object.keys(S.d).sort()) for (const id in (S.d[d].log || {})) { const ss = setsOf(d, id); if (!ss.length || !EX[id]) continue;
    const b = ss.reduce((a, x) => { const v = EX[id].band != null ? (+x.r || 0) + 20 * (x.b ?? EX[id].band) : EX[id].u || EX[id].bw ? +x.r || 0 : (x.m ? (x.r > 6 ? e1rm(+x.kg, 12) : .01) : e1rm(+x.kg, +x.r)) || 0; return v > a.v ? { v, kg: +x.kg || 0, r: +x.r || 0, ...(EX[id].band != null ? { b: x.b ?? EX[id].band } : {}) } : a; }, { v: 0, kg: 0, r: 0 });
    if (b.v) (out[id] = out[id] || []).push({ d, ...b, vol: ss.reduce((s, x) => s + (+x.kg || 0) * (+x.r || 0), 0) }); }
  return out;
}
function groupSets(from, to) { const o = {}; for (let d = from; d <= to; d = addD(d, 1)) for (const id in (day(d).log || {})) { const g = EX[id] && EX[id].g; if (g && g !== 'Movilidad' && g !== 'Cardio') o[g] = (o[g] || 0) + nSets(setsOf(d, id)); } for (const g in o) o[g] = Math.round(o[g]); return o; }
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
// Medidas del reloj con su hora en este dispositivo
const parseSamples = txt => parseRaw(txt, today()).map(q => ({ t: wallMs(q.d, q.s), v: q.v }));
const wallMs = (d, s) => { const [y, m, n] = d.split('-').map(Number); return new Date(y, m - 1, n, Math.floor(s / 3600), Math.floor(s / 60) % 60, Math.floor(s % 60)).getTime(); };
// Resumen de un rato. Los minutos a medias del principio y del final no cuentan. Se hace la media de cada minuto y luego la de los minutos, para que un tramo con más medidas no pese más.
// c: un valor por minuto. f: uno cada 15 s, si el reloj ha medido lo bastante seguido. x: qué ha pasado en cada serie
function hrOf(list, a, b, marks) {
  const long = b - a > 6e5, A = long ? Math.ceil(a / 6e4) : Math.floor(a / 6e4), n = (long ? Math.floor(b / 6e4) : Math.ceil(b / 6e4)) - A, B = {}, Q = {}; let max = 0, lo = 999, k = 0; if (n < 1 || n > 600) return null;
  for (const q of list) { const m = Math.floor(q.t / 6e4) - A; if (m < 0 || m >= n) continue; (B[m] = B[m] || []).push(q.v); const z = Math.floor((q.t - A * 6e4) / 15e3); (Q[z] = Q[z] || []).push(q.v); max = Math.max(max, q.v); lo = Math.min(lo, q.v); k++; }
  if (!k) return null; const c_ = Array.from({ length: n }, (_, i) => B[i] ? Math.round(avg(B[i])) : 0), o = { avg: Math.round(avg(c_.filter(Boolean))), max, lo, min: n, n: k, t0: A * 6e4, c: c_ };
  if (Object.keys(Q).length > n * 2) o.f = Array.from({ length: n * 4 }, (_, i) => Q[i] ? Math.round(avg(Q[i])) : 0);
  const x = marks && marks.length ? setsHr(list.filter(q => q.t > a - 6e4 && q.t < b + 12e4), marks, a) : null; if (x && Object.keys(x).length) o.x = x; return o;
}
// Series marcadas ese día, por orden de hora
const marksOf = d => { const L = day(d).log || {}, o = []; for (const id in L) if (EX[id]) L[id].forEach((s, j) => { if (s && s.ok && s.t) o.push({ id, j, t: s.t }); }); return o.sort((a, b) => a.t - b.t); };
// Cada marca es el final de una serie: lo de antes es esfuerzo y lo de después, descanso. De cada serie: [pico, cuánto ha subido, cuánto baja en el primer minuto]
function setsHr(list, marks, a) {
  const out = {}, W = (p, q) => list.filter(s => s.t >= p && s.t <= q).map(s => s.v);
  marks.forEach((m, i) => { const prev = i ? marks[i - 1].t : a, next = marks[i + 1] ? marks[i + 1].t : Infinity; if (m.t - prev < 15e3 || next - m.t < 15e3) return; // marcadas de golpe: no se sabe cuándo fueron
    const eff = W(Math.max(prev + 1e4, m.t - 75e3), Math.min(next, m.t + 2e4)); if (!eff.length) return;
    const pk = Math.max(...eff), rest = W(Math.max(prev, m.t - 24e4), m.t - 25e3), after = next - m.t >= 75e3 ? W(m.t + 45e3, m.t + 75e3) : [];
    (out[m.id] = out[m.id] || [])[m.j] = [pk, rest.length ? Math.max(0, pk - Math.min(...rest)) : null, after.length ? Math.max(0, Math.round(pk - avg(after))) : null]; });
  for (const id in out) out[id] = Array.from(out[id], q => q || null); return out;
}
// Media de lo que bajas en el primer minuto de descanso
const recOf = h => { const v = Object.values((h && h.x) || {}).flat().filter(q => q && q[2] != null).map(q => q[2]); return v.length > 1 ? Math.round(avg(v)) : null; };
// Por ejercicio, juntando varias sesiones
function exHr(hs) {
  const o = {}; for (const h of hs) for (const id in h.x || {}) if (EX[id] && !['Movilidad', 'Cardio'].includes(EX[id].g)) for (const q of h.x[id]) if (q) { const e = o[id] = o[id] || { id, p: [], u: [], r: [] }; e.p.push(q[0]); if (q[1] != null) e.u.push(q[1]); if (q[2] != null) e.r.push(q[2]); }
  return Object.values(o).map(e => ({ id: e.id, n: e.p.length, pk: Math.round(avg(e.p)), up: e.u.length ? Math.round(avg(e.u)) : null, dn: e.r.length ? Math.round(avg(e.r)) : null }));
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
  if (p.get('access_token')) { AUTH.token = p.get('access_token'); AUTH.exp = Date.now() + (+p.get('expires_in') || 3600) * 1000; AUTH.ever = true; ls.set(AUTH_KEY, AUTH); ls.del(SILENT_FAIL); S.loc.pairAt = 0; return 'in'; }
  if (st.silent) { ls.set(SILENT_FAIL, Date.now()); return ''; }
  SYNC.msg = 'Google no ha dado acceso (' + p.get('error') + ').'; return 'err';
}
function signIn(silent) {
  const s = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); ls.set(STATE_KEY, { s, silent: !!silent }); persist(true);
  const o = { client_id: CLIENT_ID, redirect_uri: location.origin + location.pathname, response_type: 'token', scope: SCOPE, state: s, prompt: silent ? 'none' : 'select_account' };
  location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams(o);
}
const canSilent = () => AUTH.ever && S.loc.db && navigator.onLine !== false && Date.now() - (ls.get(SILENT_FAIL) || 0) > 12 * 36e5 && !S.loc.timer;
// El permiso de Google dura una hora. Se renueva solo al abrir o volver a la app, o cuando llevas un rato sin tocarla; nunca en mitad de una sesión.
let renewing = false, lastAct = 0;
const netOk = () => fetch('manifest.webmanifest?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(4000) : undefined }).then(r => r.ok).catch(() => false);
const inUse = () => UI.ses || UI.test || UI.lca || UI.lib || UI.sheet || T.el || S.loc.timer || document.hidden || (document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName));
const setSt = s => { SYNC.st = s; paintSync(); return false; };
async function renew() {
  if (!S.loc.db || linked() || renewing || DEMO) return false; if (S.loc.key && S.loc.keyDb === S.loc.db && !stale()) return setSt('auth');
  if (!canSilent() || inUse()) return setSt('auth');
  renewing = true; const ok = await netOk(); renewing = false;
  if (!ok) return setSt('net'); if (inUse()) return setSt('auth');
  try { sessionStorage.setItem('pushon-ui', JSON.stringify({ tab: UI.tab, cal: UI.cal, calDay: UI.calDay, food: UI.food, foodView: UI.foodView, y: scrollY })); } catch (e) {}
  signIn(true); return true;
}
// ----- Conexión fija: con la hoja publicada como aplicación web, la app habla con ella con su clave y no hay que volver a entrar en Google -----
const paired = () => !!(S.loc.key && S.loc.keyDb === S.loc.db && C.hrUrl), direct = () => paired() && Date.now() - (S.loc.dirBad || 0) > 5 * 6e4, linked = () => ready() || direct();
// Sin sincronizar desde hace rato: hasta entonces no se molesta con avisos, porque todo está guardado en el dispositivo
const stale = () => Date.now() - (S.loc.at || 0) > 12 * 36e5;
async function dcall(o, key = S.loc.key) {
  const body = JSON.stringify({ k: key, ...o }); // al cerrar la app, keepalive deja que lo último termine de subir
  let t = ''; for (let i = 0; ; i++) { try { t = await (await fetch(C.hrUrl, { method: 'POST', credentials: 'omit', body, keepalive: document.hidden && body.length < 6e4, signal: AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined })).text(); break; } catch (e) { if (!await netOk()) throw { code: 'net' }; if (i) throw { code: 'dir', why: 'red' }; } }
  let r = null; try { r = JSON.parse(t); } catch (e) {} if (r && r.ok) return r; throw { code: 'dir', why: (r && r.e) || 'script' };
}
const TABS_A1 = { DATOS: 'DATOS!A1:B6000', AVISOS: 'AVISOS!A1:C500', PULSO: 'PULSO!A1:B400' };
const readTab = async (tab, o) => direct() ? (await dcall({ ...o, r: tab })).v : (await gapi(`/${S.loc.db}/values/${RQ(TABS_A1[tab])}`)).values || [];
// Con Google recién abierto y la dirección puesta, pide o crea la clave, prueba que funciona y la guarda en este dispositivo
let pairing = false;
async function pair(say) {
  if (DEMO || pairing || !C.hrUrl || !S.loc.db || !ready() || S.loc.key && S.loc.keyDb === S.loc.db || !say && Date.now() - (S.loc.pairAt || 0) < 30 * 6e4) return; pairing = true; S.loc.pairAt = Date.now(); S.loc.pairErr = '';
  try {
    const find = async () => ((await gapi(`/${S.loc.db}/values/${RQ(TABS_A1.AVISOS)}`)).values || []).find(r => r[0] === 'clave' && r[1]); let r = await find();
    if (!r) { await gapi(`/${S.loc.db}/values/${RQ('AVISOS!A1:C1')}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, 'POST', { values: [['clave', 'k_' + b64u(crypto.getRandomValues(new Uint8Array(32))), new Date().toISOString()]] }); r = await find(); }
    await dcall({ r: 'AVISOS' }, r[1]); Object.assign(S.loc, { key: r[1], keyDb: S.loc.db, dirBad: 0 }); toast('Conexión fija: ya no hace falta volver a entrar');
  } catch (e) { S.loc.pairErr = e.why || e.code || 'script'; if (say) toast('Todavía no responde. Revisa los pasos'); }
  pairing = false; persist(true); if (UI.tab === 'ajustes' && !UI.sheet) render(true);
}
function signOut() { S.loc.key = ''; persist(true); Object.assign(AUTH, { token: null, exp: 0, ever: false }); ls.set(AUTH_KEY, AUTH); SYNC.st = 'off'; render(); }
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
// Cada dispositivo deja en la hoja cuándo estuvo al día por última vez, para ver de un vistazo cuál falta
const devName = () => { const a = navigator.userAgent; return /iphone/i.test(a) ? 'iPhone' : /ipad/i.test(a) || /macintosh/i.test(a) && navigator.maxTouchPoints > 1 ? 'iPad' : /android/i.test(a) ? 'Android' : 'Ordenador'; };
function devTouch() { if (!S.loc.did) S.loc.did = Math.random().toString(36).slice(2, 8); const k = 'dv_' + S.loc.did, o = S.cfg[k], N = Date.now(); if (o && N - o.at < 20 * 6e4 && !Object.keys(S.dirty).some(q => q !== 'cfg')) return; S.cfg[k] = { n: devName(), at: N }; S.ct[k] = N; S.dirty.cfg = 1; }
const devices = () => Object.keys(S.cfg).filter(k => /^dv_/.test(k) && S.cfg[k] && Date.now() - S.cfg[k].at < 30 * 864e5).map(k => ({ ...S.cfg[k], me: k === 'dv_' + S.loc.did })).sort((a, b) => b.at - a.at).slice(0, 6);
let syncing = false, again = false, syncT = null;
function queueSync(ms = 2500) { if (!S.loc.db || DEMO) return; if (SYNC.st === 'ok') SYNC.st = 'wait'; clearTimeout(syncT); syncT = setTimeout(() => sync(), ms); }
async function sync() {
  if (!S.loc.db || DEMO) return; if (syncing) { again = true; return; }
  if (!linked()) { SYNC.st = 'auth'; paintSync(); return; }
  syncing = true; SYNC.st = 'busy'; paintSync(); devTouch(); let changed = false; const sent = { ...S.dirty };
  try {
    const dir = direct(), rowOf = k => [k, JSON.stringify(k === 'cfg' ? { v: S.cfg, t: S.ct } : k === 'tests' ? { v: flatTests(), t: S.tt } : { v: S.d[k.slice(2)] || {}, t: S.t[k.slice(2)] || {} })];
    const rows = await readTab('DATOS', dir && Object.keys(S.dirty).length ? { w: Object.keys(S.dirty).map(rowOf) } : {}), at = {};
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
    for (const k of need) data.push({ range: `DATOS!A${at[k] || next}:B${at[k] || next++}`, values: [rowOf(k)] });
    if (data.length && dir) await dcall({ w: data.map(q => q.values[0]) }); else if (data.length) await gapi(`/${S.loc.db}/values:batchUpdate`, 'POST', { valueInputOption: 'RAW', data });
    for (const k in sent) delete S.dirty[k]; persist(); SYNC.st = 'ok'; SYNC.at = S.loc.at = Date.now(); SYNC.msg = '';
    if (C.stats && (data.length || changed)) queueStats(); setTimeout(pullHr, 0); setTimeout(pair, 0);
  } catch (e) { if (e.code === 'dir') { S.loc.dirBad = Date.now(); if (e.why === 'clave') S.loc.key = ''; persist(); e.code = 'auth'; if (ready()) again = true; } SYNC.st = e.code === 'auth' ? 'auth' : e.code === 'net' ? 'net' : 'err'; SYNC.msg = errTxt(e); if (!e.code) console.error(e); }
  syncing = false; paintSync(); if (changed) render(true);
  if (again || Object.keys(S.dirty).length && SYNC.st === 'ok') { again = false; queueSync(1200); }
}

// ----- Pulso: el atajo lo deja en la hoja y la app lo reparte entre los entrenos. Las medidas sueltas solo se guardan unos días -----
const HR_KEY = 'pushon-hr', hrRaw = () => unpackHr(ls.get(HR_KEY) || []).map(q => ({ t: wallMs(q.d, q.s), v: q.v }));
const stampOf = v => { const s = String(v || '').replace(/^t /, ''), m = /^(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(s); return (m ? new Date(+m[3], m[2] - 1, +m[1], +m[4], +m[5], +m[6] || 0).getTime() : Date.parse(s)) || 0; };
let hrAt = 0, hrBusy = false;
async function pullHr(force) {
  if (DEMO || !C.hrUrl || !S.loc.db || !linked() || hrBusy || force !== true && Date.now() - hrAt < 6e4) return; hrBusy = true; hrAt = Date.now();
  try {
    const v = await readTab('AVISOS'), r = v.find(q => q[0] === 'pulso'), at = r ? stampOf(r[1]) : 0; setHb(v);
    if (at && at !== S.loc.hrSeen) { ls.set(HR_KEY, await readTab('PULSO')); S.loc.hrSeen = at; persist(); gotHr(applyHr(hrRaw())); }
  } catch (e) {} hrBusy = false;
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
