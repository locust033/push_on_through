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
function mixPose(p, q, k) { const o = {}; for (const key of new Set([...Object.keys(p), ...Object.keys(q)])) { const d = DEF0[key]; const a = key in p ? p[key] : d, b = key in q ? q[key] : d; o[key] = a === undefined ? b : b === undefined ? a : mix(a, b, k); } return o; }
const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const n1 = v => Math.round(v * 10) / 10;
const P = p => n1(p[0]) + ' ' + n1(p[1]);
const seg = (a, b, w, c, extra = '') => `<path d="M${P(a)}L${P(b)}" stroke-width="${w}" class="${c}" ${extra}/>`;
const limb = (a, j, e, w1, w2, c) => `<path d="M${P(a)}L${P(j)}" stroke-width="${w1}" class="${c}"/><path d="M${P(j)}L${P(e)}" stroke-width="${w2}" class="${c}"/>`;
// Músculo: franja paralela al hueso
function muscle(a, b, off, side, from, to, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d * side * off, ny = dx / d * side * off;
  const p = k => [a[0] + dx * k + nx, a[1] + dy * k + ny];
  return seg(p(from), p(to), w, 'mus');
}
const dot = (p, r, c) => `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${r}" class="${c}"/>`;

function solveSide(p) {
  const h = p.h, sh = [h[0] + L.torso * Math.sin(rad(p.t)), h[1] - L.torso * Math.cos(rad(p.t))];
  const ht = p.t + (p.hd || 0), head = [sh[0] + 19 * Math.sin(rad(ht)), sh[1] - 19 * Math.cos(rad(ht))];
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
  return { h, sh, head, ht, A, A2, G, G2 };
}
function drawSide(p, mus) {
  const s = solveSide(p), kk = p.kk == null ? -1 : p.kk, ek = p.ek == null ? 1 : p.ek; const M = m => mus.includes(m);
  const footAng = (g, th, sh, fa) => fa != null ? fa : sh != null ? sh - 90 : 0;
  const foot = (g, ang, c) => { const heel = polar(g.e, 4, ang + 125), toe = polar(polar(g.e, 5, ang + 90), L.foot - 2, ang); return seg(heel, toe, 8, c); };
  let o = '';
  // lado lejano
  o += limb(s.h, s.G2.j, s.G2.e, 14, 11, 'far') + foot(s.G2, footAng(s.G2, p.th2, p.sh2 != null ? p.sh2 : (p.f2 ? null : p.sh), p.fa2 != null ? p.fa2 : (p.f2 || p.th2 != null) ? null : p.fa), 'far');
  o += limb(s.sh, s.A2.j, s.A2.e, 9, 8, 'far');
  // cabeza y coleta
  const back = polar(s.head, 9, s.ht - 90 + 235), tip = polar(back, 15, s.ht - 90 + 215 + (p.pony || 0));
  o += `<path d="M${P(back)}Q${P(polar(back, 9, s.ht - 90 + 262))} ${P(tip)}" stroke-width="6" class="hair"/>` + seg(s.sh, s.head, 8, 'body') + dot(s.head, 11, 'bodyf') + `<path d="M${P(polar(s.head, 10, s.ht - 90 - 25))}A11 11 0 0 0 ${P(polar(s.head, 10, s.ht - 90 - 165))}" stroke-width="4" class="hair"/>`;
  // tronco
  const up = [s.sh[0] + (s.h[0] - s.sh[0]) * .12, s.sh[1] + (s.h[1] - s.sh[1]) * .12];
  o += seg(up, s.h, 19, 'top');
  if (M('chest')) o += muscle(s.sh, s.h, 6, -1, .14, .4, 9);
  if (M('back')) o += muscle(s.sh, s.h, 6, 1, .1, .58, 8);
  if (M('core')) o += muscle(s.sh, s.h, 6, -1, .5, .92, 7);
  // pierna cercana
  o += limb(s.h, s.G.j, s.G.e, 16, 12, 'body') + foot(s.G, footAng(s.G, p.th, p.sh, p.fa), 'shoe');
  o += seg(s.h, [s.h[0] + (s.G.j[0] - s.h[0]) * .42, s.h[1] + (s.G.j[1] - s.h[1]) * .42], 18, 'short');
  if (M('quad')) o += muscle(s.h, s.G.j, 4.5, kk, .3, .88, 7);
  if (M('ham')) o += muscle(s.h, s.G.j, 4.5, -kk, .3, .9, 7);
  if (M('add')) o += muscle(s.h, s.G.j, 0, 1, .2, .85, 7);
  if (M('glute')) { const b = muscle(s.h, s.G.j, 7, -kk, -.06, .16, 11); o += b; }
  if (M('calf')) o += muscle(s.G.j, s.G.e, 3.5, -kk, .12, .52, 7);
  // brazo cercano
  const arm = limb(s.sh, s.A.j, s.A.e, 10, 8.5, 'body') + dot(s.A.e, 5, 'bodyf');
  let am = '';
  if (M('delt')) am += dot([s.sh[0] + (s.A.j[0] - s.sh[0]) * .1, s.sh[1] + (s.A.j[1] - s.sh[1]) * .1], 6.5, 'musf');
  if (M('bi')) am += muscle(s.sh, s.A.j, 2.6, -ek, .3, .85, 5.5);
  if (M('tri')) am += muscle(s.sh, s.A.j, 2.6, ek, .22, .85, 5.5);
  return { s, o, arm: arm + am };
}
// Vista de frente: brazos y piernas simétricos salvo que se den fL / fR
function drawFront(p, mus) {
  const M = m => mus.includes(m), cx = p.h[0], hy = p.h[1], sx = p.sx == null ? 1 : p.sx, sw = 17 * sx, hw = 9 * sx, tl = p.t || 0;
  const top = [cx + 48 * Math.sin(rad(tl)), hy - 48 * Math.cos(rad(tl))];
  const S = [[top[0] - sw, top[1]], [top[0] + sw, top[1]]], H = [[cx - hw, hy], [cx + hw, hy]], head = [top[0] + (p.hx || 0), top[1] - 20];
  const hands = [], els = [];
  for (const i of [0, 1]) { const m = i ? 1 : -1;
    if (p.ua != null) { const j = polar(S[i], L.ua, i ? p.ua : 180 - p.ua); els[i] = j; hands[i] = polar(j, L.la, i ? p.la : 180 - p.la); }
    else { const r = ik(S[i], [top[0] + m * p.A[0], p.A[1] > 0 && p.Arel ? top[1] + p.A[1] : p.A[1]], L.ua, L.la, (p.ek == null ? 1 : p.ek) * m); els[i] = r.j; hands[i] = r.e; } }
  const F = [p.fL || [cx - 13, AY], p.fR || [cx + 13, AY]], K = [];
  for (const i of [0, 1]) { const r = ik(H[i], F[i], L.th, L.sh, i ? -1 : 1); K[i] = r.j; F[i] = r.e; }
  let o = '', arm = '';
  o += `<path d="M${P([head[0] - 3, head[1]])}Q${P([head[0] - 16, head[1] + 4])} ${P([head[0] - 13 - (p.hx || 0), head[1] + 19])}" stroke-width="6" class="hair"/>`;
  o += seg(top, head, 8, 'body') + dot(head, 11, 'bodyf') + `<path d="M${P([head[0] - 10, head[1] - 2])}A11 11 0 0 1 ${P([head[0] + 10, head[1] - 2])}" stroke-width="4" class="hair"/>`;
  for (const i of [0, 1]) { o += limb(H[i], K[i], F[i], 15, 11, 'body') + seg([F[i][0], F[i][1] + 3], [F[i][0] + (i ? 4 : -4), F[i][1] + 5], 8, 'shoe');
    o += seg(H[i], [H[i][0] + (K[i][0] - H[i][0]) * .42, H[i][1] + (K[i][1] - H[i][1]) * .42], 17, 'short');
    if (M('quad')) o += muscle(H[i], K[i], 0, 1, .4, .86, 8); if (M('calf')) o += muscle(K[i], F[i], 0, 1, .15, .5, 7); if (M('add')) o += muscle(H[i], K[i], 3, i ? 1 : -1, .2, .7, 6); }
  o += `<path d="M${P(S[0])}L${P(S[1])}L${P([H[1][0], H[1][1] - 2])}L${P([H[0][0], H[0][1] - 2])}Z" stroke-width="9" class="top topf"/>`;
  const mid = k => [top[0] + (cx - top[0]) * k, top[1] + (hy - top[1]) * k];
  if (M('back')) for (const m of [-1, 1]) o += seg([mid(.12)[0] + m * 14 * sx, mid(.12)[1]], [mid(.6)[0] + m * 7 * sx, mid(.6)[1]], 9, 'mus');
  if (M('chest')) for (const m of [-1, 1]) o += seg([mid(.16)[0] + m * 5 * sx, mid(.16)[1]], [mid(.16)[0] + m * 12 * sx, mid(.13)[1]], 9, 'mus');
  if (M('core')) o += seg([mid(.45)[0], mid(.45)[1]], [mid(.9)[0], mid(.9)[1]], 10, 'mus');
  if (M('glute')) for (const m of [-1, 1]) o += dot([cx + m * 7 * sx, hy], 7, 'musf');
  for (const i of [0, 1]) { arm += limb(S[i], els[i], hands[i], 10, 8.5, 'body') + dot(hands[i], 5, 'bodyf');
    if (M('delt')) arm += dot(S[i], 7, 'musf'); if (M('bi')) arm += muscle(S[i], els[i], 0, 1, .3, .85, 5.5); if (M('tri')) arm += muscle(S[i], els[i], 2.5, i ? 1 : -1, .25, .85, 5); }
  return { s: { h: p.h, sh: top, hands, F, A: { e: hands[1] }, G: { e: F[1] } }, o, arm };
}

// ----- Material -----
const plate = (p, r = 17) => `<g>${dot(p, r, 'iron')}${dot(p, r * .62, 'iron2')}${dot(p, 3, 'steel')}</g>`;
const dbl = (p, ang = 0) => { const a = polar(p, 8, ang), b = polar(p, -8, ang); return seg(a, b, 4, 'steels') + seg(polar(a, 4.5, ang + 90), polar(a, -4.5, ang + 90), 7, 'irons') + seg(polar(b, 4.5, ang + 90), polar(b, -4.5, ang + 90), 7, 'irons'); };
const pad = (x, y, w, h, r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="pad"/>`;
const post = (x1, y1, x2, y2, w = 5) => seg([x1, y1], [x2, y2], w, 'frame');
const box = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="${GY - y}" rx="3" class="box"/>`;
const cable = (a, b) => seg(a, b, 1.8, 'cable') + dot(a, 5, 'steel');
const benchFlat = pad(58, 143, 104, 9) + post(74, 152, 74, GY) + post(146, 152, 146, GY);

// ----- Ejercicios: v (vista), k (posturas), ph (fases: texto, de, a, segundos), bg / fg (material) -----
const stand = { h: [116, 102], t: 0, f: [116, AY] };
const FV = { h: [120, 102], A: [22, 100] };
const crouch = (x, extra = {}) => ({ h: [x - 14, 138], t: 34, f: [x, AY], a: ['s', -26, 30], ek: 1, ...extra });
const lift = (down = 3, hold = 1, up = 1, a = 'Baja', b = 'Sube', c = 'Pausa') => [[a, 0, 1, down], ...(hold ? [[c, 1, 1, hold]] : []), [b, 1, 0, up], ['', 0, 0, .35]];
const pull = (up = 1, hold = 1, down = 3, a = 'Tira', b = 'Vuelve', c = 'Aprieta') => [[a, 0, 1, up], ...(hold ? [[c, 1, 1, hold]] : []), [b, 1, 0, down], ['', 0, 0, .35]];
const hold = (txt = 'Aguanta') => [[txt, 0, 1, 1.6], [txt, 1, 0, 1.6]];
const lying = { h: [140, 134], t: -90, f: [172, AY], kk: -1 };
const ANIM = {
  squat: { m: ['quad', 'glute'], k: [{ h: [114, 103], t: 5, f: [114, AY], a: ['s', 6, 6], ek: 1 }, { h: [88, 145], t: 38, f: [112, AY], a: ['s', 6, 6], ek: 1 }], ph: lift(3, 1, 1), fg: s => plate([s.sh[0] - 5, s.sh[1] + 1]) },
  goblet: { m: ['quad', 'glute'], k: [{ h: [114, 103], t: 3, f: [114, AY], a: ['s', 17, 20], ek: 1 }, { h: [90, 147], t: 26, f: [112, AY], a: ['s', 17, 20], ek: 1 }], ph: lift(3, 1, 1), fg: s => dbl(s.A.e, 90) },
  bwsquat: { m: ['quad', 'glute'], k: [{ h: [114, 103], t: 3, f: [114, AY], a: ['s', 30, 20] }, { h: [89, 146], t: 32, f: [112, AY], a: ['s', 48, 6] }], ph: lift(2, 0, 1) },
  legpress1: { m: ['quad', 'glute'], k: [{ h: [84, 152], t: -52, f: [137, 100], fa: 225, f2: [122, AY], a: [90, 160], ek: -1 }, { h: [84, 152], t: -52, f: [112, 125], fa: 225, f2: [122, AY], a: [90, 160], ek: -1 }], ph: lift(3, 1, 1, 'Baja', 'Empuja'),
    bg: () => seg([80, 163], [34, 127], 9, 'pads') + post(64, 152, 60, GY) + pad(70, 162, 34, 8) + post(150, GY, 206, 62) + post(96, GY, 150, GY), fg: s => { const e = polar(s.G.e, 9, -45); return seg(polar(e, 24, 225), polar(e, 20, 45), 7, 'irons') + plate(polar(e, 22, -45), 13); } },
  legpress2: { m: ['quad', 'glute'], k: [{ h: [84, 152], t: -52, f: [137, 100], fa: 225, a: [90, 160], ek: -1 }, { h: [84, 152], t: -52, f: [112, 125], fa: 225, a: [90, 160], ek: -1 }], ph: lift(3, 1, 1, 'Baja', 'Empuja'),
    bg: () => ANIM.legpress1.bg(), fg: s => ANIM.legpress1.fg(s) },
  legext: { m: ['quad'], k: [{ h: [92, 126], t: -10, th: 4, sh: 100, th2: 4, sh2: 98, a: [98, 140], ek: 1 }, { h: [92, 126], t: -10, th: 2, sh: 6, th2: 4, sh2: 98, a: [98, 140], ek: 1 }], ph: pull(1, 1, 3, 'Extiende', 'Baja', 'Aprieta'),
    bg: () => pad(76, 137, 54, 10) + seg([80, 134], [68, 82], 9, 'pads') + post(92, 147, 92, GY) + post(76, GY, 128, GY), fg: s => seg(s.G.j, s.G.e, 3, 'frame') + dot(polar(s.G.e, 9, Math.atan2(s.G.e[1] - s.G.j[1], s.G.e[0] - s.G.j[0]) * 180 / Math.PI - 90), 6, 'padf') },
  legcurl: { m: ['ham'], k: [{ h: [92, 122], t: -14, th: 4, sh: 8, a: [104, 134], ek: 1 }, { h: [92, 122], t: -14, th: 4, sh: 108, a: [104, 134], ek: 1 }], ph: pull(1, 1, 3, 'Flexiona', 'Vuelve', 'Aprieta'),
    bg: () => pad(76, 133, 52, 10) + seg([80, 130], [64, 80], 9, 'pads') + post(92, 143, 92, GY) + post(76, GY, 128, GY), fg: s => dot([s.G.j[0] - 4, s.G.j[1] - 13], 6, 'padf') + dot(polar(s.G.e, 11, Math.atan2(s.G.e[1] - s.G.j[1], s.G.e[0] - s.G.j[0]) * 180 / Math.PI + 90), 6, 'padf') },
  calf1: { m: ['calf'], k: [{ h: [114, 90], t: 2, f: [115, 167], fa: -22, th2: 78, sh2: 165, a: [148, 66], ek: 1 }, { h: [120, 72], t: 2, f: [121, 149], fa: 42, th2: 78, sh2: 165, a: [148, 66], ek: 1 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Arriba'), bg: () => box(118, 166, 44) + post(150, 40, 150, 166) },
  calfpress: { m: ['calf'], k: [{ h: [84, 152], t: -52, f: [134, 100], fa: 205, a: [90, 160], ek: -1 }, { h: [84, 152], t: -52, f: [138, 97], fa: 250, a: [90, 160], ek: -1 }], ph: pull(1, 1, 3, 'Empuja', 'Vuelve', 'Arriba'), bg: () => ANIM.legpress1.bg(), fg: () => { const e = [148, 90]; return seg(polar(e, 24, 225), polar(e, 20, 45), 7, 'irons') + plate(polar(e, 22, -45), 13); } },
  sideplank: { m: ['core', 'glute'], k: [{ h: [134, 163], t: -80, f: [211, 176], fa: -80, ua: 90, la: 176, a2: ['s', 30, -4], ek2: -1 }, { h: [134, 160], t: -83, f: [211, 176], fa: -80, ua: 90, la: 176, a2: ['s', 30, -6], ek2: -1 }], ph: hold(), mat: 1 },
  copen: { m: ['add', 'core'], k: [{ h: [134, 160], t: -84, f: [205, 143], fa: -80, f2: [204, 177], fa2: -60, ua: 90, la: 176, a2: ['s', 30, -4], ek2: -1 }, { h: [134, 154], t: -90, f: [205, 143], fa: -80, f2: [206, 162], fa2: -60, ua: 90, la: 176, a2: ['s', 30, -4], ek2: -1 }], ph: hold(), bg: () => pad(166, 151, 58, 8) + post(176, 159, 176, GY) + post(214, 159, 214, GY), mat: 1 },
  bench: { m: ['chest', 'tri'], k: [{ ...lying, a: [92, 83], ek: 1 }, { ...lying, a: [98, 118], ek: 1 }], ph: lift(3, 1, 1, 'Baja', 'Empuja'), bg: () => benchFlat, fg: s => plate(s.A.e, 18) },
  dbbench: { m: ['chest', 'tri'], k: [{ ...lying, a: [92, 83], ek: 1 }, { ...lying, a: [98, 120], ek: 1 }], ph: lift(3, 1, 1, 'Baja', 'Empuja'), bg: () => benchFlat, fg: s => dbl(s.A.e, 0) },
  pushup: { m: ['chest', 'tri', 'core'], k: [{ h: [124, 152], t: 68, f: [50, 174], fa: 70, a: [172, 182], ek: 1, hd: -10 }, { h: [124, 167], t: 84, f: [50, 174], fa: 70, a: [172, 182], ek: 1, hd: -10 }], ph: lift(3, 0, 1, 'Baja', 'Empuja'), mat: 1 },
  incline: { m: ['chest', 'delt'], k: [{ h: [130, 146], t: -52, f: [164, AY], a: [98, 64], ek: 1 }, { h: [130, 146], t: -52, f: [164, AY], a: [108, 100], ek: 1 }], ph: lift(3, 1, 1, 'Baja', 'Empuja'), bg: () => pad(112, 154, 44, 9) + seg([124, 156], [74, 116], 9, 'pads') + post(136, 163, 136, GY) + post(98, 138, 84, GY), fg: s => dbl(s.A.e, 0) },
  csrow: { m: ['back', 'bi'], k: [{ h: [84, 122], t: 54, f: [66, AY], fa: 0, a: [126, 142], ek: 1, hd: -14 }, { h: [84, 122], t: 54, f: [66, AY], a: [108, 114], ek: 1, hd: -14 }], ph: pull(1, 1, 3), bg: () => seg([96, 134], [142, 100], 9, 'pads') + post(118, 118, 150, GY) + post(118, 118, 92, GY), fg: s => dbl(s.A.e, 0) },
  dbrow: { m: ['back', 'bi'], k: [{ h: [98, 112], t: 78, f: [84, AY], f2: [66, 146], kk2: -1, fa2: 170, a: [142, 152], a2: [160, 142], ek: 1, ek2: -1, hd: -12 }, { h: [98, 112], t: 78, f: [84, AY], f2: [66, 146], fa2: 170, a: [118, 116], a2: [160, 142], ek: 1, ek2: -1, hd: -12 }], ph: pull(1, 1, 3), bg: () => pad(56, 149, 118, 9) + post(70, 158, 70, GY) + post(164, 158, 164, GY), fg: s => dbl(s.A.e, 0) },
  dbpress: { v: 'f', m: ['delt', 'tri'], k: [{ h: [120, 136], A: [33, 72], ek: 1, fL: [98, AY], fR: [142, AY] }, { h: [120, 136], A: [17, 34], ek: 1, fL: [98, AY], fR: [142, AY] }], ph: pull(1, 0, 3, 'Empuja', 'Baja'), bg: () => pad(104, 68, 32, 66, 7) + pad(98, 140, 44, 10) + post(120, 150, 120, GY), fg: s => s.hands.map(p => dbl(p, 0)).join('') },
  pulldown: { v: 'f', m: ['back', 'bi'], k: [{ h: [120, 142], A: [38, 44], ek: 1, fL: [98, AY], fR: [142, AY] }, { h: [120, 142], A: [36, 90], ek: 1, fL: [98, AY], fR: [142, AY] }], ph: pull(1, 1, 3), bg: () => post(76, 14, 164, 14, 7) + pad(98, 146, 44, 10) + post(120, 156, 120, GY) + pad(88, 128, 20, 8) + pad(132, 128, 20, 8), under: s => cable([120, 16], [120, s.hands[0][1] - 4]) + seg([s.hands[0][0] - 8, s.hands[0][1] + 3], [120, s.hands[0][1] - 4], 5, 'steels') + seg([s.hands[1][0] + 8, s.hands[1][1] + 3], [120, s.hands[1][1] - 4], 5, 'steels') },
  pullup: { v: 'f', m: ['back', 'bi'], k: [{ h: [120, 128], A: [33, 30], ek: 1, fL: [110, 196], fR: [130, 196] }, { h: [120, 92], A: [33, 30], ek: 1, fL: [110, 160], fR: [130, 160] }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Arriba'), noGround: 1, bg: () => post(60, 28, 180, 28, 7) + post(60, 28, 60, 200) + post(180, 28, 180, 200) },
  latraise: { v: 'f', m: ['delt'], k: [{ ...FV, A: undefined, ua: 80, la: 84 }, { ...FV, A: undefined, ua: 2, la: 10 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Arriba'), fg: s => s.hands.map(p => dbl(p, 90)).join('') },
  ezcurl: { m: ['bi'], k: [{ ...stand, ua: 94, la: 72 }, { ...stand, ua: 86, la: -62 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Aprieta'), fg: s => plate(s.A.e, 11) },
  hammer: { m: ['bi'], k: [{ ...stand, ua: 94, la: 74 }, { ...stand, ua: 87, la: -58 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Aprieta'), fg: (s, p) => dbl(s.A.e, p.la + 90) },
  inclcurl: { m: ['bi'], k: [{ h: [112, 146], t: -38, f: [148, AY], ua: 98, la: 86 }, { h: [112, 146], t: -38, f: [148, AY], ua: 92, la: -46 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Aprieta'), bg: () => pad(94, 155, 44, 9) + seg([104, 156], [66, 100], 9, 'pads') + post(118, 164, 118, GY) + post(84, 130, 66, GY), fg: (s, p) => dbl(s.A.e, p.la + 90) },
  ohtri: { m: ['tri'], k: [{ h: [118, 104], t: 10, f: [134, AY], f2: [96, AY], fa2: 20, ua: 288, la: 194 }, { h: [118, 104], t: 10, f: [134, AY], f2: [96, AY], fa2: 20, ua: 292, la: 300 }], ph: pull(1, 1, 3, 'Extiende', 'Vuelve', 'Aprieta'), bg: () => post(18, 20, 18, GY, 6), under: s => cable([24, 104], s.A.e), fg: s => dot(s.A.e, 6, 'steel') },
  pushdown: { m: ['tri'], k: [{ h: [112, 102], t: 9, f: [112, AY], ua: 92, la: -28 }, { h: [112, 102], t: 9, f: [112, AY], ua: 94, la: 80 }], ph: pull(1, 1, 3, 'Extiende', 'Vuelve', 'Aprieta'), bg: () => post(188, 14, 188, GY, 6) + post(150, 14, 188, 14, 6), under: s => cable([152, 18], s.A.e), fg: s => seg(polar(s.A.e, 7, 0), polar(s.A.e, -7, 0), 5, 'steels') },
  skull: { m: ['tri'], k: [{ ...lying, ua: -96, la: -88 }, { ...lying, ua: -104, la: -208 }], ph: lift(3, 0, 1, 'Baja', 'Extiende'), bg: () => benchFlat, fg: s => plate(s.A.e, 11) },
  rdl: { m: ['ham', 'glute'], k: [{ h: [112, 102], t: 3, f: [114, AY], a: [120, 104], ek: -1 }, { h: [92, 109], t: 70, f: [114, AY], a: [127, 142], ek: -1, hd: -18 }], ph: lift(3, 1, 1), fg: s => plate(s.A.e, 17) },
  bulgarian: { m: ['quad', 'glute'], k: [{ h: [114, 109], t: 7, f: [132, AY], f2: [70, 144], fa2: 165, a: ['s', 2, 51] }, { h: [102, 139], t: 18, f: [132, AY], f2: [70, 144], fa2: 165, a: ['s', 2, 51] }], ph: lift(3, 1, 1), bg: () => pad(44, 150, 42, 9) + post(52, 159, 52, GY) + post(78, 159, 78, GY), fg: s => dbl(s.A.e, 0) },
  stepup: { m: ['quad', 'glute'], k: [{ h: [98, 106], t: 14, f: [140, 146], f2: [90, AY], a: ['s', 0, 51] }, { h: [138, 70], t: 2, f: [140, 146], f2: [130, 146], a: ['s', 0, 51] }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Arriba'), bg: () => box(118, 151, 64), fg: s => dbl(s.A.e, 0) },
  hipthrust: { m: ['glute', 'ham'], k: [{ h: [117, 170], t: -50, f: [166, AY], a: [118, 160], ek: 1, hd: 14 }, { h: [130, 139], t: -90, f: [166, AY], a: [128, 128], ek: 1, hd: 30 }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Aprieta'), bg: () => pad(54, 147, 42, 10) + post(62, 157, 62, GY) + post(88, 157, 88, GY), fg: s => plate([s.h[0] + 2, s.h[1] - 11], 16) },
  bridge1: { m: ['glute', 'ham'], k: [{ h: [114, 172], t: -92, f: [150, AY], th2: -52, sh2: -40, a: [96, 180], ek: -1 }, { h: [113, 150], t: -118, f: [150, AY], th2: -38, sh2: -32, a: [96, 180], ek: -1 }], ph: pull(1, 1, 2, 'Sube', 'Baja', 'Aprieta'), mat: 1 },
  slidecurl: { m: ['ham', 'glute'], k: [{ h: [112, 150], t: -118, f: [142, 178], fa: -40, a: [94, 180], ek: -1 }, { h: [114, 164], t: -102, f: [186, 178], fa: -70, a: [94, 180], ek: -1 }], ph: lift(3, 0, 1, 'Desliza', 'Recoge'), mat: 1 },
  nordic: { m: ['ham'], k: [{ h: [98, 138], t: 0, f: [62, 177], fa: 175, a: ['s', 16, 24] }, { h: [130, 154], t: 56, f: [62, 177], fa: 175, a: ['s', 34, 24], hd: -8 }], ph: [['Baja lento', 0, 1, 4], ['Empuja y sube', 1, 0, 1.4], ['', 0, 0, .4]], bg: () => post(56, 150, 56, GY), fg: () => dot([58, 167], 7, 'padf'), mat: 1 },
  chair1: { m: ['quad', 'glute'], k: [{ h: [84, 133], t: 24, f: [112, AY], th2: 2, sh2: 14, a: ['s', 44, 14] }, { h: [110, 103], t: 3, f: [112, AY], th2: 48, sh2: 62, a: ['s', 30, 30] }], ph: pull(1, 1, 3, 'Sube', 'Baja', 'Arriba'), bg: () => pad(58, 143, 42, 8) + post(63, 150, 63, GY) + post(95, 150, 95, GY) + post(60, 96, 60, 146) },
  wallsit: { m: ['quad'], k: [{ h: [84, 142], t: 0, f: [122, AY], a: ['s', 14, 44] }, { h: [84, 143], t: 0, f: [122, AY], a: ['s', 14, 44] }], ph: hold(), bg: () => post(68, 20, 68, GY, 8) },
  cablerow: { m: ['back', 'bi'], k: [{ h: [84, 156], t: 14, f: [156, 160], fa: -80, a: [146, 124], ek: 1 }, { h: [84, 156], t: -5, f: [156, 160], fa: -80, a: [104, 130], ek: 1 }], ph: pull(1, 1, 3), bg: () => pad(62, 167, 90, 8) + post(74, 175, 74, GY) + post(140, 175, 140, GY) + post(206, 90, 206, GY, 6) + seg([170, 142], [170, 176], 6, 'irons'), under: s => cable([202, 124], s.A.e), fg: s => seg([s.A.e[0], s.A.e[1] - 7], [s.A.e[0], s.A.e[1] + 7], 5, 'steels') },
  facepull: { m: ['delt', 'back'], k: [{ h: [104, 102], t: -3, f: [116, AY], f2: [92, AY], a: ['s', 50, -8], ek: -1 }, { h: [104, 102], t: -6, f: [116, AY], f2: [92, AY], a: ['s', 14, -20], ek: 1 }], ph: pull(1, 1, 2), bg: () => post(206, 16, 206, GY, 6), under: s => cable([202, 36], s.A.e), fg: s => dot(s.A.e, 5, 'steel') },
  pallof: { m: ['core'], k: [{ ...stand, h: [104, 106], f: [116, AY], f2: [94, AY], t: 3, a: ['s', 18, 20] }, { ...stand, h: [104, 106], f: [116, AY], f2: [94, AY], t: 3, a: ['s', 51, 10] }], ph: pull(1, 1.5, 1.5, 'Empuja', 'Vuelve', 'No gires'), fg: s => cable([222, 176], s.A.e) + dot(s.A.e, 6, 'steel') },
  bike: { m: ['quad'], fn: t => { const w = t * 360 * 1.1, c = [124, 152]; return { h: [92, 100], t: 34, f: polar(c, 14, w), f2: polar(c, 14, w + 180), a: [158, 92], ek: 1 }; }, dur: 4, ph: [['Suave y constante', 0, 0, 4]], bg: () => post(92, 114, 124, 152) + post(158, 96, 124, 152) + pad(78, 110, 28, 7) + dot([166, 160], 22, 'ring') + post(100, GY, 176, GY) + post(124, 152, 124, GY) + dot([124, 152], 5, 'steel') },
  bal1: { v: 'f', m: ['calf', 'quad'], k: [{ h: [120, 102], t: -2, hx: -6, ua: 30, la: 10, fL: [104, 150], fR: [124, AY] }, { h: [122, 102], t: 2, hx: 6, ua: 24, la: 4, fL: [104, 148], fR: [124, AY] }], ph: [['Mira a un lado', 0, 1, 1.1], ['Mira al otro', 1, 0, 1.1]] },
  mobhip: { m: ['quad'], k: [{ h: [102, 142], t: 0, f: [142, AY], f2: [62, 176], fa2: 170, kk2: -1, a: [124, 128], ek: 1 }, { h: [116, 147], t: -4, f: [142, AY], f2: [62, 176], fa2: 170, a: [138, 130], ek: 1 }], ph: [['Avanza', 0, 1, 2], ['Respira', 1, 1, 2], ['Vuelve', 1, 0, 1.5]], mat: 1 },
  mobankle: { m: ['calf'], k: [{ h: [98, 142], t: 8, f: [140, AY], f2: [60, 176], fa2: 170, a: [178, 96], ek: 1 }, { h: [112, 146], t: 14, f: [140, AY], f2: [60, 176], fa2: 170, a: [178, 96], ek: 1 }], ph: [['Rodilla a la pared', 0, 1, 1.5], ['Aguanta', 1, 1, 1.5], ['Vuelve', 1, 0, 1.2]], bg: () => post(184, 30, 184, GY, 8) },
  landing: { m: ['quad', 'glute'], k: [{ h: [58, 70], t: 4, f: [60, 145], a: ['s', 14, 46] }, { h: [92, 86], t: 8, f: [100, 160], a: ['s', 20, -20] }, crouch(126), { h: [124, 102], t: 0, f: [126, AY] }], ph: [['Déjate caer', 0, 1, .45], ['', 1, 2, .2], ['Clava 2 s', 2, 2, 2], ['', 2, 3, .6], ['', 3, 3, .5]], bg: () => box(36, 150, 46) },
  vertical: { m: ['quad', 'glute', 'calf'], k: [{ ...stand, h: [118, 102], f: [118, AY] }, crouch(118), { h: [118, 62], t: 0, f: [116, 139], fa: 55, a: ['s', 10, -50] }], ph: [['Carga', 0, 1, .5], ['Salta', 1, 2, .22], ['', 2, 2, .12], ['Cae suave', 2, 1, .25], ['Aguanta', 1, 1, .8], ['', 1, 0, .5]] },
  broad: { m: ['quad', 'glute'], k: [{ h: [48, 102], t: 0, f: [48, AY] }, crouch(48), { h: [116, 84], t: 26, f: [124, 156], a: ['s', 34, -30], fa: -10 }, crouch(190), { h: [188, 102], t: 0, f: [190, AY] }], ph: [['Carga', 0, 1, .5], ['Salta', 1, 2, .28], ['', 2, 3, .25], ['Clava 2 s', 3, 3, 2], ['', 3, 4, .5], ['', 4, 4, .4]] },
  hop1: { m: ['quad', 'glute'], k: [{ h: [58, 104], t: 4, f: [58, AY], th2: 74, sh2: 172 }, { ...crouch(58), h: [48, 128], th2: 62, sh2: 172 }, { h: [116, 86], t: 18, f: [122, 160], th2: 60, sh2: 160, a: ['s', 30, -24] }, { ...crouch(180), h: [168, 128], th2: 62, sh2: 172, a: ['s', 30, 14] }, { h: [178, 104], t: 4, f: [180, AY], th2: 74, sh2: 172 }], ph: [['Carga', 0, 1, .5], ['Salta', 1, 2, .26], ['', 2, 3, .24], ['Clava 2 s', 3, 3, 2], ['', 3, 4, .5], ['', 4, 4, .3]] },
  triple: { m: ['quad', 'glute', 'calf'], k: (() => { const x = [36, 88, 140, 192], g = X => ({ ...crouch(X), h: [X - 9, 124], t: 22, th2: 62, sh2: 172, a: ['s', 26, 20] }), a = X => ({ h: [X, 88], t: 14, f: [X + 6, 162], th2: 50, sh2: 150, a: ['s', 30, -14] }); return [g(x[0]), a(62), g(x[1]), a(114), g(x[2]), a(166), g(x[3])]; })(), ph: [['Uno', 0, 1, .24], ['', 1, 2, .22], ['Dos', 2, 3, .24], ['', 3, 4, .22], ['Tres', 4, 5, .24], ['', 5, 6, .22], ['Clava 2 s', 6, 6, 2]] },
  lathop: { v: 'f', m: ['quad', 'glute'], k: [{ h: [78, 116], t: 4, fL: [62, 156], fR: [82, AY], ua: 40, la: 20 }, { h: [120, 84], t: 6, fL: [104, 134], fR: [126, 152], ua: 10, la: -10 }, { h: [166, 118], t: -5, fL: [146, 158], fR: [164, AY], ua: 40, la: 20 }], ph: [['Salta', 0, 1, .28], ['', 1, 2, .24], ['Clava 2 s', 2, 2, 1.4], ['Vuelve', 2, 1, .28], ['', 1, 0, .24], ['Clava 2 s', 0, 0, 1.4]], bg: () => seg([120, 172], [120, 192], 3, 'mark') },
  latquick: { v: 'f', m: ['quad', 'calf'], k: [{ h: [92, 114], fL: [80, AY], fR: [104, AY], t: 4, A: [30, 40], Arel: 1, ek: -1 }, { h: [120, 96], fL: [110, 162], fR: [130, 162], t: 0, A: [34, 34], Arel: 1, ek: -1 }, { h: [148, 114], fL: [136, AY], fR: [160, AY], t: -4, A: [30, 40], Arel: 1, ek: -1 }], ph: [['Rápido', 0, 1, .16], ['Rápido', 1, 2, .16], ['Rápido', 2, 1, .16], ['Rápido', 1, 0, .16]], bg: () => seg([120, 172], [120, 192], 3, 'mark') },
  dropjump: { m: ['calf', 'quad'], k: [{ h: [48, 70], t: 4, f: [50, 145] }, { h: [92, 92], t: 6, f: [100, 164], a: ['s', 20, -10] }, { ...crouch(120), h: [110, 124], t: 22 }, { h: [130, 56], t: 0, f: [130, 133], fa: 55, a: ['s', 10, -50] }, crouch(136)], ph: [['Cae', 0, 1, .35], ['', 1, 2, .16], ['Rebota ya', 2, 3, .22], ['', 3, 3, .1], ['', 3, 4, .26], ['Aguanta', 4, 4, 1.3]], bg: () => box(28, 150, 42) },
  turnjump: { v: 'f', m: ['quad', 'glute'], k: [{ h: [120, 128], fL: [102, AY], fR: [138, AY], A: [34, 38], Arel: 1, ek: -1 }, { h: [120, 78], fL: [112, 146], fR: [128, 146], sx: .15, A: [14, -34], Arel: 1, ek: -1 }, { h: [120, 128], fL: [102, AY], fR: [138, AY], sx: 1, A: [34, 38], Arel: 1, ek: -1 }], ph: [['Salta y gira', 0, 1, .3], ['', 1, 2, .3], ['Clava 2 s', 2, 2, 2]] },
  jumpgo: { m: ['quad', 'glute', 'calf'], k: [crouch(50), { h: [56, 64], t: 0, f: [54, 141], fa: 55, a: ['s', 10, -50] }, crouch(62), { h: [98, 108], t: 26, f: [74, 172], fa: 45, th2: 10, sh2: 100, a: ['s', 24, 14], a2: ['s', -24, 22] }, { h: [142, 104], t: 24, th: 10, sh: 96, f2: [120, 172], fa2: 45, a: ['s', -24, 22], a2: ['s', 24, 14] }, { h: [186, 106], t: 24, f: [166, 172], fa: 45, th2: 10, sh2: 100, a: ['s', 24, 14], a2: ['s', -24, 22] }], ph: [['Salta', 0, 1, .24], ['', 1, 2, .26], ['¡Ya!', 2, 3, .28], ['Arranca', 3, 4, .24], ['Arranca', 4, 5, .24], ['', 5, 5, .6]] },
};
const animDur = a => a.ph.reduce((s, x) => s + x[3], 0);
function frameAt(a, t) {
  if (a.fn) return { pose: a.fn(t / animDur(a)), phase: a.ph[0], left: 0 };
  let acc = 0;
  for (const x of a.ph) { if (t < acc + x[3]) { const k = (t - acc) / x[3]; return { pose: mixPose(a.k[x[1]], a.k[x[2]], x[1] === x[2] ? 0 : ease(k)), phase: x, left: x[3] - (t - acc) }; } acc += x[3]; }
  const x = a.ph[a.ph.length - 1]; return { pose: a.k[x[2]] || a.k[0], phase: x, left: 0 };
}
function figure(id, t = 0) {
  const a = ANIM[id] || ANIM.squat, { pose } = frameAt(a, t), d = a.v === 'f' ? drawFront(pose, a.m) : drawSide(pose, a.m);
  return (a.noGround ? '' : `<path d="M8 ${GY + 1}H232" class="ground"/>`) + (a.mat ? `<rect x="36" y="${GY - 1}" width="184" height="5" rx="2.5" class="matt"/>` : '') + (a.bg ? a.bg(d.s, pose) : '') + (a.under ? a.under(d.s, pose) : '') + d.o + (a.fgBefore ? a.fgBefore(d.s, pose) : '') + (['squat', 'hipthrust'].includes(id) ? a.fg(d.s, pose) + d.arm : d.arm + (a.fg ? a.fg(d.s, pose) : ''));
}
const figureSvg = (id, t = 0, cls = '') => `<svg viewBox="0 -18 240 214" class="fig ${cls}" aria-hidden="true">${figure(id, t)}</svg>`;

// Reproductor: un solo bucle para todas las figuras en pantalla
const PLAYERS = new Set();
let rafOn = false, lastT = 0;
function playFig(svg, id, o = {}) {
  const pl = { svg, id, t: o.t || 0, speed: o.speed || 1, playing: o.playing !== false, on: o.on, reps: 0 };
  PLAYERS.add(pl); if (!rafOn) { rafOn = true; lastT = performance.now(); requestAnimationFrame(tick); }
  draw(pl); return pl;
}
function draw(pl) { pl.svg.innerHTML = figure(pl.id, pl.t); if (pl.on) { const f = frameAt(ANIM[pl.id], pl.t); pl.on(pl, f.phase, f.left); } }
function tick(now) {
  const dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
  for (const pl of PLAYERS) { if (!pl.svg.isConnected) { PLAYERS.delete(pl); continue; } if (!pl.playing) continue;
    const D = animDur(ANIM[pl.id]); pl.t += dt * pl.speed; if (pl.t >= D) { pl.t %= D; pl.reps++; } draw(pl); }
  if (PLAYERS.size) requestAnimationFrame(tick); else rafOn = false;
}
