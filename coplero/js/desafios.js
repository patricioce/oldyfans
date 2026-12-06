// ============================================================
// EL COPLERO — desafíos de escritura y su corrección
// Todo se evalúa en el navegador con reglas simples (sin IA).
// ============================================================

// ---------- MÉTRICA ESPAÑOLA (aproximada) ----------
const FUERTES = 'aeoáéó';
const DEBILES = 'iuü';
const TILDADAS_DEB = 'íú';
const VOCALES = 'aeiouáéíóúü';

function limpiar(w) {
  return (w || '').toLowerCase().replace(/[^a-záéíóúüñ]/g, '');
}
function sinTildes(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

// Devuelve { n: sílabas, tonica: índice de núcleo tónico, nucleos: [posiciones] }
function analizarPalabra(palabra) {
  const w = limpiar(palabra);
  const nucleos = []; // índice de char donde empieza cada núcleo
  let tildeEn = -1;
  let prevVocal = null;
  for (let i = 0; i < w.length; i++) {
    let c = w[i];
    let esVocal = VOCALES.includes(c);
    // 'y' final funciona como vocal (rey, muy, y)
    if (c === 'y' && (i === w.length - 1) && w.length > 0) { esVocal = true; c = 'i'; }
    // u muda en que, qui, gue, gui
    if (c === 'u' && i > 0 && (w[i - 1] === 'q' || w[i - 1] === 'g') && 'eiéí'.includes(w[i + 1] || '')) {
      prevVocal = null; continue;
    }
    if (!esVocal) { prevVocal = null; continue; }
    const tilde = 'áéíóú'.includes(c);
    if (prevVocal !== null) {
      const a = prevVocal, b = c;
      const aF = FUERTES.includes(a), bF = FUERTES.includes(b);
      const hiato = (aF && bF) || TILDADAS_DEB.includes(a) || TILDADAS_DEB.includes(b) || (a === b);
      if (!hiato) {
        // diptongo: mismo núcleo
        if (tilde) tildeEn = nucleos.length - 1;
        prevVocal = c; continue;
      }
    }
    nucleos.push(i);
    if (tilde) tildeEn = nucleos.length - 1;
    prevVocal = c;
  }
  const n = Math.max(nucleos.length, w.length ? 1 : 0);
  let tonica;
  if (tildeEn >= 0) tonica = tildeEn;
  else if (/[aeiouns]$/.test(sinTildes(w)) || /y$/.test(w)) tonica = Math.max(0, n - 2);
  else tonica = n - 1;
  // monosílabos
  if (n <= 1) tonica = 0;
  return { n, tonica, nucleos, w };
}

// Tipo acentual: 'aguda' | 'llana' | 'esdrujula'
function acento(palabra) {
  const a = analizarPalabra(palabra);
  const desdeFin = a.n - 1 - a.tonica;
  if (desdeFin <= 0) return 'aguda';
  if (desdeFin === 1) return 'llana';
  return 'esdrujula';
}

// Sílabas métricas de un verso (con sinalefa y ley del acento final)
function silabasVerso(verso) {
  const palabras = verso.split(/\s+/).map(limpiar).filter(Boolean);
  if (!palabras.length) return 0;
  let total = 0;
  palabras.forEach((p, i) => {
    total += analizarPalabra(p).n;
    if (i > 0) {
      const ant = palabras[i - 1];
      const terminaVocal = /[aeiouáéíóúy]$/.test(ant);
      const empiezaVocal = /^h?[aeiouáéíóú]/.test(p) && !/^h?[iu][aeo]/.test(p.replace(/^h/, '') + '');
      if (terminaVocal && empiezaVocal) total -= 1; // sinalefa
    }
  });
  const ult = acento(palabras[palabras.length - 1]);
  if (ult === 'aguda') total += 1;
  if (ult === 'esdrujula') total -= 1;
  return total;
}

// Terminación de rima desde la vocal tónica
function rimaDe(palabra) {
  const a = analizarPalabra(palabra);
  if (!a.w) return { cons: '', ason: '' };
  const pos = a.nucleos[a.tonica] ?? 0;
  let cola = sinTildes(a.w.slice(pos));
  // si el núcleo tónico es un diptongo creciente, la rima arranca en la vocal fuerte ("cielo" -> "elo")
  if (/^[iu][aeo]/.test(cola) && !TILDADAS_DEB.includes(a.w[pos])) cola = cola.slice(1);
  const cons = cola;
  const vocales = cola.replace(/[^aeiou]/g, '');
  // asonancia: vocal tónica + última vocal (ignorando débiles en diptongo postónico)
  let ason;
  if (vocales.length <= 1) ason = vocales;
  else {
    let post = vocales.slice(1).replace(/[iu](?=[aeo])|(?<=[aeo])[iu]/g, '');
    if (!post) post = vocales.slice(-1);
    ason = vocales[0] + post.slice(-1);
  }
  return { cons, ason };
}

function riman(p1, p2) {
  const a = rimaDe(p1), b = rimaDe(p2);
  if (!a.cons || !b.cons) return 'no';
  if (limpiar(p1) === limpiar(p2)) return 'misma';
  if (a.cons === b.cons) return 'consonante';
  if (a.ason === b.ason) return 'asonante';
  return 'no';
}

function ultimaPalabra(verso) {
  const ps = verso.trim().split(/\s+/).map(limpiar).filter(Boolean);
  return ps[ps.length - 1] || '';
}

// ---------- BANCO DE CONSIGNAS ----------
// lineas: alto del cuadro de texto. min/max: palabras.
const DESAFIOS = {
  primera_frase: { titulo: 'La primera frase', consigna: 'Escribí la primera frase de tu próxima obra. La que van a citar en las solapas.', min: 6, max: 70, lineas: 1 },
  titulo: { titulo: 'El título', consigna: 'Ponele título a tu libro. Que entre en una tapa y en la memoria de la gente.', min: 1, max: 9, lineas: 1 },
  verso: { titulo: 'Completá el verso', consigna: null, min: 3, max: 16, lineas: 1 },
  copla: { titulo: 'La copla', consigna: 'Escribí una copla: cuatro versos de ocho sílabas, que rimen el segundo con el cuarto. Una línea por verso.', min: 12, max: 40, lineas: 4 },
  haiku: { titulo: 'El haiku', consigna: 'Escribí un haiku: tres versos de 5, 7 y 5 sílabas. Una línea por verso.', min: 5, max: 25, lineas: 3 },
  servilleta: { titulo: 'Poema en una servilleta', consigna: 'Te quedan una servilleta y una birome que casi no anda. Escribí un poema corto (2 a 6 versos).', min: 6, max: 60, lineas: 6 },
  discurso: { titulo: 'El discurso', consigna: 'Tenés el micrófono y la sala llena. Decí tu discurso (dos o tres frases).', min: 12, max: 120, lineas: 4 },
  contratapa: { titulo: 'La contratapa', consigna: 'Escribí el texto de contratapa: de qué va el libro, en dos o tres frases que vendan sin mentir (mucho).', min: 15, max: 90, lineas: 3 },
  respuesta: { titulo: 'La réplica', consigna: 'Escribí tu respuesta: elegante, letal, citable.', min: 6, max: 70, lineas: 2 },
  dedicatoria: { titulo: 'La dedicatoria', consigna: 'Escribí la dedicatoria del libro. Una línea. Alguien la va a leer y va a llorar (o te va a demandar).', min: 2, max: 25, lineas: 1 },
  ultima_frase: { titulo: 'La última frase', consigna: 'Escribí la última frase del libro. La que cierra todo.', min: 4, max: 60, lineas: 1 },
  epitafio: { titulo: 'Tu epitafio', consigna: 'Lo que va a decir tu lápida.', min: 2, max: 30, lineas: 2 },
  carta: { titulo: 'La carta de amor', consigna: 'Escribí una carta de amor. Corta, sin “te amo” y sin “para siempre”. Que se note igual.', min: 15, max: 110, lineas: 5 },
  telegrama: { titulo: 'El telegrama', consigna: 'Cada palabra cuesta plata. Mandá un telegrama de 10 palabras como máximo que diga todo.', min: 3, max: 10, lineas: 2 },
  acrostico: { titulo: 'El acróstico', consigna: null, min: 4, max: 80, lineas: 6 },
  lipograma: { titulo: 'El lipograma', consigna: 'Escribí un párrafo de al menos 15 palabras SIN usar la letra E. Ni una. Perec lo hizo con una novela entera.', min: 15, max: 90, lineas: 4 },
  palabras: { titulo: 'Las cinco palabras', consigna: null, min: 10, max: 80, lineas: 4 },
  continuar: { titulo: 'Continuá la frase', consigna: null, min: 4, max: 60, lineas: 2 },
  slogan: { titulo: 'El slogan', consigna: 'Te pagan por un slogan. Que se pegue como un jingle y que no te dé vergüenza (mucha). Doce palabras máximo.', min: 2, max: 12, lineas: 1 },
  soneto: { titulo: 'El soneto', consigna: 'El desafío mayor: un soneto. Catorce versos de once sílabas; en los dos primeros cuartetos riman 1-4-5-8 y 2-3-6-7. Una línea por verso.', min: 50, max: 200, lineas: 14 },
  lunfardo: { titulo: 'En lunfardo', consigna: 'Contá en dos o tres frases tu última noche, en lunfardo de ley: laburo, guita, bondi, mina, chamuyo, fiaca…', min: 10, max: 80, lineas: 3 },
};

// Atajos para elegir un desafío al azar en los eventos
const D_POEMA = ['servilleta', 'haiku', 'copla', 'verso', 'acrostico', 'lipograma', 'palabras'];
const D_PROSA = ['primera_frase', 'continuar', 'palabras', 'lipograma', 'ultima_frase'];
const D_PUBLICO = ['discurso', 'respuesta', 'slogan', 'telegrama'];

const POEMAS_VERSO = [
  { versos: ['Bajo la lluvia de la calle Corrientes', 'un hombre busca lo que ya perdió:'], rimaCon: 'perdió', meta: 11, d: 'Rima con “perdió”, unas 11 sílabas.' },
  { versos: ['La luna cuelga de un cable de luz,', 'el barrio entero se quedó dormido,'], rimaCon: 'dormido', meta: 11, d: 'Rima con “dormido”, unas 11 sílabas.' },
  { versos: ['Me fui del pueblo con una valija', 'y una carta que nunca mandé;'], rimaCon: 'mandé', meta: 10, d: 'Rima con “mandé”, unas 10 sílabas.' },
  { versos: ['En el bar de la esquina, solito,', 'el mozo limpia la misma copa,'], rimaCon: 'copa', meta: 10, d: 'Rima con “copa”, unas 10 sílabas.' },
  { versos: ['Tengo un amor que vive en Barracas', 'y una pena que vive en mí,'], rimaCon: 'mí', meta: 9, d: 'Rima con “mí”, unas 9 sílabas.' },
  { versos: ['El río marrón no tiene orilla,', 'tiene barro, tiene sauce, tiene sol,'], rimaCon: 'sol', meta: 11, d: 'Rima con “sol”, unas 11 sílabas.' },
  { versos: ['Yo soy coplero de nacimiento,', 'canto en la fonda y en el salón,'], rimaCon: 'salón', meta: 9, d: 'Rima con “salón”, unas 9 sílabas.' },
  { versos: ['La máquina de escribir se trabó', 'justo en la letra de tu nombre,'], rimaCon: 'nombre', meta: 9, d: 'Rima con “nombre”, unas 9 sílabas.' },
  { versos: ['Me dijeron que la poesía no da plata,', 'que mejor estudie para contador,'], rimaCon: 'contador', meta: 11, d: 'Rima con “contador”, unas 11 sílabas.' },
  { versos: ['Las palomas de Plaza de Mayo', 'saben más que cualquier ministro;'], rimaCon: 'ministro', meta: 10, d: 'Rima con “ministro”, unas 10 sílabas.' },
  { versos: ['Te escribí mil cartas de madrugada', 'y las quemé todas en el balcón,'], rimaCon: 'balcón', meta: 11, d: 'Rima con “balcón”, unas 11 sílabas.' },
  { versos: ['Ya no me quedan versos ni tabaco,', 'solo esta noche larga y sin final,'], rimaCon: 'final', meta: 11, d: 'Rima con “final”, unas 11 sílabas.' },
];

// ---------- CRITERIOS DE CORRECCIÓN ----------

const PALABRAS_OBLIGADAS = [
  'sifón', 'tranvía', 'ballena', 'mondongo', 'catedral', 'ventilador', 'hipoteca', 'lechuza', 'paraguas', 'Bolivia',
  'cucharita', 'fantasma', 'dentadura', 'sauce', 'quiniela', 'astronauta', 'jazmín', 'garrafa', 'Pessoa', 'colectivo',
  'naranja', 'calefón', 'esqueleto', 'tormenta', 'mandarina', 'ascensor', 'Riachuelo', 'acordeón', 'escarabajo', 'mate',
];

const LUNFARDO = [
  'laburo', 'laburar', 'guita', 'mango', 'mangos', 'bondi', 'mina', 'minas', 'chamuyo', 'chamuyar', 'fiaca', 'bulín', 'piba', 'pibe',
  'pibes', 'cana', 'faso', 'birra', 'chabón', 'garpar', 'quilombo', 'berretín', 'mufa', 'yeta', 'minga', 'junar', 'gil', 'otario',
  'catrera', 'bacán', 'escabio', 'curda', 'mamado', 'feca', 'troesma', 'gomía', 'jermu', 'groso', 'fulero', 'macana', 'piantado',
  'rajar', 'morfar', 'morfi', 'trucho', 'afanar', 'chorro', 'cheto', 'boliche', 'pucho', 'tordo', 'cabeza', 'percha', 'zarpado',
];

// Prepara la consigna con lo que haga falta (poema a completar, letras, palabras…)
function prepararDesafio(tipo, s) {
  const d = DESAFIOS[tipo];
  const azarD = a => a[Math.floor(Math.random() * a.length)];
  if (tipo === 'verso') {
    const p = azarD(POEMAS_VERSO);
    return { consigna: `Completá el poema con un verso. ${p.d}`, extra: p, previo: p.versos };
  }
  if (tipo === 'acrostico') {
    const base = sinTildes((s?.seud || 'COPLA').split(/\s+/).sort((a, b) => b.length - a.length)[0]).toUpperCase().replace(/[^A-ZÑ]/g, '').slice(0, 7) || 'COPLA';
    return { consigna: `Escribí un acróstico con “${base}”: un verso por letra, cada uno empezando con esa letra (${base.split('').join(' · ')}).`, extra: { letras: base.split('') } };
  }
  if (tipo === 'palabras') {
    const lista = [...PALABRAS_OBLIGADAS].sort(() => Math.random() - 0.5).slice(0, 5);
    return { consigna: `Escribí un texto breve que use estas cinco palabras: ${lista.join(', ')}.`, extra: { lista } };
  }
  if (tipo === 'continuar') {
    const f = azarD(FRASES_FAMOSAS);
    return { consigna: `Continuá esta frase de ${f.a} como si el libro fuera tuyo (escribí solo la continuación).`, extra: { frase: f }, previo: [f.t] };
  }
  return { consigna: d.consigna, extra: null };
}

// ---------- CRITERIOS DE CORRECCIÓN ----------
const CLICHES = [
  'era una noche oscura', 'érase una vez', 'erase una vez', 'corazón roto', 'amor eterno', 'mar de lágrimas',
  'luna llena', 'alma gemela', 'cielo azul', 'ojos como', 'como una rosa', 'y entonces me desperté',
  'todo fue un sueño', 'el tiempo vuela', 'la vida es', 'desde el fondo de mi corazón', 'te amo',
  'sol radiante', 'lágrimas de', 'mi alma', 'para siempre', 'un día como cualquier otro', 'de repente',
];
const CONCRETAS = [
  'ceniza', 'óxido', 'sal', 'hueso', 'vereda', 'tranvía', 'colectivo', 'humo', 'barro', 'ladrillo', 'zaguán',
  'baldosa', 'yerba', 'mate', 'sifón', 'kerosene', 'tiza', 'percha', 'cuchillo', 'naranja', 'pescado', 'brasa',
  'polvo', 'escarcha', 'jazmín', 'sudor', 'saliva', 'plomo', 'cobre', 'harina', 'sábana', 'ventilador', 'balcón',
  'andén', 'farol', 'paloma', 'puerto', 'grúa', 'herrumbre', 'goma', 'aceite', 'leche', 'pan', 'ombú', 'ceibo',
  'riachuelo', 'perro', 'gato', 'diente', 'uña', 'espejo', 'reloj', 'radio', 'teléfono', 'máquina',
];

function palabrasDe(texto) {
  return texto.toLowerCase().split(/[^a-záéíóúüñ]+/).filter(Boolean);
}


// Devuelve { puntaje 0-100, notas: [..] }
function corregir(tipo, texto, s, extra) {
  const d = DESAFIOS[tipo];
  const t = (texto || '').trim();
  const notas = [];
  if (!t) return { puntaje: 0, notas: ['Hoja en blanco. El terror de Mallarmé, pero sin Mallarmé.'] };

  const ps = palabrasDe(t);
  const lineas = t.split(/\n+/).map(x => x.trim()).filter(Boolean);
  let p = 42;

  // Extensión
  if (ps.length < d.min) { p -= 18; notas.push('Muy corto. Hasta un telegrama dice más.'); }
  else if (ps.length > d.max) { p -= tipo === 'telegrama' || tipo === 'slogan' ? 25 : 12; notas.push(tipo === 'telegrama' ? `${ps.length} palabras: te cobraron de más.` : 'Te fuiste largo. El editor ya está tachando.'); }
  else p += 8;

  // Riqueza léxica
  const largas = ps.filter(w => w.length > 3);
  if (largas.length >= 3) {
    const div = new Set(largas).size / largas.length;
    p += Math.round((div - 0.6) * 30);
    if (div < 0.6) notas.push('Repetís mucho las mismas palabras.');
  }
  const raras = ps.filter(w => w.length >= 9).length;
  p += Math.min(12, raras * 3);
  if (raras >= 3) notas.push('Vocabulario frondoso. El académico asiente.');

  // Imágenes concretas
  const conc = ps.filter(w => CONCRETAS.includes(w)).length;
  p += Math.min(12, conc * 4);
  if (conc >= 2) notas.push('Bien ahí con las imágenes concretas: se huele el barrio.');

  // Clichés
  const tl = t.toLowerCase();
  const cl = CLICHES.filter(c => tl.includes(c));
  if (cl.length) { p -= 10 * cl.length; notas.push(`Cliché detectado: “${cl[0]}”. Un profesor de taller acaba de morir.`); }

  // Puntuación y forma
  if (/[,;:—–]/.test(t)) p += 4;
  if (/^[A-ZÁÉÍÓÚÑ¿¡"“«]/.test(t) && tipo !== 'verso' && tipo !== 'continuar') p += 2;

  // ---- Reglas por tipo ----
  if (tipo === 'verso' && extra) {
    const v = lineas[0] || t;
    const r = riman(ultimaPalabra(v), extra.rimaCon);
    if (r === 'consonante') { p += 24; notas.push('Rima consonante perfecta.'); }
    else if (r === 'asonante') { p += 14; notas.push('Rima asonante: digna, popular, cantable.'); }
    else if (r === 'misma') { p -= 8; notas.push('Rimar una palabra consigo misma es trampa, y lo sabés.'); }
    else { p -= 12; notas.push(`No rima con “${extra.rimaCon}”.`); }
    const sil = silabasVerso(v);
    const dif = Math.abs(sil - extra.meta);
    if (dif === 0) { p += 14; notas.push(`${sil} sílabas: medida justa.`); }
    else if (dif <= 1) { p += 7; notas.push(`${sil} sílabas: casi.`); }
    else if (dif >= 4) { p -= 6; notas.push(`${sil} sílabas: el verso cojea.`); }
  }
  if (tipo === 'copla') {
    if (lineas.length !== 4) { p -= 15; notas.push(`Una copla tiene cuatro versos, no ${lineas.length}.`); }
    else {
      const sil = lineas.map(silabasVerso);
      const ok = sil.filter(x => Math.abs(x - 8) <= 1).length;
      p += ok * 5;
      notas.push(ok === 4 ? 'Octosílabos como de payador.' : `Sílabas por verso: ${sil.join(' · ')} (la meta es 8).`);
      const r = riman(ultimaPalabra(lineas[1]), ultimaPalabra(lineas[3]));
      if (r === 'consonante' || r === 'asonante') { p += 15; notas.push(`Riman el 2.º y el 4.º (${r}).`); }
      else { p -= 10; notas.push('El segundo y el cuarto no riman.'); }
    }
  }
  if (tipo === 'haiku') {
    if (lineas.length !== 3) { p -= 15; notas.push('Un haiku tiene tres versos.'); }
    else {
      const sil = lineas.map(l => palabrasDe(l).reduce((a, w) => a + analizarPalabra(w).n, 0));
      const meta = [5, 7, 5];
      p += sil.filter((x, i) => Math.abs(x - meta[i]) <= 1).length * 7;
      notas.push(`Sílabas: ${sil.join('-')} (meta 5-7-5).`);
    }
  }
  if (tipo === 'soneto') {
    if (lineas.length !== 14) { p -= 20; notas.push(`Un soneto tiene catorce versos. Este tiene ${lineas.length}.`); }
    else {
      const sil = lineas.map(silabasVerso);
      const ok = sil.filter(x => Math.abs(x - 11) <= 1).length;
      p += Math.round(ok * 1.5);
      notas.push(`${ok} de 14 versos son endecasílabos (o casi).`);
      const u = lineas.map(ultimaPalabra);
      const rA = [riman(u[0], u[3]), riman(u[0], u[4]), riman(u[0], u[7])].filter(r => r === 'consonante').length;
      const rB = [riman(u[1], u[2]), riman(u[1], u[5]), riman(u[1], u[6])].filter(r => r === 'consonante').length;
      p += (rA + rB) * 4;
      notas.push(rA + rB === 6 ? 'Cuartetos con rima perfecta. Garcilaso te saluda.' : `Rimas de los cuartetos: ${rA + rB} de 6.`);
    }
  }
  if (tipo === 'acrostico' && extra) {
    const letras = extra.letras;
    const ok = letras.filter((l, i) => lineas[i] && sinTildes(lineas[i][0].toUpperCase()) === l).length;
    p += Math.round((ok / letras.length) * 30) - 10;
    if (lineas.length !== letras.length) notas.push(`Son ${letras.length} letras y escribiste ${lineas.length} versos.`);
    notas.push(ok === letras.length ? 'El acróstico cierra perfecto.' : `${ok} de ${letras.length} versos empiezan con la letra correcta.`);
  }
  if (tipo === 'lipograma') {
    const es = (t.match(/[eéEÉ]/g) || []).length;
    if (es === 0) { p += 25; notas.push('Ni una sola E. Perec estaría orgulloso.'); }
    else { p -= Math.min(40, es * 8); notas.push(`Se te colaron ${es} letras E.`); }
  }
  if (tipo === 'palabras' && extra) {
    const usadas = extra.lista.filter(w => tl.includes(w.toLowerCase().slice(0, Math.max(4, w.length - 1))));
    p += usadas.length * 6 - (5 - usadas.length) * 6;
    notas.push(usadas.length === 5 ? 'Las cinco palabras, bien cosidas.' : `Usaste ${usadas.length} de las 5 palabras.`);
  }
  if (tipo === 'lunfardo') {
    const n = new Set(ps.filter(w => LUNFARDO.includes(w))).size;
    if (n === 0) { p -= 15; notas.push('Esto no es lunfardo, es castellano de diccionario.'); }
    else { p += Math.min(25, n * 6); notas.push(`${n} palabras de lunfardo. ${n >= 4 ? 'Hablás como un tango (sin cantarlo).' : 'Le falta calle.'}`); }
  }
  if (tipo === 'telegrama' && ps.length <= 10) { p += 6; if (/\bstop\b/i.test(t)) { p += 3; notas.push('El STOP le da clase.'); } }
  if (tipo === 'slogan' && ps.length <= 8) p += 6;
  if (tipo === 'carta') {
    if (/\b(vos|te|tu|tus|contigo|usted)\b/i.test(t)) p += 6;
    if (/te amo|para siempre/i.test(t)) notas.push('Dijiste lo que no había que decir.');
  }
  if (tipo === 'servilleta' && lineas.length >= 2) p += 5;
  if (tipo === 'titulo' && ps.length <= 5) p += 6;
  if (tipo === 'respuesta' && /\?/.test(t)) { p += 5; notas.push('La pregunta retórica: arma letal.'); }
  if (tipo === 'discurso' && /(madre|vieja|viejo|padre|mozo|bar|enemig)/i.test(t)) { p += 6; notas.push('El público se emociona.'); }

  // El talento del personaje pesa un poco
  if (s) p += Math.round((s.st.tal - 50) / 6);
  // Azar de la musa
  p += Math.round((Math.random() - 0.5) * 12);

  p = Math.max(0, Math.min(100, p));
  return { puntaje: p, notas };
}

function veredicto(p) {
  if (p >= 85) return ['Obra maestra', 'Lo van a citar en epígrafes durante un siglo.'];
  if (p >= 70) return ['Muy bueno', 'Hay algo ahí. Algo que duele bien.'];
  if (p >= 55) return ['Correcto', 'Cumple. Que no es poco. Que no es mucho.'];
  if (p >= 40) return ['Flojo', 'Tu tía lo va a recortar y pegar en la heladera.'];
  if (p >= 20) return ['Malo', 'Ni el taller literario del club del barrio te lo aprueba.'];
  return ['Catástrofe', 'Hay manuscritos que deberían arder. Este es uno.'];
}
