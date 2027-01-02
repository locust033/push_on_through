// ===== FIGURA ANIMADA =====
// Muñeco articulado dibujado en SVG. Cada ejercicio son 2 o más posturas y el ritmo entre ellas.
// Ángulos en pantalla: 0 = derecha, 90 = abajo. t = inclinación del tronco desde la vertical (+ hacia delante).
const L = { torso: 52, ua: 27, la: 25, th: 40, sh: 38, foot: 15 };
const GY = 184, AY = 179, rad = d => d * Math.PI / 180;
const polar = (p, len, deg) => [p[0] + len * Math.cos(rad(deg)), p[1] + len * Math.sin(rad(deg))];
// Cinemática inversa: codo o rodilla entre dos puntos. side = +1 / -1
function ik(a, b, l1, l2, side) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .001; const max = l1 + l2 - .3;
  if (d > max) { b = [a[0] + dx / d * max, a[1] + dy / d * max]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = max; }
  const min = Math.abs(l1 - l2) + .3; if (d < min) d = min;
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const ux = dx / d, uy = dy / d;
  return { j: [a[0] + ux * k - uy * h * side, a[1] + uy * k + ux * h * side], e: b };
}
const mix = (a, b, k) => typeof a === 'number' ? (typeof b === 'number' ? a + (b - a) * k : a) : Array.isArray(a) ? a.map((v, i) => mix(v, b ? b[i] : v, k)) : (k < .5 ? a : b);
const DEF0 = { fa: 0, fa2: 0, hd: 0, hx: 0 };
const armDef = (p, key) => key === 'ua2' ? p.ua : key === 'la2' ? p.la : p.a ? undefined : key === 'ua' ? 92 : key === 'la' ? 84 : undefined;
function mixPose(p, q, k) { const o = {}; for (const key of new Set([...Object.keys(p), ...Object.keys(q)])) { const get = r => key in r ? r[key] : key in DEF0 ? DEF0[key] : armDef(r, key); const a = get(p), b = get(q); o[key] = a === undefined ? b : b === undefined ? a : mix(a, b, k); } return o; }
const ease = (k, m) => m === 'l' ? k : m === 'i' ? k * k : m === 'o' ? 1 - (1 - k) * (1 - k) : k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const n1 = v => Math.round(v * 10) / 10;
const P = p => n1(p[0]) + ' ' + n1(p[1]);
const seg = (a, b, w, c, extra = '') => `<path d="M${P(a)}L${P(b)}" stroke-width="${w}" class="${c}" ${extra}/>`;
const dot = (p, r, c) => `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${r}" class="${c}"/>`;
// Pieza del cuerpo: dos círculos (las articulaciones) y su envolvente. Cada pieza acaba con el mismo radio con el que empieza la siguiente.
function cap(a, b, ra, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (d <= Math.abs(ra - rb) + .2) { const [p, r] = ra > rb ? [a, ra] : [b, rb]; return `M${P([p[0] - r, p[1]])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`; }
  const t = Math.atan2(dy, dx), q = Math.acos((ra - rb) / d), on = (p, r, g) => [p[0] + r * Math.cos(g), p[1] + r * Math.sin(g)];
  return `M${P(on(a, ra, t + q))}A${ra} ${ra} 0 ${q < Math.PI / 2 ? 1 : 0} 1 ${P(on(a, ra, t - q))}L${P(on(b, rb, t - q))}A${rb} ${rb} 0 ${q > Math.PI / 2 ? 1 : 0} 1 ${P(on(b, rb, t + q))}Z`;
}
// Contorno suave que pasa por una lista de puntos
function smooth(pts) { const n = pts.length; let o = 'M' + P(pts[0]); for (let i = 0; i < n; i++) { const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n]; o += `C${P([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${P([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${P(p2)}`; } return o + 'Z'; }
const fill = (d, c, extra = '') => `<path d="${d}" class="f ${c}" ${extra}/>`;
// Un grupo de piezas con un solo contorno alrededor: por dentro no se ven las uniones
const body = (ds, c) => ds.map(d => `<path d="${d}" class="edge"/>`).join('') + ds.map(d => `<path d="${d}" class="f ${c}"/>`).join('');
// Rojo pleno si hace la fuerza; rojo claro si ayuda o frena
const mst = v => `style="fill:color-mix(in srgb,var(--mu) ${Math.round(Math.max(0, Math.min(1, (v - .3) / .7)) * 100)}%,var(--mu2))" opacity="${n1(Math.min(1, v / .3))}"`;
const at = (a, b, k, off, side) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [a[0] + dx * k - dy / d * off * side, a[1] + dy * k + dx / d * off * side]; };
// Vientre muscular dentro de la pieza: del borde hacia el centro. lv = cuánto trabaja (0 a 1)
function belly(a, b, side, k0, k1, out, inn, lv) {
  if (!lv) return ''; const m = (out + inn) / 2, o = (out - .25 * m) / .75, i = (inn - .25 * m) / .75, w = (k1 - k0) * .28, p = (k, f) => P(at(a, b, k, f, side));
  return `<path d="M${p(k0, m)}C${p(k0 + w * .5, o)} ${p(k1 - w, o)} ${p(k1, m)}C${p(k1 - w, i)} ${p(k0 + w * .5, i)} ${p(k0, m)}Z" class="f mus" ${mst(lv)}/>`;
}
const R_ = { ua: [6.3, 4.9], fa: [4.9, 3.7], th: [10.2, 6.7], sh: [6.7, 4.4] };
const arm_ = (s, j, e) => { const d = Math.atan2(e[1] - j[1], e[0] - j[0]) * 180 / Math.PI; return [cap(s, j, ...R_.ua), cap(j, e, ...R_.fa), cap(e, polar(e, 4.5, d), 4.3, 3.6)]; };
function shoe(e, ang, c) { const q = (x, y) => { const p = polar(e, x, ang); return polar(p, y, ang + 90); }; return body([smooth([q(-5.6, -1), q(-6.2, 4), q(-4.6, 6), q(4, 6), q(12, 6), q(13.6, 3.8), q(9.5, .6), q(4, -3.4), q(-1, -4.6)])], c); }

function solveSide(p) {
  const h = p.h, sh = [h[0] + L.torso * Math.sin(rad(p.t)), h[1] - L.torso * Math.cos(rad(p.t))];
  const up = p.t - 90, ht = p.t + (p.hd || 0), nk = polar(sh, 6, up), head = polar(nk, 18, ht - 90);
  const arm = (hand, ua, la, side) => {
    if (ua != null) { const j = polar(sh, L.ua, ua); return { j, e: polar(j, L.la, la) }; }
    const target = hand ? (hand.length === 3 ? [sh[0] + hand[1], sh[1] + hand[2]] : hand) : [sh[0] + 2, sh[1] + 51];
    return ik(sh, target, L.ua, L.la, side);
  };
  const leg = (foot, th, s, side) => {
    if (th != null) { const j = polar(h, L.th, th); return { j, e: polar(j, L.sh, s) }; }
    return ik(h, foot, L.th, L.sh, side);
  };
  const A = arm(p.a, p.ua, p.la, p.ek == null ? 1 : p.ek), A2 = arm(p.a2 || p.a, p.ua2 != null ? p.ua2 : (p.a2 ? null : p.ua), p.la2 != null ? p.la2 : p.la, p.ek2 != null ? p.ek2 : p.ek == null ? 1 : p.ek);
  const G = leg(p.f, p.th, p.sh, p.kk == null ? -1 : p.kk), G2 = leg(p.f2 || p.f, p.th2 != null ? p.th2 : (p.f2 ? null : p.th), p.sh2 != null ? p.sh2 : p.sh, p.kk2 != null ? p.kk2 : p.kk == null ? -1 : p.kk);
  return { h, sh, nk, head, ht, up, A, A2, G, G2 };
}
function legSide(h, g, fa, back, V, sfx, c) { // back = lado de atrás del muslo (+1 / -1)
  const m = k => V[k + sfx] || 0;
  let o = body([cap(h, g.j, ...R_.th), cap(g.j, g.e, ...R_.sh), `M${P(at(g.j, g.e, 0, 3, back))}C${P(at(g.j, g.e, .12, 11, back))} ${P(at(g.j, g.e, .42, 11, back))} ${P(at(g.j, g.e, .72, 3.5, back))}Z`], c.skin);
  o += shoe(g.e, fa, c.shoe) + belly(g.j, g.e, back, .02, .6, 8, .4, m('calf')) + belly(g.j, g.e, -back, .1, .8, 5.2, -1.6, m('tib'));
  o += fill(cap(h, [h[0] + (g.j[0] - h[0]) * .44, h[1] + (g.j[1] - h[1]) * .44], 10.6, 9.4), c.cloth);
  o += belly(h, g.j, -back, .08, .95, 8.8, -.8, m('quad')) + belly(h, g.j, back, .12, .95, 8.6, -.8, m('ham')) + belly(h, g.j, 1, .08, .74, 4.6, -4.6, m('add'));
  return o;
}
function drawSide(p, V) {
  const s = solveSide(p), kk = p.kk == null ? -1 : p.kk, kk2 = p.kk2 == null ? kk : p.kk2, ek = p.ek == null ? 1 : p.ek, m = k => V[k] || 0;
  const footAng = (sh, fa) => fa != null ? fa : sh != null ? sh - 90 : 0; let o = '';
  // lado lejano
  o += legSide(s.h, s.G2, footAng(p.sh2 != null ? p.sh2 : (p.f2 ? null : p.sh), p.fa2 != null ? p.fa2 : (p.f2 || p.th2 != null) ? null : p.fa), -kk2, V, '2', { skin: 'skin2', cloth: 'cloth3', shoe: 'shoe2' });
  o += body(arm_(s.sh, s.A2.j, s.A2.e), 'skin2');
  // cuello, cabeza sin cara y pelo corto
  const U = s.ht - 90, hp = (f, u) => polar(polar(s.head, f, U + 90), u, U);
  o += body([cap(polar(s.nk, 3, s.up + 180), s.head, 5.6, 5)], 'skin') + body([smooth([hp(9.6, 2), hp(7, 9.5), hp(0, 12), hp(-7.5, 9.5), hp(-9.8, 1), hp(-7, -7.5), hp(0, -11), hp(6.8, -8.5)])], 'skin');
  o += fill(smooth([hp(9.8, 6.4), hp(6.6, 11.6), hp(-1, 13.6), hp(-9, 10.4), hp(-11.4, 1), hp(-9.4, -7.2), hp(-6, -7.4), hp(-4.4, -1.6), hp(-2, 3), hp(3, 5.4)]), 'hair');
  // tronco de una pieza: el hombro queda dentro y la cadera cierra con el muslo
  const tp = (k, f) => at(s.sh, s.h, k, f, -1); // f > 0 = delante
  const chestF = 11.5; const trunk = smooth([tp(-.17, 3), tp(-.06, 8), tp(.14, chestF), tp(.34, chestF - 1), tp(.6, 8.4), tp(.86, 9.4), tp(1.06, 9.6), tp(1.17, 1), tp(1.08, -9.6), tp(.88, -9.8), tp(.64, -7.4), tp(.38, -10.4), tp(.12, -11), tp(-.08, -8.4), tp(-.17, -2.5)]);
  o += body([trunk], 'cloth');
  o += belly(s.sh, s.h, 1, -.02, .82, 10.2, -4.5, m('back')) + belly(s.sh, s.h, -1, .02, .42, 10.6, 1.5, m('chest')) + belly(s.sh, s.h, -1, .44, 1, 7.8, 1, m('core'));
  // pierna cercana y glúteo
  o += legSide(s.h, s.G, footAng(p.sh, p.fa), -kk, V, '', { skin: 'skin', cloth: 'cloth2', shoe: 'shoe' });
  if (m('glute')) { const mid = [s.h[0] - (s.sh[0] - s.h[0]) * .02, s.h[1] - (s.sh[1] - s.h[1]) * .02], bt = at(s.h, s.G.j, 0, 3.4, -kk), bk = at(s.sh, s.h, 1, 3.6, 1), c = [(bt[0] + bk[0]) / 2, (bt[1] + bk[1]) / 2], g = Math.atan2(c[1] - mid[1], c[0] - mid[0]) * 180 / Math.PI; o += `<ellipse cx="${n1(c[0])}" cy="${n1(c[1])}" rx="6" ry="8" transform="rotate(${n1(g)} ${n1(c[0])} ${n1(c[1])})" class="f mus" ${mst(m('glute'))}/>`; }
  // brazo cercano: nace en el hombro, dentro del tronco
  const ar = arm_(s.sh, s.A.j, s.A.e); let arm = p.sep ? body(ar.slice(1), 'skin') + body(ar.slice(0, 1), 'skin') : body(ar, 'skin');
  arm += belly(s.sh, s.A.j, -ek, .2, 1, 5.3, -1, m('bi')) + belly(s.sh, s.A.j, ek, .18, 1, 5.3, -1, m('tri')) + belly(s.A.j, s.A.e, ek, .04, .7, 4, -2.6, m('fore'));
  if (m('delt')) arm += fill(cap(s.sh, at(s.sh, s.A.j, .34, 0, 1), 5.6, 3.6), 'mus', mst(m('delt')));
  return { s, o, arm };
}
const cx0 = p => p.px == null ? 120 : p.px;
// Vista de frente (o de espaldas): brazos y piernas simétricos salvo que se den fL / fR
function drawFront(p, V) {
  const m_ = k => V[k] || 0, cx = p.h[0], hy = p.h[1], sx = p.sx == null ? 1 : p.sx, sw = 17 * sx, hw = 8.6 * sx, tl = p.t || 0;
  const top = [cx + 48 * Math.sin(rad(tl)), hy - 48 * Math.cos(rad(tl))], hx = p.hx || 0;
  const S = [[top[0] - sw, top[1]], [top[0] + sw, top[1]]], H = [[cx - hw, hy], [cx + hw, hy]], head = [top[0] + hx, top[1] - 25];
  const hands = [], els = [], ro = p.rot, inv = q => { if (!ro) return q; const a = rad(-ro[0]), x = q[0] - ro[1], y = q[1] - ro[2]; return [cx0(p) + x * Math.cos(a) - y * Math.sin(a), ro[3] + x * Math.sin(a) + y * Math.cos(a)]; };
  for (const i of [0, 1]) { const m = i ? 1 : -1;
    if (p.wa) { els[i] = inv(p.wa[i][0]); hands[i] = inv(p.wa[i][1]); continue; }
    if (p.ua != null) { const j = polar(S[i], L.ua, i ? p.ua : 180 - p.ua); els[i] = j; hands[i] = polar(j, L.la, i ? p.la : 180 - p.la); }
    else { const r = ik(S[i], [top[0] + m * p.A[0], p.Arel ? top[1] + p.A[1] : p.A[1]], L.ua, L.la, (p.ek == null ? 1 : p.ek) * m); els[i] = r.j; hands[i] = r.e; } }
  const F = [p.fL || [cx - 13, AY], p.fR || [cx + 13, AY]], K = [];
  for (const i of [0, 1]) { const r = p.kn ? { j: p.kn[i], e: F[i] } : ik(H[i], F[i], L.th, L.sh, i ? -1 : 1); K[i] = r.j; F[i] = r.e; } // kn: rodillas puestas a mano, para el muslo visto de frente
  let o = '', arm = ''; const hp = (x, y) => [head[0] + x, head[1] + y];
  o += body([cap([top[0], top[1] - 4], [head[0], head[1] + 4], 5.8, 5)], 'skin') + body([smooth([hp(0, -11.6), hp(7, -9), hp(9.4, -1), hp(7, 7), hp(0, 11), hp(-7, 7), hp(-9.4, -1), hp(-7, -9)])], 'skin');
  o += fill(p.bk ? smooth([hp(0, -13), hp(8.4, -10), hp(10.6, -1), hp(8, 6.4), hp(0, 8), hp(-8, 6.4), hp(-10.6, -1), hp(-8.4, -10)]) : smooth([hp(0, -13), hp(8.4, -10), hp(10.8, -.6), hp(8.6, -1.6), hp(5, -5), hp(-2, -5.4), hp(-8.4, -2), hp(-10.8, -.6), hp(-8.4, -10)]), 'hair');
  const neck = o; o = '';
  for (const i of [0, 1]) { const d = i ? 1 : -1, q = (x, y) => [F[i][0] + d * x, F[i][1] + y];
    o += body([cap(H[i], K[i], 9.4, 6.7), cap(K[i], F[i], 6.9, 4.4), `M${P(at(K[i], F[i], .02, 5, 1))}C${P(at(K[i], F[i], .2, 10.500, 1))} ${P(at(K[i], F[i], .4, 9, 1))} ${P(at(K[i], F[i], .66, 4, 1))}L${P(at(K[i], F[i], .66, -4, 1))}C${P(at(K[i], F[i], .4, -9, 1))} ${P(at(K[i], F[i], .2, -10.500, 1))} ${P(at(K[i], F[i], .02, -5, 1))}Z`], 'skin') + body([smooth([q(-4.6, -2), q(-5, 5), q(-1, 6), q(6, 6), q(9, 3.6), q(5.4, -.6), q(1, -4)])], 'shoe');
    o += fill(cap(H[i], [H[i][0] + (K[i][0] - H[i][0]) * .44, H[i][1] + (K[i][1] - H[i][1]) * .44], 9.8, 8.8), 'cloth2');
    o += belly(H[i], K[i], 1, .14, .95, 6.4, -6.4, m_('quad')) + belly(K[i], F[i], 1, .04, .62, 6, -6, m_('calf')) + belly(H[i], K[i], i ? 1 : -1, .06, .9, 8, -1.5, p.ar && !i ? 0 : i || !ro ? m_('add') : m_('add') * .3) + (p.lf && i ? belly(H[i], K[i], -1, .05, .8, 9, .5, m_('glute')) : ''); }
  const legs = o; o = p.lf ? neck : neck + legs; // lf: piernas por delante del tronco
  const w = (k, x) => [top[0] + (cx - top[0]) * k + x * sx, top[1] + (hy - top[1]) * k];
  o += body([smooth([w(-.17, -5 / Math.max(sx, .4)), w(-.17, 5 / Math.max(sx, .4)), w(-.1, 12), w(-.02, 19.5), w(.14, 19), w(.36, 15.5), w(.6, 13), w(.82, 15), w(1.04, 17.4), w(1.14, 9), w(1.16, 0), w(1.14, -9), w(1.04, -17.4), w(.82, -15), w(.6, -13), w(.36, -15.5), w(.14, -19), w(-.02, -19.5), w(-.1, -12)])], 'cloth');
  const op = k => mst(m_(k));
  for (const d of [-1, 1]) { if (m_('back')) o += fill(smooth([w(.02, d * 2.4), w(.08, d * 10), w(.18, d * 16), w(.34, d * 13.6), w(.56, d * 8), w(.8, d * 2.4), w(.4, d * 1.8)]), 'mus', op('back')); if (m_('chest')) o += fill(smooth([w(.06, d * 1.6), w(.04, d * 9), w(.14, d * 15), w(.3, d * 11), w(.34, d * 3)]), 'mus', op('chest')); if (m_('glute') && !ro) o += `<ellipse cx="${n1(cx + d * 7.4 * sx)}" cy="${n1(hy + 2)}" rx="${n1(6.4 * Math.max(sx, .3))}" ry="7.200" class="f mus" ${op('glute')}/>`; }
  if (ro) { // de lado: trabajan el costado y la cadera que miran al suelo
    if (m_('core')) o += fill(smooth([w(.3, -14.6), w(.6, -11.8), w(.9, -14.6), w(1, -9), w(.66, -2.5), w(.36, -5)]), 'mus', op('core'));
    if (m_('glute')) o += `<ellipse cx="${n1(H[0][0] - 4.5)}" cy="${n1(H[0][1] + 5)}" rx="5" ry="8" class="f mus" ${op('glute')}/>`;
  } else if (m_('core')) o += fill(smooth([w(.42, -6), w(.42, 6), w(.7, 6.5), w(.98, 4), w(.98, -4), w(.7, -6.5)]), 'mus', op('core'));
  if (p.lf) o += legs;
  for (const i of [0, 1]) { const d = i ? 1 : -1; arm += body(arm_(S[i], els[i], hands[i]), 'skin') + belly(S[i], els[i], d, .3, .98, 3.6, -3.6, m_('bi')) + belly(S[i], els[i], d, .24, .98, 5.2, 0, m_('tri')); if (m_('delt')) arm += fill(cap(S[i], at(S[i], els[i], .36, 0, 1), 5.6, 3.600), 'mus', op('delt')); }
  if (ro) { const g = `<g transform="translate(${n1(ro[1])} ${n1(ro[2])}) rotate(${n1(ro[0])}) translate(${-cx0(p)} ${-ro[3]})">`; o = g + o + '</g>'; arm = g + arm + '</g>'; }
  return { s: { h: p.h, sh: top, up: -90, hands, F, A: { e: hands[1] }, G: { e: F[1] } }, o, arm };
}

// ----- Material -----
const plate = (p, r = 17) => `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${n1(r * .78)}" class="ringp" stroke-width="${n1(r * .44)}"/><circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${n1(r * .78)}" class="ringp2" stroke-width="1.200"/>${dot(p, 3.4, 'steel')}`;
const dbl = (p, ang = 0) => { const a = polar(p, 8, ang), b = polar(p, -8, ang); return seg(a, b, 4, 'steels') + seg(polar(a, 4.5, ang + 90), polar(a, -4.5, ang + 90), 7, 'irons') + seg(polar(b, 4.5, ang + 90), polar(b, -4.5, ang + 90), 7, 'irons'); };
const pad = (x, y, w, h, r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="pad"/>`;
const post = (x1, y1, x2, y2, w = 5) => seg([x1, y1], [x2, y2], w, 'frame');
const box = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="${GY - y}" rx="3" class="box"/>`;
const cable = (a, b) => seg(a, b, 1.8, 'cable') + dot(a, 5, 'steel');
const benchFlat = pad(58, 143, 104, 9) + post(74, 152, 74, GY) + post(146, 152, 146, GY);

// ----- Ejercicios: v (vista), k (posturas), ph (fases: texto, de, a, segundos), bg / fg (material) -----
const stand = { h: [116, 102], t: 0, f: [116, AY] };
const FV = { h: [120, 102], A: [22, 100] };
const crouch = (x, extra = {}) => ({ h: [x - 14, 138], t: 34, f: [x, AY], ua: 150, la: 138, ...extra });
const lift = (down = 3, hold = 1, up = 1, a = 'Baja', b = 'Sube', c = 'Pausa') => [[a, 0, 1, down], ...(hold ? [[c, 1, 1, hold]] : []), [b, 1, 0, up], ['', 0, 0, .35]];
const pull = (up = 1, hold = 1, down = 3, a = 'Tira', b = 'Vuelve', c = 'Aprieta') => [[a, 0, 1, up], ...(hold ? [[c, 1, 1, hold]] : []), [b, 1, 0, down], ['', 0, 0, .35]];
const hold = (txt = 'Aguanta') => [[txt, 0, 1, 1.6], [txt, 1, 0, 1.6]];
const lying = { h: [140, 134], t: -90, f: [172, AY], kk: -1 };
const stepsBg = p => { const q = p.w * 12 % 1; let o = 'M56 184'; for (let k = -2; k <= 3; k++) { const x = 116 + 28 * k - 28 * q, y = 144 - 20 * k + 20 * q; if (x >= 178) break; o += `L${n1(Math.max(56, Math.min(178, x)))} ${n1(Math.min(GY, y))}L${n1(Math.max(56, Math.min(178, x + 28)))} ${n1(Math.min(GY, y))}`; } return `<path d="${o}V184Z" class="f stp"/>`; };
// Goma: del color de la que se esté usando
const gom = (...p) => `<path d="M${p.map(P).join('L')}" class="gom"/>`, grip = p => dot(p, 4.6, 'gomg');
const ANIM = {
  squat: { sep: 1, k: [{ h: [114, 103], t: 5, f: [114, AY], ua: 125, la: 272 }, { h: [88, 145], t: 38, f: [112, AY], ua: 158, la: 305 }], ph: lift(3, 1, 1), under: s => plate(s.A.e, 18), fg: s => dot(s.A.e, 5, 'iron') + dot(s.A.e, 2.8, 'steel') },
  goblet: { k: [{ h: [114, 103], t: 3, f: [114, AY], a: ['s', 17, 20], ek: 1 }, { h: [90, 147], t: 26, f: [112, AY], a: ['s', 17, 20], ek: 1 }], ph: lift(3, 1, 1), fg: s => dbl(s.A.e, 90) },
  bwsquat: { k: [{ h: [114, 103], t: 3, f: [114, AY], a: ['s', 30, 20] }, { h: [89, 146], t: 32, f: [112, AY], a: ['s', 48, 6] }], ph: lift(2, 0, 1) },
  legpress1: { k: [{ h: [84, 152], t: -52, f: [137, 100], fa: 225, f2: [122, AY], a: [90, 160], ek: -1 }, { h: [84, 152], t: -52, f: [112, 125], fa: 225, f2: [122, AY], a: [90, 160], ek: -1 }], ph: lift(3, 1, 1, 'Baja', 'Empuja'),
    bg: () => seg([80, 163], [34, 127], 9, 'pads') + post(64, 152, 60, GY) + pad(70, 162, 34, 8) + post(150, GY, 206, 62) + post(96, GY, 150, GY), fg: s => { const e = polar(s.G.e, 9, -45); return seg(polar(e, 24, 225), polar(e, 20, 45), 7, 'irons') + plate(polar(e, 22, -45), 13); } },
  legpress2: { k: [{ h: [84, 152], t: -52, f: [137, 100], fa: 225, a: [90, 160], ek: -1 }, { h: [84, 152], t: -52, f: [112, 125], fa: 225, a: [90, 160], ek: -1 }], ph: lift(3, 1, 1, 'Baja', 'Empuja'),
    bg: () => ANIM.legpress1.bg(), fg: s => ANIM.legpress1.fg(s) },
  legext: { k: [{ h: [92, 126], t: -10, th: 4, sh: 100, th2: 4, sh2: 98, a: [98, 140], ek: 1 }, { h: [92, 126], t: -10, th: 2, sh: 6, th2: 4, sh2: 98, a: [98, 140], ek: 1 }], ph: pull(1, 1, 3, 'Extiende', 'Baja', 'Aprieta'),
    bg: () => pad(76, 137, 54, 10) + seg([80, 134], [68, 82], 9, 'pads') + post(92, 147, 92, GY) + post(76, GY, 128, GY), fg: s => seg(s.G.j, s.G.e, 3, 'frame') + dot(polar(s.G.e, 9, Math.atan2(s.G.e[1] - s.G.j[1], s.G.e[0] - s.G.j[0]) * 180 / Math.PI - 90), 6, 'padf') },
  legcurl: { k: [{ h: [92, 122], t: -14, th: 4, sh: 8, a: [104, 134], ek: 1 }, { h: [92, 122], t: -14, th: 4, sh: 108, a: [104, 134], ek: 1 }], ph: pull(1, 1, 3, 'Flexiona', 'Vuelve', 'Aprieta'),
    bg: () => pad(76, 133, 52, 10) + seg([80, 130], [64, 80], 9, 'pads') + post(92, 143, 92, GY) + post(76, GY, 128, GY), fg: s => dot([s.G.j[0] - 4, s.G.j[1] - 13], 6, 'padf') + dot(polar(s.G.e, 11, Math.atan2(s.G.e[1] - s.G.j[1], s.G.e[0] - s.G.j[0]) * 180 / Math.PI + 90), 6, 'padf') },
  calf1: { k: [{ h: [114, 90], t: 2, f: [115, 167], fa: -22, th2: 78, sh2: 165, a: [148, 66], ek: 1 }, { h: [120, 75], t: 2, f: [121, 149], fa: 42, th2: 78, sh2: 165, a: [148, 66], ek: 1 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Arriba'), bg: () => box(118, 166, 44) + post(150, 40, 150, 166) },
  calfpress: { k: [{ h: [84, 152], t: -52, f: [134, 100], fa: 205, a: [90, 160], ek: -1 }, { h: [84, 152], t: -52, f: [138, 97], fa: 250, a: [90, 160], ek: -1 }], ph: pull(1, 1, 3, 'Empuja', 'Vuelve', 'Arriba'), bg: () => ANIM.legpress1.bg(), fg: () => { const e = [148, 90]; return seg(polar(e, 24, 225), polar(e, 20, 45), 7, 'irons') + plate(polar(e, 22, -45), 13); } },
  sideplank: { v: 'f', k: [{ h: [118.6, 100], fL: [115.5, 177.5], fR: [125, 177.5], rot: [-72.5, 208, 173, 178], wa: [[[82.5, 178.6], [64, 179.4]], [[95, 92], [97, 67]]] }, { h: [120.6, 100], fL: [115.5, 177.5], fR: [125, 177.5], rot: [-72.5, 208, 173, 178], wa: [[[82.5, 178.6], [64, 179.4]], [[95, 91], [97, 66]]] }], ph: hold(), mat: 1 },
  copen: { v: 'f', k: [{ h: [119, 100], fL: [88, 172], fR: [121, 177.5], rot: [-87, 212, 139, 178], wa: [[[86, 178.6], [67, 179.4]], [[88, 90], [89, 65]]] }, { h: [120.6, 100], fL: [98, 174], fR: [121, 177.5], rot: [-87, 212, 139, 178], wa: [[[86, 178.6], [67, 179.4]], [[88, 89], [89, 64]]] }], ph: [['Sube la de abajo', 0, 1, 1], ['Aguanta', 1, 1, 3], ['Baja un poco', 1, 0, 1]], bg: () => pad(164, 143, 60, 7) + post(174, 150, 174, GY) + post(214, 150, 214, GY), mat: 1 },
  bench: { k: [{ ...lying, a: [92, 83], ek: 1 }, { ...lying, a: [98, 118], ek: 1 }], ph: lift(3, 1, 1, 'Baja', 'Empuja'), bg: () => benchFlat, fg: s => plate(s.A.e, 18) },
  dbbench: { k: [{ ...lying, a: [92, 83], ek: 1 }, { ...lying, a: [98, 120], ek: 1 }], ph: lift(3, 1, 1, 'Baja', 'Empuja'), bg: () => benchFlat, fg: s => dbl(s.A.e, 0) },
  pushup: { k: [{ h: [124, 152], t: 68, f: [50, 174], fa: 70, a: [172, 182], ek: 1, hd: -10 }, { h: [124, 167], t: 84, f: [50, 174], fa: 70, a: [172, 182], ek: 1, hd: -10 }], ph: lift(3, 0, 1, 'Baja', 'Empuja'), mat: 1 },
  incline: { k: [{ h: [130, 146], t: -52, f: [164, AY], a: [98, 64], ek: 1 }, { h: [130, 146], t: -52, f: [164, AY], a: [108, 100], ek: 1 }], ph: lift(3, 1, 1, 'Baja', 'Empuja'), bg: () => pad(112, 154, 44, 9) + seg([124, 156], [74, 116], 9, 'pads') + post(136, 163, 136, GY) + post(98, 138, 84, GY), fg: s => dbl(s.A.e, 0) },
  csrow: { k: [{ h: [84, 122], t: 54, f: [66, AY], fa: 0, a: [126, 142], ek: 1, hd: -14 }, { h: [84, 122], t: 54, f: [66, AY], a: [108, 114], ek: 1, hd: -14 }], ph: pull(1, 1, 3), bg: () => seg([96, 134], [142, 100], 9, 'pads') + post(118, 118, 150, GY) + post(118, 118, 92, GY), fg: s => dbl(s.A.e, 0) },
  dbrow: { k: [{ h: [98, 112], t: 78, f: [84, AY], f2: [66, 146], kk2: -1, fa2: 170, a: [142, 152], a2: [160, 142], ek: 1, ek2: -1, hd: -12 }, { h: [98, 112], t: 78, f: [84, AY], f2: [66, 146], fa2: 170, a: [118, 116], a2: [160, 142], ek: 1, ek2: -1, hd: -12 }], ph: pull(1, 1, 3), bg: () => pad(56, 149, 118, 9) + post(70, 158, 70, GY) + post(164, 158, 164, GY), fg: s => dbl(s.A.e, 0) },
  dbpress: { v: 'f', k: [{ h: [120, 136], A: [33, 72], ek: 1, fL: [98, AY], fR: [142, AY] }, { h: [120, 136], A: [17, 34], ek: 1, fL: [98, AY], fR: [142, AY] }], ph: pull(1, 0, 3, 'Empuja', 'Baja'), bg: () => pad(104, 68, 32, 66, 7) + pad(98, 140, 44, 10) + post(120, 150, 120, GY), fg: s => s.hands.map(p => dbl(p, 0)).join('') },
  pulldown: { v: 'f', bk: 1, k: [{ h: [120, 142], A: [38, 44], ek: 1, fL: [98, AY], fR: [142, AY] }, { h: [120, 142], A: [36, 90], ek: 1, fL: [98, AY], fR: [142, AY] }], ph: pull(1, 1, 3), bg: () => post(76, 14, 164, 14, 7) + pad(98, 146, 44, 10) + post(120, 156, 120, GY) + pad(88, 128, 20, 8) + pad(132, 128, 20, 8), under: s => cable([120, 16], [120, s.hands[0][1] - 4]) + seg([s.hands[0][0] - 8, s.hands[0][1] + 3], [120, s.hands[0][1] - 4], 5, 'steels') + seg([s.hands[1][0] + 8, s.hands[1][1] + 3], [120, s.hands[1][1] - 4], 5, 'steels') },
  pullup: { v: 'f', bk: 1, k: [{ h: [120, 128], A: [33, 30], ek: 1, fL: [111, 189], fR: [129, 189] }, { h: [120, 92], A: [33, 30], ek: 1, fL: [110, 160], fR: [130, 160] }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Arriba'), noGround: 1, bg: () => post(60, 28, 180, 28, 7) + post(60, 28, 60, 200) + post(180, 28, 180, 200) },
  latraise: { v: 'f', k: [{ ...FV, A: undefined, ua: 80, la: 84 }, { ...FV, A: undefined, ua: 2, la: 10 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Arriba'), fg: s => s.hands.map(p => dot(p, 8, 'iron') + dot(p, 3, 'steel')).join('') },
  ezcurl: { k: [{ ...stand, ua: 94, la: 72 }, { ...stand, ua: 86, la: -62 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Aprieta'), fg: s => plate(s.A.e, 11) },
  cablefly: { v: 'f', k: [{ ...FV, A: undefined, ua: 8, la: -20 }, { ...FV, A: undefined, ua: 82, la: 121 }], ph: pull(1, 1, 3, 'Junta', 'Abre', 'Aprieta'), bg: () => post(14, 14, 14, GY, 6) + post(226, 14, 226, GY, 6), under: s => s.hands.map((p, i) => cable([i ? 222 : 18, 26], p)).join(''), fg: s => s.hands.map(p => dot(p, 5, 'steel')).join('') },
  ohp: { v: 'f', k: [{ ...FV, A: [27, 40], ek: 1 }, { ...FV, A: [23, 3], ek: 1 }], ph: pull(1, 0, 3, 'Empuja', 'Baja'), fg: s => { const y = (s.hands[0][1] + s.hands[1][1]) / 2; return seg([54, y], [186, y], 4, 'steels') + [60, 180].map(x => seg([x, y - 15], [x, y + 15], 7, 'irons')).join(''); } },
  hammer: { k: [{ ...stand, ua: 94, la: 74 }, { ...stand, ua: 87, la: -58 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Aprieta'), fg: (s, p) => dbl(s.A.e, p.la + 90) },
  inclcurl: { k: [{ h: [112, 146], t: -38, f: [148, AY], ua: 98, la: 86 }, { h: [112, 146], t: -38, f: [148, AY], ua: 92, la: -46 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Aprieta'), bg: () => pad(94, 155, 44, 9) + seg([104, 156], [66, 100], 9, 'pads') + post(118, 164, 118, GY) + post(84, 130, 66, GY), fg: (s, p) => dbl(s.A.e, p.la + 90) },
  ohtri: { k: [{ h: [118, 104], t: 10, f: [134, AY], f2: [96, AY], fa2: 20, ua: 288, la: 194 }, { h: [118, 104], t: 10, f: [134, AY], f2: [96, AY], fa2: 20, ua: 292, la: 300 }], ph: pull(1, 1, 3, 'Extiende', 'Vuelve', 'Aprieta'), bg: () => post(18, 20, 18, GY, 6), under: s => cable([24, 104], s.A.e), fg: s => dot(s.A.e, 6, 'steel') },
  pushdown: { k: [{ h: [112, 102], t: 9, f: [112, AY], ua: 92, la: -28 }, { h: [112, 102], t: 9, f: [112, AY], ua: 94, la: 80 }], ph: pull(1, 1, 3, 'Extiende', 'Vuelve', 'Aprieta'), bg: () => post(188, 14, 188, GY, 6) + post(150, 14, 188, 14, 6), under: s => cable([152, 18], s.A.e), fg: s => seg(polar(s.A.e, 7, 0), polar(s.A.e, -7, 0), 5, 'steels') },
  skull: { k: [{ ...lying, ua: -96, la: -88 }, { ...lying, ua: -104, la: -208 }], ph: lift(3, 0, 1, 'Baja', 'Extiende'), bg: () => benchFlat, fg: s => dbl(s.A.e, 90) },
  rdl: { k: [{ h: [112, 102], t: 3, f: [114, AY], a: [120, 104], ek: -1 }, { h: [92, 109], t: 70, f: [114, AY], a: [127, 142], ek: -1, hd: -18 }], ph: lift(3, 1, 1), fg: s => plate(s.A.e, 17) },
  bulgarian: { k: [{ h: [114, 109], t: 7, f: [132, AY], f2: [70, 144], fa2: 165, a: ['s', 2, 51] }, { h: [102, 139], t: 18, f: [132, AY], f2: [70, 144], fa2: 165, a: ['s', 2, 51] }], ph: lift(3, 1, 1), bg: () => pad(44, 150, 42, 9) + post(52, 159, 52, GY) + post(78, 159, 78, GY), fg: s => dbl(s.A.e, 0) },
  stepup: { k: [{ h: [98, 106], t: 14, f: [140, 146], f2: [90, AY], a: ['s', 0, 51] }, { h: [138, 76], t: 2, f: [140, 146], f2: [130, 146], a: ['s', 0, 51] }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Arriba'), bg: () => box(118, 151, 64), fg: s => dbl(s.A.e, 0) },
  hipthrust: { k: [{ h: [117, 170], t: -50, f: [166, AY], a: [118, 160], ek: 1, hd: 14 }, { h: [130, 139], t: -90, f: [166, AY], a: [128, 128], ek: 1, hd: 30 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Aprieta'), bg: () => pad(54, 147, 42, 10) + post(62, 157, 62, GY) + post(88, 157, 88, GY), fg: s => plate([s.h[0] + 2, s.h[1] - 11], 16) },
  bridge1: { k: [{ h: [114, 172], t: -92, hd: 4, f: [150, AY], th2: -52, sh2: -40, a: [96, 180], ek: -1 }, { h: [113, 150], t: -118, hd: 28, f: [150, AY], th2: -38, sh2: -32, a: [96, 180], ek: -1 }], ph: pull(1, 1, 2, 'Sube', 'Baja', 'Aprieta'), mat: 1 },
  slidecurl: { k: [{ h: [112, 150], t: -118, hd: 28, f: [142, 178], fa: -40, a: [94, 180], ek: -1 }, { h: [114, 164], t: -102, hd: 13, f: [186, 178], fa: -70, a: [94, 180], ek: -1 }], ph: lift(3, 0, 1, 'Desliza', 'Recoge'), mat: 1 },
  nordic: { k: [{ h: [98, 138], t: 0, f: [62, 177], fa: 175, a: ['s', 16, 24] }, { h: [130, 154], t: 56, f: [62, 177], fa: 175, a: ['s', 34, 24], hd: -8 }], ph: [['Baja lento', 0, 1, 4], ['Empuja y sube', 1, 0, 1.4], ['', 0, 0, .4]], bg: () => post(56, 150, 56, GY), fg: () => dot([58, 167], 7, 'padf'), mat: 1 },
  chair1: { k: [{ h: [84, 133], t: 24, f: [112, AY], th2: 2, sh2: 14, a: ['s', 44, 14] }, { h: [110, 103], t: 3, f: [112, AY], th2: 48, sh2: 62, a: ['s', 30, 30] }], ph: [['Sube sin impulso', 0, 1, 1], ['Arriba', 1, 1, 1], ['Baja', 1, 0, 3], ['Toca, sin sentarte', 0, 0, .7]], bg: () => box(60, 146, 40) },
  wallsit: { k: [{ h: [84, 142], t: 0, f: [122, AY], a: ['s', 14, 44] }, { h: [84, 143], t: 0, f: [122, AY], a: ['s', 14, 44] }], ph: hold(), bg: () => post(68, 20, 68, GY, 8) },
  cablerow: { k: [{ h: [84, 156], t: 14, f: [156, 160], fa: -80, a: [146, 124], ek: 1 }, { h: [84, 156], t: -5, f: [156, 160], fa: -80, a: [104, 130], ek: 1 }], ph: pull(1, 1, 3), bg: () => pad(62, 167, 90, 8) + post(74, 175, 74, GY) + post(140, 175, 140, GY) + post(206, 90, 206, GY, 6) + seg([170, 142], [170, 176], 6, 'irons'), under: s => cable([202, 124], s.A.e), fg: s => seg([s.A.e[0], s.A.e[1] - 7], [s.A.e[0], s.A.e[1] + 7], 5, 'steels') },
  facepull: { k: [{ h: [104, 102], t: -3, f: [116, AY], f2: [92, AY], a: ['s', 50, -8], ek: -1 }, { h: [104, 102], t: -6, f: [116, AY], f2: [92, AY], a: ['s', 14, -20], ek: 1 }], ph: pull(1, 1, 2), bg: () => post(206, 16, 206, GY, 6), under: s => cable([202, 36], s.A.e), fg: s => dot(s.A.e, 5, 'steel') },
  pallof: { k: [{ ...stand, h: [104, 106], f: [116, AY], f2: [94, AY], t: 3, a: ['s', 18, 20] }, { ...stand, h: [104, 106], f: [116, AY], f2: [94, AY], t: 3, a: ['s', 51, 10] }], ph: pull(1, 1.5, 1.5, 'Empuja', 'Vuelve', 'No gires'), fg: s => cable([222, 176], s.A.e) + dot(s.A.e, 6, 'steel') },
  bike: { bikeLike: 1, fn: t => { const w = t * 360 * 5, c = [124, 152]; return { h: [92, 100], t: 34, f: polar(c, 14, w), f2: polar(c, 14, w + 180), a: [158, 92], ek: 1 }; }, turns: 5, ph: [['Suave y constante', 0, 0, 4]], bg: () => post(92, 114, 124, 152) + post(158, 96, 124, 152) + pad(78, 110, 28, 7) + dot([166, 160], 22, 'ring') + post(100, GY, 176, GY) + post(124, 152, 124, GY) + dot([124, 152], 5, 'steel') },
  bal1: { v: 'f', k: [{ h: [120, 102], t: -2, hx: -6, ua: 30, la: 10, fL: [104, 150], fR: [124, AY] }, { h: [122, 102], t: 2, hx: 6, ua: 24, la: 4, fL: [104, 148], fR: [124, AY] }], ph: [['Mira a un lado', 0, 1, 1.1], ['Mira al otro', 1, 0, 1.1]] },
  mobhip: { k: [{ h: [102, 142], t: 0, f: [142, AY], f2: [62, 176], fa2: 170, kk2: -1, a: [124, 128], ek: 1 }, { h: [116, 147], t: -4, f: [142, AY], f2: [62, 176], fa2: 170, a: [138, 130], ek: 1 }], ph: [['Avanza', 0, 1, 2], ['Respira', 1, 1, 2], ['Vuelve', 1, 0, 1.5]], mat: 1 },
  stepdown: { k: [{ h: [104, 84.5], t: 5, f: [106, 159], f2: [122, 160], fa2: -8, a: ['s', 14, 47] }, { h: [96, 105], t: 27, f: [106, 159], f2: [128, 176], fa2: -16, a: ['s', 44, 14] }], ph: [['Baja despacio', 0, 1, 4], ['Roza el suelo', 1, 1, .5], ['Sube', 1, 0, 1.2], ['', 0, 0, .35]], bg: () => box(76, 164, 42) },
  stairs: { fn: w => { const L_ = [0, .5].map(k => { const v = (w * 6 + k) % 1; if (v < .6) return [130 - 56 * v, 139 + 40 * v]; const q = (v - .6) / .4, e = ease(q); return [96.4 + 33.6 * e, 163 - 24 * Math.min(1, q * 1.5) - 13 * Math.sin(Math.PI * q)]; }); return { h: [106, 87 + 1.5 * Math.sin(w * 24 * Math.PI)], t: 9, f: L_[0], f2: L_[1], fa: 0, fa2: 0, a: [146, 86], ek: 1, w }; }, turns: 6, ph: [['Pie entero', 0, 0, 9]],
    bg: (s, p) => stepsBg(p) + post(150, 84, 178, 60, 5) + post(178, 34, 178, GY, 7) },
  backwalk: { fn: w => { const g = k => { const v = (w * 5 + k) % 1; if (v < .6) return [[97 + 46 * v / .6, 171], v < .12 ? 26 * (1 - v / .12) : v > .5 ? -16 * (v - .5) / .1 : 0]; const q = (v - .6) / .4, e = ease(q); return [[143 - 46 * e, 171 - 11 * Math.sin(Math.PI * q)], -16 + 42 * e]; }, A = g(0), B = g(.5); return { h: [116, 95 + 1.2 * Math.sin(w * 20 * Math.PI)], t: 3, f: A[0], fa: A[1], f2: B[0], fa2: B[1], a: [96, 92], ek: -1, a2: [96, 92], ek2: -1, w }; }, turns: 5, ph: [['Pasos cortos', 0, 0, 8]],
    bg: (s, p) => { let o = `<rect x="56" y="176" width="150" height="8" rx="4" class="f belt"/>`; for (let i = 0; i < 6; i++) { const x = 58 + (i * 22.7 + p.w * 5 * 76.7) % 136; o += `<path d="M${n1(x)} 180h9" class="beltl"/>`; } return o + post(62, 176, 50, 78, 6) + pad(34, 62, 26, 12) + post(56, 92, 104, 92, 5); } },
  // estiramientos
  stgem: { k: [{ h: [102, 110], t: 11, f: [72, AY], fa: 0, f2: [132, AY], a: [163, 66], ek: 1 }, { h: [109, 111], t: 15, f: [72, AY], fa: 0, f2: [132, AY], a: [163, 68], ek: 1 }], ph: [['Adelanta la cadera', 0, 1, 1.8], ['Respira', 1, 1, 2.6], ['Afloja', 1, 0, 1.4]], bg: () => post(171, 14, 171, GY, 8) },
  stsol: { k: [{ h: [108, 108], t: 7, f: [92, AY], fa: 0, f2: [134, AY], a: [163, 66], ek: 1 }, { h: [109, 119], t: 7, f: [92, AY], fa: 0, f2: [134, AY], a: [163, 76], ek: 1 }], ph: [['Dobla la rodilla', 0, 1, 1.8], ['Respira', 1, 1, 2.6], ['Afloja', 1, 0, 1.4]], bg: () => post(171, 14, 171, GY, 8) },
  stham: { k: [{ h: [92, 101.4], t: 4, f: [156, 146], fa: -62, f2: [90, AY], a: [118, 96], ek: 1 }, { h: [90, 101.4], t: 42, f: [156, 146], fa: -62, f2: [90, AY], a: [146, 122], ek: 1, hd: -8 }], ph: [['Inclínate', 0, 1, 1.8], ['Respira', 1, 1, 2.6], ['Afloja', 1, 0, 1.4]], bg: () => box(142, 153, 46) },
  stquad: { k: [{ h: [112, 102], t: 0, th: 92, sh: 251, f2: [112, AY], a: [99, 104], ek: -1, a2: [159, 70], ek2: 1 }, { h: [114, 102], t: -3, th: 104, sh: 262, f2: [112, AY], a: [97, 102], ek: -1, a2: [159, 70], ek2: 1 }], ph: [['Talón al glúteo', 0, 1, 1.8], ['Respira', 1, 1, 2.6], ['Afloja', 1, 0, 1.4]], bg: () => post(166, 14, 166, GY, 8) },
  stglu: { k: [{ h: [130, 171], t: -90, th: 250, sh: 28, f2: [206, 176], fa2: -80, a: [112, 136], ek: 1 }, { h: [130, 171], t: -90, th: 216, sh: 12, f2: [206, 176], fa2: -80, a: [100, 146], ek: 1 }], ph: [['Rodilla al pecho', 0, 1, 1.8], ['Respira', 1, 1, 2.6], ['Afloja', 1, 0, 1.4]], mat: 1 },
  stpec: { k: [{ h: [103, 103], t: 0, f: [124, AY], f2: [88, AY], a: [67, 62], ek: -1 }, { h: [112, 104], t: 3, f: [124, AY], f2: [88, AY], a: [67, 62], ek: -1 }], ph: [['Gira y avanza', 0, 1, 1.8], ['Respira', 1, 1, 2.6], ['Afloja', 1, 0, 1.4]], bg: () => post(62, 14, 62, GY, 8) },
  stlat: { k: [{ h: [94, 105], t: 58, f: [98, AY], a: [184, 104], ek: 1, hd: -10 }, { h: [82, 103.5], t: 83, f: [94, AY], a: [182, 104], ek: 1, hd: 4 }], ph: [['Cadera atrás', 0, 1, 1.8], ['Respira', 1, 1, 2.6], ['Afloja', 1, 0, 1.4]], bg: () => pad(172, 108, 38, 8) + post(191, 116, 191, GY) },
  mobankle: { k: [{ h: [98, 142], t: 8, f: [140, AY], f2: [60, 176], fa2: 170, a: [178, 96], ek: 1 }, { h: [112, 146], t: 14, f: [140, AY], f2: [60, 176], fa2: 170, a: [178, 96], ek: 1 }], ph: [['Rodilla a la pared', 0, 1, 1.5], ['Aguanta', 1, 1, 1.5], ['Vuelve', 1, 0, 1.2]], bg: () => post(184, 30, 184, GY, 8) },
  landing: { k: [{ h: [58, 75], t: 4, f: [60, 145], ua: 78, la: 64 }, { h: [92, 86], t: 8, f: [100, 160], ua: 24, la: -16 }, crouch(126, { ua: 34, la: 4 }), { h: [124, 102], t: 0, f: [126, AY] }], ph: [['Déjate caer', 0, 1, .45, 'i'], ['', 1, 2, .2, 'o'], ['Clava 2 s', 2, 2, 2], ['', 2, 3, .6], ['', 3, 3, .5]], bg: () => box(36, 150, 46) },
  vertical: { k: [{ ...stand, h: [118, 102], f: [118, AY] }, crouch(118), { h: [118, 77], t: 0, f: [116, 154], fa: 55, ua: -40, la: -52 }, crouch(118, { ua: 34, la: 4 })], ph: [['Carga', 0, 1, .5], ['Salta', 1, 2, .22, 'o'], ['', 2, 2, .12], ['Cae suave', 2, 3, .25, 'i'], ['Aguanta', 3, 3, .8], ['', 3, 0, .5]] },
  broad: { k: [{ h: [32, 102], t: 2, f: [32, AY] }, { h: [18, 139], t: 40, f: [34, AY], ua: 152, la: 140 }, { h: [86, 107], t: 30, f: [44, 170], fa: 52, ua: -38, la: -46 }, { h: [114, 92], t: 24, f: [132, 146], fa: -8, ua: -6, la: -16 }, { h: [136, 126], t: 28, f: [166, 178], fa: -12, ua: 22, la: 2 }, { h: [143, 141], t: 38, f: [166, AY], ua: 34, la: 4 }, { h: [164, 102], t: 2, f: [166, AY] }],
    ph: [['Carga', 0, 1, .6], ['Salta', 1, 2, .26, 'i'], ['Salta', 2, 3, .2, 'l'], ['Salta', 3, 4, .2, 'l'], ['Cae suave', 4, 5, .22, 'o'], ['Clava 2 s', 5, 5, 2], ['', 5, 6, .6], ['', 6, 6, .4]] },
  hop1: { k: [{ h: [58, 104], t: 4, f: [58, AY], th2: 74, sh2: 172 }, { ...crouch(58), h: [48, 128], th2: 62, sh2: 172 }, { h: [116, 86], t: 18, f: [122, 160], th2: 60, sh2: 160, ua: -20, la: -56 }, { ...crouch(164), h: [152, 128], th2: 62, sh2: 172, ua: 34, la: 4 }, { h: [162, 104], t: 4, f: [164, AY], th2: 74, sh2: 172 }], ph: [['Carga', 0, 1, .5], ['Salta', 1, 2, .26, 'l'], ['', 2, 3, .24, 'l'], ['Clava 2 s', 3, 3, 2], ['', 3, 4, .5], ['', 4, 4, .3]] },
  triple: { k: (() => { const x = [32, 81, 130, 179], g = X => ({ ...crouch(X), h: [X - 9, 124], t: 22, th2: 62, sh2: 172, ua: 62, la: 14 }), a = X => ({ h: [X, 88], t: 14, f: [X + 6, 162], th2: 50, sh2: 150, ua: 14, la: -38 }); return [g(x[0]), a(56), g(x[1]), a(105), g(x[2]), a(154), g(x[3])]; })(), ph: [['Uno', 0, 1, .24, 'l'], ['', 1, 2, .22, 'l'], ['Dos', 2, 3, .24, 'l'], ['', 3, 4, .22, 'l'], ['Tres', 4, 5, .24, 'l'], ['', 5, 6, .22, 'l'], ['Clava 2 s', 6, 6, 2]] },
  lathop: { v: 'f', k: [{ h: [78, 116], t: 4, fL: [62, 156], fR: [82, AY], ua: 40, la: 20 }, { h: [120, 84], t: 6, fL: [104, 134], fR: [126, 152], ua: 10, la: -10 }, { h: [166, 118], t: -5, fL: [146, 158], fR: [164, AY], ua: 40, la: 20 }], ph: [['Salta', 0, 1, .28, 'l'], ['', 1, 2, .24, 'l'], ['Clava 2 s', 2, 2, 1.4], ['Vuelve', 2, 1, .28, 'l'], ['', 1, 0, .24, 'l'], ['Clava 2 s', 0, 0, 1.4]], bg: () => seg([120, 172], [120, 192], 3, 'mark') },
  latquick: { v: 'f', k: [{ h: [92, 114], fL: [80, AY], fR: [104, AY], t: 4, A: [30, 40], Arel: 1, ek: -1 }, { h: [120, 96], fL: [110, 162], fR: [130, 162], t: 0, A: [34, 34], Arel: 1, ek: -1 }, { h: [148, 114], fL: [136, AY], fR: [160, AY], t: -4, A: [30, 40], Arel: 1, ek: -1 }], ph: [['Rápido', 0, 1, .16, 'l'], ['Rápido', 1, 2, .16, 'l'], ['Rápido', 2, 1, .16, 'l'], ['Rápido', 1, 0, .16, 'l']], bg: () => seg([120, 172], [120, 192], 3, 'mark') },
  dropjump: { k: [{ h: [48, 75], t: 4, f: [50, 145] }, { h: [92, 92], t: 6, f: [100, 164], ua: 30, la: -14 }, { ...crouch(120), h: [110, 124], t: 22 }, { h: [130, 77], t: 0, f: [130, 154], fa: 55, ua: -40, la: -52 }, crouch(136, { ua: 34, la: 4 })], ph: [['Cae', 0, 1, .35, 'i'], ['', 1, 2, .16, 'o'], ['Rebota ya', 2, 3, .22, 'o'], ['', 3, 3, .1], ['', 3, 4, .26, 'i'], ['Aguanta', 4, 4, 1.3]], bg: () => box(28, 150, 42) },
  turnjump: { v: 'f', k: [{ h: [120, 128], fL: [102, AY], fR: [138, AY], A: [34, 38], Arel: 1, ek: -1 }, { h: [120, 78], fL: [112, 146], fR: [128, 146], sx: .15, A: [14, -34], Arel: 1, ek: -1 }, { h: [120, 128], fL: [102, AY], fR: [138, AY], sx: 1, A: [34, 38], Arel: 1, ek: -1 }], ph: [['Salta y gira', 0, 1, .3, 'o'], ['', 1, 2, .3, 'i'], ['Clava 2 s', 2, 2, 2]] },
  jumpgo: { k: [crouch(50), { h: [56, 78], t: 0, f: [54, 155], fa: 55, ua: -40, la: -52 }, crouch(62, { ua: 44, la: 8 }), { h: [98, 108], t: 26, f: [74, 172], fa: 45, th2: 10, sh2: 100, ua: 58, la: -24, ua2: 134, la2: 44 }, { h: [136, 104], t: 24, th: 10, sh: 96, f2: [114, 172], fa2: 45, ua: 134, la: 44, ua2: 58, la2: -24 }, { h: [174, 106], t: 24, f: [154, 172], fa: 45, th2: 10, sh2: 100, ua: 58, la: -24, ua2: 134, la2: 44 }], ph: [['Salta', 0, 1, .24, 'o'], ['', 1, 2, .26, 'i'], ['¡Ya!', 2, 3, .28, 'l'], ['Arranca', 3, 4, .24, 'l'], ['Arranca', 4, 5, .24, 'l'], ['', 5, 5, .6]] },
};
// En casa: las mismas figuras, con gomas, silla y escalera
Object.assign(ANIM, {
  hrow: { k: [{ h: [82, 171], t: 16, f: [156, 176], fa: -80, a: [140, 142], ek: 1 }, { h: [82, 171], t: -4, f: [156, 176], fa: -80, a: [100, 146], ek: 1 }], ph: pull(1, 1, 3), mat: 1, fg: s => gom([161, 170], s.A.e) + grip(s.A.e) },
  hpulld: { v: 'f', k: [{ ...FV, A: [24, 2], ek: 1 }, { ...FV, A: [47, 60], ek: 1 }], ph: pull(1, 1, 3, 'Abre y baja', 'Vuelve'), fg: s => gom(...s.hands) + s.hands.map(grip).join('') },
  hpress: { k: [{ ...stand, a: ['s', 13, 13], ek: 1 }, { ...stand, a: ['s', 51, 5], ek: 1 }], ph: pull(1, 1, 3, 'Empuja', 'Vuelve'), fg: s => gom([s.sh[0] - 11, s.sh[1] + 14], [s.sh[0] - 2, s.sh[1] + 12], s.A.e) + grip(s.A.e) },
  hfly: { v: 'f', k: [{ ...FV, A: undefined, ua: 8, la: -4 }, { ...FV, A: undefined, ua: 82, la: 121 }], ph: pull(1, 1, 3, 'Junta', 'Abre', 'Aprieta'), fg: s => s.hands.map((p, i) => gom([s.sh[0] + (i ? 17 : -17), s.sh[1] + 15], p) + grip(p)).join('') },
  hohp: { v: 'f', k: [{ ...FV, A: [33, 38], ek: 1 }, { ...FV, A: [17, 2], ek: 1 }], ph: pull(1, 0, 3, 'Empuja', 'Baja'), fg: s => s.hands.map((p, i) => gom(p, [s.F[i][0] + (i ? 5 : -5), 183]) + grip(p)).join('') },
  hlat: { ...ANIM.latraise, fg: s => s.hands.map((p, i) => gom(p, [s.F[i][0] + (i ? 5 : -5), 183]) + grip(p)).join('') },
  hapart: { v: 'f', k: [{ ...FV, A: [22, 84], ek: -1 }, { ...FV, A: [64, 60], ek: -1 }], ph: pull(1, 1, 2, 'Abre', 'Vuelve'), fg: s => gom(...s.hands) + s.hands.map(grip).join('') },
  hcurl: { ...ANIM.ezcurl, fg: s => gom(s.A.e, [122, 183]) + grip(s.A.e) },
  hham: { ...ANIM.hammer, fg: s => gom(s.A.e, [122, 183]) + grip(s.A.e) },
  htri: { k: [{ h: [116, 102], t: 2, f: [122, AY], f2: [106, AY], ua: 284, la: 158, a2: [98, 92], ek2: 1 }, { h: [116, 102], t: 2, f: [122, AY], f2: [106, AY], ua: 284, la: 282, a2: [98, 92], ek2: 1 }], ph: pull(1, 1, 3, 'Estira', 'Vuelve', 'Aprieta'), fg: s => gom(s.A.e, [s.sh[0] - 13, s.sh[1] + 12], s.A2.e) + grip(s.A.e) + grip(s.A2.e) },
  hsquat: { k: [{ h: [114, 103], t: 3, f: [114, AY], a: ['s', 15, 6], ek: 1 }, { h: [89, 146], t: 32, f: [112, AY], a: ['s', 15, 6], ek: 1 }], ph: lift(4, 1, 1), under: s => gom([110, 183], [s.sh[0] - 6, s.sh[1] - 6]), fg: s => gom([118, 183], [s.sh[0] + 9, s.sh[1] - 3]) + grip(s.A.e) },
  hrdl: { ...ANIM.rdl, fg: s => gom(s.A.e, [120, 183]) + grip(s.A.e) },
  hbulg: { ...ANIM.bulgarian, fg: undefined, ph: lift(4, 1, 1), bg: () => pad(40, 150, 44, 8) + post(45, 96, 45, 150) + post(46, 158, 46, GY) + post(78, 158, 78, GY) },
  hplank: { k: [ANIM.pushup.k[0], ANIM.pushup.k[0]], ph: hold(), mat: 1 },
  hstairs: { ...ANIM.stairs, fn: w => ({ ...ANIM.stairs.fn(w), a: ['s', 16 + 13 * Math.sin(w * 12 * Math.PI), 44], ek: 1 }), bg: (s, p) => stepsBg(p) },
});
// LCA: goma, cadera y sóleo, saltar y frenar. La goma larga va de un poste a la corva; la corta, entre los pies
const anc = 212, lazo = (p, y) => gom([anc, y - 3], [p[0] - 5, p[1] - 4], [p[0] - 7, p[1]], [p[0] - 5, p[1] + 4], [anc, y + 3]), poste = () => post(anc, 60, anc, GY, 7);
Object.assign(ANIM, {
  ltke: { k: [{ h: [106, 108], t: 7, f: [110, AY], f2: [84, 177], fa2: 34, a: ['s', 12, 48] }, { h: [106, 102.2], t: 1, f: [110, AY], f2: [84, 177], fa2: 34, a: ['s', 8, 50] }], ph: [['Estira la rodilla', 0, 1, .9], ['Aprieta', 1, 1, 1], ['Afloja', 1, 0, 1.1]], bg: poste, under: s => lazo(s.G.j, 141) },
  lspan: { k: [{ h: [110, 103], t: 3, f: [114, AY], a: ['s', 34, 26], ek: 1 }, { h: [77, 137], t: 14, f: [114, AY], a: ['s', 50, 8], ek: 1 }], ph: lift(3, 2, 1, 'Siéntate atrás', 'Sube', 'Aguanta'), bg: poste, under: s => lazo(s.G.j, 141) },
  lover: { k: [{ h: [98, 104], t: 4, f: [100, AY], f2: [78, 176], fa2: 26, a: ['s', 16, 44] }, { h: [98, 103], t: 0, f: [100, AY], f2: [141, 134], fa2: -4, a: ['s', 14, 46] }, { h: [101, 105], t: 5, f: [100, AY], f2: [138, 176], fa2: -14, a: ['s', 18, 44] }], ph: [['Sube la rodilla', 0, 1, .8], ['Pasa por encima', 1, 2, .7], ['Vuelve', 2, 1, .8], ['', 1, 0, .7]], bg: poste, under: s => lazo(s.G.j, 141) },
  lfour: { k: [{ h: [98, 143], t: 80, f: [66, 173], fa: 62, a: [152, 181], ek: 1, hd: -14 }, { h: [112, 113], t: 105, f: [62, 173], fa: 52, a: [152, 181], ek: 1, hd: -34 }], ph: [['Estira las rodillas', 0, 1, 1], ['Aprieta', 1, 1, 1], ['Baja lento', 1, 0, 2]], mat: 1, under: s => gom([154, 180], [s.G.j[0] - 1, s.G.j[1] + 4]), fg: s => gom([150, 180], [s.G.j[0] - 7, s.G.j[1] - 5]) + grip([152, 181]) },
  lrevn: { k: [{ h: [104, 137], t: 0, f: [67, 178], fa: 172, a: ['s', 14, 30], ek: 1 }, { h: [80, 145], t: -36, f: [67, 178], fa: 172, a: ['s', 6, 30], ek: 1, hd: 14 }], ph: [['Échate atrás', 0, 1, 3], ['Aguanta', 1, 1, 1], ['Vuelve', 1, 0, 1.2], ['', 0, 0, .35]], mat: 1 },
  lwall: { k: [{ h: [107, 100], t: 13, f: [92, 172], fa: 38, a: [164, 66], ek: 1 }, { h: [97, 118], t: 13, f: [92, 172], fa: 42, a: [164, 78], ek: 1 }], ph: lift(3, 1, 1, 'Rodillas adelante', 'Estira', 'Aguanta'), bg: () => post(171, 14, 171, GY, 8) },
  lsit: { k: [{ h: [84, 142], t: 0, f: [120, AY], a: ['s', 14, 44] }, { h: [84, 139], t: 0, f: [120, 171], fa: 38, a: ['s', 14, 44] }], ph: [['Sube talones', 0, 1, .8], ['Aguanta', 1, 1, 1], ['Baja', 1, 0, 1.2]], bg: () => post(68, 20, 68, GY, 8) },
  lsol: { k: [{ h: [92, 118], t: 30, f: [112, AY], a: [164, 88], ek: 1 }, { h: [95, 109], t: 30, f: [113, 169], fa: 42, a: [164, 82], ek: 1 }], ph: [['Sube talones', 0, 1, .8], ['Aguanta', 1, 1, 1], ['Baja', 1, 0, 1.2]], bg: () => post(171, 14, 171, GY, 8) },
  ltib: { k: [{ h: [84, 106], t: -2, f: [109, AY], fa: 0, a: ['s', 6, 48] }, { h: [84, 106], t: -2, f: [109, AY], fa: -34, a: ['s', 6, 48] }], ph: [['Puntas arriba', 0, 1, .7], ['Aguanta', 1, 1, 1], ['Baja', 1, 0, 1]], bg: () => post(67, 20, 67, GY, 8) },
  lbri: { k: [ANIM.bridge1.k[1], { ...ANIM.bridge1.k[1], h: [113, 151.4] }], ph: hold('Cadera arriba'), mat: 1 },
  lhipf: { k: [{ h: [112, 102], t: 1, f2: [112, AY], th: 58, sh: 112, fa: 20, a: ['s', 10, 48] }, { h: [112, 102], t: -1, f2: [112, AY], th: 2, sh: 92, fa: 0, a: ['s', 10, 48] }], ph: [['Sube la rodilla', 0, 1, .8], ['Aguanta', 1, 1, 3.4], ['Baja', 1, 0, 1]], fg: s => gom([s.G.e[0] + 2, s.G.e[1] + 5], [s.G2.e[0] + 4, s.G2.e[1] + 3]) },
  llat: { v: 'f', k: [{ h: [92, 105], fL: [80, AY], fR: [106, AY], t: 3, A: [26, 36], Arel: 1, ek: -1 }, { h: [112, 110], fL: [82, AY], fR: [142, AY], t: 0, A: [26, 36], Arel: 1, ek: -1 }, { h: [130, 105], fL: [118, AY], fR: [144, AY], t: -3, A: [26, 36], Arel: 1, ek: -1 }], ph: [['Abre', 0, 1, .7], ['Junta lento', 1, 2, .9], ['Vuelve', 2, 1, .7], ['Junta lento', 1, 0, .9]], fg: s => gom([s.F[0][0] - 4, 168], [s.F[1][0] + 4, 168]) },
  lrot: { v: 'f', k: [{ h: [120, 126], A: [15, 128], ek: 1, kn: [[108, 141], [132, 141]], fL: [107, AY], fR: [133, AY] }, { h: [120, 126], A: [15, 128], ek: 1, kn: [[108, 141], [132, 141]], fL: [84, 171], fR: [156, 171] }], ph: [['Separa los pies', 0, 1, .9], ['Aguanta', 1, 1, 1], ['Vuelve', 1, 0, 1.1]], bg: () => pad(92, 134, 56, 9) + post(97, 143, 97, GY) + post(143, 143, 143, GY), fg: s => gom([s.F[0][0] - 3, s.F[0][1] - 8], [s.F[1][0] + 3, s.F[1][1] - 8]) },
  ldrop: { k: [{ h: [60, 84], t: 4, f: [62, 158], th2: 74, sh2: 172, ua: 70, la: 40 }, { h: [100, 88], t: 10, f: [112, 162], fa: 22, th2: 64, sh2: 168, ua: 20, la: -20 }, { ...crouch(130), h: [118, 126], th2: 62, sh2: 172, ua: 34, la: 4 }, { h: [128, 104], t: 4, f: [130, AY], th2: 74, sh2: 172 }], ph: [['Déjate caer', 0, 1, .4, 'i'], ['', 1, 2, .2, 'o'], ['Clava 2 s', 2, 2, 2], ['', 2, 3, .6], ['', 3, 3, .5]], bg: () => box(38, 163, 46) },
  lpogo: { k: [{ h: [118, 103], t: 3, f: [118, 177], fa: 10, ua: 70, la: 0 }, { h: [118, 88], t: 2, f: [116, 163], fa: 56, ua: 58, la: -14 }], ph: [['Rebota', 0, 1, .2, 'o'], ['', 1, 0, .2, 'i'], ['', 0, 0, .06]] },
  lstep: { v: 'f', k: [{ h: [136, 103], fL: [126, AY], fR: [146, AY], t: 0, A: [22, 60], Arel: 1, ek: 1 }, { h: [112, 109], fL: [84, 168], fR: [148, 178], t: 0, A: [26, 50], Arel: 1, ek: 1 }, { h: [88, 122], fL: [62, AY], fR: [152, 177], t: -3, A: [32, 40], Arel: 1, ek: 1 }], ph: [['Paso largo', 0, 1, .3, 'i'], ['Frena', 1, 2, .25, 'o'], ['Clava 2 s', 2, 2, 2], ['Vuelve', 2, 0, .8]], bg: () => post(220, 60, 220, GY, 7), under: s => gom([218, 104], [s.h[0] + 13, s.h[1] - 16]) },
  lshuf: { v: 'f', k: [{ h: [54, 112], fL: [34, AY], fR: [72, AY], t: 6, A: [30, 38], Arel: 1, ek: -1 }, { h: [94, 109], fL: [82, 172], fR: [112, 177], t: 4, A: [30, 38], Arel: 1, ek: -1 }, { h: [134, 109], fL: [122, 172], fR: [156, 177], t: 2, A: [30, 38], Arel: 1, ek: -1 }, { h: [164, 122], fL: [134, AY], fR: [192, AY], t: -5, A: [34, 38], Arel: 1, ek: -1 }], ph: [['Desplázate', 0, 1, .28, 'l'], ['Desplázate', 1, 2, .28, 'l'], ['Frena', 2, 3, .24, 'o'], ['Clava 2 s', 3, 3, 1.8], ['Vuelve', 3, 2, .3, 'l'], ['Vuelve', 2, 1, .3, 'l'], ['', 1, 0, .3, 'l'], ['', 0, 0, .3]] },
  lbrake: { k: [{ h: [70, 103], t: 2, f: [74, AY], f2: [66, AY], a: ['s', 14, 46] }, { h: [94, 104], t: 4, f: [118, 162], fa: -16, f2: [68, 172], fa2: 40, ua: 60, la: 10 }, { h: [106, 124], t: 12, f: [132, AY], f2: [66, 172], fa2: 44, ua: 40, la: 0 }], ph: [['Sal adelante', 0, 1, .32, 'i'], ['Frena', 1, 2, .24, 'o'], ['Clava 2 s', 2, 2, 2], ['Vuelve', 2, 0, .9]], bg: () => plate([214, 170], 14), under: s => gom([208, 168], [s.h[0] + 9, s.h[1] - 6]) },
  lems: { k: [{ h: [92, 126], t: -8, th: 6, sh: 72, a: [82, 138], ek: 1 }, { h: [92, 126], t: -8, th: 5, sh: 66, a: [82, 138], ek: 1 }], ph: [['Aprieta con la corriente', 0, 1, .6], ['Aprieta', 1, 1, 3], ['Descansa', 1, 0, .8], ['Descansa', 0, 0, 3]], bg: () => pad(76, 137, 54, 10) + seg([80, 134], [68, 82], 9, 'pads') + post(92, 147, 92, GY) + post(76, GY, 128, GY), fg: s => [[.42, 8.4], [.88, 6.4]].map(([k, o]) => { const p = at(s.h, s.G.j, k, o, -1), g = Math.atan2(s.G.j[1] - s.h[1], s.G.j[0] - s.h[0]) * 180 / Math.PI; return `<rect x="-6.500" y="-2.200" width="13" height="4.400" rx="2" class="emsp" transform="translate(${P(p)}) rotate(${n1(g)})"/>`; }).join('') },
});
// Qué músculo trabaja en cada fase, en el orden de ph. «~» = ayuda o frena; sin nada = hace la fuerza
// De los vídeos guardados en el compendio: gomas en el suelo y máquinas que faltaban
const matTop = `<rect x="74" y="0" width="92" height="192" rx="9" class="f matt"/><text x="234" y="190" class="vtop" text-anchor="end">Desde arriba</text>`; // esterilla vista desde arriba
const gomc = gom, sitB = { h: [92, 171], t: -34, a: [51, 178.5], ek: -1 }, elb = { h: [108, 170], t: -62, ua: 96, la: 3 }, sup = { h: [112, 173], t: -90, hd: 4 };
Object.assign(ANIM, {
  bext: { k: [{ ...sitB, th: -56, sh: 66, f2: [132, AY], fa2: 0 }, { ...sitB, th: -30, sh: -12, f2: [132, AY], fa2: 0 }], ph: pull(1, 1, 2, 'Estira', 'Vuelve', 'Aprieta'), mat: 1, fg: s => gomc(at(s.G2.j, s.G2.e, .12, 0, 1), s.G.e) },
  badd: { v: 'f', noGround: 1, k: [{ h: [120, 96], ar: 1, A: [42, 88], ek: 1, fL: [110, 172], fR: [166, 161] }, { h: [120, 96], ar: 1, A: [42, 88], ek: 1, fL: [110, 172], fR: [131, 172] }], ph: pull(1, 1, 2, 'Cierra la pierna', 'Abre despacio', 'Aprieta'), bg: () => matTop, fg: s => gomc([(128.6 * .5 + s.F[1][0] * .5) + 2, 124], s.hands[1]) + grip(s.hands[1]) },
  babre: { v: 'f', k: [{ h: [120, 160], lf: 1, kn: [[108, 138], [133, 136]], fL: [104, AY], fR: [136, AY], wa: [[[94, 133], [80, 158]], [[146, 133], [160, 158]]] }, { h: [120, 160], lf: 1, kn: [[108, 138], [168, 158]], fL: [104, AY], fR: [140, AY], wa: [[[94, 133], [80, 158]], [[146, 133], [160, 158]]] }], ph: pull(1, 1, 2, 'Abre la rodilla', 'Vuelve', 'Aguanta'), mat: 1, fg: (s, p) => gomc([p.kn[1][0], p.kn[1][1] + 3], [s.F[0][0] + 2, s.F[0][1] - 4]) },
  bbici: { k: [{ ...elb, th: -20, sh: -8, th2: -84, sh2: 14 }, { ...elb, th: -84, sh: 14, th2: -20, sh2: -8 }], ph: [['Estira una, encoge la otra', 0, 1, 1], ['Aprieta', 1, 1, .5], ['Cambia', 1, 0, 1], ['Aprieta', 0, 0, .5]], mat: 1, fg: s => gomc([s.G.e[0] + 3, s.G.e[1] - 2], [s.G2.e[0] + 3, s.G2.e[1] - 2]) },
  bpuente: { k: [{ h: [114, 172], t: -92, hd: 4, f: [150, AY], a: [112, 181], ek: -1 }, { h: [113, 150], t: -118, hd: 28, f: [150, AY], a: [112, 181], ek: -1 }], ph: pull(1, 1, 2, 'Sube', 'Baja', 'Aprieta'), mat: 1, fg: s => gomc([s.h[0] + 4, s.h[1] - 9], [s.A.e[0] + 2, s.A.e[1]]) + grip(s.A.e) },
  bmarcha: { k: [{ ...elb, th: -48, sh: -6, th2: -92, sh2: -2 }, { ...elb, th: -92, sh: -2, th2: -48, sh2: -6 }], ph: [['Una rodilla al pecho', 0, 1, .9], ['', 1, 1, .25], ['Cambia', 1, 0, .9], ['', 0, 0, .25]], mat: 1, fg: s => gomc(at(s.h, s.G.j, .78, 0, 1), at(s.h, s.G2.j, .78, 0, 1)) },
  gtri: { k: [{ h: [96, 171], t: 90, hd: -12, f: [20, 177], fa: 70, ua: -6, la: 214 }, { h: [96, 171], t: 90, hd: -12, f: [20, 177], fa: 70, ua: -4, la: 352 }], ph: pull(1, 1, 3, 'Estira', 'Vuelve', 'Aprieta'), mat: 1, fg: s => gom([24, 173], s.A.e) + grip(s.A.e) },
  gcurl: { k: [{ ...sup, f: [188, 176], fa: -84, ua: 4, la: 2 }, { ...sup, f: [188, 176], fa: -84, ua: 2, la: -122 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Aprieta'), mat: 1, fg: s => gom([191, 168], s.A.e) + grip(s.A.e) },
  gfly: { v: 'f', noGround: 1, k: [{ h: [120, 98], wa: [[[76, 53], [51, 55]], [[164, 53], [189, 55]]], fL: [106, 168], fR: [134, 168] }, { h: [120, 98], wa: [[[101, 62], [115, 66]], [[139, 62], [125, 66]]], fL: [106, 168], fR: [134, 168] }], ph: pull(1, 1, 3, 'Junta arriba', 'Abre', 'Aprieta'), bg: () => matTop, fg: s => s.hands.map((p, i) => gom([s.sh[0] + (i ? 18 : -18), s.sh[1] + 12], p) + grip(p)).join('') },
  gohp: { v: 'f', noGround: 1, k: [{ h: [120, 106], A: [33, 46], ek: 1, fL: [108, 183], fR: [132, 183] }, { h: [120, 106], A: [19, 8], ek: 1, fL: [108, 183], fR: [132, 183] }], ph: pull(1, 0, 3, 'Empuja hacia arriba', 'Vuelve'), bg: () => matTop, fg: s => gom([s.F[0][0] - 2, s.F[0][1] + 4], ...s.hands, [s.F[1][0] + 2, s.F[1][1] + 4]) + s.hands.map(grip).join('') },
  gabs: { k: [{ h: [104, 171], t: -72, th: -26, sh: -14, a: ['s', 44, -10], ek: 1, hd: 8 }, { h: [104, 171], t: -40, th: -44, sh: -26, a: ['s', 48, 10], ek: 1, hd: 10 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Aguanta'), mat: 1, fg: s => gom([s.G.e[0] + 2, s.G.e[1] + 2], at(s.sh, s.h, .3, 10, 1)) },
  gpress: { k: [{ ...sup, h: [98, 173], th: -112, sh: 26, a: [92, 156], ek: 1 }, { ...sup, h: [98, 173], th: -50, sh: -48, a: [92, 156], ek: 1 }], ph: pull(1, 1, 3, 'Empuja', 'Vuelve', 'Arriba'), mat: 1, fg: s => gom(polar(s.G.e, 7, Math.atan2(s.G.e[1] - s.G.j[1], s.G.e[0] - s.G.j[0]) * 180 / Math.PI), s.A.e) + grip(s.A.e) },
  chestpress: { k: [{ h: [92, 128], t: -6, f: [124, AY], a: ['s', 15, 19], ek: 1 }, { h: [92, 128], t: -6, f: [124, AY], a: ['s', 50, 8], ek: 1 }], ph: pull(1, 1, 3, 'Empuja', 'Vuelve', 'Aprieta'), bg: () => pad(76, 139, 54, 10) + seg([80, 134], [72, 70], 9, 'pads') + post(98, 149, 98, GY) + post(78, GY, 214, GY) + post(206, 26, 206, GY, 6), under: s => seg([206, 40], [s.A.e[0] + 16, s.A.e[1] + 2], 5, 'frame') + seg([s.A.e[0] + 16, s.A.e[1] + 2], s.A.e, 5, 'steels'), fg: s => seg([s.A.e[0], s.A.e[1] - 8], [s.A.e[0], s.A.e[1] + 8], 5, 'steels') },
  hacksq: { k: [{ h: [92, 92], t: -30, f: [138, 155], fa: -30, a: ['s', 13, 20], ek: 1 }, { h: [113, 128.4], t: -30, f: [138, 155], fa: -30, a: ['s', 13, 20], ek: 1 }], ph: lift(3, 1, 1, 'Baja', 'Empuja'), bg: () => post(34, 22, 124, 178, 6) + post(34, 22, 34, GY) + post(34, GY, 176, GY) + post(160, 152, 168, GY) + seg([130, 169], [174, 143.600], 7, 'irons'), under: s => seg(at(s.sh, s.h, -.02, 15, 1), at(s.sh, s.h, 1.06, 15, 1), 8, 'pads') + plate(at(s.sh, s.h, .1, 27, 1), 13), fg: s => seg(at(s.sh, s.h, -.12, 13, 1), at(s.sh, s.h, -.15, -5, 1), 7, 'pads') },
  kneeraise: { k: [{ h: [114, 112], t: 2, th: 88, sh: 96, a: [116, 10], ek: -1 }, { h: [114, 112], t: -8, th: -14, sh: 84, a: [116, 10], ek: -1 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Arriba'), noGround: 1, bg: () => post(176, 10, 176, 196) + post(112, 9, 176, 9, 6), fg: () => dot([116, 9], 4, 'steel') },
});
const MU = {
  ltke: 'quad|quad|quad~', lspan: 'quad~ glute~|quad glute~|quad glute', lover: 'quad glute~|quad glute~|quad glute~|quad~', lfour: 'quad core~|quad core~|quad~ core~', lrevn: 'quad~ core~|quad core~|quad core~|', lwall: 'quad~ calf~|quad calf~|quad calf~', lsit: 'quad calf|quad calf|quad calf~',
  lsol: 'calf quad~|calf quad~|calf~ quad~', ltib: 'tib|tib|tib~', lbri: 'glute ham|glute ham', lhipf: 'quad core~|quad core~|quad~', llat: 'glute quad~|glute~|glute quad~|glute~', lrot: 'glute|glute|glute~',
  ldrop: '||quad glute calf~|quad~|', lpogo: 'calf|calf~|calf', lstep: 'glute calf||glute quad|', lshuf: 'glute calf~|glute calf~|quad glute|quad glute|glute~|glute~||', lbrake: 'calf~||quad glute|', lems: 'quad|quad||',
  bext: 'quad|quad|quad~', badd: 'add|add|add~', babre: 'glute|glute|glute~', bbici: 'glute ham~ core~|glute ham~ core~|glute ham~ core~|glute ham~ core~', bpuente: 'glute ham~|glute ham~|glute~ ham~', bmarcha: 'core quad~|core quad~|core quad~|core quad~', gtri: 'tri|tri|tri~', gcurl: 'bi fore~|bi|bi~', gfly: 'chest|chest|chest~', gohp: 'delt tri|delt~', gabs: 'core|core|core~', gpress: 'quad glute~|quad|quad~', chestpress: 'chest tri|chest|chest~', hacksq: 'quad~ glute~|quad glute~|quad glute', kneeraise: 'core|core|core~',
  hrow: 'back bi|back|back~ bi~', hpulld: 'back bi~|back|back~', hpress: 'chest tri~|chest|chest~', hohp: 'delt tri|delt~', hlat: 'delt|delt|delt~', hapart: 'back delt|back delt|delt~', hcurl: 'bi fore~|bi|bi~', hham: 'bi fore|bi|bi~ fore~', htri: 'tri|tri|tri~', hsquat: 'quad~ glute~|quad glute~|quad glute', hrdl: 'ham~ back~|ham back~|glute ham', hbulg: 'quad~|quad glute~|quad glute', hplank: 'core delt~|core delt~', hstairs: 'quad glute calf~ ham~',
  squat: 'quad~ glute~|quad glute~|quad glute', goblet: 'quad~ glute~|quad glute~ core~|quad glute', bwsquat: 'quad~ glute~|quad glute', legpress1: 'quad~|quad glute~|quad glute', legpress2: 'quad~|quad glute~|quad glute',
  legext: 'quad|quad|quad~', legcurl: 'ham calf~|ham|ham~', calf1: 'calf|calf|calf~', calfpress: 'calf|calf|calf~', sideplank: 'core glute~|core glute~', copen: 'add core~|add core|add~ core~',
  bench: 'chest~|chest|chest tri delt~', dbbench: 'chest~|chest|chest tri delt~', pushup: 'chest~ core~|chest tri core~', incline: 'chest~ delt~|chest delt~|chest delt tri', cablefly: 'chest|chest|chest~', hfly: 'chest|chest|chest~', ohp: 'delt tri|delt~',
  csrow: 'back bi|back|back~ bi~', dbrow: 'back bi|back|back~ bi~', cablerow: 'back bi|back|back~ bi~', pulldown: 'back bi|back|back~ bi~', pullup: 'back bi|back bi~|back~ bi~',
  dbpress: 'delt tri|delt~', latraise: 'delt|delt|delt~', ezcurl: 'bi fore~|bi|bi~', hammer: 'bi fore|bi|bi~ fore~', inclcurl: 'bi fore~|bi|bi~', ohtri: 'tri|tri|tri~', pushdown: 'tri|tri|tri~', skull: 'tri~|tri', facepull: 'delt back~|back delt|delt~',
  rdl: 'ham~ back~|ham back~|glute ham', bulgarian: 'quad~|quad glute~|quad glute', stepup: 'quad glute|glute|quad~', hipthrust: 'glute ham~|glute|glute~', bridge1: 'glute ham~|glute|glute~', slidecurl: 'ham~ glute~|ham glute~', nordic: 'ham|ham~ chest~', chair1: 'quad glute|glute~|quad~|quad~', stepdown: 'quad glute~|quad glute~|quad glute|', stairs: 'quad glute calf~ ham~', backwalk: 'quad calf~ glute~', wallsit: 'quad glute~|quad glute~',
  pallof: 'core delt~|core|core~', bal1: 'calf quad~ glute~|calf quad~ glute~', mobhip: 'quad2~|quad2|', mobankle: 'calf~|calf|',
  stgem: 'calf~|calf|calf~', stsol: 'calf~|calf|calf~', stham: 'ham~|ham|ham~', stquad: 'quad~|quad|quad~', stglu: 'glute~|glute|glute~', stpec: 'chest~|chest|chest~', stlat: 'back~|back|back~',
  landing: '||quad glute|quad~|', vertical: 'quad~ glute~|quad glute calf||quad~ calf~|quad glute|quad~', broad: 'quad~ glute~|quad glute calf|||quad~ glute~|quad glute|quad~|', hop1: 'quad~ glute~|quad glute calf||quad glute|quad~|', triple: 'quad glute calf|quad~ calf~|quad glute calf|quad~ calf~|quad glute calf|quad~ calf~|quad glute',
  lathop: 'quad glute calf||glute quad|quad glute calf||glute quad', latquick: 'calf quad|calf quad~|calf quad|calf quad~', dropjump: '|calf quad|calf quad glute|||quad glute', turnjump: 'quad glute calf||quad glute', jumpgo: 'quad calf||glute quad|glute ham calf~|glute ham calf~|',
};
const lv = t => { const o = {}; for (const w of (t || '').split(' ')) if (w) o[w.replace('~', '')] = w.endsWith('~') ? .3 : 1; return o; };
for (const id in ANIM) { const a = ANIM[id], ls = (MU[id] || '').split('|'); a.mu = a.ph.map((_, i) => lv(ls[i])); const all = {}; if (id === 'bike') Object.assign(all, { quad: 1, glute: .3, ham: .3, calf: .3 }); for (const o of a.mu) for (const k in o) all[k] = Math.max(all[k] || 0, o[k]); a.all = all; a.st = /^(st(gem|sol|ham|quad|glu|pec|lat)|mobhip|mobankle)$/.test(id); a.m = Object.keys(all).sort((x, y) => all[y] - all[x]); }
const animDur = a => a.ph.reduce((s, x) => s + x[3], 0);
function frameAt(a, t) {
  if (a.fn && !a.bikeLike) return { pose: a.fn(t / animDur(a)), phase: a.ph[0], left: 0, mus: a.mu[0], now: a.mu[0] };
  if (a.fn) { const u = t / animDur(a), w = ((u * a.turns * 360 + 90) % 360 + 360) % 360, dn = Math.max(0, Math.sin(rad(w))), up = Math.max(0, -Math.sin(rad(w))); return { pose: a.fn(u), phase: a.ph[0], left: 0, mus: { quad: dn, glute: dn * .5, ham: up * .5, calf: up * .4 } }; }
  let acc = 0;
  for (let i = 0; i < a.ph.length; i++) { const x = a.ph[i]; if (t < acc + x[3]) { const el = t - acc, k = el / x[3], q = Math.min(1, el / Math.min(.22, x[3])), A0 = a.mu[(i + a.ph.length - 1) % a.ph.length], A1 = a.mu[i], mus = {}; for (const n of new Set([...Object.keys(A0), ...Object.keys(A1)])) mus[n] = (A0[n] || 0) * (1 - q) + (A1[n] || 0) * q;
    return { pose: mixPose(a.k[x[1]], a.k[x[2]], x[1] === x[2] ? 0 : ease(k, x[4])), phase: x, left: x[3] - el, mus, now: A1 }; } acc += x[3]; }
  const x = a.ph[a.ph.length - 1]; return { pose: a.k[x[2]] || a.k[0], phase: x, left: 0, mus: a.mu[a.ph.length - 1], now: a.mu[a.ph.length - 1] };
}
// still = miniatura: todos los músculos del ejercicio a la vez
function figure(id, t = 0, still = false) {
  const a = ANIM[id] || ANIM.squat, { pose, mus } = frameAt(a, t); if (a.bk) pose.bk = 1; if (a.sep) pose.sep = 1; const V = still ? a.all : mus, d = a.v === 'f' ? drawFront(pose, V) : drawSide(pose, V), fg = a.fg ? a.fg(d.s, pose) : '';
  return (a.noGround ? '' : `<path d="M8 ${GY + 1.500}H232" class="ground"/>`) + (a.mat ? `<rect x="36" y="${GY - 1}" width="184" height="5" rx="2.5" class="matt"/>` : '') + (a.bg ? a.bg(d.s, pose) : '') + (a.under ? a.under(d.s, pose) : '') + d.o + (id === 'hipthrust' ? fg + d.arm : d.arm + fg);
}
const figureSvg = (id, t = 0, cls = '') => `<svg viewBox="0 -18 240 214" class="fig ${cls}" aria-hidden="true">${figure(id, t, true)}</svg>`;

// Reproductor: un solo bucle para todas las figuras en pantalla
const PLAYERS = new Set();
let rafOn = false, lastT = 0;
function playFig(svg, id, o = {}) {
  const pl = { svg, id, t: o.t || 0, speed: o.speed || 1, playing: o.playing !== false, on: o.on, reps: 0 };
  PLAYERS.add(pl); if (!rafOn) { rafOn = true; lastT = performance.now(); requestAnimationFrame(tick); }
  draw(pl); return pl;
}
function draw(pl) { pl.svg.innerHTML = figure(pl.id, pl.t); if (pl.on) { const f = frameAt(ANIM[pl.id], pl.t); pl.on(pl, f.phase, f.left, f.now || f.mus); } }
function tick(now) {
  const dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
  for (const pl of PLAYERS) { if (!pl.svg.isConnected) { PLAYERS.delete(pl); continue; } if (!pl.playing) continue;
    const D = animDur(ANIM[pl.id]); pl.t += dt * pl.speed; if (pl.t >= D) { pl.t %= D; pl.reps++; } draw(pl); }
  if (PLAYERS.size) requestAnimationFrame(tick); else rafOn = false;
}
