// ===== DATOS DEL PLAN =====
// Ejercicio: n nombre · a animación · g grupo · s series · r repeticiones [mín, máx] · u 's' si es tiempo · d descanso (s)
// tp ritmo [baja, pausa, sube] · one por pierna/lado · inc subida de peso · cue claves · alt alternativas si la máquina está ocupada
const EX = {
  squat: { n: 'Sentadilla con barra', a: 'squat', g: 'Cuádriceps', s: 4, r: [5, 6], d: 150, tp: [3, 1, 1], inc: 2.5, cue: ['Baja hasta donde no duela', 'Rodillas en línea con los pies', 'Empuja el suelo'], alt: ['hacksq', 'goblet', 'legpress2'], yt: 'sentadilla con barra técnica' },
  goblet: { n: 'Sentadilla goblet', a: 'goblet', g: 'Cuádriceps', s: 4, r: [8, 10], d: 120, tp: [3, 1, 1], inc: 2, cue: ['Mancuerna pegada al pecho', 'Codos por dentro de las rodillas'], alt: ['squat', 'legpress2'], yt: 'goblet squat técnica' },
  legpress1: { n: 'Prensa a una pierna', a: 'legpress1', g: 'Cuádriceps', s: 3, r: [8, 8], d: 90, tp: [3, 1, 1], one: 1, inc: 2.5, cue: ['Empieza por la pierna a vigilar', 'No bloquees la rodilla arriba', 'Cadera pegada al asiento'], alt: ['bulgarian', 'stepup', 'legpress2'], yt: 'prensa a una pierna técnica' },
  legpress2: { n: 'Prensa', a: 'legpress2', g: 'Cuádriceps', s: 4, r: [8, 10], d: 120, tp: [3, 1, 1], inc: 5, cue: ['No bloquees las rodillas', 'Cadera pegada al asiento'], alt: ['squat', 'goblet'], yt: 'prensa de piernas técnica' },
  legext: { n: 'Extensión de cuádriceps a una pierna', a: 'legext', g: 'Cuádriceps', s: 3, r: [10, 12], d: 90, tp: [3, 1, 1], one: 1, inc: 1, cue: ['Baja en 3 segundos', 'Mismo peso y rango en las dos'], alt: ['wallsit', 'legpress1'], yt: 'extensión de cuádriceps unilateral' },
  wallsit: { n: 'Sentadilla en la pared', a: 'wallsit', g: 'Cuádriceps', s: 3, r: [30, 45], u: 's', d: 75, bw: 1, cue: ['Rodillas a 90° o algo menos', 'Espalda pegada a la pared'], alt: ['legext'], yt: 'wall sit técnica' },
  legcurl: { n: 'Curl femoral sentado', a: 'legcurl', g: 'Isquios', s: 3, r: [8, 10], d: 90, tp: [3, 1, 1], inc: 2.5, cue: ['No levantes la cadera', 'Vuelve despacio'], alt: ['slidecurl', 'rdl'], yt: 'curl femoral sentado técnica' },
  calf1: { n: 'Gemelo a una pierna en escalón', a: 'calf1', g: 'Gemelo', s: 3, r: [12, 15], d: 60, tp: [3, 0, 1], one: 1, inc: 2, cue: ['Pausa de 1 s arriba', 'Baja el talón del todo'], alt: ['calfpress'], yt: 'elevación de gemelo a una pierna' },
  calfpress: { n: 'Gemelo en prensa', a: 'calfpress', g: 'Gemelo', s: 3, r: [12, 15], d: 60, tp: [3, 0, 1], inc: 5, cue: ['Rodillas casi estiradas', 'Recorrido completo'], alt: ['calf1'], yt: 'gemelo en prensa técnica' },
  sideplank: { n: 'Plancha lateral', a: 'sideplank', g: 'Core', s: 2, r: [30, 40], u: 's', d: 45, one: 1, bw: 1, cue: ['Cuerpo en línea', 'Cadera arriba'], alt: ['pallof', 'kneeraise'], yt: 'plancha lateral técnica' },

  bench: { n: 'Press de banca', a: 'bench', g: 'Pecho', s: 4, r: [5, 6], d: 150, tp: [3, 1, 1], inc: 2.5, cue: ['Escápulas juntas', 'Barra a la parte baja del pecho', 'Pies firmes'], alt: ['dbbench', 'pushup'], yt: 'press de banca técnica' },
  dbbench: { n: 'Press de banca con mancuernas', a: 'dbbench', g: 'Pecho', s: 4, r: [8, 10], d: 120, tp: [3, 1, 1], inc: 1, cue: ['Codos a unos 45°', 'Baja controlando'], alt: ['bench', 'chestpress', 'pushup'], yt: 'press banca mancuernas técnica' },
  pushup: { n: 'Flexiones', a: 'pushup', g: 'Pecho', s: 3, r: [8, 15], d: 90, tp: [3, 0, 1], bw: 1, cue: ['Cuerpo recto', 'Apoya las rodillas si hace falta'], alt: ['dbbench'], yt: 'flexiones técnica' },
  csrow: { n: 'Remo con pecho apoyado', a: 'csrow', g: 'Espalda', s: 3, r: [8, 8], d: 120, tp: [3, 1, 1], inc: 1, cue: ['Tira con los codos', 'Pecho pegado al banco'], alt: ['dbrow', 'cablerow'], yt: 'remo con pecho apoyado mancuernas' },
  dbrow: { n: 'Remo con mancuerna', a: 'dbrow', g: 'Espalda', s: 3, r: [8, 10], d: 90, tp: [3, 1, 1], one: 1, inc: 2, cue: ['Espalda plana', 'Codo hacia la cadera'], alt: ['csrow', 'cablerow'], yt: 'remo con mancuerna técnica' },
  dbpress: { n: 'Press de hombro con mancuernas', a: 'dbpress', g: 'Hombro', s: 3, r: [8, 8], d: 120, tp: [3, 0, 1], inc: 1, cue: ['Espalda apoyada y abdomen firme', 'Codos algo por delante'], alt: ['ohp', 'latraise'], yt: 'press de hombro mancuernas sentado' },
  pulldown: { n: 'Jalón al pecho', a: 'pulldown', g: 'Espalda', s: 3, r: [10, 10], d: 90, tp: [3, 1, 1], inc: 2.5, cue: ['Baja los hombros primero', 'Barra a la clavícula'], alt: ['pullup', 'cablerow', 'dbrow'], yt: 'jalón al pecho técnica' },
  latraise: { n: 'Elevaciones laterales', a: 'latraise', g: 'Hombro', s: 3, r: [12, 15], d: 60, tp: [3, 1, 1], inc: 1, ss: 'B', cue: ['Sube hasta la altura del hombro', 'Sin balanceo'], alt: ['facepull', 'dbpress'], yt: 'elevaciones laterales técnica' },
  ezcurl: { n: 'Curl de bíceps con barra Z', a: 'ezcurl', g: 'Bíceps', s: 3, r: [8, 10], d: 60, tp: [3, 1, 1], inc: 1, cue: ['Codos quietos', 'No eches la espalda atrás'], alt: ['hammer', 'inclcurl', 'h_curl'], yt: 'curl barra z técnica' },
  ohtri: { n: 'Tríceps en polea por encima de la cabeza', a: 'ohtri', g: 'Tríceps', s: 3, r: [10, 12], d: 60, tp: [3, 1, 1], inc: 1, cue: ['Codos apuntando al frente', 'Estira del todo'], alt: ['pushdown', 'skull', 'h_tri'], yt: 'extensión de tríceps en polea sobre la cabeza' },

  rdl: { n: 'Peso muerto rumano', a: 'rdl', g: 'Isquios', s: 4, r: [6, 8], d: 150, tp: [3, 1, 1], inc: 2.5, cue: ['Cadera atrás', 'Espalda neutra', 'Barra rozando las piernas'], alt: ['legcurl', 'hipthrust'], yt: 'peso muerto rumano técnica' },
  bulgarian: { n: 'Sentadilla búlgara', a: 'bulgarian', g: 'Cuádriceps', s: 3, r: [8, 8], d: 90, tp: [3, 1, 1], one: 1, inc: 2, cue: ['Peso en el pie de delante', 'Deja que la rodilla se adelante, sin levantar el talón', 'Si molesta el tendón, inclina algo el tronco'], alt: ['legpress1', 'stepup'], yt: 'sentadilla búlgara técnica' },
  stepup: { n: 'Subida al cajón', a: 'stepup', g: 'Cuádriceps', s: 3, r: [8, 10], d: 90, tp: [3, 0, 1], one: 1, inc: 2, cue: ['Empuja con la pierna de arriba', 'Baja despacio'], alt: ['bulgarian'], yt: 'step up técnica' },
  stepdown: { n: 'Bajar del escalón a una pierna', a: 'stepdown', g: 'Cuádriceps', s: 2, r: [8, 10], d: 75, tp: [4, 0, 1], one: 1, bw: 1, cue: ['Escalón de 15 a 20 cm', 'Baja en 4 s, sin dejarte caer', 'Roza el suelo con el talón y sube', 'La rodilla no se va hacia dentro'], alt: ['stepup', 'chair1'], yt: 'step down excéntrico a una pierna' },
  hipthrust: { n: 'Hip thrust', a: 'hipthrust', g: 'Glúteo', s: 3, r: [8, 10], d: 120, tp: [3, 0, 1], inc: 5, cue: ['Pausa de 1 s arriba', 'Barbilla recogida'], alt: ['bridge1', 'rdl'], yt: 'hip thrust técnica' },
  bridge1: { n: 'Puente de glúteo a una pierna', a: 'bridge1', g: 'Glúteo', s: 3, r: [10, 15], d: 60, tp: [2, 0, 1], one: 1, bw: 1, cue: ['Empuja con el talón', 'Cadera nivelada'], alt: ['hipthrust'], yt: 'puente de glúteo a una pierna' },
  nordic: { n: 'Curl nórdico asistido', a: 'nordic', g: 'Isquios', s: 3, r: [4, 5], d: 120, tp: [4, 0, 1], bw: 1, cue: ['Apoya la tibia, no la rótula', 'Frena todo lo que puedas'], alt: ['slidecurl', 'legcurl'], yt: 'curl nórdico asistido' },
  slidecurl: { n: 'Curl femoral deslizante', a: 'slidecurl', g: 'Isquios', s: 3, r: [8, 8], d: 90, tp: [3, 0, 1], bw: 1, cue: ['Cadera arriba todo el rato', 'Desliza despacio'], alt: ['legcurl'], yt: 'curl femoral deslizante' },
  copen: { n: 'Plancha copenhague', a: 'copen', g: 'Core', s: 2, r: [15, 20], u: 's', d: 60, one: 1, bw: 1, cue: ['Apoya la rodilla; el pie, desde la semana 4', 'Cadera arriba'], alt: ['sideplank'], yt: 'copenhagen plank técnica' },
  chair1: { n: 'Sentadilla a una pierna al cajón', a: 'chair1', g: 'Cuádriceps', s: 2, r: [10, 22], d: 90, tp: [3, 0, 1], one: 1, bw: 1, cue: ['Toca el cajón con el glúteo, sin sentarte', 'Sube solo con esa pierna, sin impulso', 'Para 2 antes del fallo. Meta: más de 22'], alt: ['stepdown', 'stepup'], yt: 'sentadilla a una pierna al cajón' },

  pullup: { n: 'Dominadas asistidas', a: 'pullup', g: 'Espalda', s: 4, r: [5, 8], d: 120, tp: [3, 1, 1], inc: -2.5, cue: ['Con goma o máquina', 'Pecho hacia la barra'], alt: ['pulldown', 'dbrow'], yt: 'dominadas asistidas técnica' },
  incline: { n: 'Press inclinado con mancuernas', a: 'incline', g: 'Pecho', s: 3, r: [8, 10], d: 120, tp: [3, 1, 1], inc: 1, cue: ['Banco a unos 30°', 'Escápulas juntas'], alt: ['dbbench', 'chestpress', 'pushup'], yt: 'press inclinado mancuernas técnica' },
  cablerow: { n: 'Remo en polea baja', a: 'cablerow', g: 'Espalda', s: 3, r: [10, 10], d: 90, tp: [3, 1, 1], inc: 2.5, cue: ['Tronco quieto', 'Aprieta las escápulas'], alt: ['csrow', 'dbrow'], yt: 'remo en polea baja técnica' },
  facepull: { n: 'Pájaros o face pull', a: 'facepull', g: 'Hombro', s: 3, r: [15, 15], d: 60, tp: [2, 1, 1], inc: 1, ss: 'B', cue: ['Lleva las manos a las orejas', 'Codos altos'], alt: ['latraise', 'h_apart'], yt: 'face pull técnica' },
  inclcurl: { n: 'Curl inclinado', a: 'inclcurl', g: 'Bíceps', s: 3, r: [10, 10], d: 75, tp: [3, 1, 1], inc: 1, ss: 'A', cue: ['Brazos colgando atrás', 'Codos quietos'], alt: ['ezcurl', 'hammer', 'h_curl'], yt: 'curl inclinado mancuernas' },
  skull: { n: 'Press francés con mancuernas', a: 'skull', g: 'Tríceps', s: 3, r: [10, 10], d: 75, tp: [3, 0, 1], inc: 1, ss: 'A', cue: ['Baja hacia la frente', 'Codos cerrados'], alt: ['pushdown', 'ohtri', 'h_close'], yt: 'press francés con mancuernas técnica' },
  cablefly: { n: 'Aperturas en polea', a: 'cablefly', g: 'Pecho', s: 3, r: [12, 15], d: 60, tp: [3, 1, 1], inc: 1, ss: 'B', cue: ['Poleas arriba y un paso adelante', 'Codos algo doblados, siempre igual', 'Junta las manos delante del ombligo'], alt: ['dbbench', 'pushup', 'h_fly'], yt: 'aperturas en polea alta técnica' },
  ohp: { n: 'Press militar de pie', a: 'ohp', g: 'Hombro', s: 3, r: [6, 8], d: 120, tp: [3, 0, 1], inc: 1, cue: ['Glúteo y abdomen firmes', 'La barra sube pegada a la cara', 'Sin echar la espalda atrás'], alt: ['dbpress'], yt: 'press militar de pie técnica' },
  chestpress: { n: 'Press de pecho en máquina', a: 'chestpress', g: 'Pecho', s: 3, r: [8, 10], d: 90, tp: [3, 1, 1], inc: 2.5, cue: ['Agarres a la altura del pecho', 'Escápulas pegadas al respaldo', 'No bloquees los codos'], alt: ['dbbench', 'incline', 'pushup'], yt: 'press de pecho en máquina técnica' },
  hacksq: { n: 'Hack squat', a: 'hacksq', g: 'Cuádriceps', s: 4, r: [8, 10], d: 120, tp: [3, 1, 1], inc: 5, cue: ['Espalda pegada al respaldo', 'Baja hasta donde no duela', 'Rodillas en línea con los pies'], alt: ['squat', 'legpress2'], yt: 'hack squat técnica' },
  kneeraise: { n: 'Rodillas al pecho en la barra', a: 'kneeraise', g: 'Core', s: 2, r: [8, 15], d: 60, tp: [3, 1, 1], bw: 1, cue: ['Sube las rodillas enrollando la cadera', 'Baja despacio, sin balanceo'], alt: ['pallof', 'sideplank'], yt: 'elevación de rodillas colgando técnica' },
  hammer: { n: 'Curl martillo', a: 'hammer', g: 'Bíceps', s: 2, r: [12, 15], d: 60, tp: [3, 1, 1], inc: 1, cue: ['Pulgares arriba', 'Sin balanceo'], alt: ['ezcurl', 'inclcurl', 'h_ham'], yt: 'curl martillo técnica' },
  pushdown: { n: 'Tríceps en polea', a: 'pushdown', g: 'Tríceps', s: 2, r: [12, 15], d: 60, tp: [3, 1, 1], inc: 1, cue: ['Codos pegados al cuerpo', 'Estira del todo'], alt: ['ohtri', 'skull', 'h_close'], yt: 'tríceps en polea técnica' },
  pallof: { n: 'Press Pallof', a: 'pallof', g: 'Core', s: 2, r: [10, 10], d: 45, tp: [1, 1, 1], one: 1, inc: 1, cue: ['La polea queda a tu lado', 'No dejes que te gire'], alt: ['sideplank', 'kneeraise'], yt: 'press pallof técnica' },

  // En casa: h = se puede hacer sin gimnasio, band = goma larga con la que empezar (0 la más suave)
  h_row: { n: 'Remo sentado con goma', a: 'hrow', g: 'Espalda', s: 3, r: [12, 20], d: 75, tp: [3, 1, 1], bw: 1, band: 1, c: 12, v: ['DgzdwCLipju'], cue: ['Goma por la planta de los pies. Si va floja, dale otra vuelta', 'Tira con los codos, pecho alto'], yt: 'remo sentado con banda elástica' },
  h_pulld: { n: 'Jalón con goma, abriendo', a: 'hpulld', g: 'Espalda', s: 3, r: [12, 20], d: 75, tp: [3, 1, 1], bw: 1, band: 0, cue: ['Goma estirada por encima de la cabeza', 'Baja abriendo los brazos hasta el pecho', 'Hombros lejos de las orejas'], yt: 'jalón al pecho con banda elástica sin anclaje' },
  h_press: { n: 'Press de pecho con goma', a: 'hpress', g: 'Pecho', s: 3, r: [12, 20], d: 75, tp: [3, 1, 1], bw: 1, band: 0, cue: ['Goma por detrás de la espalda, bajo las axilas', 'Empuja al frente y junta las manos'], yt: 'press de pecho con banda elástica de pie' },
  h_fly: { n: 'Aperturas con goma', a: 'hfly', g: 'Pecho', s: 3, r: [12, 20], d: 60, tp: [3, 1, 1], ss: 'B', bw: 1, band: 0, cue: ['Goma por detrás de la espalda, bajo las axilas', 'Brazos casi rectos', 'Junta las manos delante del ombligo'], yt: 'aperturas de pecho con banda elástica' },
  h_close: { n: 'Flexiones con manos juntas', a: 'pushup', g: 'Tríceps', s: 2, r: [6, 15], d: 60, tp: [3, 0, 1], bw: 1, cue: ['Manos bajo el pecho, codos pegados', 'Con rodillas apoyadas o en la mesa si hace falta'], yt: 'flexiones cerradas tríceps' },
  h_ohp: { n: 'Press de hombro con goma', a: 'hohp', g: 'Hombro', s: 3, r: [12, 20], d: 75, tp: [3, 0, 1], bw: 1, band: 0, cue: ['Pisa la goma con los dos pies', 'Abdomen firme, sin arquear la espalda'], yt: 'press de hombro con banda elástica de pie' },
  h_lat: { n: 'Elevaciones laterales con goma', a: 'hlat', g: 'Hombro', s: 3, r: [12, 20], d: 60, tp: [3, 1, 1], ss: 'B', bw: 1, band: 0, cue: ['Pisa la goma con un pie', 'Sube hasta la altura del hombro'], yt: 'elevaciones laterales con banda elástica' },
  h_apart: { n: 'Abrir la goma al frente', a: 'hapart', g: 'Hombro', s: 3, r: [15, 20], d: 60, tp: [2, 1, 1], ss: 'B', bw: 1, band: 0, cue: ['Brazos casi rectos a la altura del pecho', 'Junta las escápulas'], yt: 'band pull apart' },
  h_curl: { n: 'Curl de bíceps con goma', a: 'hcurl', g: 'Bíceps', s: 3, r: [12, 20], d: 60, tp: [3, 1, 1], ss: 'A', bw: 1, band: 0, cue: ['Pisa la goma; más separados los pies, más dura', 'Codos quietos'], yt: 'curl de bíceps con banda elástica' },
  h_ham: { n: 'Curl martillo con goma', a: 'hham', g: 'Bíceps', s: 2, r: [12, 20], d: 60, tp: [3, 1, 1], bw: 1, band: 0, cue: ['Pulgares arriba', 'Sin balanceo'], yt: 'curl martillo con banda elástica' },
  h_tri: { n: 'Tríceps con goma tras la cabeza', a: 'htri', g: 'Tríceps', s: 3, r: [12, 20], d: 60, tp: [3, 1, 1], ss: 'A', one: 1, bw: 1, band: 0, cue: ['Una mano sujeta la goma en la espalda', 'La otra estira hacia arriba, codo quieto'], yt: 'extensión de tríceps con banda elástica una mano' },
  h_squat: { n: 'Sentadilla con goma', a: 'hsquat', g: 'Cuádriceps', s: 4, r: [12, 20], d: 90, tp: [4, 1, 1], bw: 1, band: 2, cue: ['Pisa la goma y pásala por los hombros', 'Baja en 4 s', 'Rodillas en línea con los pies'], yt: 'sentadilla con banda elástica' },
  h_rdl: { n: 'Peso muerto rumano con goma', a: 'hrdl', g: 'Isquios', s: 4, r: [12, 20], d: 90, tp: [3, 1, 1], bw: 1, band: 2, cue: ['Pisa la goma con los pies separados para tensarla', 'Cadera atrás, espalda neutra'], yt: 'peso muerto rumano con banda elástica' },
  h_bulg: { n: 'Sentadilla búlgara con silla', a: 'hbulg', g: 'Cuádriceps', s: 3, r: [8, 15], d: 75, tp: [4, 1, 1], one: 1, bw: 1, cue: ['Pie de atrás en una silla que no se mueva', 'Deja que la rodilla se adelante, sin levantar el talón', 'Baja en 4 s'], yt: 'sentadilla búlgara sin peso' },
  h_calf: { n: 'Gemelo a una pierna en escalón, sin peso', a: 'calf1', g: 'Gemelo', s: 3, r: [12, 20], d: 60, tp: [3, 1, 1], one: 1, bw: 1, cue: ['Agárrate a la barandilla', 'Pausa de 1 s arriba y baja el talón del todo'], yt: 'elevación de gemelo a una pierna en escalón' },
  h_plank: { n: 'Plancha con brazos estirados', a: 'hplank', g: 'Core', s: 2, r: [30, 45], u: 's', d: 45, bw: 1, cue: ['Cuerpo recto', 'Aprieta abdomen y glúteo'], yt: 'plancha alta técnica' },
  // Del vídeo de pierna con goma corta. c: repeticiones en el circuito · v: vídeos de donde sale
  h_ext: { n: 'Extensión de rodilla en el suelo', a: 'bext', g: 'Cuádriceps', s: 3, r: [12, 20], d: 45, tp: [2, 1, 1], one: 1, bw: 1, band: 3, c: 12, v: ['DhqFPXCP-2W'], cue: ['Goma bajo la rodilla de apoyo y en el otro tobillo', 'Manos detrás y pecho alto', 'Estira del todo y aprieta 1 s'], yt: 'seated leg extension mini band floor' },
  h_add: { n: 'Cerrar la pierna contra la goma', a: 'badd', g: 'Aductores', s: 2, r: [12, 20], d: 45, tp: [2, 1, 1], one: 1, bw: 1, band: 3, c: 12, v: ['DhqFPXCP-2W'], cue: ['Goma en el muslo; la mano de ese lado la sujeta fuera', 'Pierna estirada, ciérrala hacia la otra', 'Abre despacio'], yt: 'seated band hip adduction floor' },
  h_bici: { n: 'Estirar y encoger, goma en los pies', a: 'bbici', g: 'Glúteo', s: 3, r: [10, 15], d: 45, bw: 1, band: 3, c: 12, v: ['DhqFPXCP-2W'], cue: ['Con los codos apoyados y los pies en el aire', 'Una pierna empuja mientras la otra encoge', 'La espalda baja no se arquea'], yt: 'mini band bicycle leg press floor' },
  h_abre: { n: 'Abrir la rodilla en el suelo', a: 'babre', g: 'Glúteo', s: 2, r: [12, 20], d: 45, tp: [2, 1, 1], one: 1, bw: 1, band: 3, c: 12, v: ['DhqFPXCP-2W'], cue: ['Goma en una rodilla y bajo el pie contrario', 'Abre la rodilla hacia fuera sin mover el tronco', 'Vuelve frenando'], yt: 'seated banded hip abduction single leg floor' },
  h_bridge: { n: 'Puente con goma en la cadera', a: 'bpuente', g: 'Glúteo', s: 3, r: [12, 20], d: 60, tp: [2, 1, 1], bw: 1, band: 3, c: 15, v: ['DhqFPXCP-2W'], cue: ['Goma por encima de la cadera, sujeta al suelo con las manos', 'Empuja con los talones', 'Aprieta el glúteo arriba 1 s'], yt: 'banded glute bridge hands hold band' },
  h_march: { n: 'Marcha en el aire, goma en los muslos', a: 'bmarcha', g: 'Core', s: 2, r: [10, 20], d: 45, bw: 1, band: 3, c: 12, v: ['DhqFPXCP-2W'], cue: ['Con los codos apoyados y las piernas en el aire', 'Una rodilla al pecho mientras la otra se aleja', 'Abdomen apretado'], yt: 'mini band psoas march floor' },
  // Del vídeo de cuerpo entero con una goma (el remo ya estaba)
  h_ptri: { n: 'Tríceps boca abajo con goma', a: 'gtri', g: 'Tríceps', s: 3, r: [10, 15], d: 60, tp: [3, 1, 1], bw: 1, band: 0, c: 12, v: ['DgzdwCLipju'], cue: ['Goma en los pies, por la espalda y hasta las manos', 'Codos apoyados por delante de la cabeza', 'Estira los brazos hacia delante'], yt: 'prone band triceps extension floor' },
  h_lcurl: { n: 'Curl boca arriba con goma', a: 'gcurl', g: 'Bíceps', s: 3, r: [10, 15], d: 60, tp: [3, 1, 1], bw: 1, band: 0, c: 12, v: ['DgzdwCLipju'], cue: ['Goma en los pies y piernas estiradas', 'Codos pegados al suelo', 'Así no puedes balancearte'], yt: 'lying band biceps curl floor' },
  h_lfly: { n: 'Aperturas en el suelo con goma', a: 'gfly', g: 'Pecho', s: 3, r: [10, 15], d: 60, tp: [3, 1, 1], bw: 1, band: 0, c: 12, v: ['DgzdwCLipju'], cue: ['Goma por detrás de la espalda', 'Brazos casi rectos', 'Junta las manos arriba, encima del pecho'], yt: 'floor chest fly resistance band' },
  h_lohp: { n: 'Press de hombro boca arriba con goma', a: 'gohp', g: 'Hombro', s: 3, r: [10, 15], d: 60, tp: [3, 0, 1], bw: 1, band: 0, c: 12, v: ['DgzdwCLipju'], cue: ['Goma en los pies y manos junto a los hombros', 'Empuja por encima de la cabeza, rozando el suelo', 'Costillas abajo'], yt: 'lying band shoulder press floor' },
  h_vsit: { n: 'Abdominal en V con goma', a: 'gabs', g: 'Core', s: 2, r: [10, 15], d: 45, tp: [3, 1, 1], bw: 1, band: 0, c: 12, v: ['DgzdwCLipju'], cue: ['Goma en los pies y por detrás de la espalda', 'Piernas en el aire y sube el pecho', 'Baja despacio, sin tirar del cuello'], yt: 'band assisted v sit up' },
  h_lpress: { n: 'Prensa en el suelo con goma', a: 'gpress', g: 'Cuádriceps', s: 3, r: [12, 20], d: 60, tp: [3, 1, 1], bw: 1, band: 1, c: 12, v: ['DgzdwCLipju'], cue: ['Goma en las plantas, una punta en cada mano', 'De rodillas al pecho a piernas estiradas', 'Vuelve en 3 s'], yt: 'lying leg press resistance band floor' },
  h_bike: { n: 'Bici', a: 'bike', g: 'Cardio', s: 1, r: [10, 10], u: 'min', d: 0, bw: 1, cue: ['A un ritmo en el que puedas decir frases cortas'], yt: 'bici estática postura' },
  h_stairs: { n: 'Subir y bajar escaleras', a: 'hstairs', g: 'Cardio', s: 1, r: [6, 6], u: 'min', d: 0, bw: 1, cue: ['Con la barandilla a mano', 'Baja despacio, sin dejarte caer', 'Pie entero en cada escalón'], yt: 'bajar escaleras control rodilla' },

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

  bike: { n: 'Bici suave', a: 'bike', g: 'Movilidad', s: 1, r: [15, 15], u: 'min', d: 0, bw: 1, cue: ['Podrías hablar sin ahogarte'], alt: ['backwalk', 'stairs'], yt: 'bici estática postura' },
  backwalk: { n: 'Cinta caminando de espaldas', a: 'backwalk', g: 'Cardio', s: 1, r: [8, 8], u: 'min', d: 0, bw: 1, cue: ['Empieza a 1,5 o 2 km/h y agárrate', 'Ponte la pinza de seguridad', 'Pasos cortos: primero la puntera, luego el talón', 'Si va fácil, sube un poco la inclinación'], alt: ['stairs', 'bike'], yt: 'caminar de espaldas en cinta rodilla' },
  stairs: { n: 'Máquina de escaleras', a: 'stairs', g: 'Cardio', s: 1, r: [8, 8], u: 'min', d: 0, bw: 1, cue: ['Apoya el pie entero, así no cargas el gemelo', 'No te cuelgues de las barras', 'A un ritmo en el que puedas decir frases cortas'], alt: ['backwalk', 'bike'], yt: 'máquina de escaleras técnica' },
  mobhip: { n: 'Movilidad de cadera', a: 'mobhip', g: 'Movilidad', s: 2, r: [45, 45], u: 's', d: 15, bw: 1, one: 1, cue: ['Aprieta el glúteo de atrás'], yt: 'movilidad de cadera media rodilla' },
  mobankle: { n: 'Movilidad de tobillo', a: 'mobankle', g: 'Movilidad', s: 2, r: [45, 45], u: 's', d: 15, bw: 1, one: 1, cue: ['El talón no se levanta'], yt: 'movilidad de tobillo rodilla a la pared' },
  bal1: { n: 'Equilibrio a una pierna', a: 'bal1', g: 'Movilidad', s: 2, r: [30, 30], u: 's', d: 15, bw: 1, one: 1, cue: ['Mueve la cabeza a los lados y luego arriba y abajo'], yt: 'equilibrio a una pierna con movimiento de cabeza' },
};
// Sesiones. 'J' = bloque de saltos de la semana · old: ya no se usa, pero sigue en los días de antes · less: lo que se pasa al lunes cuando hay full body
const SES = {
  legA: { n: 'Pierna A', k: 'leg', sub: 'Cuádriceps y saltos', ex: ['J', 'squat', 'legpress1', 'legext', 'legcurl', 'calf1', 'sideplank'], min: 75 },
  push: { n: 'Push', k: 'torso', sub: 'Pecho, hombro y tríceps', ex: ['dbbench', 'incline', 'dbpress', 'cablefly', 'latraise', 'ohtri', 'skull', 'pushdown', 'backwalk'], less: 'dbbench', min: 80 },
  pushA: { n: 'Torso A', old: 1, k: 'torso', sub: 'Pecho, hombro y brazos', ex: ['dbbench', 'csrow', 'dbpress', 'pulldown', 'latraise', 'ezcurl', 'ohtri', 'backwalk'], min: 80 },
  legB: { n: 'Pierna B', k: 'leg', sub: 'Isquios, glúteo y saltos', ex: ['J', 'rdl', 'bulgarian', 'stepdown', 'hipthrust', 'nordic', 'copen', 'chair1'], min: 80 },
  pull: { n: 'Pull', k: 'torso', sub: 'Espalda y bíceps', ex: ['pullup', 'csrow', 'pulldown', 'cablerow', 'latraise', 'facepull', 'ezcurl', 'inclcurl', 'hammer', 'pallof', 'stairs'], less: 'csrow', min: 85 },
  full: { n: 'Full body', k: 'leg', sub: 'Pierna, pecho y espalda', ex: ['J', 'squat', 'legext', 'dbbench', 'dbrow', 'calf1', 'sideplank'], min: 80 },
  pullB: { n: 'Torso B', old: 1, k: 'torso', sub: 'Espalda, hombro y brazos', ex: ['pullup', 'incline', 'cablerow', 'latraise', 'facepull', 'inclcurl', 'skull', 'hammer', 'pushdown', 'pallof', 'stairs'], min: 85 },
  rec: { n: 'Recuperación', k: 'rec', sub: 'Bici, movilidad y equilibrio', ex: ['bike', 'mobhip', 'mobankle', 'bal1'], min: 30 },
  rest: { n: 'Descanso', k: 'rest', sub: 'Hoy toca parar', ex: [], min: 0 },
};
const WARM = { leg: ['Bici 5 min', '10 sentadillas sin peso', '10 puentes de glúteo a una pierna', '30 s de equilibrio moviendo la cabeza a los lados', '30 s más, arriba y abajo'], torso: ['Bici o remo 5 min', '10 círculos de hombro por lado', '12 remos con goma', '2 series suaves del primer ejercicio'], rec: [] };
// En casa, cada ejercicio por uno que trabaja lo mismo. Mismas series, más repeticiones y cerca del límite
const HOME = { squat: 'h_squat', legpress1: 'h_bulg', legext: 'wallsit', legcurl: 'slidecurl', calf1: 'h_calf', sideplank: 'sideplank', dbbench: 'pushup', cablefly: 'h_fly', ohp: 'h_ohp', dbrow: 'h_row', csrow: 'h_row', dbpress: 'h_ohp', pulldown: 'h_pulld', latraise: 'h_lat', ezcurl: 'h_curl', ohtri: 'h_tri', backwalk: 'h_bike', rdl: 'h_rdl', bulgarian: 'h_bulg', stepdown: 'stepdown', hipthrust: 'bridge1', nordic: 'slidecurl', copen: 'copen', chair1: 'chair1', pullup: 'h_pulld', incline: 'h_press', cablerow: 'h_row', facepull: 'h_apart', inclcurl: 'h_ham', skull: 'h_close', hammer: 'h_ham', pushdown: 'h_close', pallof: 'h_plank', stairs: 'h_stairs' };
const canHome = id => /^(h_|j_)/.test(id) || ['pushup', 'wallsit', 'slidecurl', 'sideplank', 'copen', 'chair1', 'stepdown', 'bridge1', 'nordic', 'bike', 'mobhip', 'mobankle', 'bal1'].includes(id);
const WARM_H = { leg: ['Bici 5 min', '10 sentadillas sin peso', '15 pasos laterales por lado con la goma corta', '10 puentes de glúteo a una pierna', '30 s de equilibrio moviendo la cabeza'], torso: ['Bici 5 min', '10 círculos de hombro por lado', '15 aperturas con la goma más suave', '5 flexiones con las rodillas apoyadas'], rec: [] };
// Gomas largas, de menos a más. Los kilos, según Decathlon, son estirándolas al doble
const BANDS = [{ n: 'Verde', c: '#22a34a', kg: 15 }, { n: 'Amarilla', c: '#f2b900', kg: 25 }, { n: 'Naranja', c: '#f26a0a', kg: 35 }, { n: 'Azul corta', c: '#4db4e6' }, { n: 'Negra corta', c: '#4a4f57' }];
const nextBand = b => b > 2 ? 7 - b : (b + 1) % 3; // las largas entre ellas y las cortas entre ellas
// Circuitos en casa: una vuelta es una serie de cada ejercicio
const CIRC = {
  cgoma: { n: 'Pierna con goma corta', g: 'Goma corta y esterilla', ex: ['h_ext', 'h_add', 'h_bici', 'h_abre', 'h_bridge', 'h_march'], a: 'bext', v: 'DhqFPXCP-2W' },
  cfull: { n: 'Cuerpo entero con una goma', g: 'Goma larga y esterilla', ex: ['h_ptri', 'h_lcurl', 'h_row', 'h_lfly', 'h_lohp', 'h_vsit', 'h_lpress'], a: 'gfly', v: 'DgzdwCLipju' },
};
// Método 3-7: 3, 4, 5, 6 y 7 repeticiones con el mismo peso y 15 s entre medias. Se descansa 2:30 y se repite (Stragier 2019, PMID 30756168)
const M37 = { r: [3, 4, 5, 6, 7], mini: 15, rest: 150, v: 'DhqPZZ-RRah' };
const can37 = id => !!RX[id] && RX[id][0] === 'A' && !EX[id].one && RX[id][2] !== 'h', is37 = (cfg, id) => !!(cfg.m37 || {})[id] && can37(id);
const ssOf = i => i && !i.m && EX[i.id].ss || ''; // superserie, salvo en el 3-7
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
const jWeeks = k => { const n = WEEKS.map((w, i) => w.j.some(q => q[0] === k) ? i + 1 : 0).filter(Boolean), t = n.length ? `semana${n[1] ? 's' : ''} ${n.join(' y ')}` : ''; return [t, WEEK_KEEP.j.some(q => q[0] === k) ? 'al acabar el plan' : ''].filter(Boolean).join(n[1] ? ', y ' : ' y '); }; // cuándo toca cada salto
// Días que cambian respecto a la semana tipo
const PLAN_FIX = { '2027-02-04': 'rec' };

// Tests: lr = una medida por pierna, thr = simetría mínima (%), min = mínimo por pierna, ok = sí/no
const TESTS = [
  { id: 'swell', n: 'Sin hinchazón', ok: 1 },
  { id: 'ext', n: 'Extensión de cuádriceps, 5 repeticiones', lr: 'kg', thr: 90, ge: 1 },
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

// Prueba de fuerza con guía: 5 repeticiones al límite, primero la pierna buena. La de curl es un extra y no cuenta entre los 12
const RMT = { ext: { n: 'Extensión de cuádriceps', ex: 'legext', kg: 15 }, curl: { n: 'Curl femoral', ex: 'legcurl', kg: 12.5 } };
const CURL = { id: 'curl', n: 'Curl femoral, 5 repeticiones', lr: 'kg', thr: 90, ge: 1 };
// Segundos de una repetición o de un rato, según se mida en segundos o en minutos
const secOf = (id, r) => (+r || 0) * (EX[id].u === 'min' ? 60 : 1), uOf = id => EX[id].u === 'min' ? ' min' : EX[id].u ? ' s' : '';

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

const DEFAULT_PHRASES = ['Push on through', "Aim for the sky and you'll reach the stars", 'There might not always be a way out, but there is always a new start', 'No excuses', 'Take a sip, then push on', 'Drink water between sets', 'Stay hydrated, stay strong'];
// Estiramientos: a = figura, s = segundos, one = por lado. Gemelo y sóleo van siempre y duran más
const STRETCH = {
  gem: { n: 'Gemelo', a: 'stgem', one: 1, s: 45, cue: 'Pierna de atrás recta y talón pegado al suelo' },
  sol: { n: 'Sóleo', a: 'stsol', one: 1, s: 45, cue: 'Igual, pero dobla la rodilla de atrás' },
  isq: { n: 'Isquios', a: 'stham', one: 1, s: 30, cue: 'Talón apoyado y espalda recta. Inclínate desde la cadera' },
  cua: { n: 'Cuádriceps', a: 'stquad', one: 1, s: 30, cue: 'Talón al glúteo, sin forzar la rodilla. Si molesta, sáltalo' },
  glu: { n: 'Glúteo', a: 'stglu', one: 1, s: 30, cue: 'Lleva la rodilla hacia el hombro contrario' },
  pec: { n: 'Pecho', a: 'stpec', one: 1, s: 30, cue: 'Brazo atrás en la pared y gira el cuerpo al otro lado' },
  dor: { n: 'Espalda', a: 'stlat', s: 40, cue: 'Manos apoyadas, cadera atrás y pecho hacia el suelo' },
};
// Días en los que el gemelo va dos veces: pierna, fútbol, la víspera y el día después
const STR_FOR = { leg: ['gem', 'sol', 'isq', 'cua', 'glu'], torso: ['gem', 'sol', 'pec', 'dor'], rec: ['gem', 'sol', 'isq', 'glu'], rest: ['gem', 'sol', 'isq', 'glu'], gem: ['gem', 'sol'] };
const CHALLENGES = { leg: ['bici', 'plancha', 'mov'], torso: ['brazos', 'plancha', 'bici'], rec: ['bici', 'mov', 'plancha'] };
const CHAL = { bici: ['Bici suave', '10 min a ritmo de charla'], plancha: ['Plancha', '3 × 40 s'], brazos: ['Brazos extra', '2 series de curl y 2 de tríceps'], mov: ['Movilidad', '8 min de cadera y tobillo'] };

// ===== OBJETIVOS: VOLUMEN, EQUILIBRADO Y DEFINICIÓN =====
// De dónde salen los números (consultado en diciembre de 2026):
// · Series: 10 o más por músculo y semana; por encima de 18 a 20 casi no suma (ACSM 2026, 137 revisiones; Pelland 2024, 67 estudios).
// · Carga: del 30 al 100 % del máximo crece parecido si la serie se acerca al fallo; para fuerza, 80 % o más (ACSM 2026).
// · Descanso: más de 60 s da una pequeña ventaja; a partir de 90 s ya no se ven diferencias claras (Singer 2024). En básicos, algo más para no perder repeticiones.
// · Fallo: cuanto más cerca, más músculo, pero no hace falta llegar; 1 a 3 en reserva (Robinson 2024; ACSM 2026).
// · Mismo peso en todas las series: pirámides y series descendentes no ganan con el mismo trabajo (Angleri 2017; Sødal 2023).
// · Comida: superávit pequeño, porque subir más rápido añade sobre todo grasa (Helms 2023). Un déficit de unas 500 kcal frena el músculo (Murphy 2022). Proteína, 1,6 g/kg o más (Morton 2018).
// · Agua: depende de lo que se suda, no del objetivo; por eso cambia poco (EFSA 2010; ACSM 2007).
// rest: descanso por tipo de ejercicio. B básico pesado de pierna · C varios músculos a la vez · A un solo músculo
const STYLES = {
  volumen: { n: 'Volumen', t: 'Ganar músculo sin acumular mucha grasa', k: [2600, 2850], prot: [140, 145], water: 2200, plus: 600, rest: { B: 150, C: 120, A: 90 } },
  equilibrado: { n: 'Equilibrado', t: 'Fuerza y músculo, manteniendo el peso', k: [2450, 2700], prot: [140, 145], water: 2200, plus: 500, rest: { B: 180, C: 120, A: 75 } },
  definicion: { n: 'Definición', t: 'Perder algo de grasa sin perder músculo', k: [2250, 2500], prot: [145, 150], water: 2400, plus: 500, rest: { B: 120, C: 90, A: 75 }, r: { B: [6, 8], C: [8, 12], A: [12, 15] } },
};
const styleId = cfg => STYLES[cfg.goal] ? cfg.goal : 'volumen';
const styleOf = cfg => STYLES[styleId(cfg)];
// Por ejercicio: tipo · kilos para empezar (unas 10 repeticiones dejando 3 en reserva) · cómo se cuentan los kilos · series y repeticiones en volumen
const RX = {
  squat: ['B', 30, 'b', [4, 8, 10]], goblet: ['C', 14, 'u', [4, 10, 12]], hacksq: ['C', 20, 'p', [4, 8, 12]], legpress1: ['C', 20, 'q', [3, 10, 12]], legpress2: ['C', 50, 'p', [4, 10, 12]], legext: ['A', 10, 'q', [4, 12, 15]], legcurl: ['A', 20, 'p', [4, 10, 12]], calf1: ['A', 4, 'u', [4, 12, 15]], calfpress: ['A', 40, 'p', [3, 12, 15]],
  rdl: ['B', 30, 'b', [4, 8, 10]], bulgarian: ['C', 6, 'm', [3, 8, 12]], stepup: ['C', 6, 'm', [3, 10, 12]], hipthrust: ['C', 40, 'b', [4, 8, 12]],
  bench: ['C', 15, 'b', [4, 8, 10]], dbbench: ['C', 6, 'm', [4, 8, 12]], incline: ['C', 5, 'm', [3, 8, 12]], ohp: ['C', 15, 'b', [3, 8, 10]], chestpress: ['C', 20, 'p', [3, 8, 12]], csrow: ['C', 6, 'm', [3, 8, 12]], dbrow: ['C', 8, 'u', [3, 8, 12]], cablerow: ['C', 15, 'p', [3, 10, 12]], pulldown: ['C', 15, 'p', [3, 8, 12]], pullup: ['C', 40, 'h', [4, 6, 10]], dbpress: ['C', 4, 'm', [3, 8, 12]],
  cablefly: ['A', 5, 'c', [3, 12, 15]], latraise: ['A', 2, 'm', [3, 12, 15]], facepull: ['A', 5, 'p', [3, 12, 15]], ezcurl: ['A', 8, 'b', [4, 8, 12]], inclcurl: ['A', 3, 'm', [3, 10, 12]], hammer: ['A', 4, 'm', [3, 10, 15]], ohtri: ['A', 5, 'p', [4, 10, 15]], skull: ['A', 3, 'm', [3, 10, 12]], pushdown: ['A', 7.5, 'p', [3, 10, 15]], pallof: ['A', 5, 'p', [2, 10, 12]],
};
const KG_AS = { b: 'Kilos en total, con la barra. La larga pesa 20 kg; la Z, unos 8', m: 'Kilos de cada mancuerna', u: 'Kilos de la mancuerna', p: 'Kilos que marca la máquina', c: 'Kilos que marca cada polea', q: 'Kilos que marca la máquina, los mismos con cada pierna', h: 'Kilos de ayuda de la máquina: cuantos menos, más difícil' };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Receta de un ejercicio según el objetivo y los retoques de Ajustes
function rx(cfg, id) {
  const e = EX[id], q = RX[id], st = styleOf(cfg); if (!q || id === 'pallof') return { s: e.s, r: e.r, d: e.d };
  const vol = styleId(cfg) === 'volumen'; return { s: clamp((vol ? q[3][0] : e.s) + (cfg.setAdj || 0), 1, 6), r: vol ? [q[3][1], q[3][2]] : st.r ? st.r[q[0]] : e.r, d: clamp(st.rest[q[0]] + (cfg.restAdj || 0), 60, 300) };
}
// El descanso también mira la carga: con mucho peso (6 repeticiones o menos) 30 s más; con poco (15 o más), 15 s menos
function restFor(cfg, id, reps) { const q = rx(cfg, id); if (!RX[id] || !reps || id === 'pallof') return q.d; return reps <= 6 && q.r[0] > 6 ? q.d + 30 : reps >= 15 ? Math.max(60, q.d - 15) : q.d; }
const roundTo = (v, inc) => { const i = Math.abs(inc) || 1; return Math.max(i, Math.round(v / i) * i); };
// Kilos para empezar, ajustados a las repeticiones que tocan
function startKg(cfg, id) { const q = RX[id], e = EX[id]; if (!q) return null; if (q[2] === 'h') return q[1]; const r = rx(cfg, id).r, m = (r[0] + r[1]) / 2; return roundTo(q[1] * (1 + 13 / 30) / (1 + (m + 3) / 30), 'pqc'.includes(q[2]) ? 2.5 : e.inc); }
// Minutos de una lista de ejercicios: calentar, hacer las series y descansar (en las superseries se descansa una vez por pareja)
function minsOf(list) {
  let t = 600; list.forEach((i, n) => { const e = EX[i.id], rep = e.tp ? e.tp[0] + e.tp[1] + e.tp[2] : 4, nx = list[n + 1], pair = ssOf(i) && ssOf(nx) === ssOf(i); if (i.m) { t += i.m * (25 * rep + 4 * M37.mini + M37.rest); return; } t += i.s * ((e.u ? secOf(i.id, (i.r[0] + i.r[1]) / 2) : (i.r[0] + i.r[1]) / 2 * rep) * (e.one ? 2 : 1) + (pair ? 10 : i.d)); });
  return Math.round(t / 300) * 5;
}

// ===== LÓGICA DEL PLAN (la usan la app y los avisos) =====
const isoD = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addD = (s, n) => { const d = dOf(s); d.setDate(d.getDate() + n); return isoD(d); };
const dow = s => dOf(s).getDay();
const monday = s => addD(s, -((dow(s) + 6) % 7));
const diffD = (a, b) => Math.round((dOf(b) - dOf(a)) / 864e5);
const CFG0 = { start: PLAN_START, week: { 1: 'legA', 2: 'push', 3: 'rest', 4: 'legB', 5: 'rest', 6: 'pull', 0: 'rec' }, full: '2027-02-01', m37: { ezcurl: 1 }, circS: 3, foot: [2, 3, 5], shifts: [], goal: 'volumen', setAdj: 0, restAdj: 0, water: null, waterPlus: null, kLo: null, kHi: null,
  crea0: '', creaOff: false, rem: { on: true, creaAt: '08:30', creaRep: true, gym: '17:30', wOn: true, wFrom: '10:00', wTo: '21:00', wEvery: 2, streak: '20:30', post: true } };
// Motivo de no ir ('rodilla' es el nombre antiguo de 'lesion')
// illOf: lo apuntado ese día, aunque se entrene o no tocara nada. skipOf: solo si por eso no se ha ido
const illOf = x => !x ? '' : x.skip === 'rodilla' ? 'lesion' : x.skip || '', skipOf = x => !x || x.went ? '' : illOf(x);
const SKIP = { enferma: 'Enfermedad', lesion: 'Lesión' };
// Hasta el 30 de diciembre de 2026 había Torso A y Torso B; desde entonces, Push y Pull. Los días de antes no cambian
const SPLIT = '2026-12-31', NEW_S = { pushA: 'push', pullB: 'pull' }, OLD_S = { push: 'pushA', pull: 'pullB' };
const sesAt = (date, s) => (date >= SPLIT ? NEW_S : OLD_S)[s] || s;
// Desde cfg.full, el día de Pierna A de la semana tipo es Full body
const fullOn = (cfg, date) => !!cfg.full && date >= cfg.full, weekSes = (cfg, date, n) => { const s = sesAt(date, cfg.week[n]); return s === 'legA' && fullOn(cfg, date) ? 'full' : s; };
const hasFull = (cfg, date) => [0, 1, 2, 3, 4, 5, 6].some(n => weekSes(cfg, date, n) === 'full');
const sesKeys = cur => Object.keys(SES).filter(k => !SES[k].old || k === cur);
// Qué toca un día. D = datos guardados por día
function planOf(D, cfg, date) {
  const x = D[date] || {}; if (date < cfg.start && !x.plan) return { ses: 'rest', foot: false, before: true, match: x.match || null };
  const ses = x.plan ? sesAt(date, x.plan) : PLAN_FIX[date] || weekSes(cfg, date, dow(date)) || 'rest';
  return { ses: SES[ses] ? ses : 'rest', foot: x.foot != null ? !!x.foot : cfg.foot.includes(dow(date)), match: x.match || null, moved: !!x.plan };
}
const isGym = ses => SES[ses].k === 'leg' || SES[ses].k === 'torso';
function weekNo(cfg, date) { let n = Math.floor(diffD(monday(cfg.start), monday(date)) / 7) + 1; for (const s of cfg.shifts || []) if (monday(date) >= s) n--; return n; }
const weekOf = (cfg, date) => { const n = weekNo(cfg, date); return n < 1 ? { ...WEEKS[0], no: 1 } : n <= WEEKS.length ? { ...WEEKS[n - 1], no: n } : { ...WEEK_KEEP, no: n }; };
// Lo que de verdad hay ese día: si no vas por enfermedad o lesión, no cuenta ni el gimnasio ni el fútbol
// Minutos de otras actividades (correr, bici…) ya terminadas
const actMin = x => ((x || {}).acts || []).reduce((t, a) => t + (a.b ? (a.b - a.a) / 6e4 : 0), 0);
const loadOf = (D, cfg, date) => { const p = planOf(D, cfg, date), s = skipOf(D[date]), act = actMin(D[date]); return s ? { p, s, act, gym: false, foot: false, match: false } : { p, s, act, gym: isGym(p.ses), foot: p.foot, match: !!p.match }; };
const waterBase = cfg => cfg.water ?? styleOf(cfg).water;
// Agua: base, más un extra si entrenas y otro si es doble sesión. Con una enfermedad también conviene beber más.
function waterGoal(D, cfg, date) { const l = loadOf(D, cfg, date), n = (l.gym ? 1 : 0) + (l.foot || l.match ? 1 : 0) + (l.act >= 20 ? 1 : 0); return waterBase(cfg) + (n || illOf(D[date]) === 'enferma' ? cfg.waterPlus ?? styleOf(cfg).plus : 0) + (n > 1 ? 300 : 0); }
const waterWhy = (D, cfg, date) => { const l = loadOf(D, cfg, date), t = [l.gym && 'gimnasio', l.match ? 'partido' : l.foot && 'fútbol', l.act >= 20 && 'otra actividad'].filter(Boolean); return illOf(D[date]) === 'enferma' && !t.length ? 'Algo más de lo normal, para recuperarte' : t.length ? 'Cuenta con ' + t.join(' y ').replace(/ y (?=.* y )/, ', ') : 'Día sin entreno'; };
const kBase = (cfg, keep) => { const k = STYLES[keep ? 'equilibrado' : styleId(cfg)].k; return [cfg.kLo ?? k[0], cfg.kHi ?? k[1]]; };
// Las raciones de las ideas se ajustan al objetivo: más o menos pan, arroz, pasta, patata, aceite…
const PER_G = { avena: [3.7, .13], pan: [2.6, .09], arroz: [3.5, .07], pasta: [3.5, .12], patata: [.75, .02], lentejas: [3.4, .24], aceite: [9, 0], nueces: [6.5, .15] };
function portion(cfg, it) {
  const f = clamp(1 - (2600 - kBase(cfg)[0]) / 1250, .6, 1.35); if (Math.abs(f - 1) < .02) return it; let k = it[1], p = it[2];
  const txt = it[3].replace(/(\d+) g de (avena|pan|arroz|pasta|patata|lentejas|aceite|nueces)/g, (m, g, w) => { const n = g > 60 ? Math.round(g * f / 10) * 10 : g > 20 ? Math.round(g * f / 5) * 5 : Math.max(5, Math.round(g * f)); k += (n - g) * PER_G[w][0]; p += (n - g) * PER_G[w][1]; return `${n} g de ${w}`; });
  return [it[0], Math.round(k), Math.round(p), txt];
}
function kcalOf(D, cfg, date) {
  const l = loadOf(D, cfg, date), eve = !!planOf(D, cfg, addD(date, 1)).match;
  const kind = l.s === 'enferma' ? 'sick' : l.s === 'lesion' ? 'hurt' : l.match ? 'match' : eve ? 'eve' : l.gym && (l.foot || l.act >= 40) || l.foot && l.act >= 40 ? 'double' : l.foot && dow(date) === 3 ? 'cardio' : l.gym ? 'gym' : l.foot ? 'foot' : l.act >= 20 ? 'act' : 'rest';
  // Con enfermedad, lesión o partido no se recorta, aunque el objetivo sea definir
  const cut = styleId(cfg) === 'definicion' && ['sick', 'hurt', 'match', 'eve'].includes(kind), [kl, kh] = kBase(cfg, cut), st = styleOf(cfg);
  const hi = ['match', 'eve', 'double', 'cardio'].includes(kind), mid = hi ? kh : ['rest', 'sick', 'hurt'].includes(kind) ? kl - 150 : kl;
  return { kind, hi, mid, lo: mid - (kind === 'sick' ? 450 : 150), up: mid + 150, prot: st.prot[hi ? 1 : 0], why: { sick: 'Enfermedad', hurt: 'Lesión', match: 'Partido', eve: 'Víspera de partido', double: l.gym && l.foot ? 'Gimnasio y fútbol' : l.gym ? 'Gimnasio y otra actividad' : 'Fútbol y otra actividad', act: 'Actividad por tu cuenta', cardio: 'Fútbol con cardio', gym: 'Gimnasio', foot: 'Fútbol suave', rest: 'Sin entreno' }[kind] };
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
  const testDay = w.test && dow(date) === 1 && (ses === 'legA' || ses === 'full'), less = S0.less && hasFull(cfg, date) ? S0.less : '';
  for (const id of [...S0.ex, ...(w.no > 1 && (styleOf(cfg).add || {})[ses] || [])]) {
    if (id === less) continue;
    if (id === 'J') { if (noJumps || testDay || x.soft) continue; if (w.half && ses === 'legB') continue; for (const [j, s, r] of w.j) out.push({ id: j, s: s || EX[j].s, r: r ? [r, r] : EX[j].r, d: EX[j].d }); continue; }
    const rid = sw[id] && EX[sw[id]] && (!x.home || canHome(sw[id])) ? sw[id] : x.home && HOME[id] || id, e = EX[x.home ? id : rid], q = rx(cfg, rid); let s = x.home && rid !== id ? rx(cfg, id).s : q.s;
    // La primera semana es para encontrar los pesos: las series extra del volumen entran a partir de la segunda
    if (w.no === 1) s = Math.min(s, e.s);
    if (S0.k !== 'rec') { if (w.half) s = Math.max(1, Math.ceil(s / 2)); else if (w.cut || testDay) s = Math.max(1, s - 1); if (x.soft && !w.half) s = Math.max(1, Math.ceil(s / 2)); }
    // En casa, dos ejercicios de máquina pueden acabar en el mismo con goma: se juntan en uno
    const twin = x.home && out.find(o => o.id === rid); if (twin) { twin.s = Math.min(6, twin.s + s); continue; }
    const lg = (x.log || {})[rid]; if (!x.home && (lg && lg[0] ? lg[0].m : is37(cfg, rid))) { const m = lg && lg[0] ? Math.max(1, Math.round(lg.length / 5)) : s > 2 ? 2 : 1; out.push({ id: rid, base: id, s: 5 * m, r: [3, 7], d: M37.rest, m, v: s }); continue; }
    out.push({ id: rid, base: id, s, r: q.r, d: q.d });
  }
  for (const id of x.add || []) if (EX[id] && !out.some(o => o.id === id)) { const q = rx(cfg, id); out.push({ id, base: id, s: Math.min(q.s, 3), r: q.r, d: q.d, add: 1 }); }
  if (x.order) { const ix = i => { const k = x.order.indexOf(i.base || i.id); return k < 0 ? 99 : k; }; out.sort((a, b) => ix(a) - ix(b)); }
  return { list: out, w, testDay };
}
// ===== PULSO =====
// Lee lo que manda el atajo del iPhone: una lista de fechas y otra de valores, o cada fecha con su valor. Devuelve [{ d: día, s: segundo del día, v }]. Lo usan la app y la hoja.
const MON = { ene: 1, jan: 1, feb: 2, mar: 3, abr: 4, apr: 4, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, sep: 9, oct: 10, nov: 11, dic: 12, dec: 12 };
function parseRaw(txt, def) {
  const T_ = [], V = [], bpm = q => { const m = /^\D{0,3}(\d{2,3})(?:[.,]\d+)?(?:\s*(?:[a-z\/ .]+))?$/i.exec(q.trim()), v = m ? +m[1] : 0; return v >= 30 && v <= 240 ? v : null; }, z = n => String(n).padStart(2, '0');
  for (const raw of String(txt || '').split(/\r?\n/)) {
    const l = raw.replace(/[\u00a0\u202f\u200e\u200f]/g, ' ').trim(); if (!l) continue; const h = /(\d{1,2}):(\d{2})(?::(\d{2}))?(?:[.,]\d+)?\s*([ap])?\.?\s?(?:m\b\.?)?/i.exec(l); if (!h) { const v = bpm(l); if (v) V.push(v); continue; }
    let H = +h[1]; const ap = (h[4] || '').toLowerCase(); if (ap === 'p' && H < 12) H += 12; if (ap === 'a' && H === 12) H = 0; let d = def; const iso = /(\d{4})-(\d{2})-(\d{2})/.exec(l), nu = /(\d{1,2})[\/.](\d{1,2})[\/.](\d{2,4})/.exec(l), w = l.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), wd = /(\d{1,2})(?: de)? ([a-z]{3})[a-z]*\.?(?: de)?,? (\d{4})/.exec(w), us = /([a-z]{3})[a-z]* (\d{1,2}), (\d{4})/.exec(w);
    if (iso) d = iso[0]; else if (wd && MON[wd[2]]) d = `${wd[3]}-${z(MON[wd[2]])}-${z(wd[1])}`; else if (us && MON[us[1]]) d = `${us[3]}-${z(MON[us[1]])}-${z(us[2])}`; else if (nu) d = `${nu[3].length < 4 ? '20' + nu[3] : nu[3]}-${z(nu[2])}-${z(nu[1])}`;
    const rest = l.slice(h.index + h[0].length).replace(/^(?:[+-]\d{2}:?\d{2}|Z)/, '').replace(/^[^\d]*/, ''); T_.push({ d, s: H * 3600 + +h[2] * 60 + (+h[3] || 0), v: rest ? bpm(rest) : null, x: h[3] == null });
  }
  let L = T_; if (!T_.length) return []; if (!T_.every(q => q.v)) { const n = Math.min(T_.length, V.length); if (!n || Math.abs(T_.length - V.length) > Math.max(2, n * .02)) return []; L = T_.slice(0, n).map((q, i) => ({ ...q, v: V[i] })); }
  // Sin segundos, las de un mismo minuto se reparten dentro de él
  const G = {}; for (const q of L) if (q.x) (G[q.d + q.s] = G[q.d + q.s] || []).push(q); const back = L.length > 1 && L[0].d + String(L[0].s).padStart(5, '0') > L[L.length - 1].d + String(L[L.length - 1].s).padStart(5, '0');
  for (const g of Object.values(G)) if (g.length > 1) (back ? g.slice().reverse() : g).forEach((q, i) => { q.s += Math.floor(i * 60 / g.length); }); return L.map(({ d, s, v }) => ({ d, s, v }));
}
// En la hoja va una fila por hora, con una medida cada 5 s como mucho: «p 0:85 60:86»
function packHr(L) { const B = {}, o = {}; for (const q of L) { const h = Math.floor(q.s / 3600), k = `h:${q.d}T${String(h).padStart(2, '0')}`, s = Math.floor(q.s % 3600 / 5) * 5; ((B[k] = B[k] || {})[s] = B[k][s] || []).push(q.v); } for (const k in B) o[k] = 'p ' + Object.keys(B[k]).map(Number).sort((a, b) => a - b).map(s => `${s}:${Math.round(B[k][s].reduce((x, y) => x + y, 0) / B[k][s].length)}`).join(' '); return o; }
const pairsHr = t => String(t || '').split(' ').map(q => /^(\d+):(\d+)$/.exec(q)).filter(Boolean).map(m => [+m[1], +m[2]]);
function joinHr(a, b) { const o = {}; for (const [s, v] of [...pairsHr(a), ...pairsHr(b)]) o[s] = v; return 'p ' + Object.keys(o).map(Number).sort((x, y) => x - y).map(s => `${s}:${o[s]}`).join(' '); }
const unpackHr = rows => rows.flatMap(r => { const m = /^h:(\d{4}-\d\d-\d\d)T(\d\d)$/.exec(r[0] || ''); return m ? pairsHr(r[1]).map(([s, v]) => ({ d: m[1], s: +m[2] * 3600 + s, v })) : []; });
if (typeof module !== 'undefined') module.exports = { EX, RX, STYLES, styleId, styleOf, rx, restFor, startKg, minsOf, portion, waterBase, MENU, SES, illOf, skipOf, weekShift, planOf, isGym, waterGoal, kcalOf, streakOf, habitStreak, weekOf, weekNo, dayExercises, CFG0, addD, dow, isoD, monday, diffD };
