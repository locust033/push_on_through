// ===== COMPENDIO =====
// Todos los ejercicios de la app y de los vídeos guardados, por músculo y por sitio, aunque no estén en la rutina.
// Cada uno es [clave, grupo, sitios]: «e» ejercicio, «l» bloque de rodilla, «s» estiramiento. Sitios: g gimnasio, c casa, r rodilla
const LGR = ['Pecho', 'Espalda', 'Hombro', 'Bíceps', 'Tríceps', 'Cuádriceps', 'Isquios', 'Glúteo', 'Aductores', 'Gemelo', 'Core', 'Saltos', 'Cardio', 'Movilidad', 'Estirar'];
const LXG = { tke: 'Cuádriceps', span: 'Cuádriceps', over: 'Cuádriceps', four: 'Cuádriceps', revn: 'Cuádriceps', wall: 'Cuádriceps', sit: 'Cuádriceps', ems: 'Cuádriceps', sol: 'Gemelo', tib: 'Gemelo', bri: 'Glúteo', hipf: 'Core', lat: 'Glúteo', rot: 'Glúteo', drop: 'Saltos', pogo: 'Saltos', step: 'Saltos', shuf: 'Saltos', brake: 'Saltos' };
const LIB = () => [...Object.keys(EX).map(k => ['e' + k, k === 'copen' ? 'Aductores' : EX[k].g, (/^h_/.test(k) ? '' : 'g') + (canHome(k) ? 'c' : '') + (EX[k].j || k === 'chair1' || k === 'stepdown' ? 'r' : '')]), ...Object.keys(LX).map(k => ['l' + k, LXG[k] || 'Movilidad', 'cr']), ...Object.keys(STRETCH).map(k => ['s' + k, 'Estirar', 'gc'])];
const libIt = q => q[0] === 'e' ? EX[q.slice(1)] : q[0] === 'l' ? LX[q.slice(1)] : STRETCH[q.slice(1)];
// En qué sesiones, bloques o circuitos está ahora
function libIn(q) {
  const k = q.slice(1), out = []; if (q[0] === 's') return ['Estirar']; if (q[0] === 'l') return k === 'ems' ? ['LCA'] : Object.values(LR).filter(R => R.ex.includes(k) && lxOn(k)).map(R => `LCA: ${R.n.toLowerCase()}`);
  const d = today(), ks = [...new Set([0, 1, 2, 3, 4, 5, 6].map(n => weekSes(C, d, n)))].filter(s => s !== 'rest'), has = h => ks.filter(s => dayExercises(h ? { [d]: { home: 1 } } : {}, C, d, s).list.some(i => i.id === k)).map(s => SES[s].n), a = has(0), b = a.length ? [] : has(1);
  if (a.length) out.push(a.join(', ')); if (b.length) out.push(`${b.join(', ')}, en casa`); for (const c in CIRC) if (CIRC[c].ex.includes(k)) out.push(`Circuito: ${CIRC[c].n.toLowerCase()}`);
  if (!out.length && k.startsWith('j_')) out.push(`Saltos: ${jWeeks(k)}`); if (!out.length && C.full && d < C.full && SES.full.ex.includes(k)) out.push(`Full body, desde el ${sdm(C.full)}`); return out;
}
const METS = [
  ['Método 3-7', () => 'Con un peso que harías unas 12 veces: 3, 4, 5, 6 y 7 repeticiones, con 15 s entre medias. Descansas 2:30 y repites. En 12 semanas, el bíceps creció un 9,6 % frente al 5,5 % de hacer 8 series de 6. Es un solo estudio.', () => { const on = Object.keys(C.m37 || {}).filter(k => is37(C, k)); return on.length ? `Puesto en: ${on.map(k => EX[k].n).join(', ')}` : 'Sin poner. Se activa dentro de un ejercicio de bíceps, tríceps, hombro o pecho'; }, [['Estudio', 'https://pubmed.ncbi.nlm.nih.gov/30756168/'], ['Tu vídeo', REEL(M37.v)]]],
  ['Una repetición más', () => 'Mismo peso y una repetición más cada semana. Al llegar al tope en todas las series, sube el peso y vuelve al mínimo. Es la regla 7-8-9 de tu captura, con el margen de cada ejercicio.', () => 'Puesto en todos los ejercicios con peso', []],
  ['Superserie', () => 'Dos ejercicios seguidos y se descansa al final. Ahorra tiempo cuando no usan el mismo músculo.', () => 'Puesta en aperturas con elevaciones laterales, y en elevaciones con face pull', []],
];
const libF = () => UI.libF || (UI.libF = { s: 't', g: '' });
function viewLib() {
  const f = libF(), all = LIB(), ok = all.filter(q => (f.s === 't' || q[2].includes(f.s)) && (!f.g || q[1] === f.g)), gs = LGR.filter(g => all.some(q => q[1] === g && (f.s === 't' || q[2].includes(f.s)))), add = UI.lib.d;
  const row = q => { const o = libIt(q[0]), w = libIn(q[0]); return `<li><button data-act="libIt" data-v="${q[0]}"><span class="th">${figureSvg(o.a, thumbT(o.a))}</span><span><b>${o.n}</b><small class="${w.length ? 'in' : ''}">${w.length ? w[0] : 'Fuera de tu rutina'}</small></span>${I.right}</button></li>`; };
  const circ = k => { const c = CIRC[k], x = lcaDone(today(), k); return `<details class="card lxb" data-lb="${k}" ${(UI.lb || {})[k] ? 'open' : ''}><summary><span class="th">${figureSvg(c.a, thumbT(c.a))}</span><span><b>${c.n}</b><small>${x ? `Hecho hoy, ${dur(x.s * 1e3)}` : `${plural(c.ex.length, 'ejercicio', 'ejercicios')}, ${lcaMin(k)} min`}</small></span></summary><p class="mute">${c.g}. Una serie de cada uno es una vuelta; entre vueltas, 1 min.</p><p class="fl">Vueltas</p>${seg_('circS', [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']], String(C.circS), 'Vueltas')}<ol class="lxl">${c.ex.map(e => `<li><button data-act="libIt" data-v="e${e}"><span class="th">${figureSvg(EX[e].a, thumbT(EX[e].a))}</span><span><b>${EX[e].n}</b><small>${lx(e).r} repeticiones${EX[e].one ? ' por lado' : ''}</small></span>${I.right}</button></li>`).join('')}</ol><div class="acts two">${btn('lcaGo', x ? 'Otra vez' : 'Empezar', 'pri', `data-v="${k}"`)}<a class="btn" target="_blank" rel="noopener" href="${REEL(c.v)}">${I.video}Tu vídeo</a></div></details>`; };
  const met = f.g === 'met', chip = (g, n) => `<button data-act="libG" data-v="${g}" class="${f.g === g ? 'on' : ''}" aria-pressed="${f.g === g}">${n}</button>`;
  return `<div class="page lib"><header class="shead"><button class="ib" data-act="back" aria-label="Volver">${I.left}</button><div><h1>Ejercicios</h1><p>${add ? `Elige uno para ${add === today() ? 'hoy' : dLong(add)}` : `${all.length} guardados, estén o no en tu rutina`}</p></div></header>
  <div class="libg"><div class="top">${seg_('libS', [['t', 'Todos'], ['g', 'Gimnasio'], ['c', 'Casa'], ['r', 'Rodilla']], f.s, 'Dónde')}<div class="fil">${chip('', 'Todo')}${gs.map(g => chip(g, g)).join('')}${add ? '' : chip('met', 'Métodos')}</div></div>
  ${!add && !f.g && f.s !== 'g' && f.s !== 'r' ? `<h2>Circuitos en casa</h2><div class="circs">${Object.keys(CIRC).map(circ).join('')}</div>` : ''}
  ${met ? METS.map(([n, t, w, ls]) => `<section class="card met"><h2>${n}</h2><p>${t()}</p><p class="mute">${w()}</p>${ls.length ? `<div class="acts two">${ls.map(([l, u]) => `<a class="btn" target="_blank" rel="noopener" href="${u}">${l}</a>`).join('')}</div>` : ''}</section>`).join('') : gs.filter(g => !f.g || f.g === g).map(g => { const L = ok.filter(q => q[1] === g); return L.length ? `<h2>${g}<small>${L.length}</small></h2><ul class="libl">${L.map(row).join('')}</ul>` : ''; }).join('')}</div></div>`;
}
VIEWS.lib = viewLib;
// Ficha de un ejercicio
function libSheet(q) {
  const k = q.slice(1); if (q[0] === 'l' && k !== 'ems') return lxSheet(k); const o = libIt(q), e = q[0] === 'e' ? o : null, w = libIn(q), d = UI.lib && UI.lib.d || today(), ses = planOf(S.d, C, d).ses, L = e && ses !== 'rest' ? sesListOf(d).map(i => i.id) : [], can = e && !e.j && ses !== 'rest' && d >= today() && !L.includes(k), p = e && rx(C, k), vs = (o.v || []).filter(Boolean), cue = Array.isArray(o.cue) ? o.cue : [o.cue];
  openSheet(`<h2>${o.n}</h2><div class="stage lxst"><svg viewBox="0 -18 240 214" class="fig" ${e && e.band != null ? `style="--gom:${BANDS[e.band].c}"` : ''} data-play="${o.a}" role="img" aria-label="Animación: ${o.n}"></svg></div>
  <p class="mlive">${ANIM[o.a].m.map(m => `<span data-m="${m}">${capz(MUSC[m] || m)}</span>`).join('')}</p>
  <div class="facts">${e ? `<span><b>${repsTxt({ id: k, ...p })}</b>${e.one ? ' por lado' : ''}</span>${e.tp ? `<span><b>${e.tp.join('-')}</b> bajar, pausa y subir</span>` : ''}` : o.h ? '' : `<span><b>${o.s || 30} s</b></span>`}<span>${w.length ? w.join('. ') : 'Fuera de tu rutina'}</span></div>
  <ul class="cues">${cue.map(c => `<li>${c}</li>`).join('')}</ul>${e && can37(k) ? `<p class="mute">Se puede hacer con el método 3-7.</p>` : ''}
  ${can ? btn('libAdd', `${I.plus}Añadir a ${d === today() ? 'hoy' : dLong(d)}, ${SES[ses].n}`, 'pri wide', `data-v="${k}" data-d="${d}"`) : e && L.includes(k) ? `<p class="hrok">${I.check}<span>Ya está en la sesión de ${d === today() ? 'hoy' : dLong(d)}.</span></p>` : ''}
  <div class="acts two">${o.yt ? `<a class="btn" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(o.yt)}">${I.video}YouTube</a>` : ''}${vs.length ? `<a class="btn" target="_blank" rel="noopener" href="${REEL(vs[0])}">${I.video}Tu vídeo</a>` : ''}</div>`);
}
const sesListOf = d => dayExercises(S.d, C, d, planOf(S.d, C, d).ses, kneeState(d) !== 'g').list;
Object.assign(A, {
  libOpen(e) { closeSheet(); go(() => { UI.lib = { d: (e && e.dataset && e.dataset.d) || null }; UI.lb = null; UI.libF = null; }); history.pushState({ ses: 1 }, ''); },
  libS(e) { libF().s = e.dataset.v; libF().g = ''; render(); }, libG(e) { libF().g = e.dataset.v; render(); scrollTo(0, 0); }, libIt: e => libSheet(e.dataset.v), circS(e) { setCfg('circS', +e.dataset.v); render(true); },
  libAdd(e) { const d = e.dataset.d, k = e.dataset.v; setDay(d, 'add', [...new Set([...(day(d).add || []), k])]); closeSheet(); const back = UI.lib && UI.lib.d; if (back) go(() => { UI.lib = null; }); else render(true); toast(`Añadido: ${EX[k].n.toLowerCase()}`); },
  addDel(e) { const d = UI.ses.d; setDay(d, 'add', (day(d).add || []).filter(k => k !== e.dataset.id)); UI.open = null; render(); toast('Quitado de este día'); },
});
