// ============================================================
// EL COPLERO — datos del mundo (épocas, personajes, lugares)
// Rangos de años [desde, hasta]. Infinity = sigue existiendo.
// ============================================================

const INF = 9999;

const STATS = {
  tal: { n: 'Talento', ico: '✒️' },
  fam: { n: 'Fama', ico: '📣' },
  pre: { n: 'Prestigio', ico: '🏛️' },
  pla: { n: 'Plata', ico: '💸' },
  sal: { n: 'Salud', ico: '🫀' },
  ani: { n: 'Ánimo', ico: '🌗' },
  vic: { n: 'Vicio', ico: '🍷' },
  con: { n: 'Contactos', ico: '🤝' },
};

const MODOS = {
  express: {
    n: 'Express', d: 'Una vida entera en 5 minutos. Pocas decisiones, cada una pesa como un libro.',
    turnos: 14, anios: 4.3, hubCada: 2, dureza: 1,
  },
  intenso: {
    n: 'Intenso', d: 'De los 20 a los 80, año por año. Bares, editoriales, premios y resacas. 20–30 minutos.',
    turnos: 45, anios: 1.35, hubCada: 3, dureza: 1,
  },
  maldito: {
    n: 'Maldito', d: 'Como Intenso, pero el mundo te odia, el hígado también y la plata no existe. Para valientes.',
    turnos: 45, anios: 1.35, hubCada: 3, dureza: 1.45,
  },
};

const EPOCAS = {
  vanguardia: {
    n: 'Vanguardia', anio: 1922, d: 'Buenos Aires 1922. Florida contra Boedo, la revista Martín Fierro, tranvías y tango.',
  },
  boom: {
    n: 'El Boom', anio: 1960, d: 'Buenos Aires 1960. El Di Tella, Primera Plana, Cortázar en París y todos queriendo ser Cortázar.',
  },
  noventa: {
    n: 'Los 90', anio: 1990, d: 'Buenos Aires 1990. Uno a uno, pizza con champán, y la literatura en los márgenes.',
  },
  siglo: {
    n: 'Siglo XXI', anio: 2001, d: 'Buenos Aires 2001. Corralito, editoriales independientes, blogs, Twitter y la IA asomando.',
  },
};

const ARQUETIPOS = {
  bohemio: {
    n: 'El Bohemio', d: 'Vive de noche, escribe en servilletas, conoce a todos los mozos de Corrientes.',
    st: { tal: 55, fam: 10, pre: 10, pla: 15, sal: 65, ani: 65, vic: 35, con: 40 },
  },
  academico: {
    n: 'El Académico', d: 'Leyó todo. Cita en latín. Escribe poco y lo corrige mucho.',
    st: { tal: 60, fam: 5, pre: 30, pla: 40, sal: 70, ani: 50, vic: 10, con: 30 },
  },
  bestseller: {
    n: 'El Best-seller', d: 'Quiere vender. Lee las listas de más vendidos como otros leen a Rilke.',
    st: { tal: 40, fam: 25, pre: 5, pla: 45, sal: 75, ani: 70, vic: 15, con: 35 },
  },
  maldito: {
    n: 'El Maldito', d: 'Genio incomprendido, hígado comprometido. Todo le duele, todo lo escribe.',
    st: { tal: 70, fam: 5, pre: 15, pla: 10, sal: 50, ani: 35, vic: 50, con: 15 },
  },
  militante: {
    n: 'El Militante', d: 'La literatura es un arma cargada de futuro. Las asambleas también.',
    st: { tal: 50, fam: 15, pre: 20, pla: 15, sal: 70, ani: 65, vic: 20, con: 45 },
  },
  mistico: {
    n: 'El Místico', d: 'Escucha a las musas, a los astros y a una tía que tira el tarot.',
    st: { tal: 60, fam: 5, pre: 15, pla: 25, sal: 65, ani: 55, vic: 25, con: 20 },
  },
};

const GENEROS = {
  poeta: { n: 'Poeta', libro: 'poemario', d: 'Versos, plaquetas, recitales a la gorra.' },
  novelista: { n: 'Novelista', libro: 'novela', d: 'Quinientas páginas y una sola idea fija.' },
  cuentista: { n: 'Cuentista', libro: 'libro de cuentos', d: 'Lo breve, si bueno, dos veces Borges.' },
  dramaturgo: { n: 'Dramaturgo', libro: 'obra de teatro', d: 'El público, los actores y los productores: tres enemigos.' },
};

// ---------- BARES (reales) ----------
const BARES = [
  { n: 'Café Tortoni', y: [1858, INF], d: 'Avenida de Mayo. Espejos, bronce y la peña de artistas en el sótano.' },
  { n: 'Café de los Inmortales', y: [1900, 1945], d: 'Corrientes. Poetas sin un peso discutiendo hasta la madrugada.' },
  { n: 'Confitería Richmond', y: [1917, 2011], d: 'Calle Florida. El lado elegante de la vanguardia.' },
  { n: 'Bar El Británico', y: [1928, INF], d: 'Frente al Parque Lezama. Abierto toda la noche, como tus heridas.' },
  { n: 'La Academia', y: [1930, INF], d: 'Callao y Corrientes. Billar, ajedrez y gente que no duerme.' },
  { n: 'Café Rex', y: [1935, 1975], d: 'Corrientes. Ajedrecistas y un polaco raro que no para de hablar.' },
  { n: 'Clásica y Moderna', y: [1938, 2019], d: 'Callao. Librería y bar: el paraíso tiene mesas de mármol.' },
  { n: 'Bar La Paz', y: [1944, INF], d: 'Corrientes. Psicoanalistas, militantes y poetas de pelo largo.' },
  { n: 'La Biela', y: [1950, INF], d: 'Recoleta. Café caro, conversaciones caras.' },
  { n: 'Varela Varelita', y: [1950, INF], d: 'Palermo. Cortado en jarrito y escritores que no saludan.' },
  { n: 'Bar Moderno', y: [1960, 1976], d: 'Maipú. La barra del Di Tella: happenings, minifaldas y manifiestos.' },
  { n: 'Bar Seddon', y: [1985, INF], d: 'San Telmo. Madera vieja, jazz y poetas que vuelven del exilio.' },
  { n: 'Bar El Federal', y: [1864, INF], d: 'San Telmo. Una barra de 1864 que vio de todo.' },
  { n: 'Los 36 Billares', y: [1894, INF], d: 'Avenida de Mayo. Tacos de billar y versos de tango.' },
];

// ---------- EDITORIALES (reales) ----------
// tipo: 'pres' (prestigio), 'com' (comercial), 'indie', 'mil' (militante)
const EDITORIALES = [
  { n: 'Editorial Claridad', y: [1922, 1980], tipo: 'mil' },
  { n: 'Editorial Gleizer', y: [1922, 1945], tipo: 'pres' },
  { n: 'Editorial Sur', y: [1933, 1980], tipo: 'pres' },
  { n: 'Editorial Losada', y: [1938, INF], tipo: 'pres' },
  { n: 'Editorial Sudamericana', y: [1939, 2013], tipo: 'com' },
  { n: 'Emecé', y: [1939, INF], tipo: 'com' },
  { n: 'Planeta', y: [1952, INF], tipo: 'com' },
  { n: 'Seix Barral', y: [1955, INF], tipo: 'pres' },
  { n: 'Jorge Álvarez Editor', y: [1963, 1969], tipo: 'indie' },
  { n: 'Alfaguara', y: [1964, INF], tipo: 'com' },
  { n: 'Centro Editor de América Latina', y: [1966, 1995], tipo: 'mil' },
  { n: 'Anagrama', y: [1969, INF], tipo: 'pres' },
  { n: 'Tusquets', y: [1969, INF], tipo: 'pres' },
  { n: 'Beatriz Viterbo', y: [1990, INF], tipo: 'indie' },
  { n: 'Adriana Hidalgo', y: [1999, INF], tipo: 'indie' },
  { n: 'Interzona', y: [1999, INF], tipo: 'indie' },
  { n: 'Mansalva', y: [2005, INF], tipo: 'indie' },
  { n: 'Eterna Cadencia', y: [2008, INF], tipo: 'indie' },
  { n: 'Blatt & Ríos', y: [2011, INF], tipo: 'indie' },
  { n: 'Penguin Random House', y: [2013, INF], tipo: 'com' },
];

// ---------- PREMIOS (reales) ----------
// nivel 1 local · 2 nacional · 3 internacional · 4 consagración · 5 Nobel
const PREMIOS = [
  { n: 'Premio Municipal de Literatura', y: [1919, 1990], niv: 1 },
  { n: 'Premio Nacional de Literatura', y: [1913, INF], niv: 2 },
  { n: 'Premio del Fondo Nacional de las Artes', y: [1958, INF], niv: 1 },
  { n: 'Premio Biblioteca Breve', y: [1958, INF], niv: 3, gen: ['novelista'] },
  { n: 'Premio Casa de las Américas', y: [1960, INF], niv: 2 },
  { n: 'Premio Primera Plana–Sudamericana', y: [1966, 1969], niv: 2, gen: ['novelista'] },
  { n: 'Premio Rómulo Gallegos', y: [1967, INF], niv: 3, gen: ['novelista'] },
  { n: 'Premio Konex', y: [1980, INF], niv: 2 },
  { n: 'Premio Herralde de Novela', y: [1983, INF], niv: 3, gen: ['novelista'] },
  { n: 'Premio Reina Sofía de Poesía', y: [1992, INF], niv: 3, gen: ['poeta'] },
  { n: 'Premio Clarín de Novela', y: [1998, 2020], niv: 2, gen: ['novelista'] },
  { n: 'Premio Alfaguara de Novela', y: [1998, INF], niv: 3, gen: ['novelista'] },
  { n: 'International Booker Prize', y: [2016, INF], niv: 3, gen: ['novelista', 'cuentista'] },
];

// ---------- CAMEOS (reales) ----------
// d: cómo aparece. f: frase o gesto típico. vivo: trato cuidadoso.
const CAMEOS = [
  { n: 'Jorge Luis Borges', y: [1921, 1985], d: 'habla bajito de tigres, laberintos y espejos', f: '"Que otros se jacten de las páginas que han escrito; a mí me enorgullecen las que he leído", te dice, y no te mira.' },
  { n: 'Oliverio Girondo', y: [1920, 1966], d: 'está organizando algo absurdo para promocionar un libro', f: 'Te pregunta si conocés a alguien que alquile un carro fúnebre y un espantapájaros gigante.' },
  { n: 'Roberto Arlt', y: [1925, 1941], d: 'escribe una aguafuerte a toda velocidad entre dos negocios imposibles', f: 'Te ofrece entrar como socio en su invento: medias de mujer que no se corren.' },
  { n: 'Alfonsina Storni', y: [1920, 1937], d: 'discute con tres hombres que no la dejan hablar, y gana', f: '"Tú me quieres alba", recita, y el bar entero se calla.' },
  { n: 'Macedonio Fernández', y: [1920, 1951], d: 'explica que él no existe del todo', f: 'Te dice que está escribiendo la primera novela buena y la última mala al mismo tiempo.' },
  { n: 'Leopoldo Lugones', y: [1920, 1937], d: 'pontifica, solemne, sobre la patria y la métrica', f: 'Te corrige un acento antes de saludarte.' },
  { n: 'Raúl González Tuñón', y: [1922, 1973], d: 'canta poemas de puerto y de revolución', f: 'Te convida un trago y un verso sobre marineros.' },
  { n: 'Victoria Ocampo', y: [1931, 1978], d: 'evalúa a la concurrencia como si fuera a publicarla o a echarla', f: 'Te pregunta, en francés, qué estás leyendo.' },
  { n: 'Federico García Lorca', y: [1933, 1934], d: 'está de visita en Buenos Aires y es una fiesta con piernas', f: 'Te toma del brazo y te dice que la poesía no quiere adeptos, quiere amantes.' },
  { n: 'Pablo Neruda', y: [1933, 1934], d: 'es cónsul de Chile y come como si escribiera', f: 'Te propone un discurso al alimón con su amigo Federico.' },
  { n: 'Witold Gombrowicz', y: [1939, 1962], d: 'juega al ajedrez y se burla de los escritores argentinos', f: '"¡Maten a Borges!", te grita, y vuelve a mover el alfil.' },
  { n: 'Adolfo Bioy Casares', y: [1940, 1998], d: 'cuenta chismes con una elegancia criminal', f: 'Te pregunta si jugás al tenis. No jugás al tenis.' },
  { n: 'Silvina Ocampo', y: [1937, 1992], d: 'te mira como si supiera cómo vas a morir', f: 'Te cuenta un cuento sobre una niña que quema todo. Te ríe muy cerca.' },
  { n: 'Leopoldo Marechal', y: [1925, 1969], d: 'habla de Adán Buenosayres como de un vecino', f: 'Te invita a una tertulia en su casa, pero nadie de Sur va a ir.' },
  { n: 'Ernesto Sabato', y: [1945, 2010], d: 'está angustiado por el destino del hombre y del café frío', f: 'Te dice que la ciencia es una prostituta. Pide otro café.' },
  { n: 'Julio Cortázar', y: [1951, 1983], d: 'está de paso desde París, altísimo, aniñado', f: 'Te habla de jazz y del boxeo. Te deja el número de su hotel, pero se va a la mañana.' },
  { n: 'Alejandra Pizarnik', y: [1955, 1971], d: 'escribe en una libreta con letra diminuta', f: 'Te pide un cigarrillo y te pregunta si alguna vez te dio miedo una palabra.' },
  { n: 'Rodolfo Walsh', y: [1957, 1976], d: 'lee los diarios como quien desarma una bomba', f: 'Te dice que la literatura burguesa se terminó. Después te recomienda un policial.' },
  { n: 'Juan Gelman', y: [1956, 2013], d: 'escribe poemas en las servilletas mientras discute de política', f: 'Te regala una servilleta. Es mejor que todo tu libro.' },
  { n: 'Haroldo Conti', y: [1960, 1975], d: 'habla del río, de los botes y del Delta', f: 'Te invita a pescar. Dice que ahí se aprende a escribir.' },
  { n: 'Olga Orozco', y: [1950, 1998], d: 'lee el tarot entre poema y poema', f: 'Saca la carta de la Torre. Te dice: "Cuidado con los premios".' },
  { n: 'María Elena Walsh', y: [1950, 2010], d: 'escribe una canción para chicos que es más filosa que tu novela', f: 'Te dice que la infancia es la única patria seria.' },
  { n: 'Manuel Puig', y: [1968, 1989], d: 'habla de Rita Hayworth y de Greta Garbo', f: 'Te cuenta una película entera, plano por plano. Es mejor que la película.' },
  { n: 'Osvaldo Lamborghini', y: [1969, 1984], d: 'está escribiendo algo que nadie se anima a publicar', f: 'Te lee una página. No podés repetirla en voz alta en ningún lado.' },
  { n: 'Ricardo Piglia', y: [1967, 2016], d: 'arma una teoría sobre el cuento mientras revuelve el café', f: '"Un cuento siempre cuenta dos historias", te dice, y vos empezás a sospechar de todo.' },
  { n: 'Juan José Saer', y: [1960, 2004], d: 'habla del río Paraná y del Nouveau Roman', f: 'Te dice que la ficción no es lo contrario de la verdad.' },
  { n: 'Osvaldo Soriano', y: [1973, 1996], d: 'tiene un gato y habla de fútbol con melancolía', f: 'Te cuenta del peor penal de la historia. Te emocionás.' },
  { n: 'Fogwill', y: [1980, 2009], d: 'provoca a todos y les gana a todos al póker', f: 'Te dice que escribió una novela de Malvinas en seis días y cocaína. Te mira esperando que te escandalices.' },
  { n: 'Hebe Uhart', y: [1962, 2017], d: 'observa a la gente con una curiosidad infinita', f: 'Te pregunta cómo hablaba tu abuela. Toma nota.' },
  { n: 'César Aira', y: [1981, INF], d: 'escribe a mano en un cuaderno, sin corregir, en una mesa del fondo', vivo: true, f: 'Te dice, amable, que lo importante es la huida hacia adelante.' },
  { n: 'Samanta Schweblin', y: [2002, INF], d: 'presenta un libro de cuentos que te deja inquieto', vivo: true, f: 'Te firma el libro y te pregunta qué te da miedo a vos.' },
  { n: 'Mariana Enriquez', y: [2004, INF], d: 'habla de casas abandonadas y fantasmas argentinos en una presentación', vivo: true, f: 'Te recomienda un cementerio para visitar. Lo anotás.' },
  { n: 'Selva Almada', y: [2012, INF], d: 'lee un fragmento en voz alta y el bar entero escucha', vivo: true, f: 'Te habla del monte entrerriano. Te da ganas de irte al campo.' },
];

// ---------- PUBLICACIONES CRÍTICAS (para las reseñas) ----------
const PRENSA = [
  { n: 'la revista Martín Fierro', y: [1924, 1927] },
  { n: 'la revista Claridad', y: [1926, 1941] },
  { n: 'la revista Sur', y: [1931, 1992] },
  { n: 'el suplemento de La Nación', y: [1920, INF] },
  { n: 'Primera Plana', y: [1962, 1969] },
  { n: 'la revista Crisis', y: [1973, 1976] },
  { n: 'Punto de Vista', y: [1978, 2008] },
  { n: 'Radar de Página/12', y: [1996, INF] },
  { n: 'la revista Ñ', y: [2003, INF] },
  { n: 'un hilo de Twitter', y: [2009, INF] },
  { n: 'un booktoker con dos millones de seguidores', y: [2020, INF] },
];

// ---------- DESTINOS DE VIAJE ----------
const VIAJES = [
  { n: 'París', y: [1900, INF], d: 'buhardilla, frío, Rayuela en el aire' },
  { n: 'Madrid', y: [1900, INF], d: 'tertulias, vermú y editores catalanes de visita' },
  { n: 'Barcelona', y: [1960, INF], d: 'la capital del Boom: ahí están las editoriales y la agente Carmen Balcells' },
  { n: 'México DF', y: [1920, INF], d: 'exiliados, mezcal y un taller de poesía cada esquina' },
  { n: 'Nueva York', y: [1920, INF], d: 'becas, departamentos chiquitos y la soledad más grande del mundo' },
  { n: 'La Habana', y: [1960, INF], d: 'Casa de las Américas, discursos larguísimos, ron' },
  { n: 'un pueblo de Córdoba', y: [1900, INF], d: 'sierras, silencio, y ni una librería en 50 km' },
];

// ---------- HISTORIA ARGENTINA (eventos que caen por año) ----------
// Se definen en eventos.js como eventos con campo `anio`.
