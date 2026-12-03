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
const DESAFIOS = {
  primera_frase: {
    titulo: 'La primera frase',
    consigna: 'Escribí la primera frase de tu próxima obra. La que van a citar en las solapas.',
    min: 6, max: 70, lineas: 1, placeholder: 'Muchos años después, frente al pelotón de fusilamiento…',
  },
  titulo: {
    titulo: 'El título',
    consigna: 'Ponele título a tu libro. Que entre en una tapa y en la memoria de la gente.',
    min: 1, max: 9, lineas: 1, placeholder: 'Los adioses de la calle Bolívar',
  },
  verso: {
    titulo: 'Completá el verso',
    consigna: null, // se arma con un poema del banco
    min: 3, max: 16, lineas: 1,
  },
  copla: {
    titulo: 'La copla',
    consigna: 'Escribí una copla: cuatro versos de ocho sílabas, que rimen el segundo con el cuarto. Una línea por verso.',
    min: 12, max: 40, lineas: 4, placeholder: 'Yo no soy de por acá…',
  },
  haiku: {
    titulo: 'El haiku',
    consigna: 'Escribí un haiku: tres versos de 5, 7 y 5 sílabas. Una línea por verso.',
    min: 5, max: 25, lineas: 3, placeholder: 'Lluvia en Corrientes…',
  },
  servilleta: {
    titulo: 'Poema en una servilleta',
    consigna: 'Te quedan una servilleta y una birome que casi no anda. Escribí un poema corto (2 a 6 versos).',
    min: 6, max: 60, lineas: 6, placeholder: '',
  },
  discurso: {
    titulo: 'El discurso',
    consigna: 'Subís al estrado. Tenés el micrófono y la sala llena. Decí tu discurso de agradecimiento (dos o tres frases).',
    min: 12, max: 120, lineas: 4, placeholder: 'Quiero agradecer, en primer lugar, a mis enemigos…',
  },
  contratapa: {
    titulo: 'La contratapa',
    consigna: 'La editorial te pide el texto de contratapa: de qué va el libro, en dos o tres frases que vendan sin mentir (mucho).',
    min: 15, max: 90, lineas: 3, placeholder: '',
  },
  respuesta: {
    titulo: 'La réplica',
    consigna: 'Un crítico te destrozó en público. Escribí tu respuesta: elegante, letal, citable.',
    min: 6, max: 70, lineas: 2, placeholder: '',
  },
  dedicatoria: {
    titulo: 'La dedicatoria',
    consigna: 'Escribí la dedicatoria del libro. Una línea. Alguien la va a leer y va a llorar (o te va a demandar).',
    min: 2, max: 25, lineas: 1, placeholder: 'A M., que no la va a leer.',
  },
  ultima_frase: {
    titulo: 'La última frase',
    consigna: 'Escribí la última frase del libro. La que cierra todo.',
    min: 4, max: 60, lineas: 1, placeholder: '',
  },
  epitafio: {
    titulo: 'Tu epitafio',
    consigna: 'Lo que va a decir tu lápida en la Chacarita (o en la Recoleta, si te fue bien).',
    min: 2, max: 30, lineas: 2, placeholder: 'Aquí yace alguien que tenía razón.',
  },
};

// Poemas para "completar el verso": última palabra del verso a rimar y sílabas meta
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
  else if (ps.length > d.max) { p -= 12; notas.push('Te fuiste largo. El editor ya está tachando.'); }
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
  if (raras >= 3) notas.push('Vocabulario frondoso. El Académico asiente.');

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
  if (/^[A-ZÁÉÍÓÚÑ¿¡"“«]/.test(t) && tipo !== 'verso') p += 2;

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
      if (ok === 4) notas.push('Octosílabos como de payador.');
      else notas.push(`Sílabas por verso: ${sil.join(' · ')} (la meta es 8).`);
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
      const ok = sil.filter((x, i) => Math.abs(x - meta[i]) <= 1).length;
      p += ok * 7;
      notas.push(`Sílabas: ${sil.join('-')} (meta 5-7-5).`);
    }
  }
  if (tipo === 'servilleta' && lineas.length >= 2) p += 5;
  if (tipo === 'titulo') {
    if (ps.length <= 5) p += 6;
    if (/^(el|la|los|las)\s/i.test(t) && ps.length === 2) notas.push('Título clásico. Ni ofende ni enamora.');
  }
  if (tipo === 'respuesta' && /\?/.test(t)) { p += 5; notas.push('La pregunta retórica: arma letal.'); }
  if (tipo === 'discurso' && /(madre|vieja|viejo|padre|mozo|bar|enemig)/i.test(t)) { p += 6; notas.push('El público se emociona.'); }

  // El talento del personaje pesa un poco
  if (s) p += Math.round((s.st.tal - 50) / 6);
  // Azar de la musa
  p += Math.round((Math.random() - 0.5) * 14);

  p = Math.max(0, Math.min(100, p));
  return { puntaje: p, notas };
}

function veredicto(p) {
  if (p >= 85) return ['Obra maestra', 'Lo van a citar en epígrafes durante un siglo.'];
  if (p >= 70) return ['Muy bueno', 'Hay algo ahí. Algo que duele bien.'];
  if (p >= 55) return ['Correcto', 'Cumple. Que no es poco. Que no es mucho.'];
  if (p >= 40) return ['Flojo', 'Tu tía lo va a compartir en Facebook.'];
  if (p >= 20) return ['Malo', 'Ni el taller literario del club del barrio te lo aprueba.'];
  return ['Catástrofe', 'Hay manuscritos que deberían arder. Este es uno.'];
}
