// Avisos de Push On Through. Lo ejecuta cada 10 minutos el Apps Script de la hoja privada (ver src/apps-script.js).
// Mira lo apuntado, decide qué toca y lo manda cifrado a cada móvil suscrito. Aquí no hay datos personales: están en la hoja.
const APP = 'https://locust033.github.io/push_on_through/';

// ----- Cifrado del aviso (RFC 8291 y 8292). Apps Script no trae estas piezas, así que van aquí -----
const utf8 = s => Array.from(unescape(encodeURIComponent(s)), c => c.charCodeAt(0));
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const b64u = a => { let o = ''; for (let i = 0; i < a.length; i += 3) { const n = a[i] << 16 | (a[i + 1] || 0) << 8 | (a[i + 2] || 0); o += B64[n >> 18] + B64[n >> 12 & 63] + (i + 1 < a.length ? B64[n >> 6 & 63] : '') + (i + 2 < a.length ? B64[n & 63] : ''); } return o; };
const unb64 = s => { const o = []; let n = 0, b = 0; for (const c of String(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')) { n = (n << 6 | B64.indexOf(c)) & 0xffffff; b += 6; if (b >= 8) { b -= 8; o.push(n >> b & 255); } } return o; };
const K = [], H0 = []; for (let n = 2; K.length < 64; n++) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (p) { if (H0.length < 8) H0.push(Math.sqrt(n) % 1 * 2 ** 32 | 0); K.push(Math.cbrt(n) % 1 * 2 ** 32 | 0); } }
function sha256(m) {
  const L = m.length, a = m.concat(128), H = H0.slice(); while (a.length % 64 !== 56) a.push(0); for (let i = 7; i >= 0; i--) a.push(Math.floor(L * 8 / 2 ** (8 * i)) & 255);
  const r = (x, n) => x >>> n | x << 32 - n;
  for (let o = 0; o < a.length; o += 64) {
    const w = []; for (let i = 0; i < 64; i++) w[i] = i < 16 ? a[o + 4 * i] << 24 | a[o + 4 * i + 1] << 16 | a[o + 4 * i + 2] << 8 | a[o + 4 * i + 3] : (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ w[i - 2] >>> 10) + w[i - 7] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 16] | 0;
    let [A, B, C, D, E, F, G, I] = H;
    for (let i = 0; i < 64; i++) { const t = I + (r(E, 6) ^ r(E, 11) ^ r(E, 25)) + (E & F ^ ~E & G) + K[i] + w[i] | 0, u = (r(A, 2) ^ r(A, 13) ^ r(A, 22)) + (A & B ^ A & C ^ B & C) | 0; I = G; G = F; F = E; E = D + t | 0; D = C; C = B; B = A; A = t + u | 0; }
    [A, B, C, D, E, F, G, I].forEach((v, i) => { H[i] = H[i] + v | 0; });
  }
  return H.flatMap(v => [v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255]);
}
function hmac(k, m) { const q = (k.length > 64 ? sha256(k) : k).slice(); while (q.length < 64) q.push(0); return sha256(q.map(b => b ^ 92).concat(sha256(q.map(b => b ^ 54).concat(m)))); }
const hkdf = (salt, ikm, info, n) => hmac(hmac(salt, ikm), info.concat(1)).slice(0, n);
// Curva P-256
const big = a => BigInt('0x' + a.map(b => b.toString(16).padStart(2, '0')).join('')), b32 = n => { const h = n.toString(16).padStart(64, '0'), o = []; for (let i = 0; i < 64; i += 2) o.push(parseInt(h.slice(i, i + 2), 16)); return o; };
const P = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'), N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'), Z0 = BigInt(0), Z1 = BigInt(1), Z2 = BigInt(2), Z3 = BigInt(3), Z4 = BigInt(4), Z8 = BigInt(8);
const GP = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
const mod = (a, m) => { const r = a % m; return r < Z0 ? r + m : r; };
function inv(a, m) { let r0 = m, r1 = mod(a, m), t0 = Z0, t1 = Z1; while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [t0, t1] = [t1, t0 - q * t1]; } return mod(t0, m); }
const dbl = ([x, y, z]) => { if (!z) return [Z0, Z1, Z0]; const d = z * z % P, g = y * y % P, b = x * g % P, a = Z3 * mod(x - d, P) * (x + d) % P, X = mod(a * a - Z8 * b, P); return [X, mod(a * (Z4 * b - X) - Z8 * g * g, P), mod((y + z) * (y + z) - g - d, P)]; };
function add(p, [x2, y2]) { const [x1, y1, z1] = p; if (!z1) return [x2, y2, Z1]; const zz = z1 * z1 % P, h = mod(x2 * zz - x1, P), r = mod(y2 * zz % P * z1 - y1, P); if (!h) return r ? [Z0, Z1, Z0] : dbl(p); const hh = h * h % P, hhh = h * hh % P, v = x1 * hh % P, X = mod(r * r - hhh - Z2 * v, P); return [X, mod(r * (v - X) - y1 * hhh, P), h * z1 % P]; }
function mul(k, pt) { let q = [Z0, Z1, Z0]; const b = k.toString(2); for (let i = 0; i < b.length; i++) { q = dbl(q); if (b[i] === '1') q = add(q, pt); } const z = inv(q[2], P), zz = z * z % P; return [q[0] * zz % P, q[1] * zz % P * z % P]; }
const point = a => { const p = [big(a.slice(1, 33)), big(a.slice(33, 65))]; if (a.length !== 65 || a[0] !== 4 || mod(p[1] * p[1] - (p[0] * p[0] * p[0] - Z3 * p[0] + BigInt('0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b')), P)) throw new Error('clave no válida'); return p; }, raw = p => [4].concat(b32(p[0]), b32(p[1]));
function sign(msg, d) { // ES256 con número secreto determinista (RFC 6979)
  const h = sha256(msg), x = b32(d), hh = b32(mod(big(h), N)); let k = Array(32).fill(0), v = Array(32).fill(1);
  k = hmac(k, v.concat(0, x, hh)); v = hmac(k, v); k = hmac(k, v.concat(1, x, hh)); v = hmac(k, v);
  for (;;) { v = hmac(k, v); const t = big(v); if (t > Z0 && t < N) { const r = mod(mul(t, GP)[0], N), s = mod(inv(t, N) * (big(h) + r * d), N); if (r && s) return b32(r).concat(b32(s)); } k = hmac(k, v.concat(0)); v = hmac(k, v); }
}
// AES-128-GCM
const SB = (() => { const s = [], xt = a => (a << 1 ^ (a & 128 ? 283 : 0)) & 255; let p = 1, q = 1; do { p = p ^ xt(p); q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9; const x = q ^ (q << 1 | q >> 7) ^ (q << 2 | q >> 6) ^ (q << 3 | q >> 5) ^ (q << 4 | q >> 4); s[p] = (x ^ 99) & 255; } while (p !== 1); s[0] = 99; return s; })();
function aes(key) {
  const w = key.slice(); let rc = 1; for (let i = 16; i < 176; i += 4) { let t = w.slice(i - 4, i); if (i % 16 === 0) { t = [SB[t[1]] ^ rc, SB[t[2]], SB[t[3]], SB[t[0]]]; rc = rc << 1 ^ (rc & 128 ? 283 : 0); } for (let j = 0; j < 4; j++) w[i + j] = w[i - 16 + j] ^ t[j]; }
  const xt = a => (a << 1 ^ (a & 128 ? 283 : 0)) & 255;
  return b => { let s = b.map((v, i) => v ^ w[i]); for (let r = 1; r <= 10; r++) { const t = s.map((_, i) => SB[s[(i + 4 * (i % 4)) % 16]]); s = t; if (r < 10) { s = []; for (let c = 0; c < 16; c += 4) { const a = t.slice(c, c + 4), x = a[0] ^ a[1] ^ a[2] ^ a[3]; for (let i = 0; i < 4; i++) s.push(a[i] ^ x ^ xt(a[i] ^ a[(i + 1) % 4])); } } s = s.map((v, i) => v ^ w[16 * r + i]); } return s; };
}
function gcm(key, iv, data) {
  const E = aes(key), H = big(E(Array(16).fill(0))), R = BigInt('0xe1') << BigInt(120), ctr = n => E(iv.concat(n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255)), out = [], b16 = n => { const h = n.toString(16).padStart(32, '0'), o = []; for (let i = 0; i < 32; i += 2) o.push(parseInt(h.slice(i, i + 2), 16)); return o; };
  for (let i = 0; i < data.length; i += 16) { const ks = ctr(2 + i / 16); data.slice(i, i + 16).forEach((v, j) => out.push(v ^ ks[j])); }
  const gm = x => { let z = Z0, v = H; const b = x.toString(2).padStart(128, '0'); for (let i = 0; i < 128; i++) { if (b[i] === '1') z ^= v; v = v & Z1 ? v >> Z1 ^ R : v >> Z1; } return z; };
  let y = Z0; const pad = out.slice(); while (pad.length % 16) pad.push(0); const bits = out.length * 8; pad.push(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, bits >>> 24, bits >>> 16 & 255, bits >>> 8 & 255, bits & 255);
  for (let i = 0; i < pad.length; i += 16) y = gm(y ^ big(pad.slice(i, i + 16)));
  const j0 = ctr(1); return out.concat(b16(y).map((v, i) => v ^ j0[i]));
}
// Petición lista para el servicio de avisos del móvil
function request(sub, msg, keys, now, rnd) {
  const ua = unb64(sub.keys.p256dh), auth = unb64(sub.keys.auth), d = mod(big(rnd()), N - Z1) + Z1, as = raw(mul(d, GP)), salt = rnd().slice(0, 16), ecdh = b32(mul(d, point(ua))[0]);
  const ikm = hkdf(auth, ecdh, utf8('WebPush: info\0').concat(ua, as), 32), cek = hkdf(salt, ikm, utf8('Content-Encoding: aes128gcm\0'), 16), iv = hkdf(salt, ikm, utf8('Content-Encoding: nonce\0'), 12);
  const body = salt.concat([0, 0, 16, 0, 65], as, gcm(cek, iv, utf8(JSON.stringify(msg)).concat(2)));
  const t = [{ typ: 'JWT', alg: 'ES256' }, { aud: /^https:\/\/[^/]+/.exec(sub.endpoint)[0], exp: Math.floor(now / 1000) + 12 * 3600, sub: 'https://github.com/locust033/push_on_through' }].map(o => b64u(utf8(JSON.stringify(o)))).join('.');
  return { body, headers: { TTL: '5400', Urgency: 'normal', 'Content-Encoding': 'aes128gcm', Authorization: `vapid t=${t}.${b64u(sign(utf8(t), big(unb64(keys.priv))))}, k=${keys.pub}` } };
}

// ----- Qué avisos tocan ahora -----
const hm = s => { const m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
const dec = v => v.toFixed(2).replace('.', ',');
function due(D, saved, now, sent) {
  const cfg = { ...CFG0, ...saved, rem: { ...CFG0.rem, ...(saved.rem || {}) } }, r = cfg.rem, out = [], d = now.date, x = D[d] || {}; if (!r.on) return out;
  const day = Math.floor(Date.parse(d) / 864e5), put = (key, m, v = {}) => { if (sent.has(key)) return; const f = s => s.replace(/\{(\w+)\}/g, (_, k) => v[k]); out.push({ key, title: f(m[0]), body: f(m[1]) }); }, pick = (k, n = 0) => MSG[k][(day + n) % MSG[k].length];
  const win = (t, len = 90) => t != null && now.min >= t && now.min < t + len, p = planOf(D, cfg, d), gym = isGym(p.ses), st = streakOf(D, cfg, d), go = gym && !x.went && !x.skip;
  // La creatina insiste hasta que se marca en la app: a la media hora, a la hora… y como muy tarde a las 22:30
  const cr = hm(r.creaAt); if (cfg.crea0 && !cfg.creaOff && d >= cfg.crea0 && !x.crea && cr != null) { const i = (r.creaRep === false ? [0] : [0, 30, 60, 120, 210, 330, 450, 570, 690, 780]).filter(o => now.min >= cr + o).length - 1, at = cr + [0, 30, 60, 120, 210, 330, 450, 570, 690, 780][i]; if (i >= 0 && now.min < at + 90 && now.min <= 1350) put(`crea:${d}:${i}`, i ? MSG.crea2[(day + i) % MSG.crea2.length] : pick('crea')); }
  if (win(cr) && p.match) put(`match:${d}`, pick('match'));
  if (win(hm(r.gym)) && go) put(`gym:${d}`, pick('gym'), { s: SES[p.ses].n });
  if (win(hm(r.streak)) && go && st.n > 1) put(`streak:${d}`, pick('streak'), { n: st.n });
  if (win(cr, 120) && st.lost.includes(addD(d, -1))) put(`lost:${d}`, pick('lost'), { n: st.prev });
  // Después de entrenar: si se olvida terminar, o si falta el pulso porque no se ha abierto la app del reloj
  if (r.post !== false && now.ms && now.min < 1410) {
    const M = 6e4, H = 36e5, end = Math.max(x.last || 0, (x.str || {}).at || 0), miss = (b, h) => b && !(h || {}).avg && now.ms > b + 10 * M && now.ms < b + 5 * H && (now.pulse || 0) < b;
    if (x.went && x.last && !x.end && now.ms > Math.max(end + 40 * M, (x.at || 0) + 110 * M) && now.ms < end + 6 * H) put(`fin:${d}`, pick('fin'));
    if (cfg.hrUrl && (x.went && miss(x.end, x.hr) || (x.acts || []).some(q => miss(q.b, q.hr)))) put(`pulso:${d}:${(x.acts || []).filter(q => q.b).length}${x.end ? 'g' : ''}`, pick('pulso'));
  }
  const a = hm(r.wFrom), b = hm(r.wTo), step = Math.max(1, +r.wEvery || 2) * 60;
  if (r.wOn && a != null && b > a && now.min >= a && now.min <= b) { const slot = Math.floor((now.min - a) / step), into = (now.min - a) % step, goal = waterGoal(D, cfg, d), w = x.water || 0; if (into < 45 && w < goal && w < goal * Math.min(1, (now.min - a + step / 2) / (b - a))) put(`water:${d}:${slot}`, pick('water', slot), { l: dec(w / 1000), g: dec(goal / 1000) }); }
  return out;
}
// ----- Pulso: el atajo del iPhone manda las medidas del día y aquí se guardan 7 días, en la pestaña PULSO -----
const stamp = (tab, k, x = '') => { const v = 't ' + new Date().toISOString(), rows = tab.getLastRow() ? tab.getRange(1, 1, tab.getLastRow(), 1).getDisplayValues() : [], i = rows.findIndex(r => r[0] === k); if (i < 0) tab.appendRow([k, v, x]); else { tab.getRange(i + 1, 2).setValue(v); if (x) tab.getRange(i + 1, 3).setValue(x); } };
function storeHr(book, add, date) {
  const tab = book.getSheetByName('PULSO') || book.insertSheet('PULSO'), n = tab.getLastRow(), M = {}, min = 'h:' + addD(date, -7);
  for (const [k, v] of n ? tab.getRange(1, 1, n, 2).getDisplayValues() : []) if (/^h:/.test(k)) M[k] = v; for (const k in add) M[k] = joinHr(M[k], add[k]);
  const rows = Object.keys(M).filter(k => k >= min).sort().map(k => [k, M[k]]); if (n) tab.getRange(1, 1, n, 2).clearContent(); if (rows.length) tab.getRange(1, 1, rows.length, 2).setNumberFormat('@').setValues(rows);
  stamp(book.getSheetByName('AVISOS'), 'pulso', 'n ' + Object.values(add).reduce((s, t) => s + pairsHr(t).length, 0));
}
// La app también lee y guarda por aquí, con una clave que solo está en esta hoja y en los dispositivos que han entrado una vez con Google. Así no caduca cada hora.
// w: filas que guardar, campo a campo y ganando lo último que se tocó · r: pestaña que devolver
function web(j, book, lock) {
  const no = e => JSON.stringify({ e }), grid = (t, w) => t && t.getLastRow() ? t.getRange(1, 1, t.getLastRow(), w).getDisplayValues() : [], av = book && book.getSheetByName('AVISOS'), src = book && book.getSheetByName('DATOS'); if (!av || !src) return no('hoja');
  const key = (grid(av, 2).find(r => r[0] === 'clave') || [])[1]; if (!key || key.length < 40 || j.k !== key) return no('clave'); const o = { ok: 1 };
  if (Array.isArray(j.w) && j.w.length) {
    if (!lock.tryLock(20000)) return no('ocupada');
    try { const at = {}, now = {}; let n = src.getLastRow(); grid(src, 2).forEach((r, i) => { if (i && r[0]) { at[r[0]] = i + 1; now[r[0]] = r[1]; } }); if (!n) { src.appendRow(['clave', 'datos']); n = 1; }
      for (const [k, x] of j.w) { if (!/^(cfg|tests|d:\d{4}-\d\d-\d\d)$/.test(k)) continue; const a = JSON.parse(x); let b = null; try { b = JSON.parse(now[k]); } catch (z) {} const v = (b && b.v) || {}, t = (b && b.t) || {};
        for (const f in a.t) if (a.t[f] > (t[f] || 0)) { t[f] = a.t[f]; if (a.v && f in a.v) v[f] = a.v[f]; else delete v[f]; }
        const s = JSON.stringify({ v, t }); if (s !== now[k]) src.getRange(at[k] || (at[k] = ++n), 1, 1, 2).setValues([[k, s]]); now[k] = s; }
    } finally { lock.releaseLock(); }
  }
  // De AVISOS solo salen las horas: ni la clave ni las de los avisos
  if (j.r === 'DATOS') o.v = grid(src, 2); else if (j.r === 'PULSO') o.v = grid(book.getSheetByName('PULSO'), 2); else if (j.r === 'AVISOS') o.v = grid(av, 2).filter(r => r[0] === 'script' || r[0] === 'pulso');
  return JSON.stringify(o);
}
function pulso(e, book, util, cache, lock) {
  { let j = null; try { j = JSON.parse(e.postData.contents); } catch (x) {} if (j && typeof j.k === 'string') return web(j, book, lock); }
  const date = util.formatDate(new Date(), 'Europe/Madrid', 'yyyy-MM-dd'), c = (e && e.postData && e.postData.contents) || '', tries = [c, Object.values((e && e.parameter) || {}).join('\n')];
  try { const j = JSON.parse(c); tries.unshift(typeof j === 'string' ? j : Object.values(j).flat().join('\n')); } catch (x) {}
  let L = []; for (const t of tries) { L = parseRaw(t, date); if (L.length) break; } if (!L.length) return 'No veo medidas. Revisa que el campo lleve la burbuja azul de Texto.';
  const add = packHr(L), last = L.reduce((a, q) => q.d + String(q.s).padStart(5, '0') > a.d + String(a.s).padStart(5, '0') ? q : a), say = `Recibido: ${L.length} medidas, hasta las ${Math.floor(last.s / 3600)}:${String(Math.floor(last.s / 60) % 60).padStart(2, '0')}.`;
  if (lock) lock.tryLock(15000);
  try { if (!book) throw 0; storeHr(book, add, date); } catch (x) { // si desde aquí no se puede tocar la hoja, lo guarda la siguiente pasada de los avisos
    const old = JSON.parse(cache.get('hrk') || '[]'), had = cache.getAll(old), m = {}; for (const k in add) m[k] = joinHr(had[k], add[k]); cache.putAll(m, 21600); cache.put('hrk', JSON.stringify([...new Set([...old, ...Object.keys(add)])]), 21600);
  } finally { if (lock) lock.releaseLock(); }
  return say;
}
function flushHr(book, cache, lock, date) { if (!cache) return; const ks = JSON.parse(cache.get('hrk') || '[]'); if (!ks.length) return; if (lock) lock.tryLock(15000); try { const m = cache.getAll(ks); if (Object.keys(m).length) storeHr(book, m, date); cache.removeAll([...ks, 'hrk']); } finally { if (lock) lock.releaseLock(); } }
// ----- Lo que llama el Apps Script. Devuelve un resumen sin datos personales -----
function run(book, http, util, cache, lock) {
  const ms = Date.now(), [date, h, m] = util.formatDate(new Date(ms), 'Europe/Madrid', 'yyyy-MM-dd H m').split(' '), now = { date, min: +h * 60 + +m, ms };
  const tab = book.getSheetByName('AVISOS'), src = book.getSheetByName('DATOS'); if (!tab || !src) throw new Error('Este código va en la hoja «Push On Through · Datos de la app (privado)», no en otra.');
  const rows = tab.getLastRow() ? tab.getRange(1, 1, tab.getLastRow(), 3).getDisplayValues() : [], one = k => { const r = rows.find(q => q[0] === k); return r && r[1]; }; now.pulse = Date.parse(String(one('pulso') || '').replace(/^t /, '')) || 0;
  // Señal de vida para que la app sepa que esto funciona
  stamp(tab, 'script'); try { flushHr(book, cache, lock, date); } catch (x) { console.warn(x.message); }
  const subs = rows.map((r, i) => ({ r, row: i + 1 })).filter(q => q.r[0] === 'sub' && q.r[1]).map(q => ({ row: q.row, sub: JSON.parse(q.r[1]) })), keys = { pub: one('vapid_public'), priv: one('vapid_private') };
  if (!subs.length || !keys.pub || !keys.priv) return 'Listo. Falta activar los avisos en el móvil: Ajustes, Avisos, Activar avisos.';
  const D = {}; let saved = {}; for (const [k, v] of src.getRange(1, 1, src.getLastRow(), 2).getDisplayValues()) { try { if (k === 'cfg') saved = JSON.parse(v).v; else if (/^d:\d{4}-\d\d-\d\d$/.test(k)) D[k.slice(2)] = JSON.parse(v).v; } catch (e) {} }
  const sent = new Set(rows.filter(r => r[0] === 'sent').map(r => r[1])), done = [], dead = new Set(), rnd = () => sha256(utf8(util.getUuid() + util.getUuid() + util.getUuid() + Date.now()));
  let bad = '';
  const push = (s, a) => {
    if (dead.has(s.row)) return false;
    const q = request(s.sub, { title: a.title, body: a.body, url: APP + (a.key.startsWith('crea') ? '?crea' : ''), tag: a.key.split(':')[0] }, keys, ms, rnd);
    const c = http.fetch(s.sub.endpoint, { method: 'post', contentType: 'application/octet-stream', headers: q.headers, payload: util.newBlob(q.body.map(b => b > 127 ? b - 256 : b)).getBytes(), muteHttpExceptions: true }).getResponseCode();
    if (c === 404 || c === 410) dead.add(s.row); else if (c >= 300) bad = String(c); return c >= 200 && c < 300;
  };
  for (const s of subs) { const key = 'hello:' + b64u(sha256(utf8(s.sub.endpoint))).slice(0, 12); if (!sent.has(key) && push(s, { key, title: MSG.hello[0][0], body: MSG.hello[0][1] })) done.push(key); }
  for (const a of due(D, saved, now, sent)) if (subs.map(s => push(s, a)).some(Boolean)) done.push(a.key);
  for (const k of done) tab.appendRow(['sent', k, date]);
  // Fuera los móviles dados de baja y lo enviado hace más de 3 días
  const old = addD(date, -3); for (let i = rows.length - 1; i >= 0; i--) if (dead.has(i + 1) || rows[i][0] === 'sent' && !rows[i][1].startsWith('hello:') && rows[i][2] < old) tab.deleteRow(i + 1);
  return bad ? `El servicio de avisos ha respondido ${bad}.` : `Listo. Avisos enviados ahora: ${done.length}.`;
}
