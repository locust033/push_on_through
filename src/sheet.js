// ===== HOJA DE ESTADÍSTICAS PARA COMPARTIR =====
// La app la crea, le da formato y la rellena. Poco texto, colores fijos: torso naranja, pierna azul, fútbol verde.
const G = { ink: '#15202b', torso: '#f2683c', leg: '#3b82f6', foot: '#22a35a', rec: '#a78bfa', rest: '#e9edf1', torsoL: '#fde3d9', legL: '#dce9fe', footL: '#d6f1e0', ok: '#bfe8cb', mid: '#ffe08a', bad: '#ffb4ab', line: '#dfe4e9', mute: '#66737f', white: '#ffffff', soft: '#f6f8fa' };
const TAB = { res: [1, 'Resumen', G.ink], cal: [2, 'Calendario', G.torso], fue: [3, 'Fuerza', G.torso], rod: [4, 'Rodilla', G.leg], com: [5, 'Comida', G.foot], plan: [6, 'Plan', G.leg], dias: [7, 'Días', G.mute], ser: [8, 'Series', G.mute], calc: [9, 'Cálculos', G.mute] };
const rgb = h => { const n = parseInt(h.slice(1), 16); return { red: (n >> 16) / 255, green: (n >> 8 & 255) / 255, blue: (n & 255) / 255 }; };
const cs = h => ({ rgbColor: rgb(h) });
const R = (t, r1, c1, r2, c2) => { const o = { sheetId: TAB[t][0], startRowIndex: r1 - 1, startColumnIndex: c1 - 1 }; if (r2) o.endRowIndex = r2; if (c2) o.endColumnIndex = c2; return o; };
const serial = d => diffD('1899-12-30', d);
const MES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DATEF = { type: 'DATE', pattern: 'ddd d mmm' };
function fmt(range, o) {
  const f = {}, tf = {}, m = [];
  if (o.bg) { f.backgroundColorStyle = cs(o.bg); m.push('userEnteredFormat.backgroundColorStyle'); }
  if (o.fg) tf.foregroundColorStyle = cs(o.fg); if (o.b != null) tf.bold = o.b; if (o.z) tf.fontSize = o.z; if (o.font) tf.fontFamily = o.font;
  for (const k in tf) m.push('userEnteredFormat.textFormat.' + k); if (Object.keys(tf).length) f.textFormat = tf;
  if (o.al) { f.horizontalAlignment = o.al; m.push('userEnteredFormat.horizontalAlignment'); } if (o.va) { f.verticalAlignment = o.va; m.push('userEnteredFormat.verticalAlignment'); }
  if (o.nf) { f.numberFormat = o.nf; m.push('userEnteredFormat.numberFormat'); } if (o.wrap) { f.wrapStrategy = o.wrap; m.push('userEnteredFormat.wrapStrategy'); }
  return { repeatCell: { range, cell: { userEnteredFormat: f }, fields: m.join(',') } };
}
const mrg = range => ({ mergeCells: { range, mergeType: 'MERGE_ALL' } });
const colW = (t, a, b, px) => ({ updateDimensionProperties: { range: { sheetId: TAB[t][0], dimension: 'COLUMNS', startIndex: a - 1, endIndex: b }, properties: { pixelSize: px }, fields: 'pixelSize' } });
const rowH = (t, a, b, px) => ({ updateDimensionProperties: { range: { sheetId: TAB[t][0], dimension: 'ROWS', startIndex: a - 1, endIndex: b }, properties: { pixelSize: px }, fields: 'pixelSize' } });
const cf = (ranges, formula, bg, fg, b) => ({ addConditionalFormatRule: { index: 0, rule: { ranges, booleanRule: { condition: { type: 'CUSTOM_FORMULA', values: [{ userEnteredValue: formula }] }, format: { backgroundColorStyle: cs(bg), ...(fg || b ? { textFormat: { ...(fg ? { foregroundColorStyle: cs(fg) } : {}), ...(b ? { bold: true } : {}) } } : {}) } } } } });
const drop = (range, cond) => ({ setDataValidation: { range, rule: { condition: cond, showCustomUi: true, strict: true } } });
const src = range => ({ sourceRange: { sources: [range] } });
function chart(t, row, col, w, h, title, type, domain, series, o = {}) {
  return { addChart: { chart: { spec: { title, titleTextFormat: { bold: true, fontSize: 12, foregroundColorStyle: cs(G.ink) }, fontName: 'Arial', backgroundColorStyle: cs(G.white), hiddenDimensionStrategy: 'SHOW_ALL',
    basicChart: { chartType: type, legendPosition: series.length > 1 ? 'TOP_LEGEND' : 'NO_LEGEND', headerCount: 1, ...(o.stack ? { stackedType: 'STACKED' } : {}), ...(type === 'LINE' ? { lineSmoothing: false } : {}),
      domains: [{ domain: src(domain) }], series: series.map(s => ({ series: src(s[0]), targetAxis: type === 'BAR' ? 'BOTTOM_AXIS' : 'LEFT_AXIS', colorStyle: cs(s[1]), ...(s[2] ? { type: s[2] } : {}) })) } },
    position: { overlayPosition: { anchorCell: { sheetId: TAB[t][0], rowIndex: row - 1, columnIndex: col - 1 }, widthPixels: w, heightPixels: h } } } } };
}
const HEAD = (t, cols, title) => [fmt(R(t, 1, 1, 3, cols), { bg: G.ink, fg: G.white }), rowH(t, 1, 1, 10), rowH(t, 2, 2, 40), rowH(t, 3, 3, 10), colW(t, 1, 1, 22), fmt(R(t, 2, 2, 2, 3), { fg: G.white, b: true, z: 20, va: 'MIDDLE', wrap: 'OVERFLOW_CELL' })];
const TH = (t, r, c1, c2, bg = G.ink) => fmt(R(t, r, c1, r, c2), { bg, fg: G.white, b: true, al: 'CENTER', va: 'MIDDLE' });
const statsSheets = () => Object.values(TAB).map(([id, title, color], i) => ({ properties: { sheetId: id, title, index: i, hidden: id === 9, tabColorStyle: cs(color), gridProperties: { rowCount: id === 8 ? 8000 : id === 7 || id === 9 ? 3000 : 400, columnCount: { 1: 14, 2: 9, 3: 13, 4: 18, 5: 16, 6: 11, 7: 17, 8: 7, 9: 26 }[id], hideGridlines: true, ...(id === 7 || id === 8 ? { frozenRowCount: 1 } : {}) } } }));

// Grupos de peticiones: si uno falla, los demás siguen
function statsFormat() {
  const g = {}, C9 = (r1, c1, r2, c2) => R('calc', r1, c1, r2, c2), all = [];
  for (const t of ['res', 'cal', 'fue', 'rod', 'com', 'plan', 'dias', 'ser']) all.push(fmt(R(t, 1, 1), { font: 'Arial', z: 10, fg: G.ink, va: 'MIDDLE' }));
  g.base = all;
  // Resumen
  const r = [...HEAD('res', 14), colW('res', 2, 13, 80), colW('res', 14, 14, 22), fmt(R('res', 2, 10, 2, 13), { al: 'RIGHT', fg: '#b9c4ce' }), mrg(R('res', 2, 10, 2, 13)), rowH('res', 5, 5, 24), rowH('res', 6, 6, 48), rowH('res', 7, 7, 24), rowH('res', 10, 10, 22), rowH('res', 11, 12, 34)];
  const tiles = [G.torso, G.ink, G.leg, '#0f8a9d', G.foot, '#6d4fd0'];
  tiles.forEach((c, i) => { const c1 = 2 + i * 2; for (const row of [5, 6, 7]) r.push(mrg(R('res', row, c1, row, c1 + 1))); r.push(fmt(R('res', 5, c1, 7, c1 + 1), { bg: c, fg: G.white, al: 'CENTER', va: 'MIDDLE' }), fmt(R('res', 6, c1, 6, c1 + 1), { z: 26, b: true })); });
  r.push(fmt(R('res', 9, 2, 9, 3), { b: true, z: 13, wrap: 'OVERFLOW_CELL' }));
  r.push(fmt(R('res', 10, 2, 10, 8), { al: 'CENTER', fg: G.mute, b: true }), fmt(R('res', 11, 2, 12, 8), { al: 'CENTER', b: true, bg: G.soft, z: 9 }));
  g.resumen = r;
  const wk = [R('res', 11, 2, 11, 8)], wf = [R('res', 12, 2, 12, 8)];
  g.resumenColor = [cf(wk, '=LEFT(B11;5)="Torso"', G.torsoL), cf(wk, '=LEFT(B11;6)="Pierna"', G.legL), cf(wk, '=AND(LEFT(B11;5)="Torso";RIGHT(B11;1)="✓")', G.torso, G.white, true), cf(wk, '=AND(LEFT(B11;6)="Pierna";RIGHT(B11;1)="✓")', G.leg, G.white, true), cf(wf, '=LEFT(B12;6)="Fútbol"', G.footL), cf(wf, '=LEFT(B12;7)="Partido"', G.foot, G.white, true)];
  g.resumenGraf = [
    chart('res', 14, 2, 470, 270, 'Sesiones por semana', 'COLUMN', C9(1, 8, 27, 8), [[C9(1, 9, 27, 9), G.torso], [C9(1, 10, 27, 10), G.leg]], { stack: 1 }),
    chart('res', 14, 8, 480, 270, 'Series por grupo, esta semana', 'BAR', C9(1, 16, 11, 16), [[C9(1, 17, 11, 17), G.ink]]),
    chart('res', 28, 2, 470, 270, 'Agua al día, en litros', 'COMBO', C9(1, 19, 29, 19), [[C9(1, 20, 29, 20), '#0f8a9d', 'COLUMN'], [C9(1, 21, 29, 21), G.mute, 'LINE']]),
    chart('res', 28, 8, 480, 270, 'Pulso por sesión', 'LINE', C9(1, 23, 61, 23), [[C9(1, 24, 61, 24), G.leg], [C9(1, 25, 61, 25), G.torso]]),
  ];
  // Calendario
  const c = [...HEAD('cal', 9), colW('cal', 2, 8, 104), colW('cal', 9, 9, 22), rowH('cal', 5, 5, 34), fmt(R('cal', 5, 2, 5, 3), { bg: G.soft, b: true, z: 13, al: 'CENTER' }), TH('cal', 7, 2, 8)];
  c.push(drop(R('cal', 5, 2, 5, 2), { type: 'ONE_OF_LIST', values: MES.map(m => ({ userEnteredValue: m })) }), drop(R('cal', 5, 3, 5, 3), { type: 'ONE_OF_LIST', values: [2026, 2027, 2028, 2029].map(y => ({ userEnteredValue: String(y) })) }));
  const nums = [], gym = [], fut = [];
  for (let w = 0; w < 6; w++) { const q = 8 + w * 3; nums.push(R('cal', q, 2, q, 8)); gym.push(R('cal', q + 1, 2, q + 1, 8)); fut.push(R('cal', q + 2, 2, q + 2, 8)); c.push(rowH('cal', q, q, 20), rowH('cal', q + 1, q + 1, 26), rowH('cal', q + 2, q + 2, 22), fmt(R('cal', q, 2, q, 8), { nf: { type: 'DATE', pattern: 'd' }, al: 'LEFT', fg: G.mute, b: true, bg: G.soft }), fmt(R('cal', q + 1, 2, q + 2, 8), { al: 'CENTER', b: true, z: 9, bg: G.soft })); c.push({ updateBorders: { range: R('cal', q, 2, q + 2, 8), top: { style: 'SOLID_THICK', colorStyle: cs(G.white) }, bottom: { style: 'SOLID_THICK', colorStyle: cs(G.white) }, left: { style: 'SOLID_THICK', colorStyle: cs(G.white) }, right: { style: 'SOLID_THICK', colorStyle: cs(G.white) }, innerVertical: { style: 'SOLID_THICK', colorStyle: cs(G.white) } } }); }
  g.calendario = c;
  g.calendarioColor = [];
  gym.forEach((x, i) => { const q = 9 + i * 3; g.calendarioColor.push(cf([x], `=LEFT(B${q};5)="Torso"`, G.torsoL), cf([x], `=LEFT(B${q};6)="Pierna"`, G.legL), cf([x], `=RIGHT(B${q};1)="✗"`, G.bad), cf([x], `=AND(LEFT(B${q};5)="Torso";RIGHT(B${q};1)="✓")`, G.torso, G.white, true), cf([x], `=AND(LEFT(B${q};6)="Pierna";RIGHT(B${q};1)="✓")`, G.leg, G.white, true), cf([fut[i]], `=LEFT(B${q + 1};6)="Fútbol"`, G.footL), cf([fut[i]], `=LEFT(B${q + 1};7)="Partido"`, G.foot, G.white, true), cf([nums[i]], `=B${q - 1}=TODAY()`, G.mid, G.ink, true), cf([nums[i]], `=MONTH(B${q - 1})<>MONTH($A$5+10)`, G.white, '#c9d1d8')); });
  g.calendarioColor.push(fmt(R('cal', 5, 1, 5, 1), { fg: G.white, z: 6, nf: { type: 'DATE', pattern: 'd' } }));
  // Fuerza
  const N1 = { type: 'NUMBER', pattern: '0.#' }, N2 = { type: 'NUMBER', pattern: '0.00' };
  g.fuerza = [...HEAD('fue', 13), colW('fue', 2, 6, 88), colW('fue', 7, 7, 26), colW('fue', 8, 8, 270), colW('fue', 9, 12, 82), rowH('fue', 5, 5, 34), mrg(R('fue', 5, 2, 5, 6)), fmt(R('fue', 5, 2, 5, 6), { bg: G.torsoL, b: true, z: 13, al: 'CENTER' }), TH('fue', 23, 2, 6), TH('fue', 23, 8, 12, G.torso), rowH('fue', 23, 23, 28), fmt(R('fue', 24, 2, 400, 2), { nf: DATEF, al: 'CENTER' }), fmt(R('fue', 24, 3, 400, 6), { al: 'CENTER', nf: N1 }), fmt(R('fue', 24, 9, 80, 11), { al: 'CENTER', nf: N1 }), fmt(R('fue', 24, 12, 80, 12), { al: 'CENTER', nf: DATEF }), fmt(R('fue', 24, 11, 80, 11), { b: true })];
  g.fuerzaMenu = [drop(R('fue', 5, 2, 5, 2), { type: 'ONE_OF_RANGE', values: [{ userEnteredValue: "='Cálculos'!$O$2:$O$60" }] })];
  g.fuerzaGraf = [chart('fue', 7, 2, 1064, 310, 'Fuerza estimada (1RM), en kg', 'LINE', R('fue', 23, 2, 123, 2), [[R('fue', 23, 5, 123, 5), G.torso]])];
  g.fuerzaColor = [{ addConditionalFormatRule: { index: 0, rule: { ranges: [R('fue', 24, 11, 80, 11)], gradientRule: { minpoint: { type: 'MIN', colorStyle: cs(G.white) }, maxpoint: { type: 'MAX', colorStyle: cs(G.torso) } } } } }];
  // Rodilla
  const k = [...HEAD('rod', 18), colW('rod', 2, 2, 290), colW('rod', 3, 3, 80), colW('rod', 4, 18, 58), fmt(R('rod', 5, 2, 5, 2), { b: true, z: 13 }), fmt(R('rod', 6, 2, 9, 2), { al: 'RIGHT', fg: G.mute }), fmt(R('rod', 6, 4, 9, 10), { al: 'CENTER', b: true, bg: G.soft, z: 9 }), fmt(R('rod', 5, 4, 5, 10), { al: 'CENTER', fg: G.mute, b: true }), rowH('rod', 6, 9, 30), TH('rod', 11, 2, 15, G.leg), TH('rod', 12, 2, 15, G.leg), fmt(R('rod', 13, 3, 30, 18), { al: 'CENTER', nf: { type: 'NUMBER', pattern: '0.#' } }), rowH('rod', 13, 24, 28)];
  for (let i = 0; i < 4; i++) { const q = 4 + i * 3; k.push(mrg(R('rod', 11, q, 11, q + 2)), fmt(R('rod', 13, q + 2, 30, q + 2), { b: true, nf: { type: 'NUMBER', pattern: '0"%"' } }), fmt(R('rod', 11, q, 11, q + 2), { nf: { type: 'DATE', pattern: 'd mmm yyyy' } })); }
  g.rodilla = k; const kr = [R('rod', 6, 4, 9, 10)];
  g.rodillaColor = [cf(kr, '=D6="Bien"', G.ok), cf(kr, '=D6="Regular"', G.mid), cf(kr, '=D6="Mal"', G.bad)];
  for (let i = 0; i < 4; i++) { const col = String.fromCharCode(70 + i * 3), rr = [R('rod', 13, 6 + i * 3, 24, 6 + i * 3)]; g.rodillaColor.push(cf(rr, `=OR(${col}13="No";AND(ISNUMBER(${col}13);ISNUMBER($R13);${col}13<=$R13))`, G.bad), cf(rr, `=OR(${col}13="Sí";AND(ISNUMBER(${col}13);${col}13>$R13))`, G.ok)); }
  g.rodillaColor.push(fmt(R('rod', 13, 18, 30, 18), { fg: G.white, z: 6 }));
  // Comida
  g.comida = [...HEAD('com', 16), colW('com', 2, 2, 100), colW('com', 3, 6, 82), colW('com', 7, 7, 26), colW('com', 8, 8, 100), colW('com', 9, 9, 110), colW('com', 10, 10, 260), colW('com', 11, 12, 74), TH('com', 22, 2, 6, G.foot), TH('com', 22, 8, 12, G.ink), fmt(R('com', 23, 2, 400, 2), { nf: DATEF, al: 'CENTER' }), fmt(R('com', 23, 3, 400, 6), { al: 'CENTER', nf: { type: 'NUMBER', pattern: '#,##0.#' } }), fmt(R('com', 23, 8, 400, 8), { nf: DATEF, al: 'CENTER' }), fmt(R('com', 23, 11, 400, 12), { al: 'CENTER' })];
  g.comidaGraf = [chart('com', 5, 2, 860, 320, 'Energía al día: estimada y orientativa', 'COMBO', R('com', 22, 2, 53, 2), [[R('com', 22, 3, 53, 3), G.foot, 'COLUMN'], [R('com', 22, 4, 53, 4), G.mute, 'LINE']])];
  // Plan
  const p = [...HEAD('plan', 11), colW('plan', 2, 2, 270), colW('plan', 3, 5, 78), colW('plan', 6, 6, 26), colW('plan', 7, 7, 270), colW('plan', 8, 10, 78), fmt(R('plan', 5, 2, 40, 10), { va: 'MIDDLE' }), fmt(R('plan', 5, 3, 40, 5), { al: 'CENTER' }), fmt(R('plan', 5, 8, 40, 10), { al: 'CENTER' })];
  [[5, 2, G.leg], [5, 7, G.torso], [18, 2, G.leg], [18, 7, G.torso]].forEach(([q, cc, col]) => p.push(TH('plan', q, cc, cc + 3, col), fmt(R('plan', q, cc, q, cc), { al: 'LEFT', z: 12 }), rowH('plan', q, q, 30), { addBanding: { bandedRange: { range: R('plan', q + 1, cc, q + 11, cc + 3), rowProperties: { firstBandColorStyle: cs(G.white), secondBandColorStyle: cs(G.soft) } } } }));
  g.plan = p;
  // Días y Series
  g.dias = [TH('dias', 1, 1, 17), rowH('dias', 1, 1, 30), colW('dias', 1, 17, 82), fmt(R('dias', 2, 1, 3000, 1), { nf: { type: 'DATE', pattern: 'ddd d mmm yy' } }), fmt(R('dias', 2, 2, 3000, 17), { al: 'CENTER', nf: { type: 'NUMBER', pattern: '#,##0.#' } }), colW('dias', 1, 1, 104), { setBasicFilter: { filter: { range: R('dias', 1, 1, 3000, 17) } } }];
  const dd = [R('dias', 2, 3, 3000, 3)], d4 = [R('dias', 2, 4, 3000, 4)], d7 = [R('dias', 2, 7, 3000, 7)];
  g.diasColor = [cf(dd, '=LEFT(C2;5)="Torso"', G.torsoL), cf(dd, '=LEFT(C2;6)="Pierna"', G.legL), cf(d4, '=D2="✓"', G.ok), cf(d4, '=D2="✗"', G.bad), cf(d4, '=D2="Recuperado"', G.mid), cf(d7, '=G2="Bien"', G.ok), cf(d7, '=G2="Regular"', G.mid), cf(d7, '=G2="Mal"', G.bad), cf([R('dias', 2, 1, 3000, 17)], '=$A2=TODAY()', '#fff6cf')];
  g.series = [TH('ser', 1, 1, 7), rowH('ser', 1, 1, 30), colW('ser', 1, 3, 100), colW('ser', 4, 4, 280), colW('ser', 5, 7, 74), fmt(R('ser', 2, 1, 8000, 1), { nf: { type: 'DATE', pattern: 'ddd d mmm yy' } }), fmt(R('ser', 2, 5, 8000, 7), { al: 'CENTER', nf: { type: 'NUMBER', pattern: '0.#' } }), { setBasicFilter: { filter: { range: R('ser', 1, 1, 8000, 7) } } }];
  const sr = [R('ser', 2, 2, 8000, 2)]; g.seriesColor = [cf(sr, '=LEFT(B2;5)="Torso"', G.torsoL), cf(sr, '=LEFT(B2;6)="Pierna"', G.legL)];
  // Añadido después: colores de enfermedad, lesión y reto
  g.v2 = [cf(d4, '=D2="Con reto"', G.mid), cf(d4, '=D2="Enfermedad"', '#cfe3ff'), cf(d4, '=D2="Lesión"', G.bad), cf(wk, '=RIGHT(B11;10)="Enfermedad"', '#cfe3ff', G.ink, true), cf(wk, '=RIGHT(B11;6)="Lesión"', '#e4001c', G.white, true)];
  // El agua, con dos decimales
  g.v4 = [fmt(R('dias', 2, 8, 3000, 8), { nf: N2 }), fmt(R('com', 23, 6, 400, 6), { nf: N2 })];
  gym.forEach((x, i) => { const q = 9 + i * 3; g.v2.push(cf([x], `=RIGHT(B${q};10)="Enfermedad"`, '#cfe3ff', G.ink, true), cf([x], `=RIGHT(B${q};6)="Lesión"`, '#e4001c', G.white, true)); });
  g.calc = [8, 19, 23].map(x => fmt(C9(2, x, 3000, x), { nf: { type: 'DATE', pattern: 'd mmm' } })).concat([fmt(C9(2, 2, 3000, 2), { nf: DATEF })]);
  return g;
}
// Fórmulas que hacen interactiva la hoja: mes del calendario y ejercicio de Fuerza
function statsFormulas() {
  const out = [], now = new Date();
  out.push({ range: "'Calendario'!B5:C5", values: [[MES[now.getMonth()], now.getFullYear()]] });
  out.push({ range: "'Calendario'!A5", values: [['=DATE(C5;MATCH(B5;\'Cálculos\'!$N$2:$N$13;0);1)-WEEKDAY(DATE(C5;MATCH(B5;\'Cálculos\'!$N$2:$N$13;0);1);3)']] });
  const rows = []; for (let w = 0; w < 6; w++) { const q = 8 + w * 3, a = [], b = [], c = []; for (let i = 0; i < 7; i++) { const col = String.fromCharCode(66 + i); a.push(`=$A$5+${w * 7 + i}`); b.push(`=IFERROR(VLOOKUP(${col}${q};'Días'!$A$2:$F$3000;5;FALSE);"")`); c.push(`=IFERROR(VLOOKUP(${col}${q};'Días'!$A$2:$F$3000;6;FALSE);"")`); } rows.push(a, b, c); }
  out.push({ range: "'Calendario'!B8:H25", values: rows });
  out.push({ range: "'Fuerza'!B24", values: [["=IFERROR(SORT(FILTER('Cálculos'!$B$2:$F$3000;'Cálculos'!$A$2:$A$3000=B5);1;TRUE);\"\")"]] });
  return out;
}
const KNEE = { g: 'Bien', a: 'Regular', r: 'Mal' }, WD = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
function dayLabel(d) { const p = planOf(S.d, C, d), x = day(d), g = isGym(p.ses); if (p.before) return ''; const sk = skipOf(x), n = g ? SES[p.ses].n : p.ses === 'rec' ? 'Recup.' : ''; if (sk) return (n ? n + ' · ' : '') + SKIP[sk]; if (!g) return n && x.went ? n + ' ✓' : n || SKIP[illOf(x)] || ''; return SES[p.ses].n + (x.went ? ' ✓' : x.recovered ? ' ↺' :  d < today() ? ' ✗' : ''); }
const footLabel = d => { const p = planOf(S.d, C, d); return p.match ? 'Partido' + (p.match.r ? ' · ' + p.match.r : '') : p.foot ? 'Fútbol' : ''; };
// Valores de todas las pestañas a partir de lo apuntado
function statsValues() {
  const T = today(), out = [], put = (range, values) => out.push({ range, values }), st = streak(), end = addD(T, 42);
  const dias = [['Fecha', 'Día', 'Plan', 'Hecho', 'Calendario', 'Fútbol', 'Rodilla', 'Agua (L)', 'Creatina', 'kcal', 'Orientativo', 'Proteína (g)', 'FC media', 'FC máx.', 'kcal reloj', 'Minutos', 'Peso (kg)']], ser = [['Fecha', 'Sesión', 'Grupo', 'Ejercicio', 'Serie', 'Kg', 'Reps o seg.']];
  const comida = [], log = [], agua = [], pulso = [];
  for (let d = C.start; d <= end; d = addD(d, 1)) {
    const p = planOf(S.d, C, d), x = day(d), f = foodSum(d), g = isGym(p.ses), h = x.hr || ((x.acts || []).find(a => (a.hr || {}).avg) || {}).hr || {}, past = d <= T, kc = kcalOf(S.d, C, d);
    dias.push([serial(d), WD[(dow(d) + 6) % 7], p.ses === 'rest' ? '' : SES[p.ses].n, !past || !g ? (x.went ? '✓' : SKIP[illOf(x)] || '') : x.went ? '✓' : x.recovered ? 'Con reto' : skipOf(x) ? SKIP[skipOf(x)] : d < T ? '✗' : '', dayLabel(d), footLabel(d), KNEE[x.knee] || '', x.water ? x.water / 1000 : '', x.crea ? '✓' : '', f.k || '', past ? kc.mid : '', f.p || '', h.avg || '', h.max || '', h.kcal || '', h.min || '', num(x.kg) || '']);
    if (!past) continue;
    if (diffD(d, T) < 28) agua.push([serial(d), (x.water || 0) / 1000, waterGoal(S.d, C, d) / 1000]);
    if (h.avg || h.max) pulso.push([serial(d), h.avg || '', h.max || '']);
    if (f.k) comida.push([serial(d), f.k, kc.mid, f.p, x.water ? x.water / 1000 : '']);
    for (const m of x.food || []) log.push([serial(d), (SLOTS.find(s => s[0] === m.s) || ['', 'Otro'])[1], m.n, m.k || '', m.p || '']);
    for (const id in x.log || {}) if (EX[id]) setsOf(d, id).forEach((q, i) => ser.push([serial(d), SES[p.ses].n, EX[id].g, EX[id].n, i + 1, num(q.kg) || '', num(q.r) || '']));
  }
  // cada bloque se rellena hasta un tope con vacíos para borrar restos
  const block = (tab, r, c, rows, w, cap) => { const a = rows.slice(0, cap).map(x => { const y = x.slice(0, w); while (y.length < w) y.push(''); return y; }); const n = Math.min(cap, a.length + 40); while (a.length < n) a.push(Array(w).fill('')); const L1 = String.fromCharCode(64 + c), L2 = String.fromCharCode(64 + c + w - 1); put(`'${tab}'!${L1}${r}:${L2}${r + a.length - 1}`, a); };
  block('Días', 1, 1, dias, 17, 3000); block('Series', 1, 1, [ser[0], ...ser.slice(1).reverse()], 7, 8000);
  const pr = progress(), prog = [], rec = [];
  for (const id in pr) { const e = EX[id]; for (const q of pr[id]) prog.push([e.n, serial(q.d), q.kg || '', q.r, e.bw ? '' : Math.round(q.v * 10) / 10, Math.round(q.vol) || '']); const b = pr[id].reduce((a, q) => q.v > a.v ? q : a); if (!e.j) rec.push([e.n, b.kg || '', b.r, e.bw ? '' : Math.round(b.v * 10) / 10, serial(b.d), b.v]); }
  rec.sort((a, b) => (b[3] !== '') - (a[3] !== '') || b[5] - a[5]);
  block('Cálculos', 1, 1, [['Ejercicio', 'Fecha', 'Kg', 'Reps', '1RM', 'Volumen'], ...prog], 6, 3000);
  const W = weeksData(26); block('Cálculos', 1, 8, [['Semana', 'Torso', 'Pierna', 'Plan'], ...W.map(w => [serial(w.a), w.torso, w.leg, w.plan])], 4, 27);
  put("'Cálculos'!N1:N13", [['Meses'], ...MES.map(m => [m])]);
  const names = Object.values(EX).filter(e => !e.j && e.g !== 'Movilidad' && e.g !== 'Cardio').map(e => e.n); const done = rec.map(x => x[0]); block('Cálculos', 1, 15, [['Ejercicios'], ...[...done, ...names.filter(n => !done.includes(n))].map(n => [n])], 1, 60);
  const gs = groupSets(monday(T), T); block('Cálculos', 1, 16, [['Grupo', 'Series'], ...['Pecho', 'Espalda', 'Hombro', 'Bíceps', 'Tríceps', 'Cuádriceps', 'Isquios', 'Glúteo', 'Gemelo', 'Core'].map(n => [n, gs[n] || 0])], 2, 11);
  block('Cálculos', 1, 19, [['Día', 'Agua', 'Objetivo'], ...agua], 3, 29); block('Cálculos', 1, 23, [['Día', 'Media', 'Máxima'], ...pulso.slice(-60)], 3, 61);
  // Resumen
  const m0 = monday(T), wk = [0, 1, 2, 3, 4, 5, 6].map(i => addD(m0, i)), cw = W[W.length - 1] || { torso: 0, leg: 0, plan: 0 }, tot = W.reduce((s, w) => s + w.torso + w.leg, 0);
  let due = 0, went = 0; for (let d = C.start; d < T; d = addD(d, 1)) if (isGym(planOf(S.d, C, d).ses) && !skipOf(day(d))) { due++; if (day(d).went || day(d).recovered) went++; } if (day(T).went && isGym(planOf(S.d, C, T).ses)) { due++; went++; }
  const l7 = [0, 1, 2, 3, 4, 5, 6].map(i => addD(T, -i)), wa = avg(l7.map(d => day(d).water || 0).filter(Boolean)), pa = avg(l7.map(d => foodSum(d)).filter(f => f.k > 800).map(f => f.p)), kn = Object.keys(S.d).filter(d => S.d[d].knee && d <= T).sort().pop();
  put("'Resumen'!B2", [['PUSH ON THROUGH']]); put("'Resumen'!J2", [['Actualizado ' + dOf(T).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })]]);
  const tiles = [['Racha', st.n, 'mejor: ' + st.best], ['Esta semana', `${cw.torso + cw.leg}/${cw.plan}`, 'sesiones'], ['Asistencia', due ? Math.round(went / due * 100) + '%' : '–', plural(tot, 'sesión', 'sesiones')], ['Agua', wa ? fL(wa) + ' L' : '–', 'media 7 días'], ['Proteína', pa ? Math.round(pa) + ' g' : '–', 'media 7 días'], ['Rodilla', kn ? KNEE[S.d[kn].knee] : '–', kn ? dOf(kn).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : '']];
  put("'Resumen'!B5:M7", [0, 1, 2].map(i => tiles.flatMap(t => [String(t[i]), '']))); put("'Resumen'!B9", [['Esta semana']]);
  put("'Resumen'!B10:H12", [WD.map((n, i) => n + ' ' + dOf(wk[i]).getDate()), wk.map(dayLabel), wk.map(footLabel)]);
  put("'Calendario'!B2", [['Calendario']]); put("'Calendario'!B7:H7", [WD]);
  put("'Fuerza'!B2", [['Fuerza']]); put("'Fuerza'!B23:F23", [['Fecha', 'Kg', 'Reps', '1RM', 'Volumen']]); put("'Fuerza'!H23:L23", [['Récords', 'Kg', 'Reps', '1RM', 'Fecha']]); block('Fuerza', 24, 8, rec.map(x => x.slice(0, 5)), 5, 50);
  // Rodilla
  put("'Rodilla'!B2", [['Rodilla']]); put("'Rodilla'!B5", [['Últimas 4 semanas']]); put("'Rodilla'!D5:J5", [WD]);
  put("'Rodilla'!B6:J9", [3, 2, 1, 0].map(w => { const a = addD(m0, -7 * w); return ['Semana del ' + dOf(a).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }), '', ...[0, 1, 2, 3, 4, 5, 6].map(i => KNEE[day(addD(a, i)).knee] || '')]; }));
  const td = Object.keys(S.tests).sort().slice(-4), h1 = ['Tests', 'Objetivo'], h2 = ['', '']; for (let i = 0; i < 4; i++) { h1.push(td[i] ? serial(td[i]) : '', '', ''); h2.push(...(td[i] ? ['Izq.', 'Dcha.', 'Simetría'] : ['', '', ''])); }
  // la columna R lleva el umbral que usan los colores
  put("'Rodilla'!B11:O24", [h1, h2, ...TESTS.map(t => { const row = [t.n, t.ok ? 'Sí' : t.min ? '> ' + t.min : (t.ge ? '≥ ' : '> ') + t.thr + '%']; for (let i = 0; i < 4; i++) { const v = td[i] && S.tests[td[i]][t.id], q = testRes(t, v); if (t.ok) row.push('', '', v == null ? '' : v ? 'Sí' : 'No'); else row.push(num(v && v.i) ?? '', num(v && v.d) ?? '', q.done ? (t.min ? (q.pass ? 'Sí' : 'No') : Math.round(q.sym)) : ''); } return row; })]);
  put("'Rodilla'!R13:R24", TESTS.map(t => [t.thr ? (t.ge ? t.thr - 1 : t.thr) : '']));
  put("'Comida'!B2", [['Comida']]); put("'Comida'!B22:F22", [['Fecha', 'kcal', 'Orientativo', 'Proteína', 'Agua (L)']]); put("'Comida'!H22:L22", [['Fecha', 'Momento', 'Qué', 'kcal', 'Prot.']]); block('Comida', 23, 2, comida.slice(-30), 5, 370); block('Comida', 23, 8, log.reverse(), 5, 370);
  const w = weekOf(C, T); put("'Plan'!B2", [['Plan · ' + styleOf(C).n]]);
  [[hasFull(C, T) ? 'full' : 'legA', 5, 2], ['push', 5, 7], ['legB', 18, 2], ['pull', 18, 7]].forEach(([s, r, c]) => { const dn = [1, 2, 3, 4, 5, 6, 0].find(i => weekSes(C, T, i) === s); const L = dayExercises({}, C, T, s).list; block('Plan', r, c, [[SES[s].n + (dn != null ? ' · ' + ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][dn] : ''), 'Series', 'Reps', 'Descanso'], ...L.map(i => i.m ? [EX[i.id].n, i.m, M37.r.join('-'), '15 s y 2:30'] : [EX[i.id].n, i.s, (i.r[0] === i.r[1] ? i.r[0] : i.r[0] + '–' + i.r[1]) + uOf(i.id), i.d ? i.d + ' s' : ''])], 4, 12); });
  return out;
}
let statT = null, statBusy = false;
function queueStats(ms = 20000) { if (DEMO) return; clearTimeout(statT); statT = setTimeout(() => pushStats().catch(e => console.warn('stats', e)), ms); }
async function pushStats() { if (DEMO || !C.stats || !ready() || statBusy) return; statBusy = true; try { if ((C.statsV || 1) < 4) { const g = statsFormat(); try { await gapi(`/${C.stats}:batchUpdate`, 'POST', { requests: [...((C.statsV || 1) < 3 ? g.v2 : []), ...g.v4] }); } catch (e) { console.warn('stats', e); } setCfg('statsV', 4); } await gapi(`/${C.stats}/values:batchUpdate`, 'POST', { valueInputOption: 'RAW', data: statsValues() }); S.loc.statsAt = Date.now(); persist(); } finally { statBusy = false; } }
async function createStats() {
  const r = await gapi('', 'POST', { properties: { title: 'Push On Through · Estadísticas', locale: 'es_ES', timeZone: 'Europe/Madrid' }, sheets: statsSheets() }); const id = r.spreadsheetId, bad = [];
  setCfg('stats', id); setCfg('statsV', 4);
  await gapi(`/${id}/values:batchUpdate`, 'POST', { valueInputOption: 'RAW', data: statsValues() });
  await gapi(`/${id}/values:batchUpdate`, 'POST', { valueInputOption: 'USER_ENTERED', data: [...statsFormulas(), { range: "'Fuerza'!B5", values: [["='Cálculos'!O2"]] }] });
  const g = statsFormat(); for (const k in g) { try { await gapi(`/${id}:batchUpdate`, 'POST', { requests: g[k] }); } catch (e) { bad.push(k + ': ' + (e.msg || e.code)); } }
  if (bad.length) console.warn('hoja', bad); return bad;
}
