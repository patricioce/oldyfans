// ============================================================
// EL COPLERO — datos del mundo (épocas, personajes, lugares)
// Rangos de años [desde, hasta]. INF = sigue existiendo.
// lug: lugares donde aparece (por defecto ['ba'] = Buenos Aires).
// Marcas de género en los textos: {masculino|femenino|neutro}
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
    turnos: 14, anios: 4.3, hubCada: 3, dureza: 1, arcos: 2,
  },
  intenso: {
    n: 'Intenso', d: 'De los 20 a los 80. Bares, editoriales, exilios, premios y resacas. Unos 15–20 minutos.',
    turnos: 32, anios: 1.9, hubCada: 3, dureza: 1, arcos: 4,
  },
  maldito: {
    n: 'Maldito', d: 'Como Intenso, pero el mundo te odia, el hígado también y la plata no existe. Para valientes.',
    turnos: 32, anios: 1.9, hubCada: 3, dureza: 1.45, arcos: 4,
  },
};

const EPOCAS = {
  vanguardia: { n: 'Vanguardia', anio: 1922, d: 'Buenos Aires 1922. Florida contra Boedo, la revista Martín Fierro, tranvías y tango.' },
  boom: { n: 'El Boom', anio: 1960, d: 'Buenos Aires 1960. El Di Tella, Primera Plana, Cortázar en París y todos queriendo ser Cortázar.' },
  noventa: { n: 'Los 90', anio: 1990, d: 'Buenos Aires 1990. Uno a uno, pizza con champán, y la literatura en los márgenes.' },
  siglo: { n: 'Siglo XXI', anio: 2001, d: 'Buenos Aires 2001. Corralito, editoriales independientes, blogs, después las redes y la IA asomando.' },
};

const IDENTIDADES = {
  m: { n: 'Escritor', d: 'Él. Los textos te nombran en masculino.' },
  f: { n: 'Escritora', d: 'Ella. Los textos te nombran en femenino.' },
  x: { n: 'Escritore', d: 'Elle. Los textos te nombran en neutro.' },
};

const ARQUETIPOS = {
  bohemio: {
    n: '{El|La|Le} Bohemi{o|a|e}', d: 'Vive de noche, escribe en servilletas, conoce a todos los mozos de Corrientes.',
    st: { tal: 55, fam: 10, pre: 10, pla: 15, sal: 65, ani: 65, vic: 35, con: 40 },
  },
  academico: {
    n: '{El|La|Le} Académic{o|a|e}', d: 'Leyó todo. Cita en latín. Escribe poco y lo corrige mucho.',
    st: { tal: 60, fam: 5, pre: 30, pla: 40, sal: 70, ani: 50, vic: 10, con: 30 },
  },
  bestseller: {
    n: '{El|La|Le} Best-seller', d: 'Quiere vender. Lee las listas de más vendidos como otros leen a Rilke.',
    st: { tal: 40, fam: 25, pre: 5, pla: 45, sal: 75, ani: 70, vic: 15, con: 35 },
  },
  maldito: {
    n: '{El|La|Le} Maldit{o|a|e}', d: 'Genio incomprendido, hígado comprometido. Todo le duele, todo lo escribe.',
    st: { tal: 70, fam: 5, pre: 15, pla: 10, sal: 50, ani: 35, vic: 50, con: 15 },
  },
  militante: {
    n: '{El|La|Le} Militante', d: 'La literatura es un arma cargada de futuro. Las asambleas también.',
    st: { tal: 50, fam: 15, pre: 20, pla: 15, sal: 70, ani: 65, vic: 20, con: 45 },
  },
  mistico: {
    n: '{El|La|Le} Místic{o|a|e}', d: 'Escucha a las musas, a los astros y a una tía que tira el tarot.',
    st: { tal: 60, fam: 5, pre: 15, pla: 25, sal: 65, ani: 55, vic: 25, con: 20 },
  },
};

const GENEROS = {
  poeta: { n: 'Poeta', libro: 'poemario', d: 'Versos, plaquetas, recitales a la gorra.' },
  novelista: { n: 'Novelista', libro: 'novela', d: 'Quinientas páginas y una sola idea fija.' },
  cuentista: { n: 'Cuentista', libro: 'libro de cuentos', d: 'Lo breve, si bueno, dos veces Borges.' },
  dramaturgo: { n: 'Dramaturg{o|a|e}', libro: 'obra de teatro', d: 'El público, los actores y los productores: tres enemigos.' },
};

// ---------- LUGARES (donde se puede vivir) ----------
// lis: destino lisérgico. Los que no tienen editoriales propias publican en Buenos Aires.
const LUGARES = {
  ba: { n: 'Buenos Aires', y: [1900, INF], d: 'tu ciudad, para bien y para mal' },
  paris: { n: 'París', y: [1900, INF], d: 'buhardillas, frío y cafés donde ya escribió todo el mundo', idioma: 'francés' },
  barcelona: { n: 'Barcelona', y: [1900, INF], d: 'la capital editorial del español: agentes, editores y el Mediterráneo' },
  madrid: { n: 'Madrid', y: [1900, INF], d: 'tertulias, vermú y cafés con espejos' },
  mexico: { n: 'Ciudad de México', y: [1920, INF], d: 'exiliados de medio continente, mezcal y talleres en cada esquina' },
  ny: { n: 'Nueva York', y: [1920, INF], d: 'departamentos chiquitos, becas y la soledad más grande del mundo', idioma: 'inglés' },
  tanger: { n: 'Tánger', y: [1923, INF], d: 'zona internacional, kif, espías y escritores que vinieron a perderse', idioma: 'francés y árabe' },
  habana: { n: 'La Habana', y: [1920, INF], d: 'ron, calor y una revolución que te pide versos' },
  montevideo: { n: 'Montevideo', y: [1900, INF], d: 'del otro lado del río: la misma melancolía con mejor rambla' },
  caracas: { n: 'Caracas', y: [1950, INF], d: 'petróleo, exiliados del sur y un periodismo que paga bien' },
  katmandu: { n: 'Katmandú', y: [1962, INF], d: 'la ruta hippie termina acá: templos, niebla y gente que dejó todo', lis: true },
  bolson: { n: 'El Bolsón', y: [1968, INF], d: 'una comunidad hippie en la Patagonia: huerta, telar y luna llena', lis: true },
  antartida: { n: 'la Base Marambio', y: [1969, INF], d: 'una beca rarísima: escribir un año en la Antártida', lis: true },
  carguero: { n: 'un barco carguero', y: [1900, INF], d: 'te embarcás de cocinero en un carguero que da la vuelta al mundo', lis: true },
};

// ---------- BARES (reales) ----------
const BARES = [
  // Buenos Aires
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
  { n: 'Los 36 Billares', y: [1894, INF], d: 'Avenida de Mayo. Tacos de billar y versos de sobremesa.' },
  // París
  { n: 'Café de Flore', y: [1887, INF], lug: ['paris'], d: 'Saint-Germain. Sartre escribía acá; ahora estás vos, con un café de seis euros.' },
  { n: 'Les Deux Magots', y: [1885, INF], lug: ['paris'], d: 'Saint-Germain. Dos estatuas chinas te miran escribir.' },
  { n: 'La Closerie des Lilas', y: [1847, INF], lug: ['paris'], d: 'Montparnasse. Hemingway corregía acá. El mozo no se acuerda.' },
  { n: 'La Coupole', y: [1927, INF], lug: ['paris'], d: 'Montparnasse. Pintores, poetas y gente que finge serlo.' },
  // Barcelona
  { n: 'Bocaccio', y: [1967, 1985], lug: ['barcelona'], d: 'La boîte de la gauche divine: editores, modelos y novelistas del Boom.' },
  { n: 'Bar Marsella', y: [1820, INF], lug: ['barcelona'], d: 'El Raval. Absenta, polvo y espejos que vieron a Picasso.' },
  { n: 'Els Quatre Gats', y: [1978, INF], lug: ['barcelona'], d: 'Modernismo, croquetas y la sombra de Picasso joven.' },
  // Madrid
  { n: 'Café Gijón', y: [1888, INF], lug: ['madrid'], d: 'Paseo de Recoletos. Tertulias que duran desde 1888.' },
  { n: 'Café Comercial', y: [1887, INF], lug: ['madrid'], d: 'Glorieta de Bilbao. Mesas de mármol y exiliados de todas partes.' },
  { n: 'Café de Pombo', y: [1900, 1942], lug: ['madrid'], d: 'La tertulia de Ramón Gómez de la Serna: un sótano lleno de greguerías.' },
  // México
  { n: 'Café La Habana', y: [1952, INF], lug: ['mexico'], d: 'Bucareli. Periodistas, poetas infrarrealistas y conspiradores.' },
  { n: 'Café de Tacuba', y: [1912, INF], lug: ['mexico'], d: 'Centro Histórico. Azulejos, chocolate y boleros.' },
  { n: 'Bar La Ópera', y: [1895, INF], lug: ['mexico'], d: 'Tiene un balazo en el techo que, dicen, disparó Pancho Villa.' },
  // Nueva York
  { n: 'White Horse Tavern', y: [1880, INF], lug: ['ny'], d: 'Greenwich Village. Dylan Thomas bebió acá su último whisky.' },
  { n: 'Chelsea Hotel', y: [1905, INF], lug: ['ny'], d: 'Un hotel donde todos son artistas, incluso los que no pagan.' },
  { n: 'Cedar Tavern', y: [1933, 2006], lug: ['ny'], d: 'Pintores expresionistas y poetas beat a las trompadas.' },
  // Tánger
  { n: 'Café Hafa', y: [1921, INF], lug: ['tanger'], d: 'Terrazas sobre el Estrecho. Té de menta y kif al atardecer.' },
  { n: 'Gran Café de París', y: [1927, INF], lug: ['tanger'], d: 'Place de France. Espías, contrabandistas y novelistas mirándose de reojo.' },
  { n: 'Café Baba', y: [1943, INF], lug: ['tanger'], d: 'En la Kasbah. Humo espeso y conversaciones que no se recuerdan.' },
  // La Habana
  { n: 'El Floridita', y: [1917, INF], lug: ['habana'], d: 'La cuna del daiquirí. Hay un Hemingway de bronce en la barra.' },
  { n: 'La Bodeguita del Medio', y: [1942, INF], lug: ['habana'], d: 'Mojitos y paredes firmadas por medio mundo.' },
  // Montevideo
  { n: 'Café Brasilero', y: [1877, INF], lug: ['montevideo'], d: 'Ciudad Vieja. Madera, silencio y la mesa de Galeano.' },
  { n: 'Bar Facal', y: [1882, INF], lug: ['montevideo'], d: '18 de Julio. Un Gardel de bronce y tango en la vereda.' },
  // Caracas
  { n: 'Gran Café de Sabana Grande', y: [1950, INF], lug: ['caracas'], d: 'El bulevar de los exiliados del sur, de los poetas y de los que no duermen.' },
  // Lisérgicos
  { n: 'un pie shop de Freak Street', y: [1962, 1985], lug: ['katmandu'], d: 'Tortas de manzana, hachís legal y viajeros que perdieron la cuenta de los días.' },
  { n: 'una casa de té en Thamel', y: [1975, INF], lug: ['katmandu'], d: 'Banderas de oración, mochileros y un monje que juega al ajedrez.' },
  { n: 'la feria de artesanos', y: [1970, INF], lug: ['bolson'], d: 'Cerveza artesanal, dulce de frambuesa y poetas con poncho.' },
  { n: 'el fogón de la comunidad', y: [1968, INF], lug: ['bolson'], d: 'Guitarra, mate cocido y una discusión eterna sobre la propiedad privada.' },
  { n: 'el comedor de la base', y: [1969, INF], lug: ['antartida'], d: 'Doce personas, una sola mesa y seis meses de noche.' },
  { n: 'la cocina del barco', y: [1900, INF], lug: ['carguero'], d: 'Marineros de doce países, ron filipino y una baraja de naipes húmeda.' },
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
  { n: 'Planeta', y: [1952, INF], tipo: 'com', lug: ['ba', 'barcelona', 'madrid', 'mexico'] },
  { n: 'Seix Barral', y: [1955, INF], tipo: 'pres', lug: ['ba', 'barcelona'] },
  { n: 'Jorge Álvarez Editor', y: [1963, 1969], tipo: 'indie' },
  { n: 'Alfaguara', y: [1964, INF], tipo: 'com', lug: ['ba', 'madrid', 'mexico'] },
  { n: 'Centro Editor de América Latina', y: [1966, 1995], tipo: 'mil' },
  { n: 'Anagrama', y: [1969, INF], tipo: 'pres', lug: ['ba', 'barcelona'] },
  { n: 'Tusquets', y: [1969, INF], tipo: 'pres', lug: ['ba', 'barcelona'] },
  { n: 'Beatriz Viterbo', y: [1990, INF], tipo: 'indie' },
  { n: 'Adriana Hidalgo', y: [1999, INF], tipo: 'indie' },
  { n: 'Interzona', y: [1999, INF], tipo: 'indie' },
  { n: 'Mansalva', y: [2005, INF], tipo: 'indie' },
  { n: 'Eterna Cadencia', y: [2008, INF], tipo: 'indie' },
  { n: 'Blatt & Ríos', y: [2011, INF], tipo: 'indie' },
  { n: 'Penguin Random House', y: [2013, INF], tipo: 'com', lug: ['ba', 'barcelona', 'madrid', 'mexico', 'ny'] },
  // afuera
  { n: 'Gallimard', y: [1911, INF], tipo: 'pres', lug: ['paris'] },
  { n: 'Éditions du Seuil', y: [1935, INF], tipo: 'pres', lug: ['paris'] },
  { n: 'Lumen', y: [1960, INF], tipo: 'pres', lug: ['barcelona'] },
  { n: 'Revista de Occidente', y: [1923, 1936], tipo: 'pres', lug: ['madrid'] },
  { n: 'Fondo de Cultura Económica', y: [1934, INF], tipo: 'pres', lug: ['mexico'] },
  { n: 'Ediciones Era', y: [1960, INF], tipo: 'indie', lug: ['mexico'] },
  { n: 'Joaquín Mortiz', y: [1962, 1985], tipo: 'pres', lug: ['mexico'] },
  { n: 'New Directions', y: [1936, INF], tipo: 'pres', lug: ['ny'] },
  { n: 'Grove Press', y: [1951, INF], tipo: 'indie', lug: ['ny'] },
  { n: 'Editorial Arca', y: [1962, INF], tipo: 'indie', lug: ['montevideo'] },
  { n: 'Editorial Alfa', y: [1958, 1975], tipo: 'pres', lug: ['montevideo'] },
  { n: 'Ediciones Casa de las Américas', y: [1960, INF], tipo: 'mil', lug: ['habana'] },
  { n: 'Monte Ávila Editores', y: [1968, INF], tipo: 'pres', lug: ['caracas'] },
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
  // Buenos Aires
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
  { n: 'Ramón Gómez de la Serna', y: [1937, 1962], d: 'llegó exiliado de Madrid y dispara greguerías como quien convida cigarrillos', f: '"El arcoíris es la bufanda del cielo", te dice, y espera que te rías.' },
  { n: 'Rafael Alberti', y: [1940, 1962], d: 'vive exiliado en Buenos Aires y pinta mientras habla del mar de Cádiz', f: 'Te recita un poema sobre el mar que no ve desde hace veinte años.' },
  { n: 'Witold Gombrowicz', y: [1939, 1962], d: 'juega al ajedrez y se burla de los escritores argentinos', f: '"¡Maten a Borges!", te grita, y vuelve a mover el alfil.' },
  { n: 'Adolfo Bioy Casares', y: [1940, 1998], d: 'cuenta chismes con una elegancia criminal', f: 'Te pregunta si jugás al tenis. No jugás al tenis.' },
  { n: 'Silvina Ocampo', y: [1937, 1992], d: 'te mira como si supiera cómo vas a morir', f: 'Te cuenta un cuento sobre una niña que quema todo. Se ríe muy cerca.' },
  { n: 'Leopoldo Marechal', y: [1925, 1969], d: 'habla de Adán Buenosayres como de un vecino', f: 'Te invita a una tertulia en su casa, pero nadie de Sur va a ir.' },
  { n: 'Ernesto Sabato', y: [1945, 2010], d: 'está angustiado por el destino del hombre y del café frío', f: 'Te dice que la ciencia es una prostituta. Pide otro café.' },
  { n: 'Julio Cortázar', y: [1951, 1983], d: 'está de paso desde París, altísimo, aniñado', f: 'Te habla de jazz y de boxeo. Te deja el número de su hotel, pero se va a la mañana.' },
  { n: 'Alejandra Pizarnik', y: [1955, 1971], d: 'escribe en una libreta con letra diminuta', f: 'Te pide un cigarrillo y te pregunta si alguna vez te dio miedo una palabra.' },
  { n: 'Rodolfo Walsh', y: [1957, 1976], d: 'lee los diarios como quien desarma una bomba', f: 'Te dice que la literatura burguesa se terminó. Después te recomienda un policial.' },
  { n: 'Juan Gelman', y: [1956, 1975], d: 'escribe poemas en las servilletas mientras discute de política', f: 'Te regala una servilleta. Es mejor que todo tu libro.' },
  { n: 'Haroldo Conti', y: [1960, 1975], d: 'habla del río, de los botes y del Delta', f: 'Te invita a pescar. Dice que ahí se aprende a escribir.' },
  { n: 'Olga Orozco', y: [1950, 1998], d: 'lee el tarot entre poema y poema', f: 'Saca la carta de la Torre. Te dice: "Cuidado con los premios".' },
  { n: 'María Elena Walsh', y: [1950, 2010], d: 'escribe una canción para chicos que es más filosa que tu novela', f: 'Te dice que la infancia es la única patria seria.' },
  { n: 'Manuel Puig', y: [1968, 1975], d: 'habla de Rita Hayworth y de Greta Garbo', f: 'Te cuenta una película entera, plano por plano. Es mejor que la película.' },
  { n: 'Osvaldo Lamborghini', y: [1969, 1984], d: 'está escribiendo algo que nadie se anima a publicar', f: 'Te lee una página. No podés repetirla en voz alta en ningún lado.' },
  { n: 'Ricardo Piglia', y: [1967, 2016], d: 'arma una teoría sobre el cuento mientras revuelve el café', f: '"Un cuento siempre cuenta dos historias", te dice, y empezás a sospechar de todo.' },
  { n: 'Juan José Saer', y: [1960, 1968], d: 'habla del río Paraná y del Nouveau Roman', f: 'Te dice que la ficción no es lo contrario de la verdad.' },
  { n: 'Osvaldo Soriano', y: [1984, 1996], d: 'tiene un gato y habla de fútbol con melancolía', f: 'Te cuenta del peor penal de la historia. Te emocionás.' },
  { n: 'Fogwill', y: [1980, 2009], d: 'provoca a todos y les gana a todos al póker', f: 'Te dice que escribió una novela de Malvinas en seis días. Te mira esperando que te escandalices.' },
  { n: 'Hebe Uhart', y: [1962, 2017], d: 'observa a la gente con una curiosidad infinita', f: 'Te pregunta cómo hablaba tu abuela. Toma nota.' },
  { n: 'César Aira', y: [1981, INF], d: 'escribe a mano en un cuaderno, sin corregir, en una mesa del fondo', vivo: true, f: 'Te dice, amable, que lo importante es la huida hacia adelante.' },
  { n: 'Samanta Schweblin', y: [2002, 2012], d: 'presenta un libro de cuentos que te deja inquiet{o|a|e}', vivo: true, f: 'Te firma el libro y te pregunta qué te da miedo a vos.' },
  { n: 'Mariana Enriquez', y: [2004, INF], d: 'habla de casas abandonadas y fantasmas argentinos en una presentación', vivo: true, f: 'Te recomienda un cementerio para visitar. Lo anotás.' },
  { n: 'Selva Almada', y: [2012, INF], d: 'lee un fragmento en voz alta y el bar entero escucha', vivo: true, f: 'Te habla del monte entrerriano. Te dan ganas de irte al campo.' },
  // París
  { n: 'James Joyce', y: [1920, 1939], lug: ['paris'], d: 'usa un parche en el ojo y habla de un libro que nadie va a poder terminar', f: 'Te pregunta cuántas lenguas sabés. Él está mezclando diecisiete en un solo libro.' },
  { n: 'Gertrude Stein', y: [1920, 1946], lug: ['paris'], d: 'reina en un salón lleno de cuadros de Picasso', f: '"Una rosa es una rosa es una rosa", te dice, y te echa a las once en punto.' },
  { n: 'Ernest Hemingway', y: [1921, 1928], lug: ['paris'], d: 'escribe de pie y boxea los domingos', f: 'Te dice que escribas una frase verdadera. Una sola. Después la siguiente.' },
  { n: 'César Vallejo', y: [1923, 1937], lug: ['paris'], d: 'es un peruano flaco y pobre que escribe poemas que duelen', f: 'Te dice que va a morir en París con aguacero. Lo dice como un chiste. No es un chiste.' },
  { n: 'Samuel Beckett', y: [1937, 1989], lug: ['paris'], d: 'mira fijo, callado, como esperando a alguien que no llega', f: '"Fracasá otra vez. Fracasá mejor", te dice, y paga tu café.' },
  { n: 'Julio Cortázar', y: [1951, 1983], lug: ['paris'], d: 'vive en París, toca la trompeta y traduce para la Unesco', f: 'Te invita a escuchar un disco de Charlie Parker en su departamento. Se hace de día.' },
  { n: 'Alejandra Pizarnik', y: [1960, 1964], lug: ['paris'], d: 'vive en una buhardilla y escribe en las paredes', f: 'Te dice que París es una palabra, no una ciudad.' },
  { n: 'Copi', y: [1962, 1987], lug: ['paris'], d: 'es un argentino que dibuja una señora sentada y escandaliza a los franceses', f: 'Te invita a una obra suya donde actúa vestido de reina. Es lo mejor que viste.' },
  { n: 'Julio Ramón Ribeyro', y: [1960, 1994], lug: ['paris'], d: 'fuma, tose y escribe cuentos perfectos sobre perdedores', f: 'Te dice que la tentación del fracaso es la más dulce de todas.' },
  // Barcelona
  { n: 'Gabriel García Márquez', y: [1967, 1975], lug: ['barcelona'], d: 'es el escritor más famoso del mundo y llega a la fiesta en mameluco', f: 'Te cuenta que una vez llovió durante cuatro años, once meses y dos días. Le creés.' },
  { n: 'Mario Vargas Llosa', y: [1970, 1974], lug: ['barcelona'], d: 'escribe con disciplina de cadete en un departamento de Sarrià', vivo: true, f: 'Te dice que la literatura es fuego. Después se va a dormir temprano.' },
  { n: 'Carmen Balcells', y: [1960, 2015], lug: ['barcelona'], d: 'es la agente literaria que manda en el Boom: la llaman la Mamá Grande', f: 'Te mira de arriba abajo y te pregunta cuánto querés ganar. Nadie te lo había preguntado nunca.' },
  { n: 'Roberto Bolaño', y: [1977, 2003], lug: ['barcelona'], d: 'es un chileno flaco que trabaja de sereno en un camping y escribe como un poseído', f: 'Te dice que la poesía es un acto de valentía, como meterse en un incendio.' },
  // Madrid
  { n: 'Ramón Gómez de la Serna', y: [1915, 1936], lug: ['madrid'], d: 'preside la tertulia del Pombo con una pipa y un monóculo', f: 'Te dice una greguería: "La luna es el ojo de buey del barco de la noche".' },
  { n: 'Federico García Lorca', y: [1920, 1935], lug: ['madrid'], d: 'toca el piano en la Residencia de Estudiantes', f: 'Te canta una canción popular que acaba de inventar.' },
  { n: 'Rafael Alberti', y: [1920, 1938], lug: ['madrid'], d: 'habla de ángeles y de revolución', f: 'Te dice que se equivocó la paloma. Se equivocaba.' },
  // México
  { n: 'Juan Rulfo', y: [1940, 1985], lug: ['mexico'], d: 'escribió dos libros perfectos y no piensa escribir más', f: 'Te dice que los muertos de su pueblo hablan más que los vivos.' },
  { n: 'Octavio Paz', y: [1953, 1997], lug: ['mexico'], d: 'dirige una revista y opina de todo con autoridad', f: 'Te dice que la poesía es la otra voz. No te queda claro cuál es la primera.' },
  { n: 'Gabriel García Márquez', y: [1961, 1966], lug: ['mexico'], d: 'está encerrado escribiendo una novela sobre un pueblo llamado Macondo', f: 'Te dice que vendió el auto para poder terminarla.' },
  { n: 'Roberto Bolaño', y: [1968, 1976], lug: ['mexico'], d: 'es un poeta infrarrealista de veinte años que sabotea lecturas de poetas consagrados', f: 'Te invita a interrumpir una lectura de Octavio Paz. A gritos.' },
  { n: 'Elena Garro', y: [1945, 1972], lug: ['mexico'], d: 'escribe una novela sobre un pueblo que recuerda el futuro', f: 'Te lee la mano. Dice que vas a vivir en muchas ciudades.' },
  { n: 'Leonora Carrington', y: [1942, 2010], lug: ['mexico'], d: 'pinta caballos blancos y escribe cuentos de hienas que van a fiestas', f: 'Te invita a cenar. El menú incluye una sopa que nadie sabe de qué es.' },
  { n: 'Juan Gelman', y: [1988, 2013], lug: ['mexico'], d: 'vive exiliado y escribe poemas sobre su hijo desaparecido', f: 'No habla mucho. Te da un abrazo largo, de compatriota.' },
  // Nueva York
  { n: 'Federico García Lorca', y: [1929, 1930], lug: ['ny'], d: 'está en Columbia y escribe sobre la ciudad como sobre una pesadilla', f: 'Te dice que Nueva York es "un charco de sangre y de alambre".' },
  { n: 'Dorothy Parker', y: [1920, 1966], lug: ['ny'], d: 'dispara frases venenosas en la mesa del Algonquin', f: 'Te dice que el mejor remedio para el aburrimiento es la curiosidad, y que no hay remedio para la curiosidad.' },
  { n: 'Allen Ginsberg', y: [1950, 1996], lug: ['ny'], d: 'recita un poema largo, con barba y armonio', f: 'Te ve y grita: "¡Vi las mejores mentes de mi generación!". No sabés si te incluye.' },
  { n: 'Manuel Puig', y: [1963, 1967], lug: ['ny'], d: 'trabaja en Air France y escribe una novela de radioteatro', f: 'Te pregunta si te gusta Greta Garbo. La respuesta correcta es sí.' },
  { n: 'Truman Capote', y: [1948, 1983], lug: ['ny'], d: 'organiza la fiesta del año y sabe los secretos de todos', f: 'Te dice que el chisme es la forma más pura de la literatura.' },
  { n: 'Reinaldo Arenas', y: [1980, 1990], lug: ['ny'], d: 'llegó en el Mariel y escribe contra el tiempo', f: 'Te dice que escribir es la única libertad que nunca le pudieron sacar.' },
  // Tánger
  { n: 'Paul Bowles', y: [1947, 1998], lug: ['tanger'], d: 'escribe en una terraza, impecable, rodeado de músicos marroquíes', f: 'Te dice que el turista piensa en volver; el viajero, quizás, no vuelve nunca.' },
  { n: 'William S. Burroughs', y: [1954, 1957], lug: ['tanger'], d: 'tiene el cuarto lleno de hojas sueltas de una novela que no tiene orden', f: 'Te propone cortar tus poemas con tijera y pegarlos al azar.' },
  { n: 'Jean Genet', y: [1960, 1985], lug: ['tanger'], d: 'mira el mar como quien mira una cárcel', f: 'Te dice que la traición es una forma de belleza. Te guardás la billetera.' },
  { n: 'Mohamed Chukri', y: [1966, 2003], lug: ['tanger'], d: 'aprendió a leer a los veinte años y escribe sobre el hambre', f: 'Te invita a un vaso de vino tinto y a la verdad.' },
  // La Habana
  { n: 'Ernest Hemingway', y: [1939, 1960], lug: ['habana'], d: 'pide su doble daiquirí sin azúcar en la barra', f: 'Te pregunta si sabés pescar. No sabés pescar.' },
  { n: 'José Lezama Lima', y: [1930, 1975], lug: ['habana'], d: 'fuma un habano enorme y habla en imágenes barrocas', f: 'Te dice que solo lo difícil es estimulante.' },
  { n: 'Virgilio Piñera', y: [1958, 1978], lug: ['habana'], d: 'tiene miedo y lo dice en voz alta', f: 'Te dice: "La maldita circunstancia del agua por todas partes".' },
  { n: 'Alejo Carpentier', y: [1959, 1966], lug: ['habana'], d: 'habla de lo real maravilloso con acento francés', f: 'Te explica que en América lo increíble es cotidiano.' },
  // Montevideo
  { n: 'Juan Carlos Onetti', y: [1920, 1974], lug: ['montevideo'], d: 'fuma en silencio en una esquina del bar, mirando a nadie', f: 'Te dice "y bueno" y no dice nada más en toda la noche. Es suficiente.' },
  { n: 'Felisberto Hernández', y: [1920, 1963], lug: ['montevideo'], d: 'es pianista de cine mudo y escribe cuentos donde los objetos tienen alma', f: 'Te cuenta que su mano izquierda piensa distinto que la derecha.' },
  { n: 'Idea Vilariño', y: [1940, 2008], lug: ['montevideo'], d: 'escribe poemas de amor sin consuelo', f: 'Te dice: "Ya no será". Y tiene razón.' },
  { n: 'Mario Benedetti', y: [1940, 1973], lug: ['montevideo'], d: 'escribe sobre oficinistas mientras atiende una oficina', f: 'Te dice que no te salves. Que no te quedes inmóvil al borde del camino.' },
  // Caracas
  { n: 'Tomás Eloy Martínez', y: [1975, 1983], lug: ['caracas'], d: 'es un periodista argentino exiliado que escribe sobre el cadáver de Evita', f: 'Te dice que la historia argentina es una novela que nadie se anima a terminar.' },
  { n: 'Rómulo Gallegos', y: [1950, 1969], lug: ['caracas'], d: 'es novelista y fue presidente, en ese orden de importancia', f: 'Te dice que la llanura es la mejor maestra de escritura.' },
];

// ---------- PUBLICACIONES CRÍTICAS ----------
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
  { n: 'Le Monde', y: [1944, INF], lug: ['paris'] },
  { n: 'El País', y: [1976, INF], lug: ['madrid', 'barcelona'] },
  { n: 'La Jornada', y: [1984, INF], lug: ['mexico'] },
  { n: 'The New York Times Book Review', y: [1920, INF], lug: ['ny'] },
  { n: 'el semanario Marcha', y: [1939, 1974], lug: ['montevideo'] },
];

// Frases célebres para el desafío "continuá la frase"
const FRASES_FAMOSAS = [
  { t: 'En un lugar de la Mancha, de cuyo nombre no quiero acordarme,', a: 'Cervantes' },
  { t: 'Todas las familias felices se parecen,', a: 'Tolstói' },
  { t: 'Llamadme Ismael.', a: 'Melville' },
  { t: 'Cuando Gregorio Samsa se despertó una mañana después de un sueño intranquilo,', a: 'Kafka' },
  { t: 'Era el mejor de los tiempos, era el peor de los tiempos,', a: 'Dickens' },
  { t: 'Vine a Comala porque me dijeron que acá vivía mi padre,', a: 'Rulfo' },
  { t: '¿Encontraría a la Maga?', a: 'Cortázar' },
  { t: 'La ardiente mañana de febrero en que Beatriz Viterbo murió,', a: 'Borges' },
  { t: 'Hoy ha muerto mamá. O quizás ayer,', a: 'Camus' },
  { t: 'Yo no soy de aquí, ni soy de allá,', a: 'Facundo Cabral' },
];
