// ============================================================
// EL COPLERO — eventos
//
// Formato de un evento:
//  id      identificador único
//  cond    (s) => bool          cuándo puede aparecer
//  w       peso (probabilidad relativa, 10 por defecto)
//  rep     true = puede repetirse
//  anio    para eventos históricos: año en que ocurren
//  ctx     ['bar','editorial','cameo','premio','viaje','prensa'] → se sortean según el año
//  t       texto (acepta {bar} {editorial} {cameo} {cameoD} {cameoF} {premio} {viaje}
//          {viajeD} {prensa} {libro} {nombre} {seud} {anio} {edad} {ultimoLibro})
//  ops     opciones: { t, c(s), fx, r, p, ok, ko, des, fin, libro, premio, flag, paginas, sig }
//          fx: { tal, fam, pre, pla, sal, ani, vic, con }
//          p: probabilidad (número o función) de que salga `ok` en vez de `ko`
//          des: { tipo, umbral, ok, ko }  → desafío de escritura
//          fin: termina la partida con ese final
//          libro: publica un libro { tipo editorial } — pide título
// ============================================================

const tieneLibros = s => s.obra.length > 0;
const pocaPlata = s => s.st.pla < 25;
const esPoeta = s => s.gen === 'poeta';
const esNovelista = s => s.gen === 'novelista';
const joven = s => s.edad < 35;
const maduro = s => s.edad >= 35 && s.edad < 60;
const viejo = s => s.edad >= 60;
const entre = (a, b) => s => s.anio >= a && s.anio <= b;

const EVENTOS = [
  // ================= COMIENZOS =================
  {
    id: 'primer_poema_publicado', cond: s => joven(s) && !tieneLibros(s), ctx: ['prensa'],
    t: 'Te aceptan un texto en {prensa}. Es una columna chiquita, abajo, al lado del aviso de un sastre. Pero es tu nombre impreso.',
    ops: [
      { t: 'Comprar veinte ejemplares y repartirlos en el barrio', fx: { pla: -6, fam: 4, ani: 8 }, r: 'Tu vieja lo enmarca. El carnicero lo usa para envolver milanesas.' },
      { t: 'Hacerte el humilde y no decirle a nadie', fx: { pre: 3, ani: 3 }, r: 'Nadie se entera. Pero vos sí, y alcanza.' },
      { t: 'Escribirle al director para que te publique más', fx: { con: 5 }, p: s => 0.3 + s.st.tal / 200, ok: { fx: { fam: 5, pla: 4 }, r: 'Te ofrecen una columna mensual. Te pagan poco pero te pagan.' }, ko: { fx: { ani: -6 }, r: 'Te contesta la secretaria: “No insista”.' } },
    ],
  },
  {
    id: 'taller_literario', cond: s => joven(s),
    t: 'Una amiga te invita a un taller literario en un departamento de Palermo. Hay mate, bizcochitos y doce personas escribiendo sobre sus abuelas.',
    ops: [
      { t: 'Ir y leer tu mejor texto', des: { tipo: 'primera_frase', umbral: 55, ok: { fx: { con: 6, ani: 8, tal: 3 }, r: 'Silencio. Después alguien dice “uf”. Es el mejor “uf” de tu vida.' }, ko: { fx: { ani: -6, tal: 2 }, r: 'La coordinadora dice “hay algo”. Todos saben lo que significa “hay algo”.' } } },
      { t: 'Ir solo por los bizcochitos', fx: { sal: -1, con: 4, ani: 3 }, r: 'Conocés gente. Una de ellas va a ser editora en diez años.' },
      { t: 'No ir: los talleres son para mediocres', fx: { pre: 2, con: -4, ani: -2 }, r: 'Te quedás en casa leyendo a Kafka y sintiéndote superior. Es un viernes largo.' },
    ],
  },
  {
    id: 'familia_abogacia', cond: s => s.edad < 30,
    t: 'Tu viejo te sienta en la cocina: “¿Hasta cuándo con los versitos? Tu primo se recibe de abogado en diciembre”.',
    ops: [
      { t: 'Anotarte en Derecho, por las dudas', fx: { pla: 10, tal: -3, ani: -6 }, flag: 'abogado', r: 'Estudiás Derecho Romano de día y escribís de noche. Ahora tenés dos vocaciones frustradas.' },
      { t: 'Irte de tu casa con un bolso y un libro de Rimbaud', fx: { pla: -10, ani: 6, tal: 4, vic: 3 }, r: 'Alquilás una pieza de pensión en Constitución. La libertad huele a humedad.' },
      { t: 'Leerle un poema en voz alta', des: { tipo: 'servilleta', umbral: 60, ok: { fx: { ani: 10, pla: 5 }, r: 'Tu viejo se queda callado. Después te pasa un billete y dice “para papel”.' }, ko: { fx: { ani: -8 }, r: '“Ves”, dice tu viejo. “Abogacía.”' } } },
    ],
  },
  {
    id: 'trabajo_diario', cond: s => pocaPlata(s), rep: true, w: 8,
    t: 'No hay un mango. La heladera tiene un limón y una promesa.',
    ops: [
      { t: 'Trabajar de corrector en un diario', fx: { pla: 14, tal: 2, ani: -3 }, r: 'Corregís erratas ajenas toda la noche. Aprendés más de lo que pensabas.' },
      { t: 'Escribir textos publicitarios', fx: { pla: 20, pre: -4, ani: -4 }, r: 'Tu slogan para un jabón queda en la memoria de un país. Tus poemas, no.' },
      { t: 'Dar clases particulares de Lengua', fx: { pla: 10, con: 3, ani: -2 }, r: 'Un alumno de 14 años te dice que tu poema favorito “es re cringe”. Algo de razón tiene.' },
      { t: 'Pedirle plata prestada a un amigo', fx: { pla: 10, con: -6 }, r: 'Te presta. No te lo vuelve a mencionar nunca. Eso es peor.' },
    ],
  },
  {
    id: 'escribir_de_noche', rep: true, w: 9,
    t: 'Son las tres de la mañana. La pava está fría, el cenicero lleno y la hoja, en blanco.',
    ops: [
      { t: 'Escribir hasta que salga el sol', fx: { sal: -4, ani: 2 }, paginas: 30, r: 'Cuando amanece tenés treinta páginas. Diez sirven.' },
      { t: 'Escribir con whisky', fx: { vic: 6, sal: -3 }, paginas: 40, p: 0.5, ok: { fx: { tal: 3 }, r: 'Escribís como un poseído. Al otro día, milagro: está bueno.' }, ko: { fx: { tal: -2, ani: -4 }, r: 'Al otro día lo leés. Es una lista de insultos a tu ex en endecasílabos.' } },
      { t: 'Irte a dormir como una persona sana', fx: { sal: 5, ani: 2 }, paginas: 5, r: 'Dormís ocho horas. En el sueño se te ocurre algo. Lo anotás. Al despertar dice “caballo azul fiscal”.' },
      { t: 'Escribir la primera frase y nada más', des: { tipo: 'primera_frase', umbral: 55, ok: { fx: { tal: 4, ani: 6 }, paginas: 25, r: 'Con esa frase sola tenés para un año.' }, ko: { fx: { ani: -4 }, paginas: 5, r: 'La tachás. La volvés a escribir. La tachás.' } } },
    ],
  },
  {
    id: 'bloqueo', rep: true, w: 6, cond: s => s.edad > 25,
    t: 'Hace meses que no escribís una línea. Mirás la máquina como a un ex en una fiesta.',
    ops: [
      { t: 'Releer a los clásicos', fx: { tal: 4, ani: 2 }, paginas: 10, r: 'Releer a Cervantes te desbloquea y te deprime en partes iguales.' },
      { t: 'Ir a terapia', fx: { pla: -8, ani: 10 }, r: 'Tu analista lacaniano dice “mmm”. Después de seis meses descubrís que el bloqueo era tu padre.' },
      { t: 'Escribir sobre el bloqueo', des: { tipo: 'servilleta', umbral: 50, ok: { fx: { tal: 4, ani: 8 }, paginas: 30, r: 'El poema sobre no poder escribir te sale bárbaro. La ironía no se te escapa.' }, ko: { fx: { ani: -6 }, r: 'Ni sobre el bloqueo podés escribir. Eso es un bloqueo de segundo grado.' } } },
      { t: 'Ahogarlo en ginebra', fx: { vic: 8, sal: -4, ani: -2 }, r: 'Funciona tres horas. Después el bloqueo vuelve, con resaca.' },
    ],
  },
  {
    id: 'manuscrito_terminado', rep: true, w: 40, cond: s => s.paginas >= 100, ctx: ['editorial'],
    t: 'Terminaste un {libro}. Está ahí, apilado sobre la mesa, oliendo a tinta y a cigarrillo. Ahora hay que publicarlo.',
    ops: [
      { t: 'Mandarlo a {editorial}', libro: { via: 'editorial' } },
      { t: 'Autoeditarlo con tu plata', c: s => s.st.pla >= 15, libro: { via: 'auto' } },
      { t: 'Guardarlo en un cajón: todavía no está listo', fx: { tal: 3, ani: -4 }, paginas: -40, r: 'Lo guardás. Lo vas a reescribir entero. Así se hace, dicen.' },
      { t: 'Quemarlo', fx: { ani: -10, pre: 2, tal: 4 }, paginas: -100, r: 'Lo quemás en el patio. Como Kafka quería, como Max Brod no hizo. Te sentís puro. Y vacío.' },
    ],
  },

  // ================= EDITORIALES Y CARRERA =================
  {
    id: 'editor_cena', cond: tieneLibros, ctx: ['editorial', 'bar'], rep: true, w: 5,
    t: 'Un editor de {editorial} te invita a cenar en {bar}. Pide vino caro. Vos pedís agua y rezás.',
    ops: [
      { t: 'Venderle tu próximo libro con una frase', des: { tipo: 'primera_frase', umbral: 60, ok: { fx: { pla: 15, con: 8 }, paginas: 30, r: 'Te firma un adelanto sobre una servilleta. Literalmente.' }, ko: { fx: { con: 2, ani: -4 }, r: '“Interesante”, dice, y pide la cuenta. Te toca pagar la mitad del vino.' } } },
      { t: 'Hablar mal de los escritores de la competencia', fx: { con: 5, pre: -3 }, r: 'Le encanta. Los editores viven de chismes como los peces del agua.' },
      { t: 'Emborracharte y decirle que su catálogo es mediocre', fx: { vic: 5, con: -8, pre: 4 }, p: 0.3, ok: { fx: { fam: 6 }, r: 'Se ríe. “Por fin alguien honesto.” Te publica.' }, ko: { fx: { con: -6 }, r: 'Se va antes del postre. Te deja la cuenta.' } },
    ],
  },
  {
    id: 'reseña_mala', cond: tieneLibros, ctx: ['prensa'], rep: true, w: 7,
    t: '{prensa} publica una reseña de “{ultimoLibro}”. La primera línea dice: “Hay libros que no deberían existir”.',
    ops: [
      { t: 'Responder públicamente', des: { tipo: 'respuesta', umbral: 60, ok: { fx: { fam: 10, pre: 4, ani: 6 }, r: 'Tu réplica se vuelve más famosa que la reseña. Y que tu libro.' }, ko: { fx: { fam: 4, pre: -6, ani: -6 }, r: 'Tu respuesta te deja peor parado. Ahora hay dos textos que no deberían existir.' } } },
      { t: 'Hacer como que no la leíste', fx: { ani: -8, pre: 2 }, r: 'La leíste catorce veces. Te la sabés de memoria.' },
      { t: 'Esperar al crítico a la salida de la redacción', fx: { fam: 6, pre: -8, sal: -6 }, p: 0.5, ok: { r: 'Le das un empujón. Sale en todos los diarios. Las ventas suben.' }, ko: { r: 'El crítico boxeaba en el club Atlanta. Te deja un ojo negro y una anécdota.' } },
    ],
  },
  {
    id: 'reseña_buena', cond: tieneLibros, ctx: ['prensa'], rep: true, w: 6,
    t: '{prensa} dice que “{ultimoLibro}” es “lo mejor que se publicó en años”. Tu teléfono no para de sonar.',
    ops: [
      { t: 'Disfrutarlo con humildad', fx: { fam: 8, pre: 6, ani: 10 }, r: 'Te dejás querer. Por una vez.' },
      { t: 'Mandarle la reseña a tu ex', fx: { fam: 8, ani: 4, pre: -1 }, r: 'Tu ex contesta “qué bien”. Dos palabras. Las analizás durante una semana.' },
      { t: 'Aprovechar para pedir más plata a la editorial', fx: { fam: 8, pla: 12, con: -2 }, r: 'Te dan un adelanto mayor para el próximo. Ahora hay que escribirlo.' },
    ],
  },
  {
    id: 'adelanto_comercial', cond: s => tieneLibros(s) && s.st.fam > 30, ctx: ['editorial'], rep: true, w: 5,
    t: 'Una editorial grande te ofrece un adelanto enorme por una novela “con más trama, más amor, menos experimentos”.',
    ops: [
      { t: 'Aceptar: también hay que comer', fx: { pla: 30, pre: -10, fam: 8, ani: -4 }, flag: 'vendido', paginas: 40, r: 'Escribís un best-seller sobre una herencia en Mar del Plata. Se vende en los aeropuertos.' },
      { t: 'Rechazar con dignidad', fx: { pre: 8, pla: -4, ani: 4 }, r: 'Tu dignidad no paga el alquiler, pero queda muy bien en las entrevistas.' },
      { t: 'Aceptar y escribir algo experimental igual', fx: { pla: 20, pre: 6, con: -10 }, p: 0.35, ok: { fx: { fam: 10 }, r: 'Sorpresa: se vende igual. Sos un caso de estudio.' }, ko: { fx: { con: -6, ani: -6 }, r: 'La editorial te demanda. El libro sale con una faja que dice “difícil”.' } },
    ],
  },
  {
    id: 'presentacion_libro', cond: tieneLibros, ctx: ['bar', 'cameo'], rep: true, w: 6,
    t: 'Presentás “{ultimoLibro}” en {bar}. Hay catorce sillas. Vinieron nueve personas, tres son tus tías.',
    ops: [
      { t: 'Leer un fragmento con voz grave', des: { tipo: 'servilleta', umbral: 55, ok: { fx: { fam: 6, con: 6, ani: 6 }, r: 'Al final aplauden de verdad. Vendés doce ejemplares. Uno se lo lleva {cameo}.' }, ko: { fx: { ani: -6 }, r: 'Una de tus tías se duerme. Ronca en la parte más triste.' } } },
      { t: 'Repartir vino gratis', fx: { pla: -6, fam: 4, con: 6, vic: 4 }, r: 'La presentación termina a las cuatro de la mañana. Nadie habló del libro. Fue un éxito.' },
      { t: 'Cancelar y deprimirte', fx: { ani: -10, con: -4 }, r: 'Les mandás un mensaje a las tías. Te contestan con un sticker de un gatito.' },
    ],
  },
  {
    id: 'feria_libro', cond: s => tieneLibros(s) && s.anio >= 1975, rep: true, w: 5,
    t: 'Te invitan a firmar en la Feria del Libro de Buenos Aires. Te toca al lado de un influencer de recetas fitness.',
    ops: [
      { t: 'Firmar con dignidad', fx: { fam: 4, ani: -2 }, r: 'Firmás seis libros. Él firma seiscientos. Le pedís un batido.' },
      { t: 'Hacerte amigo del influencer', fx: { fam: 10, pre: -5, con: 5 }, r: 'Te sube a una historia. Tus ventas se triplican. Tu prestigio se divide por tres.' },
      { t: 'Hacer una performance escandalosa', fx: { fam: 8, pre: 3 }, p: 0.5, ok: { r: 'Leés un poema subido a la mesa. Sale en el noticiero. Te llaman de un programa de radio.' }, ko: { fx: { con: -6 }, r: 'Te saca la seguridad de la Rural. Te prohíben volver por tres años.' } },
    ],
  },
  {
    id: 'traduccion', cond: s => tieneLibros(s) && s.st.pre > 35, rep: false, ctx: ['viaje'],
    t: 'Te traducen al francés. Una editorial de París quiere que vayas a presentar el libro.',
    ops: [
      { t: 'Ir a París', c: s => s.st.pla >= 10, fx: { pla: -10, fam: 10, pre: 8, con: 8, ani: 8 }, r: 'Te miran como a un exótico. Lo usás a tu favor. Le Monde te dedica media columna.' },
      { t: 'No ir: “mi literatura es de acá”', fx: { pre: 4, fam: 2 }, r: 'Queda bien en las entrevistas. En París nadie se entera.' },
    ],
  },
  {
    id: 'agente_literaria', cond: s => s.anio >= 1960 && tieneLibros(s) && s.st.pre > 30, once: true,
    t: 'Una agente literaria de Barcelona te escribe. Dice que leyó tu libro “de un tirón, en un tren”. Quiere representarte.',
    ops: [
      { t: 'Firmar con ella', fx: { con: 15, pla: 10, fam: 8 }, flag: 'agente', r: 'Empiezan a llegar contratos en idiomas que no hablás. Te sentís García Márquez durante una semana.' },
      { t: 'Desconfiar: los agentes son el capitalismo', fx: { pre: 3, con: -3 }, r: 'Ella no insiste. Representa a otro autor. A ese le va muy bien.' },
    ],
  },
  {
    id: 'adaptacion_cine', cond: s => tieneLibros(s) && s.st.fam > 40 && s.anio >= 1940, once: true,
    t: 'Un productor quiere llevar “{ultimoLibro}” al cine. Quiere cambiar el final, el protagonista, la época y el título.',
    ops: [
      { t: 'Vender los derechos y no mirar', fx: { pla: 30, fam: 12, pre: -5 }, r: 'La película es horrible y es un éxito. Te paran por la calle para decirte que el libro “no es igual”.' },
      { t: 'Escribir vos el guion', fx: { pla: 15, fam: 8, ani: -6, sal: -3 }, p: 0.5, ok: { fx: { pre: 6 }, r: 'La película va a Cannes. Vos vas también y conocés a Catherine Deneuve en un baño.' }, ko: { fx: { ani: -6 }, r: 'Te despiden en la segunda versión. Tu nombre aparece en letra chica.' } },
      { t: 'Decir que no: el libro es sagrado', fx: { pre: 8, pla: -2 }, r: 'Mantenés la integridad. Tu contador te odia.' },
    ],
  },
  {
    id: 'docencia', cond: s => s.edad > 35 && s.st.pre > 25, once: true,
    t: 'Te ofrecen una cátedra de Literatura en la Facultad de Filosofía y Letras.',
    ops: [
      { t: 'Aceptar', fx: { pla: 12, pre: 8, tal: -2, ani: 2 }, flag: 'profesor', r: 'Tenés sueldo fijo, alumnos que te admiran y nunca más tiempo para escribir.' },
      { t: 'Rechazar: la academia mata la literatura', fx: { pre: 2, tal: 2 }, r: 'Seguís pobre y libre. Tu alumno no nato se hace famoso con otro profesor.' },
    ],
  },
  {
    id: 'pelea_escritores', cond: s => s.st.fam > 20, ctx: ['cameo', 'bar'], rep: true, w: 4,
    t: 'Se arma una polémica literaria en {bar}. Un grupo de escritores te acusa de ser “funcional al sistema”.',
    ops: [
      { t: 'Escribir un manifiesto', des: { tipo: 'respuesta', umbral: 55, ok: { fx: { pre: 8, fam: 6, con: 4 }, r: 'Tu manifiesto lo firman doce escritores. Ahora sos el líder de algo.' }, ko: { fx: { pre: -4, ani: -4 }, r: 'Tu manifiesto lo firma solamente tu primo.' } } },
      { t: 'Ignorarlos', fx: { pre: 2, con: -2 }, r: 'Siguen hablando de vos. Eso, en el fondo, es fama.' },
      { t: 'Retar al cabecilla a un duelo de coplas', des: { tipo: 'copla', umbral: 55, ok: { fx: { fam: 10, pre: 6, ani: 8 }, r: 'Ganás el duelo. El bar entero te aplaude. El otro te invita una ginebra en señal de rendición.' }, ko: { fx: { fam: 3, ani: -8 }, r: 'Perdés. Te cantan una copla sobre tu peinado que se vuelve famosa.' } } },
    ],
  },
  {
    id: 'beca_guggenheim', cond: s => s.anio >= 1930 && s.st.pre > 40, once: true,
    t: 'Te otorgan la beca Guggenheim. Un año pago para escribir. Nueva York te espera.',
    ops: [
      { t: 'Irte a Nueva York', fx: { pla: 20, con: 8, ani: -4, tal: 4 }, paginas: 60, r: 'Escribís mucho. Llorás en el subte. Volvés con un libro y un abrigo.' },
      { t: 'Quedarte y usar la plata para vivir', fx: { pla: 25, ani: 6 }, paginas: 40, r: 'Escribís en tu cocina, que es lo mismo pero con mate.' },
    ],
  },
  {
    id: 'carta_lector', cond: tieneLibros, rep: true, w: 4,
    t: 'Te llega la carta de un lector de un pueblo de Santiago del Estero. Dice que tu libro le salvó la vida.',
    ops: [
      { t: 'Contestarle a mano', fx: { ani: 12, tal: 2 }, r: 'Se escriben durante años. Nunca se conocen. Es la amistad más importante de tu vida.' },
      { t: 'Guardarla en el cajón de las cosas importantes', fx: { ani: 8 }, r: 'Cada vez que pensás en dejar de escribir, la abrís.' },
    ],
  },
  {
    id: 'plagio', cond: s => tieneLibros(s) && s.st.fam > 30, once: true,
    t: 'Un periodista denuncia que un capítulo de “{ultimoLibro}” se parece sospechosamente a un cuento de un autor uruguayo olvidado.',
    ops: [
      { t: 'Admitir la influencia: “toda literatura es plagio”', fx: { pre: 4, fam: 6 }, r: 'Citás a Borges y a Lautréamont. Se arma un debate en los suplementos. Ganás.' },
      { t: 'Negarlo todo', fx: { fam: 8, pre: -8, ani: -6 }, p: 0.5, ok: { r: 'Se olvida en dos semanas. Como el uruguayo.' }, ko: { fx: { pre: -6 }, r: 'Aparece el cuento original. Es idéntico. Tu editorial retira el libro.' } },
    ],
  },
  {
    id: 'hijo', cond: s => s.edad > 26 && s.edad < 50 && !s.flags.hijo, once: true,
    t: 'Vas a ser padre/madre. La noticia te encuentra con cuarenta pesos y una novela a medias.',
    ops: [
      { t: 'Abrazar la paternidad/maternidad', fx: { ani: 12, pla: -10, tal: -2 }, flag: 'hijo', r: 'Escribís menos y mejor. Tus mejores poemas son canciones de cuna.' },
      { t: 'Seguir como si nada', fx: { ani: -6, tal: 2, con: -4 }, flag: 'hijo', r: 'Tu hijo va a escribir un libro sobre vos. No va a ser elogioso.' },
    ],
  },
  {
    id: 'amor', cond: s => !s.flags.pareja, ctx: ['bar'],
    t: 'En {bar} conocés a alguien que leyó tu poema en una revista que nadie lee. Te lo recita de memoria.',
    ops: [
      { t: 'Enamorarte perdidamente', fx: { ani: 15, tal: 3 }, flag: 'pareja', r: 'Escribís como nunca. El amor es el mejor estimulante y el peor corrector.' },
      { t: 'Escribirle un poema esa misma noche', des: { tipo: 'servilleta', umbral: 50, ok: { fx: { ani: 15 }, flag: 'pareja', r: 'Se queda con la servilleta. La va a tener enmarcada cuarenta años.' }, ko: { fx: { ani: -4 }, r: 'Lee el poema, sonríe con lástima y se va con un actor.' } } },
      { t: 'No: la literatura exige soledad', fx: { tal: 2, ani: -6 }, r: 'Te vas solo a tu casa a leer a Cioran. Cioran no ayuda.' },
    ],
  },
  {
    id: 'ruptura', cond: s => s.flags.pareja, rep: false,
    t: 'Tu pareja se va. Te deja una nota: “No puedo competir con tus personajes”.',
    ops: [
      { t: 'Escribir el libro de la ruptura', fx: { ani: -10, tal: 5 }, paginas: 50, r: 'El dolor se vuelve libro. El libro se vuelve lo mejor que escribiste. Es injusto.' },
      { t: 'Ir a buscarla al aeropuerto como en las películas', fx: { ani: -6, pla: -4 }, p: 0.3, ok: { fx: { ani: 20 }, r: 'Funciona. Se queda. Prometen no hablar nunca más de tus personajes.' }, ko: { fx: { ani: -6 }, r: 'Llegás tarde. El avión despega. Te quedás mirando por la ventana como en una película de Leonardo Favio.' } },
      { t: 'Ahogar la pena en el bar', fx: { vic: 10, ani: -8, sal: -4 }, r: 'Tres semanas de ginebra. El mozo ya te trae la copa sin que pidas.' },
    ],
    post: s => { s.flags.pareja = false; },
  },
  {
    id: 'herencia', w: 3, once: true,
    t: 'Se muere un tío lejano que no conocías y te deja una casa en Tigre.',
    ops: [
      { t: 'Mudarte y escribir frente al río', fx: { ani: 10, sal: 6, con: -6, tal: 3 }, paginas: 40, r: 'El río te enseña paciencia. Los mosquitos, humildad.' },
      { t: 'Venderla y vivir de eso', fx: { pla: 35, ani: 4 }, r: 'Tenés plata por primera vez. Te dura sorprendentemente poco.' },
    ],
  },
  {
    id: 'pasion_politica', cond: s => s.arq === 'militante' || s.st.con > 40, rep: false,
    t: 'Te invitan a sumarte a una revista política. Quieren poemas que sirvan para algo.',
    ops: [
      { t: 'Sumarte con todo', fx: { con: 10, pre: 4, fam: 5, tal: -2 }, flag: 'politico', r: 'Tus versos se cantan en las marchas. Los críticos dicen que sos un panfletario. Los compañeros dicen que sos un poeta.' },
      { t: 'Colaborar con seudónimo', fx: { con: 5, pre: 2 }, r: 'Prudencia. Nadie sabe que sos vos. Bueno, todos saben.' },
      { t: 'Negarte: el arte no tiene bando', fx: { pre: 3, con: -6 }, r: 'Te acusan de tibio. Te acusan de reaccionario. Te acusan de “esteta”, que es peor.' },
    ],
  },
  {
    id: 'radio', cond: s => s.anio >= 1925 && s.st.fam > 25, rep: false,
    t: 'Te invitan a un programa de radio de medianoche a hablar de literatura.',
    ops: [
      { t: 'Ir y ser brillante', fx: { fam: 8, con: 4 }, p: s => 0.4 + s.st.tal / 200, ok: { r: 'Una oyente llama al aire para leerte un poema tuyo. Se te quiebra la voz en vivo.' }, ko: { fx: { fam: -2, ani: -4 }, r: 'Te ponen nervioso y decís que Cervantes era portugués. Nadie lo olvida.' } },
      { t: 'Ir borracho', fx: { fam: 12, pre: -6, vic: 4 }, r: 'Insultás a tres ministros y a un arquero de Boca. Se vuelve un audio mítico.' },
    ],
  },
  {
    id: 'tele', cond: s => s.anio >= 1960 && s.st.fam > 35, rep: false,
    t: 'Te llaman de un programa de televisión en vivo. Quieren un escritor “polémico” para la mesa.',
    ops: [
      { t: 'Ir a pelear', fx: { fam: 15, pre: -6, ani: 4 }, r: 'Te peleás con un astrólogo. El clip se repite durante décadas.' },
      { t: 'Ir y hablar de libros', fx: { fam: 5, pre: 4 }, r: 'Bajo rating. Pero una nena de diez años te ve y decide ser escritora.' },
      { t: 'No ir: la tele es el fin de la cultura', fx: { pre: 5 }, r: 'Te ofrecen de nuevo. Y de nuevo. Y un día ya no.' },
    ],
  },
  {
    id: 'redes', cond: s => s.anio >= 2010, rep: false,
    t: 'Tu editorial te pide que “tengas presencia en redes”. Quieren que hagas videos.',
    ops: [
      { t: 'Hacer videos recitando con música de fondo', fx: { fam: 14, pre: -5, ani: -2 }, r: 'Un video tuyo llega al millón de vistas. Lo comentan con emojis de fuego.' },
      { t: 'Escribir hilos incendiarios', fx: { fam: 8, con: -4, ani: -6 }, r: 'Te cancelan dos veces y te descancelan una.' },
      { t: 'Negarte: “Rimbaud no tenía Instagram”', fx: { pre: 4, fam: -2 }, r: 'Rimbaud tampoco tenía editor. Tu editor suspira.' },
    ],
  },
  {
    id: 'ia', cond: s => s.anio >= 2023, rep: false,
    t: 'Una inteligencia artificial escribe un poemario “al estilo de {seud}”. Es bastante bueno. Demasiado.',
    ops: [
      { t: 'Demandar a la empresa', fx: { fam: 10, pla: -8, ani: -4 }, r: 'El juicio dura años. Mientras tanto, la IA saca un segundo tomo.' },
      { t: 'Usarla para escribir más rápido', fx: { paginas: 0, pre: -8, pla: 8 }, paginas: 60, r: 'Terminás un libro en dos semanas. Al releerlo no sabés qué escribiste vos.' },
      { t: 'Escribir algo que ninguna máquina podría', des: { tipo: 'primera_frase', umbral: 65, ok: { fx: { pre: 10, tal: 5, ani: 8 }, r: 'La frase circula como prueba de que la literatura humana vive.' }, ko: { fx: { ani: -8 }, r: 'Alguien le pide a la IA una frase mejor. La consigue en 0,3 segundos.' } } },
    ],
  },
  {
    id: 'enfermedad', cond: s => s.st.sal < 40, rep: true, w: 10,
    t: 'El médico te mira las placas y se saca los anteojos. Mala señal: se sacan los anteojos para dar malas noticias.',
    ops: [
      { t: 'Hacerle caso: dieta, reposo, nada de alcohol', fx: { sal: 15, vic: -10, ani: -6, pla: -6 }, r: 'Vivís como un monje. Escribís como un monje. Bastante aburrido, pero vivo.' },
      { t: 'Ignorarlo y seguir', fx: { sal: -6, ani: 2 }, r: '“Los médicos no entienden nada de literatura”, decís. Tu hígado tampoco entiende nada de literatura.' },
      { t: 'Escribir sobre la enfermedad', fx: { sal: 3, tal: 4, pre: 3 }, paginas: 30, r: 'Escribís un diario del hospital. Es tu libro más leído.' },
    ],
  },
  {
    id: 'viejo_gloria', cond: s => viejo(s) && s.st.pre > 50, rep: false,
    t: 'Unos jóvenes poetas te piden una entrevista para su fanzine. Te tratan de “maestro”.',
    ops: [
      { t: 'Darles consejos generosos', fx: { ani: 10, con: 6, pre: 3 }, r: 'Uno de ellos va a ser enorme. Siempre va a decir que todo empezó con vos.' },
      { t: 'Decirles que la literatura está muerta', fx: { pre: 4, ani: -2, fam: 4 }, r: 'Titulan: “El último maldito”. Te encanta.' },
    ],
  },
  {
    id: 'memorias', cond: s => viejo(s) && tieneLibros(s), rep: false,
    t: 'Una editorial te pide tus memorias. Quieren chismes, nombres, peleas.',
    ops: [
      { t: 'Contar todo', fx: { fam: 12, con: -12, pla: 15 }, paginas: 80, r: 'Media literatura argentina deja de hablarte. La otra media te manda flores.' },
      { t: 'Escribir memorias falsas, más lindas', fx: { pre: 6, fam: 6 }, paginas: 80, r: 'Inventás todo. Es tu mejor ficción. Algunos críticos todavía no se dieron cuenta.' },
      { t: 'Negarte: “la vida de un escritor es su obra”', fx: { pre: 4 }, r: 'Una biógrafa no autorizada hace el trabajo. Mal.' },
    ],
  },
  {
    id: 'tarot', cond: s => s.arq === 'mistico', rep: true, w: 4,
    t: 'Tu tía te tira el tarot. Sale el Ermitaño, la Luna y el Ocho de Copas.',
    ops: [
      { t: 'Encerrarte un año a escribir', fx: { con: -6, tal: 4, ani: 2 }, paginas: 50, r: 'Las cartas no mienten: escribís más que nunca.' },
      { t: 'Consultar al I Ching para segunda opinión', fx: { ani: 4 }, r: 'El I Ching te dice “la perseverancia trae ventura”. Te ayuda tanto como un horóscopo de diario.' },
      { t: 'Escribir un poema con las cartas', des: { tipo: 'haiku', umbral: 50, ok: { fx: { tal: 4, ani: 6 }, r: 'Un haiku perfecto. La tía lo pega en la heladera.' }, ko: { fx: { ani: -2 }, r: 'La tía dice que tus sílabas tienen mala energía.' } } },
    ],
  },
  {
    id: 'cita_academica', cond: s => s.arq === 'academico', rep: true, w: 4,
    t: 'Un congreso en Salamanca te invita a dar una ponencia sobre “la elipsis en la poesía del Siglo de Oro”.',
    ops: [
      { t: 'Ir y deslumbrar', fx: { pre: 8, con: 6, pla: -4 }, r: 'Tu ponencia dura dos horas. Se duermen tres catedráticos. Te ofrecen publicar las actas.' },
      { t: 'Quedarte y escribir ficción', fx: { tal: 3 }, paginas: 30, r: 'Escribís una novela sobre un congreso en Salamanca. Es mejor que el congreso.' },
    ],
  },
  {
    id: 'bestseller_tentacion', cond: s => s.arq === 'bestseller', rep: true, w: 4,
    t: 'Te llega una idea genial: una novela sobre un tango perdido de Gardel, un templario y un psicoanalista.',
    ops: [
      { t: 'Escribirla ya', fx: { fam: 6, pla: 10, pre: -4 }, paginas: 70, r: 'La escribís en un mes. Ya hay una lista de espera.' },
      { t: 'Escribirla, pero bien', fx: { tal: 3, pre: 2 }, paginas: 40, r: 'Te sale una novela rara, triste y sin templarios. Tu agente llora.' },
    ],
  },
  {
    id: 'maldito_poema', cond: s => s.arq === 'maldito' || s.st.vic > 55, rep: true, w: 5,
    t: 'Te despertás en un banco de la plaza Dorrego. No te acordás de la noche, pero tenés un poema escrito en el brazo.',
    ops: [
      { t: 'Pasarlo en limpio', des: { tipo: 'servilleta', umbral: 50, ok: { fx: { tal: 5, pre: 4 }, paginas: 15, r: 'Es el mejor poema de tu vida. No sabés si lo escribiste vos.' }, ko: { fx: { ani: -4 }, r: 'Pasado en limpio es una lista del supermercado con rima.' } } },
      { t: 'Ir a bañarte y olvidarlo', fx: { sal: 3, ani: -3 }, r: 'El poema se va por el desagüe. Como tantos otros.' },
    ],
  },
  {
    id: 'exposicion_cameo', ctx: ['cameo'], rep: true, w: 9,
    t: 'En una vernissage, alguien te presenta a {cameo}, que {cameoD}.',
    ops: [
      { t: 'Hablarle de su obra', fx: { con: 6, ani: 4 }, cameo: true, r: '{cameoF}' },
      { t: 'Hablarle de la tuya', fx: { con: 2 }, cameo: true, p: s => 0.25 + s.st.tal / 250, ok: { fx: { pre: 8, fam: 4 }, r: 'Te escucha. Te pide tu libro. Una semana después lo menciona en una entrevista.' }, ko: { fx: { ani: -4 }, r: 'Asiente con amabilidad infinita y mira a la puerta.' } },
      { t: 'Robarle la copa de vino y huir', fx: { vic: 2, fam: 2 }, cameo: true, r: 'Es una anécdota que vas a contar mal durante cincuenta años.' },
    ],
  },
  {
    id: 'premio_jurado', cond: s => s.st.pre > 45, ctx: ['premio'], rep: false,
    t: 'Te invitan a ser jurado del {premio}. Entre los finalistas hay un libro de tu peor enemigo.',
    ops: [
      { t: 'Votar con justicia', fx: { pre: 6, ani: -2 }, r: 'Gana tu enemigo. Te agradece en el discurso. Te dan ganas de morir con elegancia.' },
      { t: 'Votar en contra por resentimiento', fx: { con: -4, ani: 4 }, p: 0.6, ok: { r: 'Pierde. Nadie se entera. Vos sí. Dormís mal un tiempo.' }, ko: { fx: { pre: -10 }, r: 'Se filtran las actas. Escándalo. Te bajan de todos los jurados.' } },
    ],
  },
  {
    id: 'premio_menor', cond: s => tieneLibros(s), ctx: ['premio'], rep: true, w: 5,
    t: 'Hay convocatoria al {premio}. Bases: obra inédita, seudónimo, sobre cerrado.',
    ops: [
      { t: 'Presentarte', premio: true },
      { t: 'No presentarte: los premios están arreglados', fx: { pre: 1, ani: -1 }, r: 'Lo gana alguien de tu taller. Estaba arreglado, claramente.' },
    ],
  },
  {
    id: 'colectivo', rep: true, w: 4,
    t: 'En el colectivo, una persona lee un libro. Ves la tapa: es tuyo. Bueno, no: es de otro con un título muy parecido.',
    ops: [
      { t: 'Robarle la idea al título', fx: { tal: -1, fam: 1 }, r: 'Tu próximo libro se llama casi igual. Ahora el confundido es él.' },
      { t: 'Escribir sobre la escena', des: { tipo: 'haiku', umbral: 50, ok: { fx: { tal: 4, ani: 5 }, r: 'Una escena de colectivo, en diecisiete sílabas. Perfecta.' }, ko: { fx: { ani: -2 }, r: 'Te pasaste de parada mientras contabas sílabas.' } } },
    ],
  },
  {
    id: 'mudanza_exterior', cond: s => s.edad < 50, ctx: ['viaje'], once: true,
    t: 'Te ofrecen un trabajo en {viaje}: {viajeD}.',
    ops: [
      { t: 'Irte', fx: { con: 8, tal: 4, ani: 4, pla: -6 }, flag: 'viajero', r: 'Te vas. La ciudad te cambia la sintaxis. Volvés con acento y nostalgia.' },
      { t: 'Quedarte: tu literatura es de acá', fx: { pre: 2, ani: -2 }, r: 'Te quedás. Siempre vas a preguntarte qué hubiera pasado.' },
    ],
  },
  {
    id: 'muerte_amigo', cond: s => s.edad > 40, rep: false,
    t: 'Muere tu mejor amigo, el poeta con el que empezaste. Te piden unas palabras en el velorio.',
    ops: [
      { t: 'Hablar', des: { tipo: 'discurso', umbral: 50, ok: { fx: { ani: -4, pre: 4, con: 6 }, r: 'Nadie llora en voz alta. Todos lloran. Hiciste lo que había que hacer.' }, ko: { fx: { ani: -10 }, r: 'Se te traba la voz. Leés un poema de él. Era mejor que vos. Siempre lo supiste.' } } },
      { t: 'No poder hablar e irte al bar', fx: { ani: -12, vic: 8 }, r: 'Brindás solo. Después, con el mozo. Después, con nadie.' },
    ],
  },
];

// ================= BARES =================
// Se juegan cuando elegís salir de noche. Siempre tienen {bar}.
const EVENTOS_BAR = [
  {
    id: 'bar_cameo', w: 24, ctx: ['cameo'],
    t: 'En una mesa de {bar} está {cameo}, que {cameoD}.',
    ops: [
      { t: 'Acercarte y presentarte', cameo: true, fx: { con: 6 }, p: s => 0.35 + s.st.con / 200, ok: { fx: { ani: 8, pre: 3 }, r: '{cameoF} Se quedan hablando hasta que cierran.' }, ko: { fx: { ani: -3 }, r: 'Te mira, te saluda con la cabeza y sigue en lo suyo. Igual: te saludó.' } },
      { t: 'Pedirle que lea algo tuyo', cameo: true, des: { tipo: 'servilleta', umbral: 60, ok: { fx: { pre: 10, con: 8, ani: 10 }, r: 'Lee. Levanta la vista. “Seguí”, dice. Una palabra. La vas a repetir el resto de tu vida.' }, ko: { fx: { ani: -8 }, r: 'Lee. Te devuelve la servilleta y dice: “Hay que leer más”.' } } },
      { t: 'Mirarle de lejos y escribir sobre eso', cameo: true, fx: { tal: 3 }, paginas: 15, r: 'Escribís un cuento sobre un escritor famoso en un bar. Es bueno. Es un poco cobarde.' },
    ],
  },
  {
    id: 'bar_payada', w: 10,
    t: 'En {bar} se arma una payada a la madrugada. Un viejo con guitarra te desafía: “A ver, coplero, si es tan guapo”.',
    ops: [
      { t: 'Aceptar el desafío', des: { tipo: 'copla', umbral: 55, ok: { fx: { fam: 8, ani: 10, con: 6 }, r: 'El bar estalla. El viejo te da la mano. “Usted es de los nuestros”.' }, ko: { fx: { ani: -6, fam: 2 }, r: 'El viejo te contesta con una copla sobre tu madre. Perdés por knockout.' } } },
      { t: 'Retirarte con dignidad', fx: { ani: -2 }, r: '“Otro día”, decís. El viejo ya no va a estar otro día.' },
    ],
  },
  {
    id: 'bar_ginebra', w: 10,
    t: 'En {bar} te invitan a una ronda de ginebra. Después otra. Después alguien saca una botella de algo verde.',
    ops: [
      { t: 'Seguir hasta el final', fx: { vic: 10, sal: -6, ani: 4, con: 5 }, p: 0.5, ok: { fx: { tal: 3 }, r: 'Esa noche entendés algo fundamental sobre la condición humana. A la mañana no te acordás qué.' }, ko: { fx: { ani: -6, pla: -6 }, r: 'Te despertás en Lanús sin billetera, sin zapatos y con un tatuaje de un ancla.' } },
      { t: 'Pedir un café y escuchar', fx: { tal: 2, con: 3 }, paginas: 10, r: 'Los borrachos dicen cosas que ningún sobrio se anima. Anotás todo.' },
      { t: 'Irte temprano', fx: { sal: 3 }, r: 'Llegás a tu casa a las once. Te sentís viejo. Y descansado.' },
    ],
  },
  {
    id: 'bar_servilleta', w: 12,
    t: 'Una noche de lluvia en {bar}. El mozo te deja una servilleta limpia sin que le pidas nada. Entiende.',
    ops: [
      { t: 'Escribir un poema', des: { tipo: 'servilleta', umbral: 50, ok: { fx: { tal: 4, ani: 6 }, paginas: 15, r: 'El mozo lo lee al limpiar la mesa. Lo guarda en el delantal.' }, ko: { fx: { ani: -2 }, paginas: 5, r: 'La servilleta termina limpiando café. Quizás era su destino.' } } },
      { t: 'Completar un verso que te persigue', des: { tipo: 'verso', umbral: 55, ok: { fx: { tal: 5, ani: 6 }, paginas: 10, r: 'Encaja. Como una llave en una cerradura vieja.' }, ko: { fx: { ani: -3 }, r: 'No encaja. El verso sigue persiguiéndote.' } } },
    ],
  },
  {
    id: 'bar_editor', w: 7, ctx: ['editorial'],
    t: 'En la barra de {bar}, un hombre de traje dice que trabaja en {editorial}. Puede ser verdad. Puede ser un vendedor de seguros.',
    ops: [
      { t: 'Hablarle de tu proyecto', des: { tipo: 'contratapa', umbral: 55, ok: { fx: { con: 10, pla: 5 }, r: 'Era verdad. Te da su tarjeta. “Mandámelo el lunes”.' }, ko: { fx: { con: 2 }, r: 'Era vendedor de seguros. Ahora tenés un seguro de vida.' } } },
      { t: 'Invitarle una copa y escuchar', fx: { pla: -3, con: 6, vic: 2 }, r: 'Te cuenta todos los secretos de la industria. Ninguno es lindo.' },
    ],
  },
  {
    id: 'bar_pelea', w: 7,
    t: 'Dos mesas de {bar} se pelean por Borges: ¿genio o reaccionario? Te piden que desempates.',
    ops: [
      { t: '“Genio”', fx: { pre: 3, con: -2 }, r: 'Los de la otra mesa te tiran un sifón. Literalmente.' },
      { t: '“Reaccionario”', fx: { con: 3, pre: -2 }, r: 'Los de la otra mesa te recitan “El Sur” entero como castigo.' },
      { t: '“Ambas cosas, como todo gran escritor”', fx: { pre: 5, con: 4 }, r: 'Silencio. Después, aplausos. Te ganaste una ginebra de cada mesa.' },
    ],
  },
  {
    id: 'bar_deuda', w: 6, cond: pocaPlata,
    t: 'El dueño de {bar} te muestra la libreta: debés tres meses de cafés, medialunas y grappas.',
    ops: [
      { t: 'Pagarle con un poema dedicado', des: { tipo: 'dedicatoria', umbral: 45, ok: { fx: { pla: 6, ani: 6 }, r: 'Lo cuelga detrás de la caja. Deuda saldada. Te sentís Gardel.' }, ko: { fx: { con: -4 }, r: '“Con poemas no se paga la luz”, dice. Te prohíbe la grappa.' } } },
      { t: 'Lavar copas una semana', fx: { pla: 4, ani: -2, tal: 2 }, paginas: 5, r: 'Desde atrás de la barra el bar es otro bar. Escuchás todo.' },
      { t: 'No volver nunca más', fx: { con: -4 }, r: 'Perdés tu bar. Es como perder un país.' },
    ],
  },
  {
    id: 'bar_amor', w: 6, cond: s => !s.flags.pareja,
    t: 'En {bar}, alguien en la mesa de al lado está leyendo a Pizarnik y llora. Te mira. La mirás.',
    ops: [
      { t: 'Ofrecerle un pañuelo y un verso', des: { tipo: 'verso', umbral: 50, ok: { fx: { ani: 15 }, flag: 'pareja', r: 'Sonríe entre lágrimas. Se van caminando hasta el río.' }, ko: { fx: { ani: -3 }, r: 'Te agradece el pañuelo. El verso, no.' } } },
      { t: 'Dejarle en paz', fx: { ani: -2, tal: 1 }, r: 'Escribís sobre esa persona durante diez años. Nunca supiste su nombre.' },
    ],
  },
  {
    id: 'bar_concurso', w: 6,
    t: 'Esta noche en {bar} hay concurso de primeras frases. El premio: una botella de vino y la gloria del barrio.',
    ops: [
      { t: 'Participar', des: { tipo: 'primera_frase', umbral: 60, ok: { fx: { fam: 6, ani: 8, vic: 2 }, r: 'Ganás. Te tomás la botella con los derrotados. Es lo correcto.' }, ko: { fx: { ani: -4 }, r: 'Gana un estudiante de Psicología. Su frase era sobre su madre. Siempre gana una frase sobre una madre.' } } },
      { t: 'Ser jurado', fx: { con: 5, pre: 2 }, r: 'Ves tanto talento desperdiciado que te da miedo y envidia.' },
    ],
  },
];

// ================= CRISIS (se disparan por stats) =================
const CRISIS = [
  {
    id: 'noche_oscura', cond: s => s.st.ani <= 12, rep: true,
    t: 'Hace semanas que no salís. No contestás el teléfono. La máquina de escribir tiene polvo. Esta noche todo pesa más que nunca: la pieza, el silencio, tu nombre.',
    ops: [
      { t: 'Llamar a alguien', fx: { ani: 18, con: 3 }, r: 'Atiende tu amigo de siempre. No dice nada brillante. Se queda en el teléfono hasta que amanece. Alcanza.' },
      { t: 'Pedir ayuda profesional', fx: { ani: 25, pla: -8, sal: 4 }, r: 'Es largo y no es lindo. Pero un día te das cuenta de que tenés ganas de escribir de nuevo.' },
      { t: 'Escribir hasta que amanezca', des: { tipo: 'servilleta', umbral: 0, ok: { fx: { ani: 12, tal: 3 }, paginas: 10, r: 'No es un buen poema. No importa. Es la prueba de que seguís acá.' }, ko: { fx: { ani: 8 }, r: 'Seguís acá.' } } },
      { t: 'Terminar con todo', sig: 'confirmar_final' },
    ],
  },
  {
    id: 'confirmar_final', cond: () => false, rep: true,
    t: 'Te quedás un rato largo en la oscuridad. Afuera pasa un colectivo vacío. En la mesa hay una hoja empezada. Es una decisión que no tiene vuelta atrás.',
    ops: [
      { t: 'No. Hoy no.', fx: { ani: 15 }, r: 'Prendés la luz. Ponés la pava. Mañana llamás a alguien. Hoy, la pava.' },
      { t: 'Sí', fin: 'suicidio' },
    ],
  },
  {
    id: 'alcohol_fondo', cond: s => s.st.vic >= 75, rep: true,
    t: 'Te despertás en la guardia del Hospital Fernández. No sabés cómo llegaste. El médico de guardia te dice que si seguís así, no llegás a fin de año.',
    ops: [
      { t: 'Internarte en una clínica', fx: { vic: -35, sal: 15, ani: -6, pla: -12 }, r: 'Tres meses de sopa, reuniones y sinceridad. Salís distinto. Escribís distinto.' },
      { t: 'Ir a Alcohólicos Anónimos', fx: { vic: -20, sal: 8, con: 4 }, r: '“Hola, soy {seud} y soy alcohólico.” La gente aplaude. Hay más historias ahí que en cualquier bar.' },
      { t: 'Seguir: Poe, Bukowski, Dylan Thomas…', fx: { vic: 8, sal: -12, tal: 2 }, r: 'Te comparás con los grandes. Los grandes murieron jóvenes. Pensalo.' },
    ],
  },
  {
    id: 'quiebra', cond: s => s.st.pla <= 3, rep: true,
    t: 'Te desalojan. Tus libros y tu máquina de escribir están en la vereda. Llueve.',
    ops: [
      { t: 'Ir a dormir a lo de un amigo', fx: { pla: 8, con: -4, ani: -4 }, r: 'Dormís en un sillón tres meses. Tu amigo empieza a escribir un cuento sobre un escritor en un sillón.' },
      { t: 'Vender tu biblioteca', fx: { pla: 15, tal: -3, ani: -8 }, r: 'Vendés tu primera edición de Ficciones en Parque Rivadavia. Una parte de vos se queda en ese puesto.' },
      { t: 'Aceptar cualquier trabajo', fx: { pla: 18, ani: -6, tal: -2 }, r: 'Trabajás en un call center vendiendo planes de celular. Tus compañeros son tres poetas, un actor y un filósofo.' },
    ],
  },
];

// ================= HISTORIA ARGENTINA =================
const HISTORIA = [
  {
    id: 'h1924', anio: 1924,
    t: 'Florida contra Boedo: la vanguardia estética contra la literatura social. Te piden que elijas bando.',
    ops: [
      { t: 'Florida: el arte por el arte', fx: { pre: 5, con: 4 }, flag: 'florida', r: 'Sale tu nombre en la revista Martín Fierro. Te invitan a tomar el té.' },
      { t: 'Boedo: el arte para el pueblo', fx: { con: 5, fam: 4 }, flag: 'boedo', r: 'Te publica Claridad. Tus poemas se leen en los conventillos.' },
      { t: 'Ninguno: los dos son lo mismo', fx: { pre: 2, con: -4 }, r: 'Te dejan de invitar de los dos lados. Escribís en paz.' },
    ],
  },
  {
    id: 'h1930', anio: 1930,
    t: 'Golpe de Estado. Uriburu toma la Casa Rosada. En los diarios ya no se puede escribir lo mismo.',
    ops: [
      { t: 'Escribir en clave', fx: { tal: 3, pre: 3 }, r: 'Aprendés el arte de decir sin decir. Te va a servir. Lamentablemente.' },
      { t: 'Firmar una protesta', fx: { con: 4, fam: 3, ani: -3 }, r: 'Te toman los datos. Por las dudas.' },
    ],
  },
  {
    id: 'h1955', anio: 1955,
    t: 'Cae Perón. La ciudad se divide entre los que festejan y los que lloran. Los escritores también.',
    ops: [
      { t: 'Festejar en la calle', fx: { con: 3, fam: 2 }, r: 'Sur te invita a colaborar. En los barrios te miran raro.' },
      { t: 'Escribir sobre los que lloran', fx: { tal: 3, pre: 2 }, paginas: 20, r: 'Escribís un cuento sobre un cabecita negra. Va a ser importante dentro de treinta años.' },
      { t: 'Quedarte en tu casa leyendo', fx: { ani: -2 }, r: 'La historia pasa por la ventana. Vos estás con Proust.' },
    ],
  },
  {
    id: 'h1966', anio: 1966,
    t: 'Onganía. La Noche de los Bastones Largos. Echan a los profesores de la universidad, censuran revistas, prohíben libros.',
    ops: [
      { t: 'Seguir publicando en revistas chicas', fx: { pre: 5, con: 4, ani: -2 }, r: 'El under florece. La censura, sin querer, crea lectores.' },
      { t: 'Irte a Europa', fx: { con: 6, pla: -8, ani: -4 }, flag: 'exilio', r: 'Escribís sobre Buenos Aires desde un café de Barcelona. La extrañás mejor de lejos.' },
    ],
  },
  {
    id: 'h1976', anio: 1976,
    t: 'Golpe militar. Empiezan a desaparecer personas. Hay listas negras de escritores. Un amigo te dice: “Tu nombre está en una”.',
    ops: [
      { t: 'Exiliarte en México', fx: { con: 6, ani: -10, pla: -10, tal: 3 }, flag: 'exilio', r: 'Te vas con una valija. Tu literatura se vuelve nostalgia y rabia. Escribís como nunca y estás peor que nunca.' },
      { t: 'Quedarte y callar', fx: { ani: -14, pre: -2 }, r: 'Escribís para el cajón. El silencio te va a pesar el resto de tu vida.' },
      { t: 'Quedarte y escribir en la clandestinidad', fx: { pre: 10, ani: -6 }, p: s => s.flags.politico ? 0.45 : 0.75, ok: { fx: { con: 6 }, r: 'Tus textos circulan en fotocopias. Sobrevivís. Muchos amigos, no.' }, ko: { fin: 'desaparecido' } },
    ],
  },
  {
    id: 'h1982', anio: 1982,
    t: 'Guerra de Malvinas. Los diarios dicen “estamos ganando”. Te piden un poema patriótico para una antología oficial.',
    ops: [
      { t: 'Escribirlo', fx: { fam: 4, pre: -10, pla: 5 }, r: 'Dentro de un año te va a dar vergüenza. Dentro de cuarenta, también.' },
      { t: 'Negarte', fx: { pre: 5, con: -2 }, r: 'Escribís otro poema, sobre chicos de dieciocho años en el frío. No lo publica nadie. Todavía.' },
    ],
  },
  {
    id: 'h1983', anio: 1983,
    t: 'Vuelve la democracia. Los exiliados regresan, se reabren las editoriales, las calles están llenas.',
    ops: [
      { t: 'Celebrar en la Plaza', fx: { ani: 15, con: 6 }, r: 'Llorás abrazado a desconocidos. Es el día más feliz de tu vida pública.' },
      { t: 'Escribir sobre los que no volvieron', fx: { tal: 4, pre: 6, ani: -4 }, paginas: 30, r: 'Es tu libro más necesario.' },
    ],
    post: s => { if (s.flags.exilio) { s.flags.exilio = false; s.log.push(`${Math.floor(s.anio)}: volvió del exilio.`); } },
  },
  {
    id: 'h1989', anio: 1989,
    t: 'Hiperinflación. Los precios cambian de mañana a la tarde. Tu adelanto editorial ahora alcanza para dos medialunas.',
    ops: [
      { t: 'Comprar dólares con lo poco que hay', fx: { pla: -4, ani: -4 }, r: 'Los dólares los guardás en un libro de Arlt. Es lo más arltiano que hiciste.' },
      { t: 'Reírte y escribir sobre eso', fx: { tal: 3, ani: 2 }, paginas: 20, r: 'Escribís una novela grotesca sobre un supermercado saqueado. Funciona.' },
    ],
    efecto: s => { s.st.pla = Math.max(0, s.st.pla - 15); },
  },
  {
    id: 'h2001', anio: 2001,
    t: 'Diciembre de 2001. Corralito, cacerolas, cinco presidentes en una semana. Las editoriales grandes se van; aparecen editoriales cartoneras.',
    ops: [
      { t: 'Publicar en una editorial cartonera', fx: { pre: 6, con: 6, pla: -4 }, r: 'Tu libro tiene tapas de cartón pintadas a mano. Es el objeto más lindo que hiciste.' },
      { t: 'Irte a España con pasaporte de tu abuelo', fx: { pla: 6, con: 4, ani: -8 }, flag: 'exilio', r: 'Trabajás de camarero en Madrid. Escribís sobre la Argentina con vista a la Gran Vía.' },
      { t: 'Ir a la Plaza con la cacerola', fx: { ani: 6, fam: 2 }, r: 'Le pegás tanto que la abollás. Tu poema sobre esa noche se viraliza en un foro.' },
    ],
  },
  {
    id: 'h2020', anio: 2020,
    t: 'Pandemia. Cuarentena. Todos tienen tiempo para escribir la novela que siempre quisieron. Vos ya la estabas escribiendo.',
    ops: [
      { t: 'Encerrarte a escribir de verdad', fx: { tal: 4, ani: -6, sal: -2 }, paginas: 60, r: 'Terminás un libro. Lo mismo que otros nueve mil argentinos.' },
      { t: 'Dar talleres por Zoom', fx: { pla: 12, con: 6, ani: -2 }, r: 'Tenés alumnos de catorce países. Uno siempre está muteado.' },
    ],
  },
];

// ================= PREMIOS GRANDES (consagración) =================
const CONSAGRACION = [
  {
    id: 'cervantes', cond: s => s.anio >= 1976 && s.edad >= 55 && s.st.pre >= 70 && s.st.tal >= 65 && s.obra.length >= 3, once: true, w: 50,
    t: 'Suena el teléfono a las siete de la mañana. Es Madrid. Te dieron el Premio Cervantes.',
    ops: [
      { t: 'Ir a Alcalá de Henares a dar el discurso', des: { tipo: 'discurso', umbral: 0, ok: { fx: { pre: 15, fam: 15, ani: 15, pla: 20 }, r: 'El Rey te da la mano. Tu discurso sale en todos los diarios de habla hispana.' }, ko: { fx: { pre: 12, fam: 12, ani: 10, pla: 20 }, r: 'El Rey te da la mano. Tu discurso es olvidable. El premio, no.' } }, run: s => s.premios.push({ n: 'Premio Cervantes', anio: Math.floor(s.anio), niv: 4 }) },
    ],
  },
  {
    id: 'nobel', cond: s => s.edad >= 55 && s.st.pre >= 82 && s.st.tal >= 75 && s.st.fam >= 50 && s.obra.length >= 4, once: true, w: 50,
    t: 'Estocolmo. Un señor sueco, por teléfono, en un inglés impecable, pronuncia mal tu apellido. Acabás de ganar el Premio Nobel de Literatura.',
    ops: [
      { t: 'Viajar a Estocolmo con frac', des: { tipo: 'discurso', umbral: 0, ok: { fx: { pre: 20, fam: 25, ani: 20, pla: 40 }, r: 'Tu discurso se lee en las escuelas. Borges nunca lo ganó. Vos sí. Que conste.' }, ko: { fx: { pre: 18, fam: 25, ani: 15, pla: 40 }, r: 'Tu discurso fue mediocre, pero el Nobel es el Nobel. Borges nunca lo ganó.' } }, run: s => { s.premios.push({ n: 'Premio Nobel de Literatura', anio: Math.floor(s.anio), niv: 5 }); s.flags.nobel = true; } },
      { t: 'Rechazarlo como Sartre', fx: { pre: 25, fam: 25, pla: -2 }, run: s => { s.flags.nobelRechazado = true; }, r: 'Lo rechazás. El mundo entero habla de vos. Más que si lo hubieras aceptado.' },
    ],
  },
];
