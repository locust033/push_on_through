// ===== DATOS DEL PLAN =====
// Ejercicio: n nombre · a animación · g grupo · s series · r repeticiones [mín, máx] · u 's' si es tiempo · d descanso (s)
// tp ritmo [baja, pausa, sube] · one por pierna/lado · inc subida de peso · cue claves · alt alternativas si la máquina está ocupada
const EX = {
  squat: { n: 'Sentadilla con barra', a: 'squat', g: 'Cuádriceps', s: 4, r: [5, 6], d: 150, tp: [3, 1, 1], inc: 2.5, cue: ['Baja hasta donde no duela', 'Rodillas en línea con los pies', 'Empuja el suelo'], alt: ['goblet', 'legpress2'], yt: 'sentadilla con barra técnica' },
  goblet: { n: 'Sentadilla goblet', a: 'goblet', g: 'Cuádriceps', s: 4, r: [8, 10], d: 120, tp: [3, 1, 1], inc: 2, cue: ['Mancuerna pegada al pecho', 'Codos por dentro de las rodillas'], alt: ['squat', 'legpress2'], yt: 'goblet squat técnica' },
  legpress1: { n: 'Prensa a una pierna', a: 'legpress1', g: 'Cuádriceps', s: 3, r: [8, 8], d: 90, tp: [3, 1, 1], one: 1, inc: 2.5, cue: ['Empieza por la pierna a vigilar', 'No bloquees la rodilla arriba', 'Cadera pegada al asiento'], alt: ['bulgarian', 'stepup', 'legpress2'], yt: 'prensa a una pierna técnica' },
  legpress2: { n: 'Prensa', a: 'legpress2', g: 'Cuádriceps', s: 4, r: [8, 10], d: 120, tp: [3, 1, 1], inc: 5, cue: ['No bloquees las rodillas', 'Cadera pegada al asiento'], alt: ['squat', 'goblet'], yt: 'prensa de piernas técnica' },
  legext: { n: 'Extensión de cuádriceps a una pierna', a: 'legext', g: 'Cuádriceps', s: 3, r: [10, 12], d: 90, tp: [3, 1, 1], one: 1, inc: 1, cue: ['Baja en 3 segundos', 'Mismo peso y rango en las dos'], alt: ['wallsit', 'legpress1'], yt: 'extensión de cuádriceps unilateral' },
  wallsit: { n: 'Sentadilla en la pared', a: 'wallsit', g: 'Cuádriceps', s: 3, r: [30, 45], u: 's', d: 75, bw: 1, cue: ['Rodillas a 90° o algo menos', 'Espalda pegada a la pared'], alt: ['legext'], yt: 'wall sit técnica' },
  legcurl: { n: 'Curl femoral sentado', a: 'legcurl', g: 'Isquios', s: 3, r: [8, 10], d: 90, tp: [3, 1, 1], inc: 2.5, cue: ['No levantes la cadera', 'Vuelve despacio'], alt: ['slidecurl', 'rdl'], yt: 'curl femoral sentado técnica' },
  calf1: { n: 'Gemelo a una pierna en escalón', a: 'calf1', g: 'Gemelo', s: 3, r: [12, 15], d: 60, tp: [3, 0, 1], one: 1, inc: 2, cue: ['Pausa de 1 s arriba', 'Baja el talón del todo'], alt: ['calfpress'], yt: 'elevación de gemelo a una pierna' },
  calfpress: { n: 'Gemelo en prensa', a: 'calfpress', g: 'Gemelo', s: 3, r: [12, 15], d: 60, tp: [3, 0, 1], inc: 5, cue: ['Rodillas casi estiradas', 'Recorrido completo'], alt: ['calf1'], yt: 'gemelo en prensa técnica' },
  sideplank: { n: 'Plancha lateral', a: 'sideplank', g: 'Core', s: 2, r: [30, 40], u: 's', d: 45, one: 1, bw: 1, cue: ['Cuerpo en línea', 'Cadera arriba'], alt: ['pallof'], yt: 'plancha lateral técnica' },

  bench: { n: 'Press de banca', a: 'bench', g: 'Pecho', s: 4, r: [5, 6], d: 150, tp: [3, 1, 1], inc: 2.5, cue: ['Escápulas juntas', 'Barra a la parte baja del pecho', 'Pies firmes'], alt: ['dbbench', 'pushup'], yt: 'press de banca técnica' },
  dbbench: { n: 'Press de banca con mancuernas', a: 'dbbench', g: 'Pecho', s: 4, r: [8, 10], d: 120, tp: [3, 1, 1], inc: 2, cue: ['Codos a unos 45°', 'Baja controlando'], alt: ['bench', 'pushup'], yt: 'press banca mancuernas técnica' },
  pushup: { n: 'Flexiones', a: 'pushup', g: 'Pecho', s: 3, r: [8, 15], d: 90, tp: [3, 0, 1], bw: 1, cue: ['Cuerpo recto', 'Apoya las rodillas si hace falta'], alt: ['dbbench'], yt: 'flexiones técnica' },
  csrow: { n: 'Remo con pecho apoyado', a: 'csrow', g: 'Espalda', s: 3, r: [8, 8], d: 120, tp: [3, 1, 1], inc: 2, cue: ['Tira con los codos', 'Pecho pegado al banco'], alt: ['dbrow', 'cablerow'], yt: 'remo con pecho apoyado mancuernas' },
  dbrow: { n: 'Remo con mancuerna', a: 'dbrow', g: 'Espalda', s: 3, r: [8, 10], d: 90, tp: [3, 1, 1], one: 1, inc: 2, cue: ['Espalda plana', 'Codo hacia la cadera'], alt: ['csrow', 'cablerow'], yt: 'remo con mancuerna técnica' },
  dbpress: { n: 'Press de hombro con mancuernas', a: 'dbpress', g: 'Hombro', s: 3, r: [8, 8], d: 120, tp: [3, 0, 1], inc: 2, cue: ['Espalda apoyada y abdomen firme', 'Codos algo por delante'], alt: ['latraise'], yt: 'press de hombro mancuernas sentado' },
  pulldown: { n: 'Jalón al pecho', a: 'pulldown', g: 'Espalda', s: 3, r: [10, 10], d: 90, tp: [3, 1, 1], inc: 2.5, cue: ['Baja los hombros primero', 'Barra a la clavícula'], alt: ['pullup', 'cablerow'], yt: 'jalón al pecho técnica' },
  latraise: { n: 'Elevaciones laterales', a: 'latraise', g: 'Hombro', s: 3, r: [12, 15], d: 60, tp: [3, 1, 1], inc: 1, cue: ['Sube hasta la altura del hombro', 'Sin balanceo'], alt: ['facepull'], yt: 'elevaciones laterales técnica' },
  ezcurl: { n: 'Curl de bíceps con barra Z', a: 'ezcurl', g: 'Bíceps', s: 3, r: [8, 10], d: 60, tp: [3, 1, 1], inc: 1, cue: ['Codos quietos', 'No eches la espalda atrás'], alt: ['hammer', 'inclcurl'], yt: 'curl barra z técnica' },
  ohtri: { n: 'Tríceps en polea por encima de la cabeza', a: 'ohtri', g: 'Tríceps', s: 3, r: [10, 12], d: 60, tp: [3, 1, 1], inc: 1, cue: ['Codos apuntando al frente', 'Estira del todo'], alt: ['pushdown', 'skull'], yt: 'extensión de tríceps en polea sobre la cabeza' },

  rdl: { n: 'Peso muerto rumano', a: 'rdl', g: 'Isquios', s: 4, r: [6, 8], d: 150, tp: [3, 1, 1], inc: 2.5, cue: ['Cadera atrás', 'Espalda neutra', 'Barra rozando las piernas'], alt: ['legcurl', 'hipthrust'], yt: 'peso muerto rumano técnica' },
  bulgarian: { n: 'Sentadilla búlgara', a: 'bulgarian', g: 'Cuádriceps', s: 3, r: [8, 8], d: 90, tp: [3, 1, 1], one: 1, inc: 2, cue: ['Peso en el pie de delante', 'Inclina algo el tronco si molesta el tendón'], alt: ['legpress1', 'stepup'], yt: 'sentadilla búlgara técnica' },
  stepup: { n: 'Subida al cajón', a: 'stepup', g: 'Cuádriceps', s: 3, r: [8, 10], d: 90, tp: [3, 0, 1], one: 1, inc: 2, cue: ['Empuja con la pierna de arriba', 'Baja despacio'], alt: ['bulgarian'], yt: 'step up técnica' },
  hipthrust: { n: 'Hip thrust', a: 'hipthrust', g: 'Glúteo', s: 3, r: [8, 10], d: 120, tp: [3, 0, 1], inc: 5, cue: ['Pausa de 1 s arriba', 'Barbilla recogida'], alt: ['bridge1', 'rdl'], yt: 'hip thrust técnica' },
  bridge1: { n: 'Puente de glúteo a una pierna', a: 'bridge1', g: 'Glúteo', s: 3, r: [10, 15], d: 60, tp: [2, 0, 1], one: 1, bw: 1, cue: ['Empuja con el talón', 'Cadera nivelada'], alt: ['hipthrust'], yt: 'puente de glúteo a una pierna' },
  nordic: { n: 'Curl nórdico asistido', a: 'nordic', g: 'Isquios', s: 3, r: [4, 5], d: 120, tp: [4, 0, 1], bw: 1, cue: ['Apoya la tibia, no la rótula', 'Frena todo lo que puedas'], alt: ['slidecurl', 'legcurl'], yt: 'curl nórdico asistido' },
  slidecurl: { n: 'Curl femoral deslizante', a: 'slidecurl', g: 'Isquios', s: 3, r: [8, 8], d: 90, tp: [3, 0, 1], bw: 1, cue: ['Cadera arriba todo el rato', 'Desliza despacio'], alt: ['legcurl'], yt: 'curl femoral deslizante' },
  copen: { n: 'Plancha copenhague', a: 'copen', g: 'Core', s: 2, r: [15, 20], u: 's', d: 60, one: 1, bw: 1, cue: ['Apoya la rodilla; el pie, desde la semana 4', 'Cadera arriba'], alt: ['sideplank'], yt: 'copenhagen plank técnica' },
  chair1: { n: 'Levantarse de silla a una pierna', a: 'chair1', g: 'Cuádriceps', s: 2, r: [10, 22], d: 90, tp: [3, 0, 1], one: 1, bw: 1, cue: ['Para 2 repeticiones antes del fallo', 'Objetivo: más de 22 con cada pierna'], alt: ['stepup'], yt: 'single leg sit to stand' },

  pullup: { n: 'Dominadas asistidas', a: 'pullup', g: 'Espalda', s: 4, r: [5, 8], d: 120, tp: [3, 1, 1], inc: -2.5, cue: ['Con goma o máquina', 'Pecho hacia la barra'], alt: ['pulldown'], yt: 'dominadas asistidas técnica' },
  incline: { n: 'Press inclinado con mancuernas', a: 'incline', g: 'Pecho', s: 3, r: [8, 10], d: 120, tp: [3, 1, 1], inc: 2, cue: ['Banco a unos 30°', 'Escápulas juntas'], alt: ['dbbench', 'pushup'], yt: 'press inclinado mancuernas técnica' },
  cablerow: { n: 'Remo en polea baja', a: 'cablerow', g: 'Espalda', s: 3, r: [10, 10], d: 90, tp: [3, 1, 1], inc: 2.5, cue: ['Tronco quieto', 'Aprieta las escápulas'], alt: ['csrow', 'dbrow'], yt: 'remo en polea baja técnica' },
  facepull: { n: 'Pájaros o face pull', a: 'facepull', g: 'Hombro', s: 3, r: [15, 15], d: 60, tp: [2, 1, 1], inc: 1, cue: ['Lleva las manos a las orejas', 'Codos altos'], alt: ['latraise'], yt: 'face pull técnica' },
  inclcurl: { n: 'Curl inclinado', a: 'inclcurl', g: 'Bíceps', s: 3, r: [10, 10], d: 75, tp: [3, 1, 1], inc: 1, ss: 'A', cue: ['Brazos colgando atrás', 'Codos quietos'], alt: ['ezcurl', 'hammer'], yt: 'curl inclinado mancuernas' },
  skull: { n: 'Press francés', a: 'skull', g: 'Tríceps', s: 3, r: [10, 10], d: 75, tp: [3, 0, 1], inc: 1, ss: 'A', cue: ['Baja hacia la frente', 'Codos cerrados'], alt: ['pushdown', 'ohtri'], yt: 'press francés técnica' },
  hammer: { n: 'Curl martillo', a: 'hammer', g: 'Bíceps', s: 2, r: [12, 15], d: 60, tp: [3, 1, 1], inc: 1, ss: 'B', cue: ['Pulgares arriba', 'Sin balanceo'], alt: ['ezcurl'], yt: 'curl martillo técnica' },
  pushdown: { n: 'Tríceps en polea', a: 'pushdown', g: 'Tríceps', s: 2, r: [12, 15], d: 60, tp: [3, 1, 1], inc: 1, ss: 'B', cue: ['Codos pegados al cuerpo', 'Estira del todo'], alt: ['ohtri', 'skull'], yt: 'tríceps en polea técnica' },
  pallof: { n: 'Press Pallof', a: 'pallof', g: 'Core', s: 2, r: [10, 10], d: 45, tp: [1, 1, 1], one: 1, inc: 1, cue: ['La polea queda a tu lado', 'No dejes que te gire'], alt: ['sideplank'], yt: 'press pallof técnica' },

  j_land: { n: 'Caída de cajón a dos piernas', a: 'landing', g: 'Saltos', s: 3, r: [5, 5], d: 60, bw: 1, j: 1, cue: ['Cajón de 20 a 30 cm', 'Caída silenciosa', 'Rodilla en línea con el pie'], yt: 'drop landing técnica' },
  j_broad: { n: 'Salto adelante a dos piernas', a: 'broad', g: 'Saltos', s: 3, r: [5, 5], d: 60, bw: 1, j: 1, cue: ['Aguanta 2 s cada caída', 'Cae suave'], yt: 'salto horizontal técnica aterrizaje' },
  j_vert: { n: 'Salto vertical', a: 'vertical', g: 'Saltos', s: 3, r: [5, 5], d: 60, bw: 1, j: 1, cue: ['Cae con las dos a la vez', 'Rodillas en línea'], yt: 'salto vertical técnica' },
  j_hop: { n: 'Salto a una pierna, caída clavada', a: 'hop1', g: 'Saltos', s: 3, r: [4, 4], d: 75, bw: 1, j: 1, one: 1, cue: ['Clava 2 s', 'La rodilla no se va hacia dentro'], yt: 'single leg hop and stick' },
  j_triple: { n: 'Triple salto a una pierna', a: 'triple', g: 'Saltos', s: 3, r: [3, 3], d: 90, bw: 1, j: 1, one: 1, cue: ['Tres seguidos y clava el último'], yt: 'triple hop test' },
  j_lat: { n: 'Salto lateral a una pierna', a: 'lathop', g: 'Saltos', s: 3, r: [5, 5], d: 75, bw: 1, j: 1, one: 1, cue: ['Por encima de una línea', 'Clava cada caída'], yt: 'lateral hop and stick' },
  j_cross: { n: 'Triple salto cruzado', a: 'lathop', g: 'Saltos', s: 3, r: [3, 3], d: 90, bw: 1, j: 1, one: 1, cue: ['Avanza cruzando la línea en cada salto'], yt: 'crossover hop test' },
  j_drop: { n: 'Caída y salto rápido', a: 'dropjump', g: 'Saltos', s: 3, r: [4, 4], d: 90, bw: 1, j: 1, cue: ['Toca el suelo y rebota', 'Rodillas en línea'], yt: 'drop jump técnica' },
  j_turn: { n: 'Salto con giro de 90°', a: 'turnjump', g: 'Saltos', s: 3, r: [4, 4], d: 75, bw: 1, j: 1, cue: ['Gira en el aire, no en el suelo', 'Clava 2 s'], yt: '90 degree jump landing' },
  j_quick: { n: 'Laterales rápidos', a: 'latquick', g: 'Saltos', s: 3, r: [15, 15], u: 's', d: 60, bw: 1, j: 1, cue: ['Pasos cortos y rápidos', 'Cadera baja'], yt: 'lateral quick hops' },
  j_go: { n: 'Salto y arrancada a la señal', a: 'jumpgo', g: 'Saltos', s: 3, r: [4, 4], d: 75, bw: 1, j: 1, cue: ['Cae y arranca sin pensar', 'Primeros pasos cortos'], yt: 'jump to sprint drill' },

  bike: { n: 'Bici suave', a: 'bike', g: 'Movilidad', s: 1, r: [900, 900], u: 's', d: 0, bw: 1, cue: ['Podrías hablar sin ahogarte'], yt: 'bici estática postura' },
  mobhip: { n: 'Movilidad de cadera', a: 'mobhip', g: 'Movilidad', s: 2, r: [45, 45], u: 's', d: 15, bw: 1, one: 1, cue: ['Aprieta el glúteo de atrás'], yt: 'movilidad de cadera media rodilla' },
  mobankle: { n: 'Movilidad de tobillo', a: 'mobankle', g: 'Movilidad', s: 2, r: [45, 45], u: 's', d: 15, bw: 1, one: 1, cue: ['El talón no se levanta'], yt: 'movilidad de tobillo rodilla a la pared' },
  bal1: { n: 'Equilibrio a una pierna', a: 'bal1', g: 'Movilidad', s: 2, r: [30, 30], u: 's', d: 15, bw: 1, one: 1, cue: ['Mueve la cabeza a los lados y luego arriba y abajo'], yt: 'equilibrio a una pierna con movimiento de cabeza' },
};
// Sesiones. 'J' = bloque de saltos de la semana
const SES = {
  legA: { n: 'Pierna A', k: 'leg', sub: 'Cuádriceps y saltos', ex: ['J', 'squat', 'legpress1', 'legext', 'legcurl', 'calf1', 'sideplank'], min: 75 },
  pushA: { n: 'Torso A', k: 'torso', sub: 'Pecho, hombro y brazos', ex: ['bench', 'csrow', 'dbpress', 'pulldown', 'latraise', 'ezcurl', 'ohtri'], min: 70 },
  legB: { n: 'Pierna B', k: 'leg', sub: 'Isquios, glúteo y saltos', ex: ['J', 'rdl', 'bulgarian', 'hipthrust', 'nordic', 'copen', 'chair1'], min: 75 },
  pullB: { n: 'Torso B', k: 'torso', sub: 'Espalda, hombro y brazos', ex: ['pullup', 'incline', 'cablerow', 'latraise', 'facepull', 'inclcurl', 'skull', 'hammer', 'pushdown', 'pallof'], min: 75 },
  rec: { n: 'Recuperación', k: 'rec', sub: 'Bici, movilidad y equilibrio', ex: ['bike', 'mobhip', 'mobankle', 'bal1'], min: 30 },
  rest: { n: 'Descanso', k: 'rest', sub: 'Hoy toca parar', ex: [], min: 0 },
};
const WARM = { leg: ['Bici 5 min', '10 sentadillas sin peso', '10 puentes de glúteo a una pierna', '30 s de equilibrio moviendo la cabeza a los lados', '30 s más, arriba y abajo'], torso: ['Bici o remo 5 min', '10 círculos de hombro por lado', '12 remos con goma', '2 series suaves del primer ejercicio'], rec: [] };
// Semanas del plan: rir, series de menos, saltos, fútbol
const PLAN_START = '2026-12-28';
const WEEKS = [
  { rir: '3', t: 'Busca tus pesos', j: [['j_land'], ['j_broad']], foot: 'Con el grupo, sin contacto' },
  { rir: '2–3', t: 'Tests el lunes', test: 1, j: [['j_vert'], ['j_hop']], foot: 'Contacto pactado: hombro con hombro y 1c1 a media velocidad' },
  { rir: '2', t: 'Sigue subiendo', j: [['j_triple'], ['j_lat']], foot: 'Partidos reducidos de 10 a 15 min con contacto' },
  { rir: '1–2', t: 'Tu semana más fuerte', j: [['j_cross'], ['j_drop'], ['j_turn']], foot: 'Entreno completo con contacto' },
  { rir: '2', t: 'Descarga y tests el lunes', cut: 1, test: 1, j: [['j_quick'], ['j_go']], foot: 'Entreno completo y 20 a 30 min de partido interno o amistoso' },
  { rir: '3', t: 'Llegar con energía', half: 1, j: [['j_vert', 2, 4], ['j_hop', 2, 3]], foot: 'Si pasas los tests, debut de 20 a 30 min' },
];
const WEEK_KEEP = { rir: '1–2', t: 'Mantener y sumar', j: [['j_hop'], ['j_turn']], foot: 'Entreno normal' };
// Días que cambian respecto a la semana tipo
const PLAN_FIX = { '2027-02-04': 'rec' };

// Tests: lr = una medida por pierna, thr = simetría mínima (%), min = mínimo por pierna, ok = sí/no
const TESTS = [
  { id: 'swell', n: 'Sin hinchazón', ok: 1 },
  { id: 'ext', n: 'Extensión de cuádriceps, 8 repeticiones', lr: 'kg', thr: 90, ge: 1 },
  { id: 'hop', n: 'Salto a una pierna', lr: 'cm', thr: 95 },
  { id: 'triple', n: 'Triple salto', lr: 'cm', thr: 95 },
  { id: 'cross', n: 'Triple salto cruzado', lr: 'cm', thr: 95 },
  { id: 'side', n: 'Salto lateral en 30 s', lr: 'reps', thr: 95 },
  { id: 'star', n: 'Alcance en estrella', lr: 'cm', thr: 95 },
  { id: 'chair', n: 'Levantarse de silla', lr: 'reps', min: 22 },
  { id: 'bal', n: 'Equilibrio moviendo la cabeza', lr: 's', min: 15 },
  { id: 'contact', n: 'Dos semanas de contacto sin hinchazón', ok: 1 },
  { id: 'head', n: 'Con ganas y sin miedo a chocar o girar', ok: 1 },
  { id: 'physio', n: 'Puntuación de vuelta al deporte con tu fisio, más de 95', ok: 1 },
];

// Comidas: ideas intercambiables con kcal y proteína estimadas
const SLOTS = [['des', 'Desayuno'], ['mm', 'Media mañana'], ['com', 'Comida'], ['mer', 'Merienda'], ['cen', 'Cena']];
const MENU = {
  des: [['Avena con plátano y nueces', 667, 34, '70 g de avena, 300 ml de leche, 1 plátano, 15 g de nueces, 15 g de proteína en polvo'], ['Tostadas con huevos y fruta', 669, 32, '100 g de pan, 2 huevos, 5 g de aceite, 200 g de fruta, 200 ml de leche'], ['Tostadas con tomate y pavo', 615, 31, '100 g de pan con tomate, 70 g de pavo, 10 g de aceite, 200 g de fruta, 200 ml de leche']],
  mm: [['Fruta y nueces', 225, 4, '1 fruta y 20 g de nueces'], ['Bocadillo pequeño de pavo', 247, 14, '60 g de pan, 40 g de pavo, 1 fruta pequeña'], ['Plátano y yogur griego', 226, 9, '1 plátano y 1 yogur griego']],
  com: [['Arroz con pollo y verdura', 682, 45, '100 g de arroz, 150 g de pollo, 200 g de verdura, 12 g de aceite'], ['Pasta con ternera', 668, 42, '100 g de pasta, 125 g de ternera, 200 g de verdura, 10 g de aceite'], ['Lentejas con arroz y huevo', 676, 33, '80 g de lentejas, 45 g de arroz, 200 g de verdura, 1 huevo, 12 g de aceite'], ['Salmón con patata', 706, 39, '140 g de salmón, 400 g de patata, 200 g de verdura, 7 g de aceite']],
  mer: [['Skyr con avena y plátano', 381, 29, '200 g de skyr, 40 g de avena, 1 plátano'], ['Bocadillo de atún y fruta', 377, 23, '80 g de pan, 1 lata de atún, 200 g de fruta'], ['Batido y tortitas de arroz', 399, 31, '25 g de proteína, 250 ml de leche, 1 plátano, 2 o 3 tortitas de arroz']],
  cen: [['Tortilla con patata y verdura', 667, 28, '2 huevos, 300 g de patata, 200 g de verdura, 12 g de aceite, 40 g de pan'], ['Merluza con patata', 679, 44, '180 g de merluza, 350 g de patata, 200 g de verdura, 15 g de aceite, 30 g de pan'], ['Fajitas de pollo', 642, 38, '2 tortillas grandes, 110 g de pollo, 150 g de verdura, 50 g de aguacate'], ['Arroz con atún y huevo', 647, 42, '80 g de arroz, 100 g de atún, 200 g de verdura, 1 huevo, 12 g de aceite']],
};
const EXTRA = ['Pan y plátano', 260, 7, '60 g de pan y 1 plátano, repartidos antes y después de entrenar'];
const QUICK = [['Algo ligero', 250, 8], ['Plato normal', 550, 25], ['Comida grande', 850, 35]];
const TIPS = {
  double: ['Doble sesión: come algo con hidratos entre el gimnasio y el fútbol.', 'Hoy gastas mucho. Un plato grande de arroz o pasta te viene de lujo.'],
  cardio: ['Día de cardio en fútbol: más arroz, pasta o patata en la comida.', 'Llega al entreno con la merienda hecha, 1 o 2 h antes.'],
  gym: ['Reparte la proteína en 4 o 5 comidas.', 'Cena completa en las 2 h después de entrenar.'],
  foot: ['Día suave: come normal y bebe bien.'],
  rest: ['Día de descanso: el músculo se construye hoy, así que come suficiente.', 'Buen día para dejar cocinado arroz y pollo.'],
  sick: ['Come lo que te entre y bebe poco a poco. Hoy no hace falta llegar a ningún número.'],
  hurt: ['No recortes comida: para recuperarte también hacen falta energía y proteína.'],
  match: ['Come 3 o 4 h antes, con hidratos y poca fibra.'],
  eve: ['Mañana hay partido: hoy carga de hidratos.'],
};

const DEFAULT_PHRASES = ['Push on through', "Aim for the sky and you'll reach the stars", 'There might not always be a way out, but there is always a new start', 'No excuses'];
const CHALLENGES = { leg: ['bici', 'plancha', 'mov'], torso: ['brazos', 'plancha', 'bici'], rec: ['bici', 'mov', 'plancha'] };
const CHAL = { bici: ['Bici suave', '10 min a ritmo de charla'], plancha: ['Plancha', '3 × 40 s'], brazos: ['Brazos extra', '2 series de curl y 2 de tríceps'], mov: ['Movilidad', '8 min de cadera y tobillo'] };

// ===== LÓGICA DEL PLAN (la usan la app y los avisos) =====
const isoD = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addD = (s, n) => { const d = dOf(s); d.setDate(d.getDate() + n); return isoD(d); };
const dow = s => dOf(s).getDay();
const monday = s => addD(s, -((dow(s) + 6) % 7));
const diffD = (a, b) => Math.round((dOf(b) - dOf(a)) / 864e5);
const CFG0 = { start: PLAN_START, week: { 1: 'legA', 2: 'pushA', 3: 'rest', 4: 'legB', 5: 'rest', 6: 'pullB', 0: 'rec' }, foot: [2, 3, 5], shifts: [], water: 2200, waterPlus: 500,
  rem: { on: true, crea: '09:00', gym: '17:30', wOn: true, wFrom: '10:00', wTo: '21:00', wEvery: 2, streak: '20:30' } };
// Motivo de no ir ('rodilla' es el nombre antiguo de 'lesion')
const skipOf = x => !x || x.went ? '' : x.skip === 'rodilla' ? 'lesion' : x.skip || '';
const SKIP = { enferma: 'Enfermedad', lesion: 'Lesión' };
// Qué toca un día. D = datos guardados por día
function planOf(D, cfg, date) {
  const x = D[date] || {}; if (date < cfg.start && !x.plan) return { ses: 'rest', foot: false, before: true, match: x.match || null };
  const ses = x.plan || PLAN_FIX[date] || cfg.week[dow(date)] || 'rest';
  return { ses: SES[ses] ? ses : 'rest', foot: x.foot != null ? !!x.foot : cfg.foot.includes(dow(date)), match: x.match || null, moved: !!x.plan };
}
const isGym = ses => SES[ses].k === 'leg' || SES[ses].k === 'torso';
function weekNo(cfg, date) { let n = Math.floor(diffD(monday(cfg.start), monday(date)) / 7) + 1; for (const s of cfg.shifts || []) if (monday(date) >= s) n--; return n; }
const weekOf = (cfg, date) => { const n = weekNo(cfg, date); return n < 1 ? { ...WEEKS[0], no: 1 } : n <= WEEKS.length ? { ...WEEKS[n - 1], no: n } : { ...WEEK_KEEP, no: n }; };
// Lo que de verdad hay ese día: si no vas por enfermedad o lesión, no cuenta ni el gimnasio ni el fútbol
const loadOf = (D, cfg, date) => { const p = planOf(D, cfg, date), s = skipOf(D[date]); return s ? { p, s, gym: false, foot: false, match: false } : { p, s, gym: isGym(p.ses), foot: p.foot, match: !!p.match }; };
// Agua: base, más un extra si entrenas y otro si es doble sesión. Con una enfermedad también conviene beber más.
function waterGoal(D, cfg, date) { const l = loadOf(D, cfg, date), n = (l.gym ? 1 : 0) + (l.foot || l.match ? 1 : 0); return cfg.water + (n || l.s === 'enferma' ? cfg.waterPlus : 0) + (n > 1 ? 300 : 0); }
const waterWhy = (D, cfg, date) => { const l = loadOf(D, cfg, date), t = [l.gym && 'gimnasio', l.match ? 'partido' : l.foot && 'fútbol'].filter(Boolean); return l.s === 'enferma' ? 'Algo más de lo normal, para recuperarte' : t.length ? 'Cuenta con ' + t.join(' y ') : 'Día sin entreno'; };
function kcalOf(D, cfg, date) {
  const l = loadOf(D, cfg, date), eve = !!planOf(D, cfg, addD(date, 1)).match, base = cfg.kLo || 2600;
  const kind = l.s === 'enferma' ? 'sick' : l.s === 'lesion' ? 'hurt' : l.match ? 'match' : eve ? 'eve' : l.gym && l.foot ? 'double' : l.foot && dow(date) === 3 ? 'cardio' : l.gym ? 'gym' : l.foot ? 'foot' : 'rest';
  const hi = ['match', 'eve', 'double', 'cardio'].includes(kind), mid = hi ? cfg.kHi || 2850 : ['rest', 'sick', 'hurt'].includes(kind) ? base - 150 : base;
  return { kind, hi, mid, lo: mid - (kind === 'sick' ? 450 : 150), up: mid + 150, prot: hi ? 145 : 140, why: { sick: 'Enfermedad', hurt: 'Lesión', match: 'Partido', eve: 'Víspera de partido', double: 'Gimnasio y fútbol', cardio: 'Fútbol con cardio', gym: 'Gimnasio', foot: 'Fútbol suave', rest: 'Sin entreno' }[kind] };
}
// Compara la semana con la semana tipo: cuánto cambian comida y agua si hay más o menos fútbol
function weekShift(D, cfg, date) {
  const m = monday(date), ds = [0, 1, 2, 3, 4, 5, 6].map(i => addD(m, i)), D0 = {}; for (const d of ds) { const { foot, ...r } = D[d] || {}; D0[d] = r; }
  const cnt = Q => ds.filter(d => planOf(Q, cfg, d).foot).length, av = f => Math.round(ds.reduce((s, d) => s + f(d), 0) / 7);
  return { now: cnt(D), usual: cnt(D0), k: av(d => kcalOf(D, cfg, d).mid), k0: av(d => kcalOf(D0, cfg, d).mid), w: av(d => waterGoal(D, cfg, d)), w0: av(d => waterGoal(D0, cfg, d)) };
}
// Racha de gimnasio: días planificados cumplidos seguidos. Un fallo la corta salvo que se recupere con un reto o sea por lesión o enfermedad.
function streakOf(D, cfg, today) {
  let n = 0, best = 0, lost = [], prev = 0;
  for (let d = cfg.start; d <= today; d = addD(d, 1)) {
    const p = planOf(D, cfg, d), x = D[d] || {};
    if (!isGym(p.ses)) { if (x.went && p.ses !== 'rest') { /* extra: no suma ni resta */ } continue; }
    if (x.went) { n++; best = Math.max(best, n); }
    else if (d === today || x.skip || x.recovered) continue;
    else { if (n > 0 || lost.length) { if (n > 0) { prev = n; lost = []; } lost.push(d); } n = 0; }
  }
  lost = lost.filter(d => diffD(d, today) <= 7);
  return { n, best, lost, prev: lost.length ? prev : 0 };
}
// Racha de hábitos diarios (agua, creatina) con un comodín por semana
function habitStreak(D, cfg, today, okFn) {
  let n = 0, d = today, joker = {};
  if (!okFn(d)) d = addD(d, -1);
  for (let i = 0; i < 400; i++, d = addD(d, -1)) { if (okFn(d)) { n++; continue; } const w = monday(d); if (!joker[w] && okFn(addD(d, -1))) { joker[w] = 1; continue; } break; }
  return n;
}
// Ejercicios de un día: orden, cambios y series según la semana
function dayExercises(D, cfg, date, ses, noJumps) {
  const S0 = SES[ses], w = weekOf(cfg, date), x = D[date] || {}, sw = x.swap || {}, out = [];
  const testDay = w.test && dow(date) === 1 && ses === 'legA';
  for (const id of S0.ex) {
    if (id === 'J') { if (noJumps || testDay) continue; if (w.half && ses === 'legB') continue; for (const [j, s, r] of w.j) out.push({ id: j, s: s || EX[j].s, r: r ? [r, r] : EX[j].r }); continue; }
    const rid = sw[id] && EX[sw[id]] ? sw[id] : id, e = EX[rid]; let s = e.s;
    if (S0.k !== 'rec') { if (w.half) s = Math.max(1, Math.ceil(s / 2)); else if (w.cut || testDay) s = Math.max(1, s - 1); }
    out.push({ id: rid, base: id, s, r: e.r });
  }
  if (x.order) { const ix = i => { const k = x.order.indexOf(i.base || i.id); return k < 0 ? 99 : k; }; out.sort((a, b) => ix(a) - ix(b)); }
  return { list: out, w, testDay };
}
if (typeof module !== 'undefined') module.exports = { EX, SES, skipOf, weekShift, planOf, isGym, waterGoal, kcalOf, streakOf, habitStreak, weekOf, weekNo, dayExercises, CFG0, addD, dow, isoD, monday, diffD };
