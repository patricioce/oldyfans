// ============================================================
// EL COPLERO — eventos sueltos, bares, crisis, historia y consagración
// (las historias con hilo, la vida en el exterior y los finales secretos
//  están en arcos.js)
//
// Formato de un evento:
//  id      identificador único
//  cond    (s) => bool          cuándo puede aparecer
//  w       peso (probabilidad relativa, 10 por defecto)
//  rep     true = puede repetirse
//  ba      true = solo pasa en Buenos Aires
//  anio    para eventos históricos: año en que ocurren
//  ctx     ['bar','editorial','cameo','premio','prensa'] → se sortean según año y lugar
//  t       texto (string o función). Marcas: {nombre} {seud} {anio} {edad} {libro}
//          {ultimoLibro} {bar} {editorial} {cameo} {cameoD} {cameoF} {premio} {prensa}
//          {lugar} y género {masculino|femenino|neutro}
//  ops     opciones (máximo 3): { t, c(s), fx, r, p, ok, ko, des, fin, libro, premio,
//          flag, unflag, paginas, sig, cameo, run, abre, mudar }
//          des: { tipo (o lista de tipos), umbral, ok, ko }
// ============================================================

const tieneLibros = s => s.obra.length > 0;
const pocaPlata = s => s.st.pla < 25;
const joven = s => s.edad < 35;
const viejo = s => s.edad >= 60;
const enBA = s => s.lugar === 'ba';
const antes = (anio, a, b) => s => (s.anio < anio ? a : b);

const EVENTOS = [
  // ================= COMIENZOS =================
  {
    id: 'primer_poema_publicado', cond: s => joven(s) && !tieneLibros(s), ctx: ['prensa'],
    t: 'Te aceptan un texto en {prensa}. Es una columna chiquita, abajo, al lado del aviso de un sastre. Pero es tu nombre impreso.',
    ops: [
      { t: 'Comprar veinte ejemplares y repartirlos en el barrio', fx: { pla: -6, fam: 4, ani: 8 }, r: 'Tu vieja lo enmarca. El carnicero lo usa para envolver milanesas.' },
      { t: 'Hacerte {el|la|le} humilde y no decirle a nadie', fx: { pre: 3, ani: 3 }, r: 'Nadie se entera. Pero vos sí, y alcanza.' },
      { t: 'Escribirle al director para que te publique más', fx: { con: 5 }, p: s => 0.3 + s.st.tal / 200, ok: { fx: { fam: 5, pla: 4 }, r: 'Te ofrecen una columna mensual. Te pagan poco, pero te pagan.' }, ko: { fx: { ani: -6 }, r: 'Te contesta la secretaria: “No insista”.' } },
    ],
  },
  {
    id: 'taller_literario', cond: joven, ba: true,
    t: 'Una amiga te invita a un taller literario en un departamento de Palermo. Hay mate, bizcochitos y doce personas escribiendo sobre sus abuelas.',
    ops: [
      { t: 'Ir y leer algo tuyo', des: { tipo: D_PROSA, umbral: 55, ok: { fx: { con: 6, ani: 8, tal: 3 }, r: 'Silencio. Después alguien dice “uf”. Es el mejor “uf” de tu vida.' }, ko: { fx: { ani: -6, tal: 2 }, r: 'La coordinadora dice “hay algo”. Todos saben lo que significa “hay algo”.' } } },
      { t: 'Ir solo por los bizcochitos', fx: { con: 4, ani: 3 }, r: 'Conocés gente. Una de esas personas va a ser editora en diez años.' },
      { t: 'No ir: los talleres son para mediocres', fx: { pre: 2, con: -4, ani: -2 }, r: 'Te quedás leyendo a Kafka y sintiéndote superior. Es un viernes largo.' },
    ],
  },
  {
    id: 'familia_abogacia', cond: s => s.edad < 30,
    t: 'Tu viejo te sienta en la cocina: “¿Hasta cuándo con los versitos? Tu primo se recibe de abogado en diciembre”.',
    ops: [
      { t: 'Anotarte en Derecho, por las dudas', fx: { pla: 10, tal: -3, ani: -6 }, flag: 'abogado', r: 'Estudiás Derecho Romano de día y escribís de noche. Ahora tenés dos vocaciones frustradas.' },
      { t: 'Irte de tu casa con un bolso y un libro de Rimbaud', fx: { pla: -10, ani: 6, tal: 4, vic: 3 }, r: 'Alquilás una pieza de pensión. La libertad huele a humedad.' },
      { t: 'Leerle algo tuyo en voz alta', des: { tipo: ['servilleta', 'copla', 'carta'], umbral: 60, ok: { fx: { ani: 10, pla: 5 }, r: 'Tu viejo se queda callado. Después te pasa un billete y dice “para papel”.' }, ko: { fx: { ani: -8 }, r: '“Ves”, dice tu viejo. “Abogacía.”' } } },
    ],
  },
  {
    id: 'trabajo_diario', cond: pocaPlata, rep: true, w: 7,
    t: 'No hay un mango. La heladera tiene un limón y una promesa.',
    ops: [
      { t: 'Trabajar de corrector{|a|e} en un diario', fx: { pla: 14, tal: 2, ani: -3 }, r: 'Corregís erratas ajenas toda la noche. Aprendés más de lo que pensabas.' },
      { t: 'Escribir textos publicitarios', des: { tipo: 'slogan', umbral: 50, ok: { fx: { pla: 22, pre: -3 }, r: 'Tu slogan para un jabón queda en la memoria de un país. Tus poemas, no.' }, ko: { fx: { pla: 8, ani: -4 }, r: 'Te pagan la mitad y usan el slogan del sobrino del dueño.' } } },
      { t: 'Pedirle plata prestada a un amigo', fx: { pla: 10, con: -6 }, r: 'Te presta. No te lo vuelve a mencionar nunca. Eso es peor.' },
    ],
  },
  {
    id: 'escribir_de_noche', rep: true, w: 8,
    t: 'Son las tres de la mañana. La pava está fría, el cenicero lleno y la hoja, en blanco.',
    ops: [
      { t: 'Escribir hasta que salga el sol', fx: { sal: -4, ani: 2 }, paginas: 30, r: 'Cuando amanece tenés treinta páginas. Diez sirven.' },
      { t: 'Escribir con whisky', fx: { vic: 6, sal: -3 }, paginas: 40, p: 0.5, ok: { fx: { tal: 3 }, r: 'Escribís como si te persiguieran. Al otro día, milagro: está bueno.' }, ko: { fx: { tal: -2, ani: -4 }, r: 'Al otro día lo leés. Es una lista de insultos a tu ex en endecasílabos.' } },
      { t: 'Aceptar un desafío de la musa', des: { tipo: [...D_PROSA, ...D_POEMA], umbral: 55, ok: { fx: { tal: 4, ani: 6 }, paginas: 25, r: 'Con eso tenés para un año.' }, ko: { fx: { ani: -4 }, paginas: 5, r: 'Lo tachás. Lo volvés a escribir. Lo tachás.' } } },
    ],
  },
  {
    id: 'bloqueo', rep: true, w: 5, cond: s => s.edad > 25,
    t: 'Hace meses que no escribís una línea. Mirás la máquina como a un ex en una fiesta.',
    ops: [
      { t: 'Ir a terapia', fx: { pla: -8, ani: 10 }, r: antes(1960, 'Tu analista freudiano te pregunta por tu madre. Siempre es tu madre.', 'Tu analista lacaniano dice “mmm”. A los seis meses descubrís que el bloqueo era tu padre.') },
      { t: 'Escribir sobre el bloqueo', des: { tipo: ['servilleta', 'lipograma', 'palabras'], umbral: 50, ok: { fx: { tal: 4, ani: 8 }, paginas: 30, r: 'El texto sobre no poder escribir te sale bárbaro. La ironía no se te escapa.' }, ko: { fx: { ani: -6 }, r: 'Ni sobre el bloqueo podés escribir. Eso es un bloqueo de segundo grado.' } } },
      { t: 'Ahogarlo en ginebra', fx: { vic: 8, sal: -4, ani: -2 }, r: 'Funciona tres horas. Después el bloqueo vuelve, con resaca.' },
    ],
  },
  {
    id: 'manuscrito_terminado', rep: true, w: 0, ctx: ['editorial'],
    t: 'Terminaste un {libro}. Está ahí, apilado sobre la mesa, oliendo a tinta y a cigarrillo. ¿Qué hacés con él?',
    opsFn: s => destinosLibro(s),
  },

  // ================= EDITORIALES Y CARRERA =================
  {
    id: 'editor_cena', cond: tieneLibros, ctx: ['editorial', 'bar'], rep: true, w: 5,
    t: 'Un editor de {editorial} te invita a cenar en {bar}. Pide vino caro. Vos pedís agua y rezás.',
    ops: [
      { t: 'Venderle tu próximo libro', des: { tipo: ['contratapa', 'primera_frase', 'telegrama'], umbral: 60, ok: { fx: { pla: 15, con: 8 }, paginas: 30, r: 'Te firma un adelanto sobre una servilleta. Literalmente.' }, ko: { fx: { con: 2, ani: -4 }, r: '“Interesante”, dice, y pide la cuenta. Te toca pagar la mitad del vino.' } } },
      { t: 'Hablar mal de los escritores de la competencia', fx: { con: 5, pre: -3 }, r: 'Le encanta. Los editores viven de chismes como los peces del agua.' },
      { t: 'Emborracharte y decirle que su catálogo es mediocre', fx: { vic: 5, pre: 4 }, p: 0.3, ok: { fx: { fam: 6 }, r: 'Se ríe. “Por fin alguien honesto.” Te publica.' }, ko: { fx: { con: -10 }, r: 'Se va antes del postre. Te deja la cuenta.' } },
    ],
  },
  {
    id: 'reseña_mala', cond: tieneLibros, ctx: ['prensa'], rep: true, w: 6,
    t: '{prensa} publica una reseña de “{ultimoLibro}”. La primera línea dice: “Hay libros que no deberían existir”.',
    ops: [
      { t: 'Responder públicamente', des: { tipo: 'respuesta', umbral: 60, ok: { fx: { fam: 10, pre: 4, ani: 6 }, r: 'Tu réplica se vuelve más famosa que la reseña. Y que tu libro.' }, ko: { fx: { fam: 4, pre: -6, ani: -6 }, r: 'Tu respuesta te deja peor parad{o|a|e}. Ahora hay dos textos que no deberían existir.' } } },
      { t: 'Hacer como que no la leíste', fx: { ani: -8, pre: 2 }, r: 'La leíste catorce veces. Te la sabés de memoria.' },
      { t: 'Esperar al crítico a la salida de la redacción', fx: { fam: 6, pre: -8 }, p: 0.5, ok: { r: 'Le das un empujón. Sale en todos los diarios. Las ventas suben.' }, ko: { fx: { sal: -8 }, r: 'El crítico boxeaba en el club Atlanta. Te deja un ojo negro y una anécdota.' } },
    ],
  },
  {
    id: 'reseña_buena', cond: tieneLibros, ctx: ['prensa'], rep: true, w: 5,
    t: '{prensa} dice que “{ultimoLibro}” es “lo mejor que se publicó en años”.',
    ops: [
      { t: 'Disfrutarlo con humildad', fx: { fam: 8, pre: 6, ani: 10 }, r: 'Te dejás querer. Por una vez.' },
      { t: 'Mandarle la reseña a tu ex', fx: { fam: 8, ani: 4 }, r: 'Tu ex contesta “qué bien”. Dos palabras. Las analizás durante una semana.' },
      { t: 'Aprovechar para pedir más plata a la editorial', fx: { fam: 8, pla: 12, con: -2 }, r: 'Te dan un adelanto mayor para el próximo. Ahora hay que escribirlo.' },
    ],
  },
  {
    id: 'adelanto_comercial', cond: s => tieneLibros(s) && s.st.fam > 30, rep: true, w: 4,
    t: 'Una editorial grande te ofrece un adelanto enorme por una novela “con más trama, más amor, menos experimentos”.',
    ops: [
      { t: 'Aceptar: también hay que comer', fx: { pla: 30, pre: -10, fam: 8, ani: -4 }, flag: 'vendido', paginas: 40, r: 'Escribís un best-seller sobre una herencia en Mar del Plata. Se vende en todos los quioscos.' },
      { t: 'Rechazar con dignidad', fx: { pre: 8, pla: -4, ani: 4 }, r: 'Tu dignidad no paga el alquiler, pero queda muy bien en las entrevistas.' },
      { t: 'Aceptar y escribir algo experimental igual', fx: { pla: 20, pre: 6 }, p: 0.35, ok: { fx: { fam: 10 }, r: 'Sorpresa: se vende igual. Sos un caso de estudio.' }, ko: { fx: { con: -10, ani: -6 }, r: 'La editorial te demanda. El libro sale con una faja que dice “difícil”.' } },
    ],
  },
  {
    id: 'presentacion_libro', cond: tieneLibros, ctx: ['bar', 'cameo'], rep: true, w: 5,
    t: 'Presentás “{ultimoLibro}” en {bar}. Hay catorce sillas. Vinieron nueve personas; tres son tus tías.',
    ops: [
      { t: 'Leer un fragmento con voz grave', des: { tipo: [...D_POEMA, 'continuar'], umbral: 55, ok: { fx: { fam: 6, con: 6, ani: 6 }, r: 'Al final aplauden de verdad. Vendés doce ejemplares. Uno se lo lleva {cameo}.' }, ko: { fx: { ani: -6 }, r: 'Una de tus tías se duerme. Ronca en la parte más triste.' } } },
      { t: 'Repartir vino gratis', fx: { pla: -6, fam: 4, con: 6, vic: 4 }, r: 'La presentación termina a las cuatro de la mañana. Nadie habló del libro. Fue un éxito.' },
      { t: 'Cancelar y deprimirte', fx: { ani: -10, con: -4 }, r: antes(2012, 'Les avisás a las tías por teléfono. Te dicen “ay, querid{o|a|e}, comé algo”.', 'Les mandás un mensaje a las tías. Te contestan con un sticker de un gatito.') },
    ],
  },
  {
    id: 'feria_libro', cond: s => tieneLibros(s) && s.anio >= 1975, ba: true, rep: true, w: 4,
    t: s => s.anio < 2010
      ? 'Te invitan a firmar en la Feria del Libro de Buenos Aires. Te toca al lado de un conductor de televisión que sacó un libro de recetas.'
      : 'Te invitan a firmar en la Feria del Libro de Buenos Aires. Te toca al lado de un influencer de recetas fitness.',
    ops: [
      { t: 'Firmar con dignidad', fx: { fam: 4, ani: -2 }, r: 'Firmás seis libros. Él firma seiscientos.' },
      { t: 'Hacerte amig{o|a|e} de tu vecino de mesa', fx: { fam: 10, pre: -5, con: 5 }, r: s => s.anio < 2010 ? 'Te invita a su programa. Tus ventas se triplican. Tu prestigio se divide por tres.' : 'Te sube a una historia. Tus ventas se triplican. Tu prestigio se divide por tres.' },
      { t: 'Hacer una performance escandalosa', fx: { fam: 8, pre: 3 }, p: 0.5, ok: { r: 'Leés un poema subid{o|a|e} a la mesa. Sale en el noticiero.' }, ko: { fx: { con: -6 }, r: 'Te saca la seguridad de la Rural. Te prohíben volver por tres años.' } },
    ],
  },
  {
    id: 'traduccion', cond: s => tieneLibros(s) && s.st.pre > 35,
    t: 'Te traducen al francés. Una editorial de París quiere que vayas a presentar el libro.',
    ops: [
      { t: 'Ir a París', c: s => s.st.pla >= 10, fx: { pla: -10, fam: 10, pre: 8, con: 8, ani: 8 }, r: 'Te miran como a algo exótico. Lo usás a tu favor. Le Monde te dedica media columna.' },
      { t: 'Ir a París y no volver', c: s => s.lugar !== 'paris', mudar: 'paris', fx: { pre: 6, con: 4 }, r: 'Presentás el libro y te quedás. Total, nadie te espera.' },
      { t: 'No ir: “mi literatura es de acá”', fx: { pre: 4, fam: 2 }, r: 'Queda bien en las entrevistas. En París nadie se entera.' },
    ],
  },
  {
    id: 'agente_literaria', cond: s => s.anio >= 1960 && tieneLibros(s) && s.st.pre > 30,
    t: 'Una agente literaria de Barcelona te escribe. Dice que leyó tu libro “de un tirón, en un tren”. Quiere representarte.',
    ops: [
      { t: 'Firmar con ella', fx: { con: 15, pla: 10, fam: 8 }, flag: 'agente', r: 'Empiezan a llegar contratos en idiomas que no hablás.' },
      { t: 'Mudarte a Barcelona para estar cerca', mudar: 'barcelona', fx: { con: 12, pla: -6 }, flag: 'agente', r: 'Barcelona te recibe con sol y con veinte escritores latinoamericanos haciendo lo mismo.' },
      { t: 'Desconfiar: los agentes son el capitalismo', fx: { pre: 3, con: -3 }, r: 'Ella no insiste. Representa a otro autor. A ese le va muy bien.' },
    ],
  },
  {
    id: 'adaptacion_cine', cond: s => tieneLibros(s) && s.st.fam > 40 && s.anio >= 1940,
    t: 'Un productor quiere llevar “{ultimoLibro}” al cine. Quiere cambiar el final, el protagonista, la época y el título.',
    ops: [
      { t: 'Vender los derechos y no mirar', fx: { pla: 30, fam: 12, pre: -5 }, r: 'La película es horrible y es un éxito. Te paran por la calle para decirte que el libro “no es igual”.' },
      { t: 'Escribir vos el guion', fx: { pla: 15, fam: 8, ani: -6 }, p: 0.5, ok: { fx: { pre: 6 }, r: 'La película va a un festival en Europa. Vos también, y bailás con una estrella de cine.' }, ko: { fx: { ani: -6 }, r: 'Te despiden en la segunda versión. Tu nombre aparece en letra chica.' } },
      { t: 'Decir que no: el libro es sagrado', fx: { pre: 8, pla: -2 }, r: 'Mantenés la integridad. Tu contador te odia.' },
    ],
  },
  {
    id: 'docencia', cond: s => enBA(s) && s.edad > 35 && s.st.pre > 25,
    t: 'Te ofrecen una cátedra de Literatura en la Facultad de Filosofía y Letras.',
    ops: [
      { t: 'Aceptar', fx: { pla: 12, pre: 8, tal: -2, ani: 2 }, flag: 'profesor', r: 'Tenés sueldo fijo, alumnos que te admiran y nunca más tiempo para escribir.' },
      { t: 'Rechazar: la academia mata la literatura', fx: { pre: 2, tal: 2 }, r: 'Seguís pobre y libre.' },
    ],
  },
  {
    id: 'pelea_escritores', cond: s => s.st.fam > 20, ctx: ['bar'], rep: true, w: 4,
    t: 'Se arma una polémica en {bar}. Un grupo de escritores te acusa de ser “funcional al sistema”.',
    ops: [
      { t: 'Escribir un manifiesto', des: { tipo: ['respuesta', 'telegrama', 'acrostico'], umbral: 55, ok: { fx: { pre: 8, fam: 6, con: 4 }, r: 'Tu manifiesto lo firman doce escritores. Ahora liderás algo.' }, ko: { fx: { pre: -4, ani: -4 }, r: 'Tu manifiesto lo firma solamente tu primo.' } } },
      { t: 'Retar al cabecilla a un duelo de coplas', des: { tipo: 'copla', umbral: 55, ok: { fx: { fam: 10, pre: 6, ani: 8 }, r: 'Ganás el duelo. El otro te invita una ginebra en señal de rendición.' }, ko: { fx: { fam: 3, ani: -8 }, r: 'Perdés. Te cantan una copla sobre tu peinado que se vuelve famosa.' } } },
      { t: 'Ignorarlos', fx: { pre: 2, con: -2 }, r: 'Siguen hablando de vos. Eso, en el fondo, es fama.' },
    ],
  },
  {
    id: 'beca_guggenheim', cond: s => s.anio >= 1930 && s.st.pre > 40,
    t: 'Te otorgan la beca Guggenheim. Un año pago para escribir. Nueva York te espera.',
    ops: [
      { t: 'Irte a Nueva York', mudar: 'ny', fx: { pla: 20, con: 8, tal: 4 }, paginas: 60, r: 'Escribís mucho. Llorás en el subte. Te comprás un abrigo.' },
      { t: 'Quedarte y usar la plata para vivir', fx: { pla: 25, ani: 6 }, paginas: 40, r: 'Escribís en tu cocina, que es lo mismo pero con mate.' },
    ],
  },
  {
    id: 'carta_lector', cond: tieneLibros, rep: true, w: 3,
    t: 'Te llega la carta de un lector de un pueblo de Santiago del Estero. Dice que tu libro le salvó la vida.',
    ops: [
      { t: 'Contestarle a mano', des: { tipo: 'carta', umbral: 0, ok: { fx: { ani: 12, tal: 2 }, r: 'Se escriben durante años. Nunca se conocen. Es una de las amistades más importantes de tu vida.' }, ko: { fx: { ani: 8 }, r: 'Le contestás. Él te contesta. Alcanza.' } } },
      { t: 'Guardarla en el cajón de las cosas importantes', fx: { ani: 8 }, r: 'Cada vez que pensás en dejar de escribir, la abrís.' },
    ],
  },
  {
    id: 'plagio', cond: s => tieneLibros(s) && s.st.fam > 30,
    t: 'Un periodista denuncia que un capítulo de “{ultimoLibro}” se parece sospechosamente a un cuento de un autor uruguayo olvidado.',
    ops: [
      { t: 'Admitir la influencia: “toda literatura es plagio”', fx: { pre: 4, fam: 6 }, r: 'Citás a Borges y a Lautréamont. Se arma un debate en los suplementos. Ganás.' },
      { t: 'Negarlo todo', fx: { fam: 8 }, p: 0.5, ok: { r: 'Se olvida en dos semanas. Como el uruguayo.' }, ko: { fx: { pre: -14, ani: -6 }, r: 'Aparece el cuento original. Es idéntico. Tu editorial retira el libro.' } },
      { t: 'Ir a Montevideo a buscar al uruguayo', mudar: 'montevideo', fx: { con: 4 }, r: 'Lo encontrás: tiene 90 años y te abraza. Te quedás a vivir del otro lado del río.' },
    ],
  },
  {
    id: 'hijo', cond: s => s.edad > 26 && s.edad < 48 && !s.flags.hijo,
    t: 'Vas a tener un hijo. La noticia te encuentra con cuarenta pesos y una novela a medias.',
    ops: [
      { t: 'Abrazar la crianza', fx: { ani: 12, pla: -10, tal: -2 }, flag: 'hijo', r: 'Escribís menos y mejor. Tus mejores poemas son canciones de cuna.' },
      { t: 'Seguir como si nada', fx: { ani: -6, tal: 2, con: -4 }, flag: 'hijo', r: 'Tu hijo va a escribir un libro sobre vos. No va a ser elogioso.' },
    ],
  },
  {
    id: 'amor', cond: s => !s.flags.pareja, ctx: ['bar'],
    t: 'En {bar} conocés a alguien que leyó un texto tuyo en una revista que nadie lee. Te lo recita de memoria.',
    ops: [
      { t: 'Enamorarte perdidamente', fx: { ani: 15, tal: 3 }, flag: 'pareja', r: 'Escribís como nunca. El amor es el mejor estimulante y el peor corrector.' },
      { t: 'Escribirle esa misma noche', des: { tipo: ['carta', 'servilleta', 'acrostico'], umbral: 50, ok: { fx: { ani: 15 }, flag: 'pareja', r: 'Se queda con el papel. Lo va a tener enmarcado cuarenta años.' }, ko: { fx: { ani: -4 }, r: 'Lo lee, sonríe con lástima y se va con un actor.' } } },
      { t: 'No: la literatura exige soledad', fx: { tal: 2, ani: -6 }, r: 'Te vas a tu casa a leer a Cioran. Cioran no ayuda.' },
    ],
  },
  {
    id: 'ruptura', cond: s => s.flags.pareja && s.edad > 28,
    t: 'Tu pareja se va. Te deja una nota: “No puedo competir con tus personajes”.',
    ops: [
      { t: 'Escribir el libro de la ruptura', fx: { ani: -10, tal: 5 }, paginas: 50, r: 'El dolor se vuelve libro. El libro se vuelve lo mejor que escribiste. Es injusto.' },
      { t: 'Ir a buscarla al puerto como en las películas', fx: { ani: -6 }, p: 0.3, ok: { fx: { ani: 20 }, flag: 'pareja', r: 'Funciona. Se queda. Prometen no hablar nunca más de tus personajes.' }, ko: { fx: { ani: -6 }, r: 'Llegás tarde. El barco ya salió. Te quedás mirando el río como en una película de Favio.' } },
      { t: 'Ahogar la pena en el bar', fx: { vic: 10, ani: -8, sal: -4 }, r: 'Tres semanas de ginebra. El mozo ya te trae la copa sin que pidas.' },
    ],
    post: s => { s.flags.pareja = false; },
  },
  {
    id: 'herencia', w: 3, ba: true,
    t: 'Se muere un tío lejano que no conocías y te deja una casa en el Tigre.',
    ops: [
      { t: 'Mudarte y escribir frente al río', fx: { ani: 10, sal: 6, con: -6, tal: 3 }, paginas: 40, r: 'El río te enseña paciencia. Los mosquitos, humildad.' },
      { t: 'Venderla y vivir de eso', fx: { pla: 35, ani: 4 }, r: 'Tenés plata por primera vez. Te dura sorprendentemente poco.' },
    ],
  },
  {
    id: 'pasion_politica', cond: s => s.arq === 'militante' || s.st.con > 40,
    t: 'Te invitan a sumarte a una revista política. Quieren textos que sirvan para algo.',
    ops: [
      { t: 'Sumarte con todo', fx: { con: 10, pre: 4, fam: 5, tal: -2 }, flag: 'politico', r: 'Tus versos se cantan en las marchas. Los críticos dicen que sos panfletari{o|a|e}. Los compañeros, que sos poeta.' },
      { t: 'Colaborar con seudónimo', fx: { con: 5, pre: 2 }, r: 'Prudencia. Nadie sabe que sos vos. Bueno, todos saben.' },
      { t: 'Negarte: el arte no tiene bando', fx: { pre: 3, con: -6 }, r: 'Te acusan de tibi{o|a|e}. Te acusan de “esteta”, que es peor.' },
    ],
  },
  {
    id: 'radio', cond: s => s.anio >= 1925 && s.st.fam > 25,
    t: 'Te invitan a un programa de radio de medianoche a hablar de literatura.',
    ops: [
      { t: 'Ir y ser brillante', fx: { fam: 8, con: 4 }, p: s => 0.4 + s.st.tal / 200, ok: { r: 'Una oyente llama al aire para leerte un poema tuyo. Se te quiebra la voz en vivo.' }, ko: { fx: { fam: -2, ani: -4 }, r: 'Te ponés nervios{o|a|e} y decís que Cervantes era portugués. Nadie lo olvida.' } },
      { t: 'Ir borrach{o|a|e}', fx: { fam: 12, pre: -6, vic: 4 }, r: 'Insultás a tres ministros y a un arquero de Boca. Se vuelve una grabación mítica.' },
    ],
  },
  {
    id: 'tele', cond: s => s.anio >= 1960 && s.st.fam > 35,
    t: 'Te llaman de un programa de televisión en vivo. Quieren alguien “polémico” para la mesa.',
    ops: [
      { t: 'Ir a pelear', fx: { fam: 15, pre: -6, ani: 4 }, r: 'Te peleás con un astrólogo. El clip se repite durante décadas.' },
      { t: 'Ir y hablar de libros', fx: { fam: 5, pre: 4 }, r: 'Bajo rating. Pero una nena de diez años te ve y decide ser escritora.' },
      { t: 'No ir: la tele es el fin de la cultura', fx: { pre: 5 }, r: 'Te ofrecen de nuevo. Y de nuevo. Y un día ya no.' },
    ],
  },
  {
    id: 'blog', cond: s => s.anio >= 2003 && s.anio < 2012,
    t: 'Todos tus amigos tienen un blog. Dicen que la literatura ahora está ahí.',
    ops: [
      { t: 'Abrir un blog de poesía', fx: { fam: 8, con: 6 }, paginas: 20, r: 'Tenés 400 lectores fieles y un comentarista anónimo que te odia. Es lo más parecido a una carrera.' },
      { t: 'Seguir en papel', fx: { pre: 4 }, r: 'Tu editor te dice que sos un dinosaurio. Lo tomás como un elogio.' },
    ],
  },
  {
    id: 'redes', cond: s => s.anio >= 2012,
    t: 'Tu editorial te pide que “tengas presencia en redes”. Quieren que hagas videos.',
    ops: [
      { t: 'Hacer videos recitando con música de fondo', fx: { fam: 14, pre: -5, ani: -2 }, r: 'Un video tuyo llega al millón de vistas. Lo comentan con emojis de fuego.' },
      { t: 'Escribir hilos incendiarios', des: { tipo: ['respuesta', 'telegrama'], umbral: 55, ok: { fx: { fam: 10, con: 4 }, r: 'Tu hilo lo comparten veinte mil personas. Tres te amenazan. Es el éxito moderno.' }, ko: { fx: { fam: 4, ani: -8 }, r: 'Te cancelan un martes y te olvidan el jueves.' } } },
      { t: 'Negarte: “Rimbaud no tenía Instagram”', fx: { pre: 4, fam: -2 }, r: 'Rimbaud tampoco tenía editor. Tu editor suspira.' },
    ],
  },
  {
    id: 'ia', cond: s => s.anio >= 2023,
    t: 'Una inteligencia artificial escribe un poemario “al estilo de {seud}”. Es bastante bueno. Demasiado.',
    ops: [
      { t: 'Demandar a la empresa', fx: { fam: 10, pla: -8, ani: -4 }, r: 'El juicio dura años. Mientras tanto, la IA saca un segundo tomo.' },
      { t: 'Usarla para escribir más rápido', fx: { pre: -8, pla: 8 }, paginas: 60, r: 'Terminás un libro en dos semanas. Al releerlo no sabés qué escribiste vos.' },
      { t: 'Escribir algo que ninguna máquina podría', des: { tipo: ['lipograma', 'acrostico', 'soneto', 'lunfardo'], umbral: 65, ok: { fx: { pre: 10, tal: 5, ani: 8 }, r: 'Circula como prueba de que la literatura humana vive.' }, ko: { fx: { ani: -8 }, r: 'Alguien le pide a la IA algo mejor. Lo consigue en 0,3 segundos.' } } },
    ],
  },
  {
    id: 'enfermedad', cond: s => s.st.sal < 40, rep: true, w: 9,
    t: 'El médico te mira las placas y se saca los anteojos. Mala señal: se los sacan para dar malas noticias.',
    ops: [
      { t: 'Hacerle caso: dieta, reposo, nada de alcohol', fx: { sal: 15, vic: -10, ani: -6, pla: -6 }, r: 'Vivís como un monje. Escribís como un monje. Bastante aburrido, pero con vida.' },
      { t: 'Ignorarlo y seguir', fx: { sal: -6, ani: 2 }, r: '“Los médicos no entienden nada de literatura”, decís. Tu hígado tampoco.' },
      { t: 'Escribir sobre la enfermedad', fx: { sal: 3, tal: 4, pre: 3 }, paginas: 30, r: 'Escribís un diario del hospital. Es tu libro más leído.' },
    ],
  },
  {
    id: 'viejo_gloria', cond: s => viejo(s) && s.st.pre > 50,
    t: 'Unos jóvenes poetas te piden una entrevista para su fanzine. Te tratan de “maestr{o|a|e}”.',
    ops: [
      { t: 'Darles consejos generosos', fx: { ani: 10, con: 6, pre: 3 }, r: 'Uno de ellos va a ser enorme. Siempre va a decir que todo empezó con vos.' },
      { t: 'Decirles que la literatura está muerta', fx: { pre: 4, fam: 4 }, r: 'Titulan: “{El|La|Le} últim{o|a|e} maldit{o|a|e}”. Te encanta.' },
    ],
  },
  {
    id: 'memorias', cond: s => viejo(s) && tieneLibros(s),
    t: 'Una editorial te pide tus memorias. Quieren chismes, nombres, peleas.',
    ops: [
      { t: 'Contar todo', fx: { fam: 12, con: -12, pla: 15 }, paginas: 80, r: 'Media literatura argentina deja de hablarte. La otra media te manda flores.' },
      { t: 'Escribir memorias falsas, más lindas', fx: { pre: 6, fam: 6 }, paginas: 80, r: 'Inventás todo. Es tu mejor ficción.' },
      { t: 'Negarte: “la vida de un escritor es su obra”', fx: { pre: 4 }, r: 'Una biógrafa no autorizada hace el trabajo. Mal.' },
    ],
  },
  {
    id: 'tarot', cond: s => s.arq === 'mistico', rep: true, w: 4,
    t: 'Tu tía te tira el tarot. Sale el Ermitaño, la Luna y el Ocho de Copas.',
    ops: [
      { t: 'Encerrarte un año a escribir', fx: { con: -6, tal: 4 }, paginas: 50, r: 'Las cartas no mienten: escribís más que nunca.' },
      { t: 'Escribir un poema con las cartas', des: { tipo: ['haiku', 'acrostico'], umbral: 50, ok: { fx: { tal: 4, ani: 6 }, r: 'La tía lo pega en la heladera.' }, ko: { fx: { ani: -2 }, r: 'La tía dice que tus sílabas tienen mala energía.' } } },
      { t: 'Hacerle caso a la Luna: irte lejos', mudar: 'lisergico', r: 'La Luna dice viaje. Vos obedecés.' },
    ],
  },
  {
    id: 'cita_academica', cond: s => s.arq === 'academico', rep: true, w: 3,
    t: 'Un congreso en Salamanca te invita a dar una ponencia sobre “la elipsis en la poesía del Siglo de Oro”.',
    ops: [
      { t: 'Ir y deslumbrar', des: { tipo: 'soneto', umbral: 50, ok: { fx: { pre: 10, con: 6 }, r: 'Cerrás con un soneto propio. Los catedráticos se ponen de pie.' }, ko: { fx: { pre: 3 }, r: 'Tu ponencia dura dos horas. Se duermen tres catedráticos.' } } },
      { t: 'Quedarte y escribir ficción', fx: { tal: 3 }, paginas: 30, r: 'Escribís una novela sobre un congreso en Salamanca. Es mejor que el congreso.' },
    ],
  },
  {
    id: 'bestseller_tentacion', cond: s => s.arq === 'bestseller', rep: true, w: 4,
    t: 'Te llega una idea genial: una novela sobre un tango perdido de Gardel, un templario y un psicoanalista.',
    ops: [
      { t: 'Escribirla ya', fx: { fam: 6, pla: 10, pre: -4 }, paginas: 70, r: 'La escribís en un mes. Ya hay lista de espera.' },
      { t: 'Escribirla, pero bien', fx: { tal: 3, pre: 2 }, paginas: 40, r: 'Te sale una novela rara, triste y sin templarios. Tu agente llora.' },
    ],
  },
  {
    id: 'maldito_poema', cond: s => s.arq === 'maldito' || s.st.vic > 55, rep: true, w: 4,
    t: 'Te despertás en un banco de una plaza. No te acordás de la noche, pero tenés un poema escrito en el brazo.',
    ops: [
      { t: 'Pasarlo en limpio', des: { tipo: ['servilleta', 'verso'], umbral: 50, ok: { fx: { tal: 5, pre: 4 }, paginas: 15, r: 'Es el mejor poema de tu vida. No sabés si lo escribiste vos.' }, ko: { fx: { ani: -4 }, r: 'Pasado en limpio es una lista del supermercado con rima.' } } },
      { t: 'Ir a bañarte y olvidarlo', fx: { sal: 3, ani: -3 }, r: 'El poema se va por el desagüe. Como tantos otros.' },
    ],
  },
  {
    id: 'exposicion_cameo', ctx: ['cameo'], rep: true, w: 7,
    t: 'En una inauguración de una muestra, alguien te presenta a {cameo}, que {cameoD}.',
    ops: [
      { t: 'Hablarle de su obra', fx: { con: 6, ani: 4 }, cameo: true, r: '{cameoF}' },
      { t: 'Hablarle de la tuya', fx: { con: 2 }, cameo: true, p: s => 0.25 + s.st.tal / 250, ok: { fx: { pre: 8, fam: 4 }, r: 'Te escucha. Te pide tu libro. Una semana después te menciona en una entrevista.' }, ko: { fx: { ani: -4 }, r: 'Asiente con amabilidad infinita y mira la puerta.' } },
      { t: 'Robarle la copa de vino y huir', fx: { vic: 2, fam: 2 }, cameo: true, r: 'Es una anécdota que vas a contar mal durante cincuenta años.' },
    ],
  },
  {
    id: 'premio_jurado', cond: s => s.st.pre > 45, ctx: ['premio'],
    t: 'Te invitan a ser jurado del {premio}. Entre los finalistas hay un libro de tu peor enemigo.',
    ops: [
      { t: 'Votar con justicia', fx: { pre: 6, ani: -2 }, r: 'Gana tu enemigo. Te agradece en el discurso. Te dan ganas de morir con elegancia.' },
      { t: 'Votar en contra por resentimiento', fx: { ani: 4 }, p: 0.6, ok: { r: 'Pierde. Nadie se entera. Vos sí. Dormís mal un tiempo.' }, ko: { fx: { pre: -12 }, r: 'Se filtran las actas. Escándalo. Te bajan de todos los jurados.' } },
    ],
  },
  {
    id: 'premio_menor', cond: tieneLibros, ctx: ['premio'], rep: true, w: 4,
    t: 'Hay convocatoria al {premio}. Bases: obra inédita, seudónimo, sobre cerrado.',
    ops: [
      { t: 'Presentarte', premio: true },
      { t: 'Presentarte con el seudónimo de un rival', fx: { ani: 3 }, p: 0.3, ok: { fx: { fam: 6, pre: -2 }, r: 'Gana tu libro… con el nombre de tu rival. La gloria es suya. La risa, tuya.' }, ko: { r: 'No gana nadie que conozcas. La broma queda entre vos y el sobre.' } },
      { t: 'No presentarte: los premios están arreglados', fx: { pre: 1 }, r: 'Lo gana alguien de tu taller. Estaba arreglado, claramente.' },
    ],
  },
  {
    id: 'colectivo', rep: true, w: 3, ba: true,
    t: s => `En el ${s.anio < 1930 ? 'tranvía' : 'colectivo'}, una persona lee un libro. Ves la tapa: es tuyo. Bueno, no: es de otro autor, con un título muy parecido.`,
    ops: [
      { t: 'Robarle la idea al título', fx: { fam: 1 }, r: 'Tu próximo libro se llama casi igual. Ahora el confundido es él.' },
      { t: 'Escribir sobre la escena', des: { tipo: ['haiku', 'palabras', 'telegrama'], umbral: 50, ok: { fx: { tal: 4, ani: 5 }, r: 'Una escena de viaje, perfecta.' }, ko: { fx: { ani: -2 }, r: 'Te pasaste de parada mientras contabas sílabas.' } } },
    ],
  },
  {
    id: 'muerte_amigo', cond: s => s.edad > 40,
    t: 'Muere tu mejor amigo, el poeta con el que empezaste. Te piden unas palabras en el velorio.',
    ops: [
      { t: 'Hablar', des: { tipo: 'discurso', umbral: 50, ok: { fx: { ani: -4, pre: 4, con: 6 }, r: 'Nadie llora en voz alta. Todos lloran. Hiciste lo que había que hacer.' }, ko: { fx: { ani: -10 }, r: 'Se te traba la voz. Leés un poema de él. Era mejor que vos. Siempre lo supiste.' } } },
      { t: 'No poder hablar e irte al bar', fx: { ani: -12, vic: 8 }, r: 'Brindás a solas. Después, con el mozo. Después, con nadie.' },
    ],
  },
  {
    id: 'rimbaud', cond: s => s.edad < 38 && (s.st.tal >= 65 || s.st.fam >= 25), w: 3,
    t: 'Un comerciante francés te ofrece irte a Etiopía a vender café, marfil y armas. Rimbaud lo hizo a los veinte. Dejó la poesía para siempre.',
    ops: [
      { t: 'Irte y no escribir nunca más', fin: 'rimbaud' },
      { t: 'Quedarte: todavía tenés cosas que decir', fx: { ani: -2, tal: 2 }, r: 'Te quedás. Esa noche escribís como para justificar la decisión.' },
    ],
  },
  {
    id: 'biblioteca_babel', cond: s => enBA(s) && s.cameos.includes('Jorge Luis Borges') && (s.flags.manuscritoPerdido || s.flags.quemado) && s.anio <= 1990, w: 30,
    t: 'Una tarde entrás a la Biblioteca Nacional, en la calle México. Un hombre ciego, de bastón, te reconoce por la voz: “Usted perdió un libro. Yo sé dónde está”.',
    ops: [
      { t: 'Seguirlo por los pasillos', fin: 'borges' },
      { t: 'Decir que no, gracias, y salir a la calle', fx: { ani: -4, tal: 4 }, r: 'Afuera hay sol. Nunca vas a saber qué había detrás de esa puerta.' },
    ],
  },
  {
    id: 'eco_difunto', cond: s => !!difuntoPara(s), w: 12,
    t: s => {
      const d = difuntoPara(s);
      if (d.vive) return `En una mesa del fondo hay una persona de ${d.edadAhora} años que escribe a mano. Te dicen que es ${d.seud}, autor de “${d.libro || 'nada publicado'}”. Te mira como si ya te conociera.`;
      return `En una librería de viejo encontrás “${d.libro}”, de ${d.seud} (${d.anioNac}–${d.anioMuerte}). Alguien subrayó una frase: “${d.frase || 'nada'}”.`;
    },
    ops: [
      { t: 'Leerlo entero esa misma noche', fx: { tal: 4, ani: 4 }, paginas: 15, r: s => `Es raro: sentís que ${difuntoPara(s)?.seud} escribió pensando en vos. Algo de eso se te pega.` },
      { t: 'Robarle una frase para tu próximo libro', fx: { pre: -2, tal: 2 }, paginas: 20, r: 'Nadie lo va a notar. Casi nadie.' },
      { t: 'Escribirle una dedicatoria en el próximo libro', des: { tipo: 'dedicatoria', umbral: 0, ok: { fx: { ani: 6, pre: 2 }, r: 'Una vida le deja algo a la siguiente. Así funciona la literatura.' }, ko: { fx: { ani: 4 }, r: 'Una vida le deja algo a la siguiente.' } } },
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
      { t: 'Pedirle que lea algo tuyo', cameo: true, des: { tipo: D_POEMA, umbral: 60, ok: { fx: { pre: 10, con: 8, ani: 10 }, r: 'Lee. Levanta la vista. “Seguí”, dice. Una palabra. La vas a repetir el resto de tu vida.' }, ko: { fx: { ani: -8 }, r: 'Lee. Te devuelve el papel y dice: “Hay que leer más”.' } } },
      { t: 'Mirarle de lejos y escribir sobre eso', cameo: true, fx: { tal: 3 }, paginas: 15, r: 'Escribís un cuento sobre una persona famosa en un bar. Es bueno. Es un poco cobarde.' },
    ],
  },
  {
    id: 'bar_payada', w: 8,
    t: 'En {bar}, a la madrugada, un viejo con guitarra te desafía: “A ver, coplero, si es tan guapo”.',
    ops: [
      { t: 'Aceptar el desafío', des: { tipo: 'copla', umbral: 55, ok: { fx: { fam: 8, ani: 10, con: 6 }, r: 'El bar estalla. El viejo te da la mano: “Usted es de los nuestros”.' }, ko: { fx: { ani: -6, fam: 2 }, r: 'El viejo te contesta con una copla sobre tu madre. Perdés por knockout.' } } },
      { t: 'Retirarte con dignidad', fx: { ani: -2 }, r: '“Otro día”, decís. El viejo ya no va a estar otro día.' },
    ],
  },
  {
    id: 'bar_ginebra', w: 9,
    t: 'En {bar} te invitan a una ronda. Después otra. Después alguien saca una botella de algo verde.',
    ops: [
      { t: 'Seguir hasta el final', fx: { vic: 10, sal: -6, ani: 4, con: 5 }, p: 0.5, ok: { fx: { tal: 3 }, r: 'Esa noche entendés algo fundamental sobre la condición humana. A la mañana no te acordás qué.' }, ko: { fx: { ani: -6, pla: -6 }, r: 'Te despertás en otro barrio sin billetera, sin zapatos y con un tatuaje de un ancla.' } },
      { t: 'Pedir un café y escuchar', fx: { tal: 2, con: 3 }, paginas: 10, r: 'Los borrachos dicen cosas que ningún sobrio se anima. Anotás todo.' },
      { t: 'Irte temprano', fx: { sal: 3 }, r: 'Llegás a tu casa a las once. Te sentís viej{o|a|e}. Y descansad{o|a|e}.' },
    ],
  },
  {
    id: 'bar_servilleta', w: 10,
    t: 'Una noche de lluvia en {bar}. El mozo te deja una servilleta limpia sin que le pidas nada. Entiende.',
    ops: [
      { t: 'Escribir un poema', des: { tipo: D_POEMA, umbral: 50, ok: { fx: { tal: 4, ani: 6 }, paginas: 15, r: 'El mozo lo lee al limpiar la mesa. Lo guarda en el delantal.' }, ko: { fx: { ani: -2 }, paginas: 5, r: 'La servilleta termina limpiando café. Quizás era su destino.' } } },
      { t: 'Escribir la primera frase de algo nuevo', des: { tipo: D_PROSA, umbral: 55, ok: { fx: { tal: 5 }, paginas: 20, r: 'Encaja. Como una llave en una cerradura vieja.' }, ko: { fx: { ani: -3 }, r: 'No encaja. La frase sigue persiguiéndote.' } } },
    ],
  },
  {
    id: 'bar_editor', w: 6, ctx: ['editorial'],
    t: 'En la barra de {bar}, un hombre de traje dice que trabaja en {editorial}. Puede ser verdad. Puede ser un vendedor de seguros.',
    ops: [
      { t: 'Contarle tu proyecto', des: { tipo: ['contratapa', 'telegrama'], umbral: 55, ok: { fx: { con: 10, pla: 5 }, r: 'Era verdad. Te da su tarjeta. “Mandámelo el lunes”.' }, ko: { fx: { con: 2 }, r: 'Era vendedor de seguros. Ahora tenés un seguro de vida.' } } },
      { t: 'Invitarle una copa y escuchar', fx: { pla: -3, con: 6, vic: 2 }, r: 'Te cuenta todos los secretos de la industria. Ninguno es lindo.' },
    ],
  },
  {
    id: 'bar_pelea', w: 6, cond: s => s.anio >= 1925,
    t: 'Dos mesas de {bar} se pelean por Borges: ¿genio o reaccionario? Te piden que desempates.',
    ops: [
      { t: '“Genio”', fx: { pre: 3, con: -2 }, r: 'Los de la otra mesa te tiran un sifón. Literalmente.' },
      { t: '“Reaccionario”', fx: { con: 3, pre: -2 }, r: 'Los de la otra mesa te recitan “El Sur” entero como castigo.' },
      { t: '“Ambas cosas, como todo gran escritor”', fx: { pre: 5, con: 4 }, r: 'Silencio. Después, aplausos. Te ganaste una copa de cada mesa.' },
    ],
  },
  {
    id: 'bar_deuda', w: 6, cond: pocaPlata,
    t: 'El dueño de {bar} te muestra la libreta: debés tres meses de cafés, medialunas y grappas.',
    ops: [
      { t: 'Pagarle con un texto dedicado', des: { tipo: ['dedicatoria', 'acrostico', 'copla'], umbral: 45, ok: { fx: { pla: 6, ani: 6 }, r: 'Lo cuelga detrás de la caja. Deuda saldada. Te sentís Gardel.' }, ko: { fx: { con: -4 }, r: '“Con poemas no se paga la luz”, dice. Te prohíbe la grappa.' } } },
      { t: 'Lavar copas una semana', fx: { pla: 4, ani: -2, tal: 2 }, paginas: 5, r: 'Desde atrás de la barra el bar es otro bar. Escuchás todo.' },
      { t: 'No volver nunca más', fx: { con: -4 }, r: 'Perdés tu bar. Es como perder un país.' },
    ],
  },
  {
    id: 'bar_amor', w: 5, cond: s => !s.flags.pareja && s.anio >= 1956,
    t: 'En {bar}, alguien en la mesa de al lado lee a Pizarnik y llora. Te mira. La mirás.',
    ops: [
      { t: 'Ofrecerle un pañuelo y un verso', des: { tipo: ['verso', 'haiku', 'carta'], umbral: 50, ok: { fx: { ani: 15 }, flag: 'pareja', r: 'Sonríe entre lágrimas. Se van caminando hasta el río.' }, ko: { fx: { ani: -3 }, r: 'Te agradece el pañuelo. El verso, no.' } } },
      { t: 'Dejarle en paz', fx: { ani: -2, tal: 1 }, r: 'Escribís sobre esa persona durante diez años. Nunca supiste su nombre.' },
    ],
  },
  {
    id: 'bar_concurso', w: 6,
    t: 'Esta noche en {bar} hay concurso de escritura relámpago. El premio: una botella de vino y la gloria del barrio.',
    ops: [
      { t: 'Participar', des: { tipo: ['primera_frase', 'lipograma', 'palabras', 'continuar', 'lunfardo', 'telegrama'], umbral: 60, ok: { fx: { fam: 6, ani: 8, vic: 2 }, r: 'Ganás. Te tomás la botella con los derrotados. Es lo correcto.' }, ko: { fx: { ani: -4 }, r: 'Gana un estudiante de Psicología. Su texto era sobre su madre. Siempre gana un texto sobre una madre.' } } },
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
      { t: 'Llamar a alguien y pedir ayuda', fx: { ani: 22, con: 3, pla: -4 }, r: 'Atiende tu amigo de siempre. No dice nada brillante. Se queda en el teléfono hasta que amanece, y al otro día te acompaña a ver a alguien que sabe. Es largo. Pero empieza.' },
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
    t: 'Te despertás en la guardia de un hospital. No sabés cómo llegaste. El médico te dice que si seguís así no llegás a fin de año.',
    ops: [
      { t: 'Internarte en una clínica', fx: { vic: -35, sal: 15, ani: -6, pla: -12 }, r: 'Tres meses de sopa, reuniones y sinceridad. Salís distint{o|a|e}. Escribís distinto.' },
      { t: 'Ir a Alcohólicos Anónimos', fx: { vic: -20, sal: 8, con: 4 }, r: '“Hola, soy {seud} y soy alcohólic{o|a|e}.” La gente aplaude. Hay más historias ahí que en cualquier bar.' },
      { t: 'Seguir: Poe, Bukowski, Dylan Thomas…', fx: { vic: 8, sal: -12, tal: 2 }, r: 'Te comparás con los grandes. Los grandes murieron jóvenes. Pensalo.' },
    ],
  },
  {
    id: 'quiebra', cond: s => s.st.pla <= 3, rep: true,
    t: 'Te desalojan. Tus libros y tu máquina de escribir están en la vereda. Llueve.',
    ops: [
      { t: 'Ir a dormir a lo de un amigo', fx: { pla: 8, con: -4, ani: -4 }, r: 'Dormís en un sillón tres meses. Tu amigo empieza a escribir un cuento sobre alguien que duerme en un sillón.' },
      { t: 'Vender tu biblioteca', fx: { pla: 15, tal: -3, ani: -8 }, r: 'Vendés tu primera edición más querida en una feria de usados. Una parte tuya se queda en ese puesto.' },
      { t: 'Aceptar cualquier trabajo', fx: { pla: 18, ani: -6, tal: -2 }, r: s => s.anio < 1990 ? 'Trabajás en una fábrica de galletitas. Tus compañeros son tres poetas, un actor y un filósofo.' : 'Trabajás en un call center vendiendo planes de celular. Tus compañeros son tres poetas, un actor y un filósofo.' },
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
      { t: 'Irte a Madrid, donde hay República', mudar: 'madrid', r: 'Te vas a la España republicana. Huele a futuro.' },
    ],
  },
  {
    id: 'h1955', anio: 1955,
    t: 'Cae Perón. La ciudad se divide entre los que festejan y los que lloran. Los escritores también.',
    ops: [
      { t: 'Festejar en la calle', fx: { con: 3, fam: 2 }, r: 'Sur te invita a colaborar. En los barrios te miran raro.' },
      { t: 'Escribir sobre los que lloran', fx: { tal: 3, pre: 2 }, paginas: 20, r: 'Escribís un cuento sobre una familia peronista. Va a ser importante dentro de treinta años.' },
      { t: 'Quedarte en tu casa leyendo', fx: { ani: -2 }, r: 'La historia pasa por la ventana. Vos estás con Proust.' },
    ],
  },
  {
    id: 'h1966', anio: 1966,
    t: 'Onganía. La Noche de los Bastones Largos. Echan a los profesores de la universidad, censuran revistas, prohíben libros.',
    ops: [
      { t: 'Seguir publicando en revistas chicas', fx: { pre: 5, con: 4, ani: -2 }, r: 'El under florece. La censura, sin querer, crea lectores.' },
      { t: 'Irte a París', mudar: 'paris', fx: { con: 4, ani: -4 }, r: 'Escribís sobre Buenos Aires desde un café de París. La extrañás mejor de lejos.' },
      { t: 'Irte a Barcelona, donde está el Boom', mudar: 'barcelona', fx: { con: 6 }, r: 'Barcelona es una fiesta en español. Todos los latinoamericanos están acá.' },
    ],
  },
  {
    id: 'h1976', anio: 1976,
    t: 'Golpe militar. Empiezan a desaparecer personas. Hay listas negras de escritores. Un amigo te dice: “Tu nombre está en una”.',
    ops: [
      { t: 'Exiliarte en México', mudar: 'mexico', fx: { con: 6, ani: -10, pla: -10, tal: 3 }, flag: 'exilio', r: 'Te vas con una valija. Tu literatura se vuelve nostalgia y rabia.' },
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
      { t: 'Volver a la Argentina', c: s => s.lugar !== 'ba', mudar: 'ba', fx: { ani: 12 }, r: 'Bajás del avión y llorás en Ezeiza. El país es otro. Vos también.' },
      { t: 'Celebrar en la Plaza', c: enBA, fx: { ani: 15, con: 6 }, r: 'Llorás abrazad{o|a|e} a desconocidos. Es el día más feliz de tu vida pública.' },
      { t: 'Escribir sobre los que no volvieron', fx: { tal: 4, pre: 6, ani: -4 }, paginas: 30, r: 'Es tu libro más necesario.' },
    ],
  },
  {
    id: 'h1989', anio: 1989,
    t: 'Hiperinflación. Los precios cambian de mañana a la tarde. Tu adelanto editorial ahora alcanza para dos medialunas.',
    ops: [
      { t: 'Comprar dólares con lo poco que hay', fx: { pla: -4, ani: -4 }, r: 'Los dólares los guardás adentro de un libro de Arlt. Es lo más arltiano que hiciste.' },
      { t: 'Reírte y escribir sobre eso', fx: { tal: 3, ani: 2 }, paginas: 20, r: 'Escribís una novela grotesca sobre un supermercado saqueado. Funciona.' },
    ],
    efecto: s => { if (s.lugar === 'ba') s.st.pla = Math.max(0, s.st.pla - 15); },
  },
  {
    id: 'h2001', anio: 2001,
    t: 'Diciembre de 2001. Corralito, cacerolas, cinco presidentes en una semana. Las editoriales grandes se van; aparecen editoriales cartoneras.',
    ops: [
      { t: 'Publicar en una editorial cartonera', fx: { pre: 6, con: 6, pla: -4 }, r: 'Tu libro tiene tapas de cartón pintadas a mano. Es el objeto más lindo que hiciste.' },
      { t: 'Irte a España con el pasaporte de tu abuelo', mudar: 'madrid', fx: { pla: 6, ani: -8 }, r: 'Trabajás de camarer{o|a|e} en Madrid. Escribís sobre la Argentina con vista a la Gran Vía.' },
      { t: 'Ir a la Plaza con la cacerola', fx: { ani: 6, fam: 2 }, r: 'Le pegás tanto que la abollás. Tu poema sobre esa noche circula por mail.' },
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
    id: 'cervantes', cond: s => s.anio >= 1976 && s.edad >= 55 && s.st.pre >= 70 && s.st.tal >= 65 && s.obra.length >= 3,
    t: 'Suena el teléfono a las siete de la mañana. Es Madrid. Te dieron el Premio Cervantes.',
    ops: [
      { t: 'Ir a Alcalá de Henares a dar el discurso', des: { tipo: 'discurso', umbral: 0, ok: { fx: { pre: 15, fam: 15, ani: 15, pla: 20 }, r: 'El Rey te da la mano. Tu discurso sale en todos los diarios de habla hispana.' }, ko: { fx: { pre: 12, fam: 12, ani: 10, pla: 20 }, r: 'El Rey te da la mano. Tu discurso es olvidable. El premio, no.' } }, run: s => s.premios.push({ n: 'Premio Cervantes', anio: Math.floor(s.anio), niv: 4 }) },
    ],
  },
  {
    id: 'nobel', cond: s => s.edad >= 55 && s.st.pre >= 82 && s.st.tal >= 75 && s.st.fam >= 50 && s.obra.length >= 4,
    t: 'Estocolmo. Un señor sueco, por teléfono, en un inglés impecable, pronuncia mal tu apellido. Acabás de ganar el Premio Nobel de Literatura.',
    ops: [
      { t: 'Viajar a Estocolmo', des: { tipo: 'discurso', umbral: 0, ok: { fx: { pre: 20, fam: 25, ani: 20, pla: 40 }, r: 'Tu discurso se lee en las escuelas. Borges nunca lo ganó. Vos sí. Que conste.' }, ko: { fx: { pre: 18, fam: 25, ani: 15, pla: 40 }, r: 'Tu discurso fue mediocre, pero el Nobel es el Nobel.' } }, run: s => { s.premios.push({ n: 'Premio Nobel de Literatura', anio: Math.floor(s.anio), niv: 5 }); s.flags.nobel = true; } },
      { t: 'Rechazarlo como Sartre', fx: { pre: 25, fam: 25 }, run: s => { s.flags.nobelRechazado = true; }, r: 'Lo rechazás. El mundo entero habla de vos. Más que si lo hubieras aceptado.' },
    ],
  },
];
