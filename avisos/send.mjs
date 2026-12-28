// Avisos de Push On Through. GitHub Actions lo ejecuta cada 10 minutos: mira la hoja privada y avisa solo si hace falta.
// Este repositorio es público y sus registros también: aquí nunca se imprime ningún dato personal.
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { MSG } from './mensajes.mjs';
import { configured, api, plan } from './lib.mjs';
const APP = process.env.APP_URL || 'https://locust033.github.io/push_on_through/';
export function madrid(d = new Date()) { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value])); return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute }; }
const hm = s => { const m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
const n1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
// Decide qué avisos tocan ahora
export function due(P, D, saved, now, sent) {
  const cfg = { ...P.CFG0, ...saved, rem: { ...P.CFG0.rem, ...(saved.rem || {}) } }, r = cfg.rem, out = [], d = now.date, x = D[d] || {}; if (!r.on) return out;
  const day = Math.floor(Date.parse(d) / 864e5), add = (kind, key, v = {}, url = '') => { if (sent.has(key)) return; const m = MSG[kind][day % MSG[kind].length], f = s => s.replace(/\{(\w+)\}/g, (_, k) => v[k]); out.push({ key, title: f(m[0]), body: f(m[1]), url: APP + url }); };
  const win = (t, len = 90) => t != null && now.min >= t && now.min < t + len;
  const p = P.planOf(D, cfg, d), gym = P.isGym(p.ses), st = P.streakOf(D, cfg, d);
  if (win(hm(r.crea)) && !x.crea) add('crea', `crea:${d}`);
  if (win(hm(r.crea)) && p.match) add('match', `match:${d}`);
  if (win(hm(r.gym)) && gym && !x.went && !x.skip) add('gym', `gym:${d}`, { s: P.SES[p.ses].n });
  if (win(hm(r.streak)) && gym && !x.went && !x.skip && st.n > 1) add('streak', `streak:${d}`, { n: st.n });
  if (win(hm(r.crea), 120) && st.lost.includes(P.addD(d, -1))) add('lost', `lost:${d}`, { n: st.prev });
  const a = hm(r.wFrom), b = hm(r.wTo), step = Math.max(1, +r.wEvery || 2) * 60;
  if (r.wOn && a != null && b > a && now.min >= a && now.min <= b) { const slot = Math.floor((now.min - a) / step), into = (now.min - a) % step, goal = P.waterGoal(D, cfg, d), w = x.water || 0; if (into < 45 && w < goal && w < goal * Math.min(1, (now.min - a + step / 2) / (b - a))) { const m = MSG.water[(day + slot) % MSG.water.length], key = `water:${d}:${slot}`; if (!sent.has(key)) out.push({ key, title: m[0], body: m[1].replace('{l}', n1(w / 1000)).replace('{g}', n1(goal / 1000)), url: APP }); } }
  return out;
}
async function main() {
  if (!configured()) { console.log('Faltan los secretos GOOGLE_SA o SHEET: los avisos aún no están configurados.'); return; }
  const { default: webpush } = await import('web-push');
  const get = async t => (await api('/' + encodeURIComponent(t))).values || [];
  const [data, av] = [await get('DATOS!A1:B6000'), await get('AVISOS!A1:C500')];
  const D = {}; let saved = {}; for (const [k, v] of data) { try { if (k === 'cfg') saved = JSON.parse(v).v; else if (/^d:\d{4}-\d\d-\d\d$/.test(k)) D[k.slice(2)] = JSON.parse(v).v; } catch {} }
  const one = k => (av.find(r => r[0] === k) || [])[1], sent = new Set(av.filter(r => r[0] === 'sent').map(r => r[1])), subs = av.map((r, i) => ({ r, row: i + 1 })).filter(q => q.r[0] === 'sub' && q.r[1]).map(q => ({ row: q.row, sub: JSON.parse(q.r[1]) }));
  if (!subs.length || !one('vapid_public') || !one('vapid_private')) { console.log('Ningún móvil tiene los avisos activados.'); return; }
  webpush.setVapidDetails('https://github.com/locust033/push_on_through', one('vapid_public'), one('vapid_private'));
  const now = madrid(), list = due(plan(), D, saved, now, sent), done = [], dead = new Set();
  const push = async (s, m) => { try { await webpush.sendNotification(s.sub, JSON.stringify({ title: m.title, body: m.body, url: m.url, tag: m.key.split(':')[0] }), { TTL: 5400, urgency: 'normal' }); return true; } catch (e) { if (e.statusCode === 404 || e.statusCode === 410) dead.add(s.row); else console.log('Error al enviar', e.statusCode || ''); return false; } };
  for (const s of subs) { const key = 'hello:' + crypto.createHash('sha1').update(s.sub.endpoint).digest('hex').slice(0, 12); if (!sent.has(key) && await push(s, { key, title: MSG.hello[0][0], body: MSG.hello[0][1], url: APP })) done.push(['sent', key, now.date]); }
  for (const m of list) { let ok = false; for (const s of subs) if (!dead.has(s.row)) ok = await push(s, m) || ok; if (ok) done.push(['sent', m.key, now.date]); }
  // Se reescribe la lista: fuera los móviles dados de baja y los envíos de hace más de 3 días
  const old = madrid(new Date(Date.now() - 3 * 864e5)).date, keep = av.filter((r, i) => r[0] && !dead.has(i + 1) && !(r[0] === 'sent' && !r[1].startsWith('hello:') && (r[2] || '') < old));
  if (done.length || keep.length < av.length) { const rows = [...keep, ...done].map(r => [r[0], r[1] || '', r[2] || '']); const n = Math.max(rows.length, av.length); while (rows.length < n) rows.push(['', '', '']); await api(`/${encodeURIComponent(`AVISOS!A1:C${n}`)}?valueInputOption=RAW`, 'PUT', { values: rows }); }
  console.log(`Avisos enviados: ${done.length}`);
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) main().catch(e => { console.error(e.message); process.exit(1); });
