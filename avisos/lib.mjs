// Acceso a la hoja privada con la cuenta de servicio (secreto GOOGLE_SA) y al plan de la app
import crypto from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
const SA = (() => { try { return JSON.parse(process.env.GOOGLE_SA || '{}'); } catch { return {}; } })();
const SHEET = (process.env.SHEET || '').match(/\/d\/([\w-]{20,})/)?.[1] || (process.env.SHEET || '').trim();
export const configured = () => !!(SA.client_email && SA.private_key && SHEET);
const b64u = b => Buffer.from(b).toString('base64url');
let token;
async function auth() {
  if (token) return token;
  const now = Math.floor(Date.now() / 1000), head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' })), body = b64u(JSON.stringify({ iss: SA.client_email, scope: 'https://www.googleapis.com/auth/spreadsheets', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const sig = crypto.createSign('RSA-SHA256').update(`${head}.${body}`).sign(SA.private_key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${body}.${sig}` }) });
  const j = await r.json(); if (!j.access_token) throw new Error('Google no acepta la cuenta de servicio'); return (token = j.access_token);
}
export async function api(path, method = 'GET', body) {
  const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${SHEET}/values${path}`, { method, headers: { Authorization: `Bearer ${await auth()}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`Sheets ${r.status}${r.status === 403 ? ': comparte la hoja privada con la cuenta de servicio' : ''}`); return r.json();
}
// La misma lógica que usa la app: src/data.js
export function plan() { const m = { exports: {} }; vm.runInNewContext(fs.readFileSync(new URL('../src/data.js', import.meta.url), 'utf8'), { module: m, console, Date }); return m.exports; }
