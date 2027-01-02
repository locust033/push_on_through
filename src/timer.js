// ===== TEMPORIZADOR A PANTALLA COMPLETA =====
// Fondo liso, número enorme y cambio de color en la recta final. Se guarda la hora de fin: aunque salgas de la app, no se desajusta.
const PAL = {
  arco: ['#e4002b', '#ff6a00', '#ffc400', '#2fb344', '#0091e6', '#5b3df5', '#c21fb0', '#ff3d7f', '#00a99d', '#00875a'],
  fuego: ['#8f0d00', '#c21500', '#e8330a', '#ff5b14', '#ff8a1f', '#ffb52e', '#e8330a', '#b30f00', '#ff6a00', '#3a0500'],
  cielo: ['#062a4f', '#0a4b8c', '#0a74c9', '#1d9bf0', '#5cc3ff', '#a8e3ff', '#1d9bf0', '#0a74c9', '#0a4b8c', '#02172e'],
  lima: ['#2b3a00', '#4f6b00', '#7fa600', '#b2d900', '#d8f500', '#f1ff66', '#b2d900', '#7fa600', '#d8f500', '#1a2400'],
  gris: ['#111111', '#2b2b2b', '#4a4a4a', '#6e6e6e', '#979797', '#c4c4c4', '#ececec', '#979797', '#4a4a4a', '#000000'],
};
const PAL_N = { app: 'De la app', arco: 'Arcoíris', fuego: 'Fuego', cielo: 'Cielo', lima: 'Lima', gris: 'Grises', azar: 'Al azar', mio: 'Los míos' };
const SWATCH = ['#e4002b', '#ff6a00', '#ffc400', '#c3e600', '#2fb344', '#00a99d', '#0091e6', '#0a4b8c', '#5b3df5', '#c21fb0', '#ff3d7f', '#ffffff', '#8c8c8c', '#111111'];
// La gama del tema que lleve la app en ese momento. Con «Mi color», tonos más oscuros y más claros de ese color
const toward = (h, k) => { const c = rgb(h); return '#' + [c.red, c.green, c.blue].map(v => Math.round((k < 0 ? v * (1 + k) : v + (1 - v) * k) * 255).toString(16).padStart(2, '0')).join(''); };
function appBase() { const a = /^#[0-9a-f]{6}$/i.test(C.accent) ? C.accent : '#8a3ffc', l = lum(a); return C.theme !== 'propio' ? { fuego: '#e8330a', cielo: '#0a74c9', lima: '#b2d900', gris: '#4a4a4a' }[C.theme] || '#b2d900' : l < .02 ? toward(a, .28) : l > .85 ? toward(a, -.22) : a; }
const appPal = () => PAL[C.theme] || [-.6, -.38, -.18, 0, .26, .5, 0, -.3, .14, -.7].map(k => toward(appBase(), k));
const palOf = k => k === 'app' ? appPal() : k === 'mio' && C.timer.mine.length > 1 ? C.timer.mine : PAL[k] || PAL.arco;
// Un color cualquiera, siempre vivo y distinto del anterior. La semilla cambia en cada descanso
function anyCol(seed, n) { const h = (seed * 360 + n * 137.508) % 360, l = .42 + ((seed * 7 + n * .37) % 1) * .16, f = q => { const k = (q + h / 30) % 12, v = l - .85 * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(v * 255).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }
const STY_N = { redondo: 'Redondo', gigante: 'Gigante', digital: 'Digital', analogico: 'Analógico' };
const lum = h => { const c = rgb(h), f = v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); return .2126 * f(c.red) + .7152 * f(c.green) + .0722 * f(c.blue); };
const inkOn = h => lum(h) > .3 ? '#111111' : '#ffffff';
const SEG7 = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
const SEGP = { a: 'M14 6h52l-9 11H23z', b: 'M70 10v52l-10-8V20z', c: 'M70 72v52l-10-10V80z', d: 'M14 128h52l-9-11H23z', e: 'M10 72v52l10-10V80z', f: 'M10 10v52l10-8V20z', g: 'M16 67l8-6h32l8 6-8 6H24z' };
function digital(txt) { let x = 0, o = ''; for (const ch of txt) { if (ch === ':') { o += `<g transform="translate(${x} 0)"><rect x="8" y="42" width="13" height="13"/><rect x="8" y="82" width="13" height="13"/></g>`; x += 30; continue; } o += `<g transform="translate(${x} 0) skewX(-4)">${Object.entries(SEGP).map(([k, d]) => `<path d="${d}" opacity="${SEG7[ch].includes(k) ? 1 : .1}"/>`).join('')}</g>`; x += 82; } return `<svg viewBox="-10 0 ${x + 10} 134" class="t-dig" aria-hidden="true">${o}</svg>`; }
function analog(left, total) {
  const a = left % 60 * 6, m = left / 60 * 6 * 5, tick = Array.from({ length: 60 }, (_, i) => `<path d="M100 ${i % 5 ? 12 : 9}V${i % 5 ? 16 : 22}" stroke-width="${i % 5 ? 1.4 : 4}" transform="rotate(${i * 6} 100 100)"/>`).join('');
  return `<svg viewBox="0 0 200 200" class="t-ana" aria-hidden="true"><circle cx="100" cy="100" r="96" stroke-width="5" fill="none"/>${tick}<path d="M100 100V52" stroke-width="7" transform="rotate(${m} 100 100)" stroke-linecap="round"/><path d="M100 118V24" stroke-width="3" transform="rotate(${a} 100 100)" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="currentColor"/></svg>`;
}
const mmss = s => { s = Math.max(0, Math.ceil(s)); return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s); };
// En el iPhone, la franja de la hora toma el color de fondo de la página o del elemento fijo que esté arriba: se pintan los dos
function tint(col) { for (const e of [document.documentElement, document.body, document.getElementById('edge')]) if (e) e.style.backgroundColor = col || ''; if (T.el) T.el.style.backgroundColor = col || ''; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = col || getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); }
const greyed = h => { const c = rgb(h), g = (.2126 * c.red + .7152 * c.green + .0722 * c.blue) * 255 * .72 * .65 + 26 * .35, x = Math.round(g).toString(16).padStart(2, '0'); return '#' + x + x + x; };
const T = { el: null, last: -1, col: '', game: null, opt: false, phr: 0, raf: 0 };
let AC = null, wake = null;
function audio() { try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }
function beep(f = 880, d = .12, when = 0) { if (!C.timer.sound || !AC) return; try { const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02); } catch (e) {} }
async function awake(on) { try { if (on) { if (!wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } else if (wake) { await wake.release(); wake = null; } } catch (e) {} }
// kind: 'rest' descanso · 'work' serie por tiempo · 'free' libre
function startTimer(sec, o = {}) { audio(); S.loc.timer = { end: Date.now() + sec * 1000, total: sec, seed: Math.random(), kind: o.kind || 'rest', next: o.next || '', sip: !!o.sip, done: o.done || null }; T.phr = Math.floor(Math.random() * Math.max(1, C.phrases.length)); if (o.sip) { const W = C.phrases.map((p, i) => /water|sip\b|drink|hydrat|agua|beb|trago/i.test(p) ? i : -1).filter(i => i >= 0); if (W.length) T.phr = W[Math.floor(Math.random() * W.length)]; } T.last = -1; T.opt = false; persist(true); openTimer(); }
const tLeft = () => { const t = S.loc.timer; return !t ? 0 : t.pause != null ? t.pause : (t.end - Date.now()) / 1000; };
function openTimer() {
  if (!S.loc.timer) return; awake(true); closeTimerEl(); const sq = (S.loc.timer.done || {}).stq, q_ = sq && sq[S.loc.timer.done.k], Z = q_ && (q_.x ? lx(q_.x) : STRETCH[q_.id]), el = document.createElement('div'); el.className = 'timer' + (Z ? ' stretching' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Temporizador'); document.body.appendChild(el); document.body.classList.add('noscroll'); T.el = el; T.last = -1; T.col = '';
  el.innerHTML = `<div class="t-bg"></div><div class="t-wipe"></div><div class="t-top"><button data-act="tMin" class="t-ib" aria-label="Minimizar">${I.down}</button><span class="t-kind"></span><button data-act="tOpt" class="t-ib" aria-label="Personalizar" aria-expanded="false">${I.gear}</button></div>
  <div class="t-main">${Z ? `<div class="t-sn"><b class="${Z.n.length > 20 ? 'lng' : ''}">${Z.n}</b><span>${q_.x ? lxCount(q_) : q_.side ? (q_.side === 1 ? 'Lado izquierdo' : 'Lado derecho') : ''}</span></div><svg viewBox="0 -18 240 214" class="fig t-fig" ${Z.gom ? `style="--gom:${Z.gom}"` : ''} aria-hidden="true"></svg>` : ''}<div class="t-num" aria-live="off"></div><p class="t-phr"></p></div><div class="t-gamebox" hidden></div>
  <div class="t-low"><p class="t-next"></p><div class="t-btns"><button data-act="tAdd" data-v="-15">−15 s</button><button data-act="tPause" class="t-pause"></button><button data-act="tAdd" data-v="15">+15 s</button></div><div class="t-btns two">${Z ? `<button data-act="tStop">${q_.x ? 'Dejarlo aquí' : 'Dejar de estirar'}</button>` : `<button data-act="tBored">${I.game}<span>¿Te aburres?</span></button>`}<button data-act="tSkip">Saltar</button></div>
  <button class="t-sip" data-act="sip" hidden>${sipTxt()}</button></div>`; T.fig = Z ? playFig(el.querySelector('.t-fig'), Z.a) : null;
  loopTimer();
}
// La partida a medias se guarda para el siguiente descanso
function stopGame() { if (!T.game) return; T.saved = T.saved || {}; T.saved[T.game.id] = T.game.save(); T.game.stop(); T.game = null; }
function closeTimerEl() { stopGame(); if (T.el) { T.el.remove(); T.el = null; T.opt = false; topTint(); } document.body.classList.remove('noscroll'); }
// Todo lo que se puede cambiar del temporizador, detrás de la ruedecita. La cuenta sigue mientras tanto.
const mini = k => k === 'digital' ? digital('45') : k === 'analogico' ? analog(45, 60) : k === 'redondo' ? '<svg viewBox="0 0 200 200" class="t-ring"><circle cx="100" cy="100" r="88" class="r0"/><circle cx="100" cy="100" r="88" class="r1" pathLength="100" stroke-dasharray="75 100"/></svg><span>45</span>' : '<span>45</span>';
function timerOpts() {
  const t = C.timer, sws = [...new Set([...SWATCH, ...t.own, ...(t.dyn ? t.mine : ['azar', 'app'].includes(t.solid) ? [] : [t.solid])])], pal = k => k === 'azar' ? '<i class="az">?</i>' : `<i>${palOf(k).slice(0, 5).map(c => `<b style="background:${esc(c)}"></b>`).join('')}</i>`;
  const grid = (on, lab) => `<div class="t-sw" role="group" aria-label="${lab}">${sws.map(c => `<button data-act="tCol" data-v="${esc(c)}" class="${on(c) ? 'on' : ''}" aria-pressed="${on(c)}" aria-label="Color ${esc(c)}" style="--c:${esc(c)};--k:${inkOn(c)}">${on(c) ? I.check : ''}</button>`).join('')}<label class="t-add" aria-label="Otro color">${I.plus}<input type="color" data-ch="tOwn" value="#ff3d7f"></label></div>`;
  return `<div class="t-sty" role="group" aria-label="Reloj">${Object.keys(STY_N).map(k => `<button data-act="tStyle" data-v="${k}" class="${t.style === k ? 'on' : ''}" aria-pressed="${t.style === k}"><i class="mini m-${k}">${mini(k)}</i>${STY_N[k]}</button>`).join('')}</div>
    ${sw('tDyn', t.dyn, 'Los colores van cambiando', t.dyn ? 'Cada 10 s, y cada segundo al final' : 'Ahora, un solo color todo el descanso')}
    ${t.dyn ? `<div class="t-pal" role="group" aria-label="Colores">${Object.keys(PAL_N).map(k => `<button data-act="tPal" data-v="${k}" class="${t.pal === k ? 'on' : ''}" aria-pressed="${t.pal === k}">${pal(k)}${PAL_N[k]}</button>`).join('')}</div>${t.pal === 'mio' ? grid(c => t.mine.includes(c), 'Elige los tuyos') : ''}`
    : `${grid(c => t.solid === c, 'Elige un color')}${sw('tApp', t.solid === 'app', 'El color de la app', 'Cambia si cambias el tema')}${sw('tRnd', t.solid === 'azar', 'Al azar', 'Un color distinto en cada descanso')}`}
    ${sw('tPhr', t.phr, 'Frases')}${sw('tSound', t.sound, 'Sonido al acabar')}`;
}
function paintOpt() {
  if (!T.el) return; let p = T.el.querySelector('.t-opt'); T.el.querySelector('[data-act=tOpt]').setAttribute('aria-expanded', !!T.opt);
  if (!T.opt) { if (p) p.remove(); return; }
  if (!p) { p = document.createElement('div'); p.className = 't-opt'; T.el.appendChild(p); }
  const y = (p.querySelector('.t-obox') || {}).scrollTop || 0;
  p.innerHTML = `<div class="t-obk" data-act="tOpt"></div><div class="t-obox ${y || p.dataset.v ? 'still' : ''}" role="dialog" aria-label="Personalizar el temporizador"><div class="t-oh"><h2>Tu temporizador</h2><button class="ib" data-act="tOpt" aria-label="Cerrar">${I.x}</button></div>${timerOpts()}</div>`; p.dataset.v = 1; p.querySelector('.t-obox').scrollTop = y;
}
const redraw = () => { if (!T.el) return render(); T.last = -1; T.col = ''; paintOpt(); };
const setT = o => { setCfg('timer', { ...C.timer, ...o }); redraw(); };
// Color según el tiempo: uno cada 10 s y, en los últimos 10, uno por segundo
function timerColor(left) {
  const c = C.timer, s = Math.ceil(left), n = s <= 10 ? 10 - s : Math.floor(s / 10), seed = (S.loc.timer || {}).seed || 0;
  if (!c.dyn) return c.solid === 'azar' ? anyCol(seed, 0) : c.solid === 'app' ? appBase() : c.solid;
  if (c.pal === 'azar') return anyCol(seed, s <= 10 ? 100 + s : n);
  const p = palOf(c.pal); return p[n % p.length];
}
function loopTimer() {
  cancelAnimationFrame(T.raf); const t = S.loc.timer; if (!t || !T.el) return;
  const left = tLeft(), s = Math.max(0, Math.ceil(left)), el = T.el, W = t.done || {}, Q = W.lca && W.stq[W.k];
  if (Q && T.fig) { T.fig.playing = t.pause == null; if (t.kind === 'lca' && !lx(Q.x).h && !lx(Q.x).t) T.fig.t = Math.max(0, t.total - left) % animDur(ANIM[lx(Q.x).a]); }
  if (s !== T.last) {
    const first = T.last < 0, col = timerColor(Math.max(1, left)); T.last = s;
    if (col !== T.col) { const w = el.querySelector('.t-wipe'), bg = el.querySelector('.t-bg'); bg.style.background = T.col || col; w.style.background = col; w.classList.remove('go'); void w.offsetWidth; if (!first) w.classList.add('go'); else bg.style.background = col; T.col = col; tint(col); el.style.setProperty('--ti', inkOn(col)); el.style.setProperty('--tb', col);  }
    const st = C.timer.style, txt = mmss(left), num = el.querySelector('.t-num'); num.className = 't-num s-' + st + (s <= 10 ? ' last' : '') + (txt.length > 3 ? ' long' : '') + (txt[0] === '1' ? ' one' : '');
    num.innerHTML = st === 'digital' ? digital(txt) : st === 'analogico' ? analog(s, t.total) + `<span class="t-small">${txt}</span>` : st === 'redondo' ? `<svg viewBox="0 0 200 200" class="t-ring" aria-hidden="true"><circle cx="100" cy="100" r="92" class="r0"/><circle cx="100" cy="100" r="92" class="r1" pathLength="100" stroke-dasharray="${Math.max(0, Math.min(100, left / t.total * 100))} 100"/></svg><span>${txt}</span>` : `<span>${txt}</span>`;
    if (!first && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const q = num.querySelector('span:not(.t-small)') || num.firstElementChild; q.animate([{ transform: `scale(${s <= 10 ? 1.28 : 1.05})` }, { transform: 'scale(1)' }], { duration: s <= 10 ? 420 : 240, easing: 'cubic-bezier(.2,.9,.3,1.3)' }); }
    el.querySelector('.t-kind').textContent = Q ? (t.kind === 'lca' ? 'Dale' : Q.pre > 20 ? 'Descansa' : 'Prepárate') + (Q.js > 1 ? `, ${Q.c ? 'vuelta' : 'serie'} ${Q.j} de ${Q.js}` : '') : { rest: 'Descanso', work: t.total >= 180 ? 'Dale' : 'Aguanta', swap: 'Cambia de lado', free: 'Temporizador', stretch: 'Estira', stswap: 'Prepárate' }[t.kind] + ((t.done || {}).stq ? `, ${t.done.k + 1} de ${t.done.stq.length}` : '');
    el.querySelector('.t-next').textContent = t.next ? 'Luego: ' + t.next : ''; el.querySelector('.t-pause').textContent = t.pause != null ? 'Seguir' : 'Pausa';
    el.querySelector('.t-sip').hidden = t.kind !== 'rest'; const bo = el.querySelector('[data-act=tBored]'); if (bo) bo.hidden = t.kind === 'work' || t.kind === 'swap';
    const ph = el.querySelector('.t-phr'); if (Q) el.querySelector('.t-sn span').textContent = lxCount(Q, t.kind === 'lca' ? t.total - left : null); ph.textContent = Q ? lx(Q.x).cue[Math.floor((t.total - s) / 7) % lx(Q.x).cue.length] : (t.done || {}).stq ? STRETCH[t.done.stq[t.done.k].id].cue : C.timer.phr && C.phrases.length ? C.phrases[(T.phr + Math.floor((t.total - s) / 25)) % C.phrases.length] : '';
    if (!first && t.pause == null && s > 0 && s <= 3) beep(660);
  }
  if (left <= 0 && t.pause == null) return endTimer(true);
  T.raf = requestAnimationFrame(loopTimer);
}
function endTimer(rang) {
  const t = S.loc.timer; if (!t) return; const late = (Date.now() - t.end) / 1000; S.loc.timer = null; persist(true); cancelAnimationFrame(T.raf);
  if (rang && late < 4) { beep(990, .16); beep(1320, .3, .17); try { navigator.vibrate && navigator.vibrate([200, 80, 200]); } catch (e) {} }
  if (rang && T.game && T.el) return freeze(t);
  closeTimerEl(); applyTheme(); const w = t.done; if (w && w.stq) return (w.lca ? lcaNext : strNext)(t, rang, late);
  if (w && w.sec && late < 60) {
    if (t.kind === 'swap') return startWork({ ...w, side: 2 });
    if (rang && w.side === 1) return startTimer(8, { kind: 'swap', next: `${EX[w.id].n}, el otro lado`, done: w });
  }
  if (w && w.went && rang) { finishTimed(w); if (late < 60 && UI.ses && UI.ses.d === w.d && UI.open && curEx().i && curEx().i.id === w.id) { render(); return allSets() || afterSet(); } }
  render(); if (rang && t.kind === 'rest' && late < 60) toast('¡A por la siguiente!');
}
// ----- Estirar: una cadena de temporizadores, con 6 s para colocarse entre uno y otro -----
const strSec = (id, len = C.strLen) => { const s = STRETCH[id].s; return len === 'c' ? (s > 40 ? 30 : 20) : len === 'l' ? (s > 40 ? 60 : 40) : s; };
const strIds = (d, set) => (STR_FOR[set || SES[planOf(S.d, C, d).ses].k] || STR_FOR.rest);
const strOn = ids => ids.filter(k => !C.strOff.includes(k));
const footOn = d => { const p = planOf(S.d, C, d); return (p.foot || !!p.match) && !illOf(day(d)) && !(d === today() && kneeState(d) === 'r'); };
const calfWhy = d => footOn(d) ? 'Hoy hay fútbol' : SES[planOf(S.d, C, d).ses].k === 'leg' && !skipOf(day(d)) ? 'Hoy toca pierna' : footOn(addD(d, 1)) ? 'Mañana hay fútbol' : footOn(addD(d, -1)) ? 'Ayer hubo fútbol' : '';
// Gemelo y sóleo van dos veces, alternando, si hay motivo
const strQ = (d, ids) => { const c = ids.filter(k => k === 'gem' || k === 'sol'); return C.calf2 && calfWhy(d) ? [...c, ...ids] : ids; };
const strMin = ids => Math.max(1, Math.round(ids.reduce((s, k) => s + (strSec(k) + 6) * (STRETCH[k].one ? 2 : 1), 0) / 60));
const strLab = q => STRETCH[q.id].n + (q.side ? (q.side === 1 ? ', lado izquierdo' : ', lado derecho') : '');
function startStretch(d, ids, back) { const stq = ids.flatMap(id => STRETCH[id].one ? [{ id, side: 1 }, { id, side: 2 }] : [{ id }]); if (stq.length) strStep({ stq, k: 0, d, back, tot: 0 }, 'stswap'); }
function strStep(w, kind) { const n = w.stq[w.k + 1]; startTimer(kind === 'stswap' ? 6 : strSec(w.stq[w.k].id), { kind, done: w, next: n ? strLab(n) : 'Listo' }); }
function strNext(t, rang, late) {
  const w = { ...t.done }; if (t.kind === 'stretch') w.tot += Math.max(0, Math.min(t.total, rang ? t.total : t.total - (t.pause != null ? t.pause : Math.max(0, (t.end - Date.now()) / 1000))));
  if (rang && late > 90) return strEnd(w); if (t.kind === 'stswap') return strStep(w, 'stretch'); w.k++; return w.k < w.stq.length ? strStep(w, 'stswap') : strEnd(w, 1);
}
function strEnd(w, full) { if (w.tot > 10) okFree(w.d, 'str'), setDay(w.d, 'str', { s: Math.round(((day(w.d).str || {}).s || 0) + w.tot), at: Date.now() }); render(); if (w.tot > 10) toast(full ? 'Estiramientos hechos' : 'Apuntado lo que has estirado'); if (w.back) A.endSes({ dataset: { d: w.d } }); }
// Se acaba el descanso en mitad de una partida: todo se congela en gris y toca volver
const BACK = ['Back to work', 'Time to lift', 'Break’s over'];
function freeze(t) {
  T.game.pause(); T.opt = false; paintOpt(); const el = T.el; el.classList.add('frozen'); tint(greyed(T.col || '#555555')); const d = document.createElement('div'); d.className = 't-frz'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-label', 'Fin del descanso');
  d.innerHTML = `<p class="t-back">${BACK[Math.floor(Math.random() * BACK.length)]}</p>${t.next ? `<p class="t-frn">Ahora: ${esc(t.next)}</p>` : ''}<button data-act="tBack" disabled>Vamos</button>${T.game.save() ? '<p class="t-frs">Tu partida se queda guardada para el próximo descanso</p>' : ''}`;
  // medio segundo sin botón, para no cerrarlo sin querer con el último toque del juego
  el.appendChild(d); setTimeout(() => { const b = d.querySelector('button'); b.disabled = false; b.focus({ preventScroll: true }); }, 600);
}
// Con el temporizador minimizado sigue contando en la barra de abajo
setInterval(() => { const t = S.loc.timer; if (!t || T.el) return; const c = document.querySelector('.t-chip b'); if (c) c.textContent = mmss(tLeft()); if (t.pause == null && t.end <= Date.now()) endTimer(true); else if (t.pause == null && tLeft() <= 3 && tLeft() > 0) beep(660, .09); }, 1000);

// ===== MINIJUEGOS PARA EL DESCANSO =====
function openGame(which) {
  const box = T.el && T.el.querySelector('.t-gamebox'); if (!box) return; stopGame(); setCfg('game', which); T.el.classList.add('playing'); box.hidden = false;
  box.innerHTML = `<div class="g-tabs"><button data-act="gPick" data-v="salta" class="${which === 'salta' ? 'on' : ''}">Pesa saltarina</button><button data-act="gPick" data-v="raya" class="${which === 'raya' ? 'on' : ''}">Tres en raya</button><button data-act="gClose" aria-label="Cerrar juego">${I.x}</button></div><div class="g-stage"></div>`;
  T.game = (which === 'raya' ? gameRaya : gameSalta)(box.querySelector('.g-stage'), (T.saved || {})[which]); T.game.id = which;
}
function closeGame() { stopGame(); if (T.el) { T.el.classList.remove('playing'); T.el.querySelector('.t-gamebox').hidden = true; } }
// La pesa salta de plataforma en plataforma y esquiva discos. Un toque = salto; dos toques = doble salto.
function gameSalta(stage, saved) {
  stage.innerHTML = `<canvas aria-label="Juego: toca para saltar"></canvas><p class="g-hint">Toca para saltar. Dos toques, doble salto.</p>`; const cv = stage.querySelector('canvas'), x = cv.getContext('2d'), W = 360, H = 230; let run = true, raf, last = performance.now();
  const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; x.scale(dpr, dpr);
  let g; const reset = () => { g = { y: 120, vy: 0, jumps: 0, sc: 0, v: 128, dead: 0, t: 0, pl: [{ x: -20, w: 330, y: 176, c: 0, d: [] }], rot: 0 }; }; reset(); if (saved) g = { ...saved, wait: 1 };
  const add = () => { const p = g.pl[g.pl.length - 1], gap = 44 + Math.random() * (34 + g.v * .16), w = 110 + Math.random() * 130, y = Math.max(104, Math.min(190, p.y + (Math.random() * 74 - 37))), d = []; if (w > 165 && g.sc > 6 && Math.random() < .6) d.push(w * (.5 + Math.random() * .22)); g.pl.push({ x: p.x + p.w + gap, w, y, d }); };
  const jump = e => { if (e) e.preventDefault(); if (!run) return; if (g.wait) { g.wait = 0; return; } if (g.dead) { if (g.t - g.dead > .45) reset(); return; } if (g.jumps < 2) { g.vy = g.jumps ? -300 : -345; g.jumps++; } };
  const key = e => { if (e.code === 'Space' || e.code === 'ArrowUp') jump(e); };
  cv.addEventListener('pointerdown', jump); addEventListener('keydown', key);
  const face = (px, py, r) => { x.save(); x.translate(px, py); x.rotate(r); x.lineWidth = 6; x.strokeStyle = x.fillStyle; x.beginPath(); x.arc(0, -15, 9, Math.PI, 0); x.lineTo(8, -6); x.moveTo(-9, -15); x.lineTo(-8, -6); x.stroke(); x.beginPath(); x.arc(0, 2, 15, 0, 7); x.fill(); x.fillStyle = g.ink === '#ffffff' ? '#111' : '#fff'; if (g.dead) { x.fillRect(-8, -1, 5, 2.4); x.fillRect(3, -1, 5, 2.4); } else { x.beginPath(); x.arc(-5, 0, 2.6, 0, 7); x.arc(5, 0, 2.6, 0, 7); x.fill(); } x.beginPath(); x.lineWidth = 2; x.strokeStyle = x.fillStyle; x.arc(0, g.dead ? 10 : 4, 4, g.dead ? Math.PI : .2, g.dead ? 0 : Math.PI - .2); x.stroke(); x.restore(); };
  const step = now => { if (!run) return; const dt = Math.min(.034, (now - last) / 1000); last = now; g.t += dt; g.ink = getComputedStyle(T.el || document.body).getPropertyValue('--ti').trim() || '#fff';
    if (!g.dead && !g.wait) { g.v = Math.min(270, g.v + dt * 4); g.sc += dt * g.v / 60; const oy = g.y; g.vy += 900 * dt; g.y += g.vy * dt; for (const p of g.pl) { p.x -= g.v * dt; }
      if (g.pl[0].x + g.pl[0].w < -30) g.pl.shift(); while (g.pl[g.pl.length - 1].x < W + 60) add();
      for (const p of g.pl) { if (g.vy >= 0 && 76 > p.x && 56 < p.x + p.w && oy + 17 <= p.y + 2 && g.y + 17 >= p.y) { g.y = p.y - 17; g.vy = 0; g.jumps = 0; } for (const d of p.d) if (Math.abs(p.x + d - 66) < 19 && g.y + 14 > p.y - 24) g.dead = g.t; }
      g.rot = g.jumps ? g.rot + dt * 7 : 0; if (g.y > H + 30) g.dead = g.t; if (g.dead) { const b = Math.floor(g.sc); if (b > (S.loc.best.salta || 0)) { S.loc.best.salta = b; persist(); } } }
    x.clearRect(0, 0, W, H); x.fillStyle = g.ink; for (const p of g.pl) { x.globalAlpha = .9; x.beginPath(); x.roundRect(p.x, p.y, p.w, 12, 5); x.fill(); x.globalAlpha = .28; x.fillRect(p.x + 14, p.y + 12, 7, H); x.fillRect(p.x + p.w - 21, p.y + 12, 7, H); x.globalAlpha = 1; for (const d of p.d) { x.beginPath(); x.roundRect(p.x + d - 5, p.y - 26, 10, 26, 3); x.fill(); x.beginPath(); x.roundRect(p.x + d - 11, p.y - 19, 5, 19, 2); x.fill(); } }
    face(66, Math.min(g.y, H + 40), g.rot); x.fillStyle = g.ink; x.font = '700 20px Archivo, sans-serif'; x.textAlign = 'right'; x.fillText(Math.floor(g.sc) + ' m', W - 12, 28); x.font = '600 12px Archivo, sans-serif'; x.globalAlpha = .75; x.fillText('Récord: ' + (S.loc.best.salta || 0) + ' m', W - 12, 46); x.globalAlpha = 1;
    if (g.wait) { x.textAlign = 'center'; x.font = '800 24px Archivo, sans-serif'; x.fillText('Toca para seguir', W / 2, 92); }
    if (g.dead) { x.textAlign = 'center'; x.font = '800 24px Archivo, sans-serif'; x.fillText('Toca y otra vez', W / 2, 92); }
    raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
  return { stop() { run = false; cancelAnimationFrame(raf); removeEventListener('keydown', key); }, pause() { run = false; cancelAnimationFrame(raf); }, save: () => g.dead || g.sc < 1 ? null : g, state: () => g };
}
function gameRaya(stage, saved) {
  let b, over; const LN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]; const win = p => LN.find(l => l.every(i => b[i] === p)), free = () => b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
  const pick = p => { for (const l of LN) { const e = l.filter(i => !b[i]); if (e.length === 1 && l.filter(i => b[i] === p).length === 2) return e[0]; } return -1; };
  const cpu = () => { let i = pick('O'); if (i < 0 && Math.random() < .8) i = pick('X'); const f = free(); if (i < 0) i = !b[4] && Math.random() < .6 ? 4 : f[Math.floor(Math.random() * f.length)]; b[i] = 'O'; };
  const paint = () => { const w = win('X') || win('O'); stage.innerHTML = `<div class="raya">${b.map((v, i) => `<button data-i="${i}" aria-label="Casilla ${i + 1}${v ? ', ' + v : ''}" class="${w && w.includes(i) ? 'w' : ''}">${v === 'X' ? '<svg viewBox="0 0 40 40"><path d="M9 9l22 22M31 9L9 31"/></svg>' : v === 'O' ? '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12"/></svg>' : ''}</button>`).join('')}</div><p class="g-hint">${over || 'Eres la X. Te toca.'}</p>`; };
  const reset = () => { b = Array(9).fill(''); over = ''; paint(); }; const score = S.loc.best.raya || 0;
  const click = e => { const t = e.target.closest('[data-i]'); if (over) return reset(); if (!t || b[+t.dataset.i]) return; b[+t.dataset.i] = 'X'; if (win('X')) { S.loc.best.raya = (S.loc.best.raya || 0) + 1; persist(); over = `¡Ganas! Llevas ${S.loc.best.raya}. Toca para otra.`; } else if (!free().length) over = 'Empate. Toca para otra.'; else { cpu(); if (win('O')) over = 'Gana la máquina. Toca para la revancha.'; else if (!free().length) over = 'Empate. Toca para otra.'; } paint(); };
  stage.addEventListener('click', click); reset(); if (saved) { b = saved; paint(); } return { stop() { stage.removeEventListener('click', click); }, pause() { stage.removeEventListener('click', click); }, save: () => over || !b.some(Boolean) ? null : [...b], score };
}
