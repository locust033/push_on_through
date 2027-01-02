// Saca el compendio en texto, con lo mismo que enseña la app en «Ejercicios». Uso: node src/compendio.js > compendio.md
const fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8').split('\n').filter(l => !l.startsWith('if (typeof module')).join('\n');
const lca = rd('lca.js'), lib = rd('lib.js'), cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b));
const g = {}; vm.createContext(g);
vm.runInContext(rd('data.js') + '\n' + cut(lca, 'const LX = {', '// Un ejercicio de bloque') + '\n' + cut(lib, 'const LGR', 'const libIt') + '\nglobalThis.R = { EX, LX, LR, CIRC, SES, HOME, STRETCH, LGR, L: LIB(), RX, M37, jWeeks };', g);
const { EX, LX, LR, CIRC, SES, HOME, STRETCH, LGR, L, M37, jWeeks: jw } = g.R, url = v => `https://www.instagram.com/reel/${v}/`, o = [];
const inS = k => [...(k.startsWith('j_') ? [`saltos: ${jw(k)}`] : []), ...Object.values(SES).filter(s => !s.old && s.ex.includes(k)).map(s => s.n), ...Object.values(SES).filter(s => !s.old && s.ex.some(q => HOME[q] === k)).map(s => s.n + ' en casa'), ...Object.values(CIRC).filter(c => c.ex.includes(k)).map(c => 'circuito ' + c.n.toLowerCase())];
const wh = p => [['g', 'gimnasio'], ['c', 'casa'], ['r', 'rodilla']].filter(q => p.includes(q[0])).map(q => q[1]).join(', ');
const nm = k => EX[k] ? EX[k].n : k === 'J' ? 'saltos (según la fase)' : (LX[k] || {}).n || k, V = {};
for (const T of [EX, LX]) for (const k in T) for (const v of T[k].v || []) (V[v] = V[v] || []).push(T[k].n);
o.push('# Compendio de ejercicios de Push On Through', '', `Todos los ejercicios guardados: ${L.length}. Los de la rutina, los que han salido de ella y los de los vídeos y fotos que se han ido pasando. Sale de la app con \`node src/compendio.js\`.`, '', '## Sesiones de ahora', '');
for (const k of ['legA', 'push', 'legB', 'pull', 'full', 'rec']) { const q = SES[k]; o.push(`- **${q.n}**: ${q.ex.map(nm).join(', ')}.`); }
o.push('', '## Circuitos en casa', ''); for (const k in CIRC) { const c = CIRC[k]; o.push(`- **${c.n}** (${c.g.toLowerCase()}): ${c.ex.map(nm).join(', ')}. [Vídeo](${url(c.v)})`); }
o.push('', '## Bloques de rodilla', ''); for (const k in LR) { const r = LR[k]; o.push(`- **${r.n}** (${r.when.toLowerCase()}): ${r.ex.map(nm).join(', ')}.`); }
o.push('', '## Métodos', '', `- **Método 3-7**: con un peso para unas 12 repeticiones, ${M37.r.join(', ')} repeticiones con ${M37.mini} s entre tandas; al acabar las 7, ${M37.rest} s y otra ronda. Para ejercicios de un solo músculo. [Vídeo](${url(M37.v)}). Estudio: Stragier 2019, 12 semanas, bíceps +9,6 % frente a +5,5 % con 8 × 6. Es un solo estudio.`, '- **Una repetición más (regla 7-8-9)**: mismo peso y una repetición más cada semana; al llegar al tope en todas las series, sube el peso y vuelve al mínimo.', '- **Superserie**: dos ejercicios seguidos de músculos distintos y se descansa al final.', '');
o.push('## Vídeos y qué salió de cada uno', ''); for (const v in V) o.push(`- [${v}](${url(v)}): ${V[v].join(', ')}.`); o.push(`- [${M37.v}](${url(M37.v)}): método 3-7.`, '');
for (const G of LGR) { o.push(`## ${G}`, '', '| Ejercicio | Clave | Dónde | Ahora está en | Claves de técnica | Vídeo |', '|---|---|---|---|---|---|');
  for (const [q, gr, p] of L) if (gr === G) { const k = q.slice(1), e = q[0] === 'e' ? EX[k] : q[0] === 'l' ? LX[k] : STRETCH[k], w = q[0] === 'e' ? inS(k) : q[0] === 'l' ? Object.values(LR).filter(r => r.ex.includes(k)).map(r => 'LCA, ' + r.n.toLowerCase() + (e.off ? ' (sin activar)' : '')) : ['estirar'];
    o.push(`| ${e.n} | ${k} | ${wh(p)} | ${w.join('; ') || 'fuera de la rutina'} | ${[].concat(e.cue).join('. ')} | ${(e.v || []).map((v, i) => `[${i + 1}](${url(v)})`).join(' ')} |`); } o.push(''); }
console.log(o.join('\n').trim());
