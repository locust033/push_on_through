// Saca el compendio en texto, con lo mismo que enseña la app en «Ejercicios». Uso: node src/compendio.js > compendio.md
const fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8').split('\n').filter(l => !l.startsWith('if (typeof module')).join('\n');
const lca = rd('lca.js'), lib = rd('lib.js'), cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b));
const g = {}; vm.createContext(g);
vm.runInContext(rd('data.js') + '\n' + cut(lca, 'const LX = {', '// Un ejercicio de bloque') + '\n' + cut(lib, 'const LGR', 'const libIt') + '\nglobalThis.R = { EX, LX, LR, CIRC, SES, HOME, STRETCH, LGR, L: LIB(), RX, M37 };', g);
const { EX, LX, LR, CIRC, SES, HOME, STRETCH, LGR, L, M37 } = g.R, url = v => `https://www.instagram.com/reel/${v}/`, o = [];
const inS = k => [...Object.values(SES).filter(s => !s.old && s.ex.includes(k)).map(s => s.n), ...Object.values(SES).filter(s => !s.old && s.ex.some(q => HOME[q] === k)).map(s => s.n + ' en casa'), ...Object.values(CIRC).filter(c => c.ex.includes(k)).map(c => 'circuito ' + c.n.toLowerCase())];
const wh = p => [['g', 'gimnasio'], ['c', 'casa'], ['r', 'rodilla']].filter(q => p.includes(q[0])).map(q => q[1]).join(', ');
for (const G of LGR) { o.push(`## ${G}`, '', '| Ejercicio | Clave | Dónde | Ahora está en | Claves de técnica | Vídeo |', '|---|---|---|---|---|---|');
  for (const [q, gr, p] of L) if (gr === G) { const k = q.slice(1), e = q[0] === 'e' ? EX[k] : q[0] === 'l' ? LX[k] : STRETCH[k], w = q[0] === 'e' ? inS(k) : q[0] === 'l' ? Object.values(LR).filter(r => r.ex.includes(k) && !e.off).map(r => 'LCA, ' + r.n.toLowerCase()) : ['estirar'];
    o.push(`| ${e.n} | ${k} | ${wh(p)} | ${w.join('; ') || 'fuera de la rutina'} | ${[].concat(e.cue).join('. ')} | ${(e.v || []).map((v, i) => `[${i + 1}](${url(v)})`).join(' ')} |`); } o.push(''); }
console.log(o.join('\n').trim());
