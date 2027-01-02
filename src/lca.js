// ===== LCA =====
// Bloques cortos para la rodilla, aparte de las sesiones de gimnasio. Se hacen con guía: una cadena de temporizadores, como los estiramientos.
// De dónde sale (consultado en diciembre de 2026): los criterios, de la guía de Melbourne 2.0; prevención antes de cada entreno, 10 min y 2 días o más (Bullock 2025, 61 % menos de lesiones de LCA en deportistas mujeres);
// sóleo e isquios descargan el ligamento, cuádriceps y gemelo lo cargan con la rodilla estirada (Maniar 2022); saltos de menos a más y de dos piernas a una (Buckthorpe 2021).
// s series · r repeticiones · t segundos de cada una, si no los marca la figura · h segundos aguantando · one por pierna · d descanso entre series · off no entra de serie · v vídeos donde sale
const LX = {
  tke: { n: 'Estirar la rodilla contra la goma', a: 'ltke', r: 15, one: 1, d: 20, g: 'Goma larga', cue: ['Goma en la corva, atada delante a algo fijo', 'Estira del todo y aprieta 1 s', 'El talón no se levanta'], yt: 'terminal knee extension banda elástica', v: ['Dg0VI4wNg5G', 'Dg3cTn0BjhF', 'Dgw_xg2B2Ea'] },
  span: { n: 'Sentadilla española', a: 'lspan', r: 10, d: 40, g: 'Goma larga y dura', cue: ['Goma en las dos corvas, atada a algo que no se mueva', 'Siéntate atrás con las tibias rectas', 'Aguanta 2 s abajo'], yt: 'sentadilla española spanish squat técnica', v: ['Dg0VI4wNg5G', 'Dg3cTn0BjhF'] },
  over: { n: 'Pasar la pierna por encima de la goma', a: 'lover', r: 10, one: 1, d: 25, g: 'Goma larga', cue: ['Trabaja la pierna de apoyo, la que lleva la goma', 'Rodilla de apoyo algo doblada y quieta', 'Agárrate si pierdes el equilibrio'], yt: 'banded step over knee', v: ['Dg0VI4wNg5G', 'Dg3cTn0BjhF'] },
  four: { n: 'Extensión a cuatro patas con goma', a: 'lfour', r: 10, d: 40, g: 'Goma larga', cue: ['Goma bajo las manos y por detrás de las rodillas', 'Rodillas a un palmo del suelo', 'Estira empujando con el cuádriceps'], yt: 'quadruped sissy squat banded', v: ['Dg0VI4wNg5G', 'Dg3cTn0BjhF'] },
  revn: { n: 'Nórdico inverso', a: 'lrevn', r: 8, d: 45, g: 'Esterilla', cue: ['Algo blando bajo las rodillas', 'Échate atrás en bloque, sin doblar la cadera', 'Solo hasta donde controles'], tip: 'Si molesta arrodillarte, quítalo y pon «Rodillas adelante en la pared».', yt: 'nórdico inverso reverse nordic técnica', v: ['DgupZV_xOiq', 'Db048UBIWH2'] },
  wall: { n: 'Rodillas adelante en la pared', a: 'lwall', r: 10, d: 40, off: 1, g: 'Pared', cue: ['Manos en la pared y de puntillas', 'Lleva las rodillas adelante', 'Cuanto más lejos los pies, más duro'], yt: 'wall sissy squat knees over toes', v: ['DgupZV_xOiq', 'Db048UBIWH2'] },
  sit: { n: 'Sentadilla en la pared, de puntillas', a: 'lsit', r: 15, d: 40, off: 1, g: 'Pared', cue: ['Espalda en la pared, rodillas a 90° o algo menos', 'Sube los talones y aguanta 1 s'], yt: 'wall sit heel raises', v: ['Dg0VI4wNg5G'] },

  sol: { n: 'Sóleo, talones arriba con rodilla doblada', a: 'lsol', r: 15, d: 30, g: 'Pared', cue: ['Rodillas dobladas todo el rato', 'Sube despacio y aguanta 1 s', 'Si va fácil, con una pierna'], yt: 'elevación de sóleo rodilla flexionada', v: ['Dgw_xg2B2Ea', 'DgupZV_xOiq', 'Db048UBIWH2'] },
  tib: { n: 'Tibial, puntas arriba', a: 'ltib', r: 15, d: 25, g: 'Pared', cue: ['Espalda en la pared y pies un paso por delante', 'Levanta las puntas con los talones en el suelo'], yt: 'tibialis raises pared', v: ['DgupZV_xOiq'] },
  bri: { n: 'Puente a una pierna, aguantando', a: 'lbri', h: 30, one: 1, d: 25, g: 'Esterilla', cue: ['Empuja con el talón', 'Cadera nivelada', 'Con el pie más lejos trabaja más el isquio'], yt: 'single leg bridge hold', v: ['Db048UBIWH2', 'Dgw_xg2B2Ea'] },
  hipf: { n: 'Rodilla arriba con goma, aguantando', a: 'lhipf', h: 25, one: 1, d: 20, g: 'Goma corta en los pies', cue: ['Muslo en horizontal', 'Tronco recto, sin echarte atrás'], yt: 'banded hip flexor hold 90 degrees', v: ['Db048UBIWH2'] },
  lat: { n: 'Pasos laterales con goma', a: 'llat', r: 20, t: 1.6, d: 25, g: 'Goma corta en los tobillos', cue: ['Media sentadilla, sin subir y bajar', 'Pasos cortos, 10 a cada lado', 'Que la goma no se afloje'], yt: 'pasos laterales con banda elástica', v: ['Dg3cTn0BjhF'] },
  rot: { n: 'Rotación interna de cadera', a: 'lrot', r: 12, d: 25, g: 'Silla y goma corta en los tobillos', cue: ['Rodillas juntas y quietas', 'Separa los pies y aguanta 1 s'], yt: 'rotación interna de cadera sentado banda elástica', v: ['Dgw_xg2B2Ea'] },

  drop: { n: 'Caer del escalón a una pierna', a: 'ldrop', r: 5, t: 5, one: 1, d: 30, g: 'Escalón de 15 a 20 cm', cue: ['Cae sin hacer ruido y clava 2 s', 'La rodilla no se va hacia dentro'], tip: 'Si aún no lo clavas, cae con las dos.', yt: 'single leg drop landing stick', v: ['DgU8OMUNQPw'] },
  pogo: { n: 'Botes de tobillo', a: 'lpogo', r: 30, d: 30, g: 'Sin material', cue: ['Rodillas casi rectas', 'Botes bajos y rápidos, los talones no tocan'], yt: 'pogo jumps técnica', v: ['DgU8OMUNQPw'] },
  step: { n: 'Paso lateral contra la goma', a: 'lstep', r: 6, one: 1, d: 30, g: 'Goma larga', cue: ['Goma en la mano o en la cintura, tirando de lado', 'Paso largo y clava 2 s', 'Cadera baja, rodilla en línea con el pie'], yt: 'lateral bound stick banda desaceleración', v: ['DgkWKTyBPI5'] },
  shuf: { n: 'Desplazarte de lado y frenar', a: 'lshuf', r: 8, d: 30, g: '3 o 4 m libres', cue: ['Dos o tres pasos rápidos', 'Frena bajando la cadera y clava 2 s'], yt: 'lateral shuffle and stick', v: ['DgkWKTyBPI5', 'DgU8OMUNQPw'] },
  brake: { n: 'Frenar con la goma tirando', a: 'lbrake', r: 6, one: 1, d: 30, g: 'Goma larga', cue: ['Goma en la cintura, atada delante y abajo', 'Sal hacia ella y frena en un paso', 'Clava 2 s'], yt: 'banded deceleration drill step', v: ['DgkWKTyBPI5'] },

  ems: { n: 'EMS en el cuádriceps', a: 'lems', h: 900, d: 0, g: 'Tu aparato, en EMS', cue: ['Aprieta tú también con cada corriente', 'Que contraiga fuerte, sin doler', 'Rodilla doblada unos 60°'], yt: 'electroestimulación cuádriceps colocación electrodos', v: [] },
};
const LR = {
  salto: { n: 'Saltar y frenar', when: 'Antes del fútbol', sub: 'Solo sin dolor ni hinchazón. Calienta antes 5 min.', ex: ['drop', 'pogo', 'step', 'shuf', 'brake'], a: 'lbrake' },
  quad: { n: 'Cuádriceps con goma', when: 'Días de torso', sub: 'En el gimnasio, después de la sesión, o en casa.', ex: ['tke', 'span', 'over', 'four', 'revn', 'wall', 'sit'], a: 'lspan' },
  cad: { n: 'Cadera, isquios y sóleo', when: 'Días sin gimnasio', sub: 'Suave. Se puede hacer en casa.', ex: ['sol', 'tib', 'bri', 'hipf', 'lat', 'rot'], a: 'llat' },
};
const REEL = v => `https://www.instagram.com/reel/${v}/`;
// Un ejercicio de bloque (LX) o uno del compendio puesto en un circuito
const lx = k => LX[k] || { n: EX[k].n, a: EX[k].a, r: EX[k].c || 12, one: EX[k].one, d: 15, cue: EX[k].cue, g: EX[k].g, v: EX[k].v || [], yt: EX[k].yt, gom: EX[k].band != null ? BANDS[EX[k].band].c : '' };
const lxOn = k => C.lcaOff[k] == null ? !lx(k).off : !C.lcaOff[k], lxRep = k => lx(k).t || animDur(ANIM[lx(k).a]), lxSec = k => lx(k).h || Math.round(lx(k).r * lxRep(k));
const lxDose = (k, n = C.lcaS) => `${n} × ${lx(k).h ? lx(k).h + ' s' : lx(k).r}${lx(k).one ? ' por pierna' : ''}`;
// La cadena: cada paso es una serie de un ejercicio, con lo que hay que esperar antes (pre). Primero la pierna a vigilar
function lcaQ(rt) {
  if (rt === 'ems') return [{ x: 'ems', j: 1, js: 1, pre: 10, sec: C.emsMin * 60 }];
  const out = [], sd = C.leg === 'd' ? [2, 1] : [1, 2];
  if (CIRC[rt]) { for (let j = 1; j <= C.circS; j++) CIRC[rt].ex.forEach((k, n) => (lx(k).one ? sd : [0]).forEach((side, i) => out.push({ x: k, side, j, js: C.circS, c: 1, sec: lxSec(k), pre: i ? 6 : n ? 12 : j > 1 ? 60 : 10 }))); return out; }
  for (const k of LR[rt].ex.filter(lxOn)) for (let j = 1; j <= C.lcaS; j++) (LX[k].one ? sd : [0]).forEach((side, i) => out.push({ x: k, side, j, js: C.lcaS, sec: lxSec(k), pre: i ? 8 : j > 1 ? LX[k].d : out.length ? 20 : 10 }));
  return out;
}
const lcaMin = rt => Math.max(1, Math.round(lcaQ(rt).reduce((s, q) => s + q.sec + q.pre, 0) / 60));
const lxSide = q => q.side ? (q.side === 1 ? 'pierna izquierda' : 'pierna derecha') : '', lxLab = q => lx(q.x).n + (q.side ? ', ' + lxSide(q) : '');
// «7 de 15 repeticiones»: la figura marca el ritmo y se cuenta con ella
function lxCount(q, el) { const e = lx(q.x), n = el == null ? 0 : Math.min(e.r, Math.floor(Math.max(0, el) / lxRep(q.x)) + 1), a = e.h ? 'Aguanta' : n ? `${n} de ${e.r}` : `${e.r} repeticiones`; return a + (q.side ? ', ' + lxSide(q) : ''); }
function lcaStart(d, rt) { const stq = lcaQ(rt); if (stq.length) lcaStep({ stq, k: 0, d, lca: rt, tot: 0, n: 0 }, 'stswap'); }
function lcaStep(w, kind) { const q = w.stq[w.k], n = w.stq[w.k + 1]; startTimer(kind === 'stswap' ? q.pre : q.sec, { kind, done: w, next: kind === 'stswap' ? '' : n ? lxLab(n) : 'Listo' }); }
// Suma lo que se ha hecho de este paso. Solo cuentan las series, no los ratos de colocarse
function lcaAdd(t, rang) { const w = { ...t.done }; if (t.kind !== 'lca') return w; const s = Math.max(0, Math.min(t.total, rang ? t.total : t.total - (t.pause != null ? t.pause : Math.max(0, (t.end - Date.now()) / 1000)))); w.tot += s; if (s > 4) w.n++; return w; }
function lcaNext(t, rang, late) { const w = lcaAdd(t, rang); if (rang && late > 90) return lcaEnd(w); if (t.kind === 'stswap') return lcaStep(w, 'lca'); w.k++; return w.k < w.stq.length ? lcaStep(w, 'stswap') : lcaEnd(w, 1); }
function lcaEnd(w, full) { if (w.tot > 10) { okFree(w.d, 'lca'); const L = day(w.d).lca || {}, o = L[w.lca] || {}; setDay(w.d, 'lca', { ...L, [w.lca]: { s: Math.round((o.s || 0) + w.tot), n: (o.n || 0) + w.n, at: Date.now() } }); } render(); if (w.tot > 10) toast(full ? 'Hecho. Queda apuntado' : 'Apuntado lo que has hecho'); }
const lcaDone = (d, rt) => (day(d).lca || {})[rt], lcaName = rt => rt === 'ems' ? 'EMS' : (LR[rt] || CIRC[rt] || { n: 'Circuito' }).n;
// Qué toca hoy. Los días de pierna ya hay bastante; con la rodilla regular, nada de saltos
function lcaToday(d) {
  const p = planOf(S.d, C, d), x = day(d), k = kneeState(d), s = illOf(x), g = SES[p.ses].k;
  if (k === 'r' || s === 'lesion') return { t: 'Hoy, parar', p: 'Con hinchazón o dolor, nada de esto hasta que te vea tu fisio.' };
  if (s === 'enferma' || x.soft) return { t: 'Hoy, descansar', p: 'Si son solo mocos, vale el bloque suave. Con fiebre, no.' };
  if (p.foot || p.match) return k === 'g' ? { rt: 'salto', p: 'Antes del fútbol' } : { rt: 'cad', p: 'Hoy sin saltos' };
  if (g === 'leg') return { t: 'Hoy ya toca pierna', p: 'Con la sesión del gimnasio basta.' };
  return g === 'torso' ? { rt: 'quad', p: 'Después del torso' } : { rt: 'cad', p: 'Hoy, suave' };
}
// Lo mejor de cada pierna en los tests, y el peso máximo estimado, para ver qué falta
function lcaGoals() {
  const ds = Object.keys(S.tests).sort(), last = id => { const t = TESTS.find(q => q.id === id), d = ds.filter(z => testRes(t, S.tests[z][id]).done).pop(); return d ? { v: S.tests[d][id], r: testRes(t, S.tests[d][id]) } : null; };
  const ext = last('ext'), hops = ['hop', 'triple', 'cross', 'side'].map(last), ch = last('chair'), td = ds[ds.length - 1], ok = td ? TESTS.filter(t => testRes(t, S.tests[td][t.id]).pass).length : 0;
  const kd = Object.keys(S.d).filter(d => num(S.d[d].kg)).sort().pop(), kg = kd && num(S.d[kd].kg), pr = progress(), best = id => pr[id] ? Math.max(...pr[id].map(q => q.v)) : 0;
  const row = (n, val, pc, ok_, sub) => `<div><span>${n}</span><em><b>${val}</b></em><i><b class="${ok_ ? 'ok' : ''}" style="width:${Math.max(0, Math.min(100, pc || 0))}%"></b></i>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const hn = hops.filter(h => h && h.r.pass).length, cm = ch && Math.min(num(ch.v.i), num(ch.v.d));
  return `<div class="hbx lxg">${row('Extensión de cuádriceps, 90 % o más', ext ? f0(Math.floor(ext.r.sym + .001)) + ' %' : 'Sin medir', ext ? ext.r.sym / .9 : 0, ext && ext.r.pass)}${row('Saltos por encima del 95 %', `${hn} de 4`, hn * 25, hn === 4)}${row('Levantarte de una silla con una pierna, más de 22', ch ? f0(cm) : 'Sin medir', ch ? cm / 23 * 100 : 0, ch && ch.r.pass)}${kg ? row(`Prensa a una pierna, ${f0(kg * 1.8)} kg`, best('legpress1') ? f0(best('legpress1')) + ' kg' : 'Sin datos', best('legpress1') / kg / 1.8 * 100, best('legpress1') >= kg * 1.8, 'Extra: 1,8 veces tu peso, a una repetición') + row(`Sentadilla, ${f0(kg * 1.8)} kg`, best('squat') ? f0(best('squat')) + ' kg' : 'Sin datos', best('squat') / kg / 1.8 * 100, best('squat') >= kg * 1.8, 'Extra: 1,8 veces tu peso, a una repetición') : ''}${row('Todos los tests', `${ok} de ${TESTS.length}`, ok / TESTS.length * 100, ok === TESTS.length)}</div>`;
}
const LSRC = [
  ['Guía de Melbourne 2.0', 'https://es.scribd.com/document/704108313/ACL-Guide-Melbourne-en-Es', 'Los criterios para volver a jugar'],
  ['Prevención en mujeres, 2025', 'https://pubmed.ncbi.nlm.nih.gov/40645751/', '10 min, 2 días o más: un 61 % menos de lesiones de LCA'],
  ['Qué músculos cargan el LCA, 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9325827', 'Isquios y sóleo lo descargan'],
  ['Saltos tras la operación, 2021', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8169025', 'De menos a más y de dos piernas a una'],
  ['Fuerza excéntrica, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10305302/', 'Frenar el peso gana a la fuerza normal en la última fase'],
  ['Nórdico inverso, 2019', 'https://pubmed.ncbi.nlm.nih.gov/30293403/', 'Más grosor del recto femoral en 8 semanas'],
];
const ESRC = [
  ['EMS tras operarse, 2025', 'https://journals.sagepub.com/doi/10.1177/23259671241275071', 'Más fuerza de cuádriceps que solo con rehabilitación'],
  ['EMS y pesas, 2025', 'https://doi.org/10.1007/s00421-024-05700-2', 'Algo más de fuerza y de músculo; el efecto es pequeño'],
  ['Cómo programarlo, 2021', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8167342', 'Frecuencia, descansos, parches y postura'],
];
const srcL = L => `<ul class="src">${L.map(([n, u, t]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a><small>${t}</small></li>`).join('')}</ul>`;
function viewLca() {
  const d = today(), q = lcaToday(d), m0 = monday(d), wk = [0, 1, 2, 3, 4, 5, 6].map(i => addD(m0, i)), cnt = rt => wk.filter(z => lcaDone(z, rt)).length, hot = q.rt || '';
  const row = k => `<li class="${lxOn(k) ? '' : 'off'}"><button data-act="lxOpen" data-v="${k}"><span class="th">${figureSvg(LX[k].a, thumbT(LX[k].a))}</span><span><b>${LX[k].n}</b><small>${lxOn(k) ? `${lxDose(k)}. ${LX[k].g}` : 'Fuera de la rutina'}</small></span>${I.right}</button></li>`;
  const block = rt => { const R = LR[rt], f = lcaDone(d, rt), n = cnt(rt), on = R.ex.some(lxOn), bad = rt === 'salto' && kneeState(d) !== 'g'; return `<details class="card lxb ${rt === hot ? 'hot' : ''}" data-lb="${rt}" ${(UI.lb || {})[rt] ?? rt === hot ? 'open' : ''}><summary><span class="th">${figureSvg(R.a, thumbT(R.a))}</span><span><b>${R.n}</b><small>${f ? `Hecho hoy, ${dur(f.s * 1e3)}` : `${R.when}, ${lcaMin(rt)} min`}${n ? `. Esta semana, ${n}` : ''}</small></span></summary><p class="mute">${bad ? 'Con la rodilla así, hoy sin saltos.' : R.sub}</p><ol class="lxl">${R.ex.map(row).join('')}</ol>${btn('lcaGo', !on ? 'Pon algún ejercicio' : f ? 'Otra vez' : `Empezar, ${lcaMin(rt)} min`, `${rt === hot && !f ? 'pri ' : ''}wide`, `data-v="${rt}" ${on && !bad ? '' : 'disabled'}`)}</details>`; };
  const e = lcaDone(d, 'ems'), en = cnt('ems');
  return `<div class="page lca"><header class="shead"><button class="ib" data-act="back" aria-label="Volver">${I.left}</button><div><h1>LCA</h1><p>${q.rt ? `Hoy: ${LR[q.rt].n.toLowerCase()}` : q.t}</p></div></header>
  <div class="lxw"><div class="lxm">${q.rt ? '' : `<section class="card"><b>${q.t}</b><p class="mute">${q.p}</p></section>`}
  <section class="card lxs"><p>Un bloque al día es bastante. La fuerza de verdad la dan las sesiones de pierna.</p><p class="fl">Series de cada ejercicio</p>${seg_('lcaS', [['1', '1'], ['2', '2'], ['3', '3']], String(C.lcaS), 'Series')}</section>
  ${(hot ? [hot, ...Object.keys(LR).filter(k => k !== hot)] : Object.keys(LR)).map(block).join('')}</div>
  <div class="lxm"><section class="card"><h2>${I.check}Para volver a jugar</h2><p class="mute">Se pasa por cumplir esto, no por la fecha.</p>${lcaGoals()}<div class="acts two">${btn('openTests', 'Tests')}${btn('rmOpen', 'Medir fuerza', '', 'data-v="ext"')}</div><p class="mute">Con tu fisio: los saltos otra vez con cansancio de 7 sobre 10 y el cuestionario de confianza, el ACL-RSI.</p></section>
  <details class="card lxb" data-lb="ems" ${(UI.lb || {}).ems ? 'open' : ''}><summary><span class="th">${figureSvg('lems', 2)}</span><span><b>EMS en el cuádriceps</b><small>${e ? `Hecho hoy, ${dur(e.s * 1e3)}` : `Después de torso o pierna, ${C.emsMin} min`}${en ? `. Esta semana, ${en}` : ''}</small></span></summary>
    <p><b>EMS</b> contrae el músculo: suma un poco a las pesas, no las sustituye. <b>TENS</b> calma el dolor, no hace músculo.</p>
    <ol class="steps"><li>Programa de <b>fuerza</b>, a 50 Hz o más. Contracción de unos 10&nbsp;s y descanso de 20 a 30&nbsp;s.</li><li>Un parche <b>arriba y por fuera</b> del muslo; el otro, <b>abajo y por dentro</b>, sin tocar la rótula.</li><li>En una silla, con la rodilla doblada unos 60°.</li><li>Sube hasta que contraiga <b>fuerte, sin doler</b>, y aprieta a la vez.</li></ol>
    ${seg_('emsMin', [['10', '10 min'], ['15', '15 min'], ['20', '20 min']], String(C.emsMin), 'Duración')}
    <p class="mute">Hasta 3 días por semana. Los primeros días, 10 min y flojo: puede dejar muchas agujetas. No antes del fútbol.</p>
    <p class="note mid"><b>No lo uses</b> con marcapasos u otro aparato implantado, embarazo, epilepsia, trombosis, cáncer o heridas en la zona. Nunca en cuello, cabeza o pecho. Si llevas tornillos o grapas, pregunta antes a tu fisio.</p>
    ${btn('lcaGo', e ? 'Otra vez' : `Empezar, ${C.emsMin} min`, 'wide', 'data-v="ems"')}<details><summary>Estudios</summary>${srcL(ESRC)}</details></details>
  <details class="card lxb plain" data-lb="src" ${(UI.lb || {}).src ? 'open' : ''}><summary>De dónde sale</summary>${srcL(LSRC)}<p class="mute">Los ejercicios vienen de vídeos de gente que se ha operado o que rehabilita. Sirven, pero eso de hacerlo todo a diario no tiene estudios detrás.</p></details></div></div></div>`;
}
function lxSheet(k) {
  const e = LX[k]; openSheet(`<h2>${e.n}</h2><div class="stage lxst"><svg viewBox="0 -18 240 214" class="fig" data-play="${e.a}" role="img" aria-label="Animación: ${e.n}"></svg></div><div class="facts"><span><b>${lxDose(k)}</b></span><span>${e.g}</span></div><ul class="cues">${e.cue.map(c => `<li>${c}</li>`).join('')}</ul>${e.tip ? `<p class="mute">${e.tip}</p>` : ''}${sw('lxTog', lxOn(k), 'En la rutina', '', `data-v="${k}"`)}<div class="acts two"><a class="btn" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.yt)}">${I.video}YouTube</a>${e.v.length ? `<a class="btn" target="_blank" rel="noopener" href="${REEL(e.v[0])}">${I.video}Tu vídeo</a>` : ''}</div>`);
}
Object.assign(A, {
  lcaOpen() { closeSheet(); go(() => { UI.lca = 1; UI.lb = null; }); history.pushState({ ses: 1 }, ''); },
  lcaGo(e) { lcaStart(today(), e.dataset.v); }, lcaS(e) { setCfg('lcaS', +e.dataset.v); render(); }, emsMin(e) { setCfg('emsMin', +e.dataset.v); render(); },
  lxOpen: e => lxSheet(e.dataset.v), lxTog(e) { const k = e.dataset.v; setCfg('lcaOff', { ...C.lcaOff, [k]: lxOn(k) ? 1 : 0 }); e.setAttribute('aria-checked', lxOn(k)); render(); },
});
// Qué bloques están abiertos, para que no se cierren al repintar
document.addEventListener('toggle', ev => { const e = ev.target; if (e.dataset && e.dataset.lb) UI.lb = { ...(UI.lb || {}), [e.dataset.lb]: e.open }; }, true);
