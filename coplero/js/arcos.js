// ============================================================
// EL COPLERO — historias con hilo, vida afuera, destinos del libro
// y finales secretos.
//
// HISTORIAS CON HILO
// Cada capítulo es un evento con { arco, paso }. El paso 'inicio' arranca la
// historia (si fue sorteada para esta partida o si otra decisión la abrió).
// Las opciones avanzan con `ap: 'paso'`; si no dicen `ap`, la historia termina.
// `gap`: turnos mínimos de espera desde el capítulo anterior (por defecto 1–2).
// ============================================================

const RIVALES = ['Fermín Ledesma', 'Clara Ibarguren', 'Tito Salvatierra', 'Nora Bustelo', 'Gaspar Echeverri', 'Irene Lagomarsino'];

function enfermedadDe(s) {
  if (s.anio < 1950) return 'tuberculosis';
  if (s.anio < 1985) return 'hepatitis';
  if (s.anio < 2000) return 'una úlcera que sangra';
  return 'una enfermedad autoinmune con nombre de general alemán';
}

function fantasmaDe(s) {
  const muertos = s.cameos.map(n => CAMEOS.find(c => c.n === n)).filter(c => c && !c.vivo && c.y[1] < s.anio);
  return muertos.length ? muertos[muertos.length - 1].n : null;
}

const ARCOS_INFO = {
  ex: 'La ex', fan: 'La lectora', enfermedad: 'La enfermedad', rival: 'El rival', manuscrito: 'El manuscrito perdido',
  cenizas: 'Las cenizas', ladron: 'El amigo', secta: 'La secta', hijo: 'Tu hijo', doble: 'El doble',
  fantasma: 'El fantasma', mecenas: 'La mecenas', enterrado: 'El libro enterrado',
};
// Las que se pueden sortear al empezar (las otras se abren por decisiones)
const ARCOS_SORTEABLES = ['ex', 'fan', 'enfermedad', 'rival', 'manuscrito', 'ladron', 'secta', 'hijo', 'doble', 'fantasma', 'mecenas'];

const ARCOS = [
  // ---------- LA EX ----------
  {
    arco: 'ex', paso: 'inicio', cond: s => s.edad >= 25 && s.turno >= 2,
    t: 'Tu ex aparece en una lectura tuya, en primera fila. Cuando terminás, se para y grita: “¡Ese poema es sobre mí y no me pediste permiso!”.',
    ops: [
      { t: 'Hablar a solas después', fx: { ani: -4 }, ap: 'cartas', r: 'Hablan dos horas. Parece que todo quedó bien. Parece.' },
      { t: 'Hacer un chiste al micrófono', fx: { fam: 4, con: -2 }, ap: 'venganza', r: 'El público se ríe. Tu ex no.' },
      { t: 'Dedicarle el siguiente poema', des: { tipo: ['carta', 'verso'], umbral: 55, ok: { fx: { ani: 8, fam: 3 }, ap: 'cartas', r: 'Se le llenan los ojos de lágrimas. No sabés si eso es bueno.' }, ko: { fx: { ani: -6 }, ap: 'venganza', r: 'Se va dando un portazo. El poema era malo, además.' } } },
    ],
  },
  {
    arco: 'ex', paso: 'cartas',
    t: 'Empiezan a llegar cartas de tu ex. Una por día. Después dos. Todas empiezan igual: “Vos me robaste la vida para tus libros”.',
    ops: [
      { t: 'Contestarle con una carta de verdad', des: { tipo: 'carta', umbral: 60, ok: { fx: { ani: 12 }, flag: 'pareja', r: 'Se encuentran en un bar. Terminan juntos otra vez. Nadie lo entiende, ustedes tampoco.' }, ko: { fx: { ani: -6 }, ap: 'venganza', r: 'Tu carta empeora todo. Ahora las cartas llegan con fotocopias de tus poemas tachados.' } } },
      { t: 'Publicar las cartas como libro', fx: { fam: 10, pre: -4 }, ap: 'juicio', r: '“Cartas de un fantasma” se vende muy bien. Tu ex se entera por el diario.' },
      { t: 'Mudarte sin dejar dirección', fx: { pla: -8, ani: -4 }, ap: 'venganza', r: 'Las cartas dejan de llegar. Demasiado fácil.' },
    ],
  },
  {
    arco: 'ex', paso: 'venganza', gap: 2,
    t: 'Tu ex publica un libro: “Memorias de un monstruo”. Sos vos. Es un éxito de ventas y está escrito mejor que lo tuyo.',
    ops: [
      { t: 'Escribir la réplica', des: { tipo: 'respuesta', umbral: 60, ok: { fx: { fam: 12, pre: 4 }, r: 'Tu réplica la publican en todos lados. Los dos venden el doble. Algunas parejas no deberían terminar nunca.' }, ko: { fx: { fam: 4, pre: -8 }, r: 'Tu réplica confirma todo lo del libro.' } } },
      { t: 'Ir a su presentación', p: 0.5, ok: { fx: { ani: 15 }, r: 'Se miran. Se ríen. Firman juntos. Es el final más raro y más feliz posible.' }, ko: { fx: { fam: 10, pre: -6 }, r: 'Gritos, una copa de vino volando, fotos en la tapa de una revista. Tu peor semana y tu mejor semana de ventas.' } },
      { t: 'Aceptarlo: algo de razón tiene', fx: { ani: -6, tal: 6 }, r: 'Lo leés entero. Te reconocés. Escribís distinto desde entonces.' },
    ],
  },
  {
    arco: 'ex', paso: 'juicio', gap: 2,
    t: 'Tu ex te hace un juicio por “uso indebido de su vida privada”. El abogado pide la mitad de tus derechos de autor.',
    ops: [
      { t: 'Arreglar antes del juicio', fx: { pla: -20, ani: 4 }, r: 'Pagás. Te sentís libre. Caro, pero libre.' },
      { t: 'Ir a juicio y defenderte con literatura', fx: { fam: 10 }, p: s => 0.3 + s.st.tal / 200, ok: { fx: { pre: 8 }, r: 'Tu alegato sobre la ficción y la verdad se estudia en Letras. Ganás.' }, ko: { fx: { pla: -30, ani: -8 }, r: 'Perdés. El juez cita tus propios versos en la sentencia.' } },
      { t: 'Proponerle casamiento', fx: { ani: 10 }, flag: 'pareja', r: 'Acepta. El juicio se cae. Los diarios no lo pueden creer.' },
    ],
  },

  // ---------- LA LECTORA (secuestro) ----------
  {
    arco: 'fan', paso: 'inicio', cond: s => s.obra.length >= 1,
    t: 'Una lectora te escribe cartas. Sabe tu dirección, tu horario y la marca de cigarrillos que fumás. Firma “tu lectora número uno”.',
    ops: [
      { t: 'Contestarle con amabilidad', fx: { ani: 4 }, ap: 'visita', r: 'Te contesta a vuelta de correo. Y otra vez. Y otra.' },
      { t: 'Ignorarla', ap: 'visita', r: 'Las cartas siguen llegando. Ahora con una flor seca adentro.' },
      { t: 'Mostrárselas a tus amigos para reírse', fx: { con: 3, fam: 2 }, ap: 'visita', r: 'Se ríen mucho. Ella, de alguna manera, se entera.' },
    ],
  },
  {
    arco: 'fan', paso: 'visita',
    t: 'Te espera en la puerta con una torta y tu libro subrayado entero, con notas en los márgenes. Te invita a pasar un fin de semana en su casa de campo, “para que descanses y escribas”.',
    ops: [
      { t: 'Ir: un fin de semana gratis es un fin de semana gratis', ap: 'secuestro', r: 'La casa está lejos de todo. Muy lejos. Muy de todo.' },
      { t: 'Decir que no, con firmeza', p: 0.5, ok: { r: 'Se va sin decir nada. Nunca más la volvés a ver. ¿Nunca más?' }, ko: { ap: 'secuestro', r: 'Sonríe. Dice que lo entiende. Esa noche, alguien te pone un pañuelo con algo en la cara.' } },
      { t: 'Ir con un amigo de guardaespaldas', fx: { con: 4 }, r: 'Resulta que es una lectora brillante. Se vuelve tu mejor correctora durante veinte años.' },
    ],
  },
  {
    arco: 'fan', paso: 'secuestro', gap: 1,
    t: 'Te despertás en una cama de una casa en el medio del campo, con un tobillo atado. Ella te trae caldo y una máquina de escribir. Quiere que escribas el libro que ella necesita.',
    ops: [
      { t: 'Escribir lo que pide', des: { tipo: ['primera_frase', 'continuar', 'carta'], umbral: 60, ok: { fx: { tal: 6 }, paginas: 60, ap: 'escape', r: 'Le encanta. Te deja comer sentad{o|a|e}. Escribís mejor que nunca, y eso te da miedo.' }, ko: { fx: { sal: -15, ani: -10 }, ap: 'escape', r: 'No le gusta. Te saca la almohada. Y la comida.' } } },
      { t: 'Negarte', fx: { sal: -20, ani: -15 }, ap: 'escape', r: 'Ella llora, te pide perdón, y te encierra con llave.' },
      { t: 'Intentar seducirla con un poema', des: { tipo: ['servilleta', 'acrostico'], umbral: 55, ok: { fx: { ani: 4 }, ap: 'escape', r: 'Se pone colorada. Te desata una mano. Una.' }, ko: { fx: { sal: -10 }, ap: 'escape', r: 'Lo lee, lo rompe y dice que eso no lo escribiste vos.' } } },
    ],
  },
  {
    arco: 'fan', paso: 'escape', gap: 1,
    t: 'Pasaron meses. Ya sabés en qué tabla del piso esconde la llave. También sabés que el libro que estás escribiendo para ella es lo mejor que hiciste.',
    ops: [
      { t: 'Escapar de noche', p: 0.6, ok: { fx: { fam: 20, ani: -8, sal: -5 }, paginas: 60, r: 'Corrés por el campo hasta la ruta. Te levanta un camionero. Tu libro sobre esto es tu mayor éxito.' }, ko: { fx: { sal: -25, ani: -10 }, r: 'Te atrapa en la tranquera. Tardás un año más en volver a intentarlo. Lo lográs. Tu pierna nunca vuelve a ser la misma.' } },
      { t: 'Quedarte a terminar el libro', fin: 'cautiverio' },
      { t: 'Romperle la máquina de escribir en la cabeza', p: 0.7, ok: { fx: { fam: 15, ani: -6 }, r: 'Salís con un manuscrito y una historia. La policía no te cree. Los lectores sí.' }, ko: { fx: { sal: -30 }, r: 'La máquina es una Olivetti: no se rompe. Ella tampoco. Escapás meses después, bastante peor.' } },
    ],
  },

  // ---------- LA ENFERMEDAD ----------
  {
    arco: 'enfermedad', paso: 'inicio', cond: s => s.edad >= 30,
    t: s => `Toses sangre en un pañuelo. El diagnóstico: ${enfermedadDe(s)}. El médico dice “reposo” como si fuera una palabra fácil.`,
    ops: [
      { t: 'Internarte en un sanatorio de las sierras de Córdoba', fx: { pla: -15, sal: 10, con: -4 }, ap: 'cronica', r: 'Aire puro, otros enfermos que escriben, una enfermera que lee a Rilke.' },
      { t: 'Seguir como si nada', fx: { sal: -12 }, ap: 'recaida', r: 'Seguís igual. El cuerpo toma nota.' },
      { t: 'Escribir sobre eso', fx: { tal: 4, pre: 3 }, paginas: 30, ap: 'cronica', r: 'El diario de tu enfermedad tiene algo que tus otros libros no tienen: miedo de verdad.' },
    ],
  },
  {
    arco: 'enfermedad', paso: 'cronica', gap: 2,
    t: 'La enfermedad se queda a vivir con vos. Los días buenos escribís; los malos, mirás el techo. Te acostumbrás a los dos.',
    ops: [
      { t: 'Aceptar los límites y escribir de a poco', fx: { ani: 6, tal: 3 }, paginas: 20, flag: 'enfermo', ap: 'cura', r: 'Escribís dos horas por día. Nunca escribiste tan bien.' },
      { t: 'Probar un tratamiento experimental en Suiza', fx: { pla: -25 }, p: 0.5, ok: { fx: { sal: 25, ani: 10 }, r: 'Funciona. Volvés con un reloj suizo y una segunda oportunidad.' }, ko: { fx: { sal: -10, ani: -8 }, ap: 'recaida', r: 'No funciona. Pero conociste a un escritor austríaco moribundo que te regaló un final para tu novela.' } },
      { t: 'Ir a una curandera en Santiago del Estero', fx: { pla: -4 }, p: 0.35, ok: { fx: { sal: 20 }, r: 'Te pasa un huevo por el cuerpo, te da un té horrible. Te curás. No sabés por qué.' }, ko: { fx: { sal: -5, tal: 3 }, flag: 'enfermo', ap: 'cura', r: 'No te cura, pero te cuenta tres historias que valen un libro.' } },
    ],
  },
  {
    arco: 'enfermedad', paso: 'recaida', gap: 1,
    t: 'Recaída. Te internan. Una noche el médico de guardia te pregunta si tenés familia. Pedís papel.',
    ops: [
      { t: 'Escribir tu testamento literario', des: { tipo: ['ultima_frase', 'epitafio', 'carta'], umbral: 0, ok: { fx: { pre: 6, ani: 4 }, flag: 'enfermo', ap: 'cura', r: 'Lo dejás en la mesa de luz. No te morís. Pero el texto queda.' }, ko: { fx: { ani: 2 }, flag: 'enfermo', ap: 'cura', r: 'Escribís hasta dormirte. Al otro día, seguís acá.' } } },
      { t: 'Prometer cambiar todo si salís', fx: { vic: -30, sal: 15 }, ap: 'cura', r: 'Salís. Por una vez, cumplís la promesa. Casi toda.' },
    ],
  },
  {
    arco: 'enfermedad', paso: 'cura', gap: 3,
    t: 'Un día te das cuenta de que hace meses que no pensás en la enfermedad. Escribís más lento, pero no pensás en ella.',
    ops: [
      { t: 'Escribir el libro de la convalecencia', fx: { sal: 15, ani: 10, tal: 4 }, unflag: 'enfermo', paginas: 50, r: 'Es un libro luminoso. Nadie entiende cómo saliste de ahí con eso.' },
      { t: 'Festejar con la vida de antes', fx: { sal: 8, vic: 10, ani: 12 }, unflag: 'enfermo', r: 'La primera ginebra en años sabe a gloria. La segunda, a error.' },
    ],
  },

  // ---------- EL RIVAL ----------
  {
    arco: 'rival', paso: 'inicio', cond: s => s.turno >= 2 && s.edad < 45,
    t: s => `En un concurso de revistas aparece ${s.datos.rival}: tu misma edad, tus mismas lecturas, tu mismo bar. Escribe como vos, pero un poco mejor.`,
    ops: [
      { t: 'Hacerte amig{o|a|e}', fx: { con: 6 }, ap: 'exito', r: 'Se leen todo, se corrigen todo, se envidian todo.' },
      { t: 'Odiarle en silencio', fx: { tal: 3, ani: -3 }, ap: 'exito', r: 'El odio es un gran motor. Escribís más que nunca.' },
      { t: 'Desafiarle a un duelo de escritura', des: { tipo: ['copla', 'haiku', 'lipograma'], umbral: 60, ok: { fx: { fam: 6, pre: 4 }, ap: 'exito', r: 'Ganás. Se da vuelta y se va. Esto no terminó.' }, ko: { fx: { ani: -6 }, ap: 'exito', r: 'Perdés. Te da la mano con una sonrisa que no olvidás nunca.' } } },
    ],
  },
  {
    arco: 'rival', paso: 'exito', gap: 2,
    t: s => `${s.datos.rival} publica una novela y le va bárbaro: traducciones, entrevistas, una foto en blanco y negro mirando por la ventana. El premio que vos querías.`,
    ops: [
      { t: 'Felicitarle de corazón', fx: { pre: 4, ani: -4, con: 4 }, ap: 'final', r: 'Te agradece. Te invita a todas sus fiestas. Vas a todas.' },
      { t: 'Encerrarte a escribir algo mejor', fx: { tal: 5, sal: -4 }, paginas: 50, ap: 'final', r: 'La envidia, bien usada, es combustible de avión.' },
      { t: 'Escribir una reseña anónima destructiva', fx: { pre: -2 }, p: 0.5, ok: { fx: { ani: 6 }, ap: 'final', r: 'Nadie sabe que fuiste vos. Te sentís bien una semana y mal diez años.' }, ko: { fx: { pre: -12, con: -8 }, ap: 'final', r: 'Te descubren por una coma. Tenés una forma muy tuya de usar las comas.' } },
    ],
  },
  {
    arco: 'rival', paso: 'final', gap: 3, cond: s => s.edad >= 45,
    t: s => `${s.datos.rival} está muy enferm{o|a|e}. Te manda llamar. En la mesa de luz hay un manuscrito inédito.`,
    ops: [
      { t: 'Escuchar y despedirte', des: { tipo: 'discurso', umbral: 0, ok: { fx: { ani: -6, pre: 6 }, r: 'Te pide que hables en su entierro. Lo hacés. Era tu mejor enemigo; ahora es tu mejor recuerdo.' }, ko: { fx: { ani: -8 }, r: 'No sabés qué decir. Te toma la mano. Alcanza.' } } },
      { t: 'Prometer publicar su manuscrito', fx: { pre: 10, con: 6 }, r: 'Lo editás con cuidado. El libro póstumo es su obra maestra. Tu nombre aparece en el prólogo, chiquito, como debe ser.' },
      { t: 'Robarte el manuscrito y publicarlo como tuyo', fx: { fam: 15, pre: 12 }, paginas: 100, flag: 'robo', r: 'Es lo mejor que “escribiste”. Vas a vivir con eso.' },
    ],
  },

  // ---------- EL MANUSCRITO PERDIDO ----------
  {
    arco: 'manuscrito', paso: 'inicio', cond: s => s.paginas >= 50,
    t: 'Te olvidás el manuscrito en el asiento de atrás de un taxi. Es la única copia. Te das cuenta cuando el taxi dobla la esquina.',
    ops: [
      { t: 'Poner avisos en todos los diarios', fx: { pla: -5 }, ap: 'aparece', run: s => { s.paginas = 0; s.flags.manuscritoPerdido = true; }, r: 'Nadie llama. Llama un señor que encontró un paraguas.' },
      { t: 'Reescribirlo de memoria', fx: { tal: 4, ani: -4 }, ap: 'aparece', run: s => { s.paginas = Math.round(s.paginas * 0.6); s.flags.manuscritoPerdido = true; }, r: 'Lo reescribís. Sale distinto. ¿Mejor? Nunca lo vas a saber.' },
      { t: 'Emborracharte tres días', fx: { vic: 10, ani: -10 }, ap: 'aparece', run: s => { s.paginas = 0; s.flags.manuscritoPerdido = true; }, r: 'Al cuarto día seguís sin manuscrito y con resaca.' },
    ],
  },
  {
    arco: 'manuscrito', paso: 'aparece', gap: 3,
    t: 'Años después, una editorial publica una novela idéntica a tu manuscrito perdido. La firma un tal Ramón Ocampo, taxista.',
    ops: [
      { t: 'Demandarlo', fx: { pla: -6 }, p: 0.5, ok: { fx: { fam: 15, pre: 8 }, r: 'Ganás. El libro sale con tu nombre y la historia del taxi en la faja. Se vende el triple.' }, ko: { fx: { ani: -10 }, r: 'No podés probar nada. Ramón da entrevistas en la tele. Dice que se le ocurrió en un semáforo.' } },
      { t: 'Buscarlo para conocerlo', ap: 'taxista', r: 'Lo encontrás en una parada de Retiro, leyendo a Proust.' },
      { t: 'Dejarlo pasar: el libro encontró su camino', fx: { pre: 6, ani: 6 }, r: 'Lo leés en una librería, parad{o|a|e}. Sigue siendo bueno. Sonreís y lo dejás en la mesa.' },
    ],
  },
  {
    arco: 'manuscrito', paso: 'taxista', gap: 1,
    t: 'Ramón confiesa: leyó tu manuscrito en los semáforos durante un año. Dice que lo corrigió. Y la verdad, lo mejoró.',
    ops: [
      { t: 'Proponerle escribir el próximo juntos', fx: { tal: 6, con: 6 }, paginas: 60, r: 'Ramón maneja de día y escribe de noche con vos. Es el mejor socio que tuviste.' },
      { t: 'Reconocerle como coautor públicamente', fx: { pre: 10, ani: 8 }, r: 'Los diarios lo aman: “El taxista y {el|la|le} poeta”. Les dan un premio a los dos.' },
      { t: 'Pegarle una piña', fx: { fam: 8, sal: -6 }, r: 'Ramón boxeaba. Tenés un ojo negro y otra anécdota.' },
    ],
  },

  // ---------- LAS CENIZAS (se abre al quemar un manuscrito) ----------
  {
    arco: 'cenizas', paso: 'vecina', gap: 3,
    t: 'Tu vecina rescató del fuego las hojas a medio quemar. Las publicó como “Fragmentos de un incendio”, autor anónimo. Es un libro de culto.',
    ops: [
      { t: 'Reclamar la autoría', fx: { fam: 12, pre: 6 }, run: s => s.obra.push({ titulo: 'Fragmentos de un incendio', anio: Math.floor(s.anio), editorial: 'edición de una vecina' }), r: 'El libro ahora tiene tu nombre. Las partes quemadas son las que más elogian.' },
      { t: 'Negar que sea tuyo', fx: { pre: 8, ani: 4 }, flag: 'apocrifo', r: 'Se vuelve un misterio literario. Hay tesis sobre quién lo escribió. Vos sonreís.' },
      { t: 'Quemar todo lo demás que escribiste', fin: 'incendio' },
    ],
  },

  // ---------- EL AMIGO LADRÓN ----------
  {
    arco: 'ladron', paso: 'inicio', cond: s => s.obra.length >= 1 || !!s.arcos.ladron,
    t: 'Tu amigo Tito, el de siempre, publica una novela. Es tu manuscrito viejo, ese que le prestaste “para que opine”. Le cambió los nombres y el final.',
    ops: [
      { t: 'Enfrentarlo cara a cara', ap: 'pelea', r: 'Lo esperás en el bar de siempre.' },
      { t: 'Denunciarlo en la prensa', p: 0.4, ok: { fx: { fam: 12, pre: 6 }, r: 'Te creen. Tito desaparece de la vida literaria. Vos ganás un lector por cada amigo que perdiste.' }, ko: { fx: { pre: -8, ani: -6 }, r: 'Nadie te cree. Tito tiene mejores contactos que vos.' } },
      { t: 'No decir nada y escribir algo mejor', fx: { tal: 5 }, paginas: 40, ap: 'premio', r: 'Tragás saliva y escribís.' },
    ],
  },
  {
    arco: 'ladron', paso: 'pelea', gap: 1,
    t: 'Tito llora. Dice que no tenía nada, que vos tenías todo, que era su última oportunidad.',
    ops: [
      { t: 'Perdonarlo', fx: { ani: 8, con: 6 }, r: 'Le decís que se quede con el libro. Él te dedica el próximo. Ese sí es suyo, y es malo.' },
      { t: 'Exigir la mitad de la plata', fx: { pla: 20, con: -4 }, r: 'Te paga en cuotas durante diez años. Cada cuota es una pequeña humillación para los dos.' },
      { t: 'Romperle la nariz', fx: { fam: 6, sal: -4, con: -6 }, r: 'Le rompés la nariz. Después pagás la cuenta de los dos.' },
    ],
  },
  {
    arco: 'ladron', paso: 'premio', gap: 2,
    t: 'La novela robada gana un premio importante. En el discurso, Tito agradece “a un amigo que me inspiró”. Te mira.',
    ops: [
      { t: 'Subir al escenario y tomar el micrófono', des: { tipo: 'discurso', umbral: 55, ok: { fx: { fam: 20, pre: 8 }, r: 'Contás todo con tanta gracia que el público te aplaude de pie. Tito también.' }, ko: { fx: { fam: 8, pre: -8 }, r: 'Te sacan del escenario. Al menos sale en los diarios.' } } },
      { t: 'Brindar en silencio desde el fondo', fx: { ani: -6, tal: 3 }, r: 'Tomás la copa, te vas, y escribís esa misma noche el mejor cuento de tu vida.' },
    ],
  },

  // ---------- LA SECTA ----------
  {
    arco: 'secta', paso: 'inicio', cond: s => s.obra.length >= 1 && (s.arq === 'mistico' || s.st.fam > 20),
    t: 'Un grupo empieza a leer tu libro como un texto sagrado. Se reúnen los jueves en un PH de Almagro y subrayan tus frases con tinta violeta.',
    ops: [
      { t: 'Ir a ver qué pasa', ap: 'culto', r: 'Cuando entrás, todos se ponen de pie.' },
      { t: 'Aprovechar: dar una charla paga', fx: { pla: 10 }, ap: 'culto', r: 'Cobrás la entrada. Te aplauden como a un tenor.' },
      { t: 'Pedirles públicamente que paren', fx: { pre: 6 }, r: 'Paran. Te mandan una carta muy triste. Fin del culto.' },
    ],
  },
  {
    arco: 'secta', paso: 'culto', gap: 2,
    t: 'Ya son trescientos. Visten de blanco, te dicen “Maestr{o|a|e}” y esperan tu próximo libro como un evangelio.',
    ops: [
      { t: 'Escribir el evangelio', des: { tipo: ['primera_frase', 'acrostico', 'soneto'], umbral: 55, ok: { fx: { fam: 15, pla: 20, pre: -10 }, ap: 'profeta', r: 'Lo recitan de memoria. Te da un poco de miedo lo bien que suena.' }, ko: { fx: { ani: -6 }, r: 'Les decepciona. Se van con un astrólogo. Volvés a ser una persona normal.' } } },
      { t: 'Disolver la secta', fx: { ani: -4, pre: 6 }, r: 'Les decís la verdad: sos {un|una|une} escritor{|a|e} con problemas de plata. Se dispersan. Algunos siguen leyéndote.' },
      { t: 'Irte a vivir con ellos', ap: 'profeta', fx: { con: -6, ani: 8 }, r: 'Te dan la mejor pieza. Comida orgánica, silencio y devoción. Sospechosamente lindo.' },
    ],
  },
  {
    arco: 'secta', paso: 'profeta', gap: 2,
    t: 'Te ofrecen una isla en el Delta para fundar la comunidad. Quieren que escribas sus leyes.',
    ops: [
      { t: 'Aceptar', fin: 'profeta' },
      { t: 'Huir con la recaudación', fx: { pla: 40, vic: 6, fam: 8 }, r: 'Te vas a Montevideo con una valija llena. Te persiguen por carta durante años. Algunas cartas son muy buenas.' },
      { t: 'Rechazarlo y volver a la literatura', fx: { pre: 8, ani: -4 }, r: 'Volvés a tu pieza y a tu máquina. Extrañás un poco que te aplaudan al entrar.' },
    ],
  },

  // ---------- TU HIJO ----------
  {
    arco: 'hijo', paso: 'inicio', cond: s => s.flags.hijo && s.edad >= 42,
    t: s => `${s.datos.hijo} te muestra un cuaderno. Son poemas. Tiene quince años y escribe como vos a los treinta.`,
    ops: [
      { t: 'Alentarle con todo', fx: { ani: 8 }, ap: 'debut', r: 'Le regalás tus libros favoritos. Los lee todos. Te discute todos.' },
      { t: 'Decirle la verdad sobre esta vida', fx: { ani: -4 }, ap: 'debut', r: 'Le contás de la plata, los bares, los premios arreglados. Te escucha y sigue escribiendo.' },
      { t: 'Corregirle todo con lápiz rojo', fx: { pre: 2 }, ap: 'debut', r: 'Se encierra en su cuarto. Escribe con más rabia. Mejor.' },
    ],
  },
  {
    arco: 'hijo', paso: 'debut', gap: 3,
    t: s => `${s.datos.hijo} publica su primer libro. La crítica dice que es mejor que los tuyos. En la contratapa no te nombra.`,
    ops: [
      { t: 'Ir a la presentación y aplaudir primero', fx: { ani: 15, pre: 4 }, r: 'Te ve en la última fila. Lee un poema mirándote. Es sobre vos. Es hermoso.' },
      { t: 'Competir: escribir tu mejor libro', fx: { tal: 6, ani: -6 }, paginas: 60, r: 'Escribís como si tuvieras veinte años. Es ridículo y funciona.' },
      { t: 'Escribir un libro a cuatro manos', fx: { ani: 10, fam: 8 }, paginas: 50, r: 'Discuten cada coma. Es el libro más vivo que firmaste.' },
    ],
  },

  // ---------- EL DOBLE ----------
  {
    arco: 'doble', paso: 'inicio', cond: s => s.st.fam >= 20,
    t: 'Te cuentan que alguien da charlas en pueblos del interior haciéndose pasar por vos. Dicen que firma libros y que cobra bien.',
    ops: [
      { t: 'Ir a desenmascararle', ap: 'cara', r: 'Tomás el tren a Tandil.' },
      { t: 'Dejarle: te hace publicidad', fx: { fam: 8 }, ap: 'doble2', r: 'Tus ventas en el interior suben un 40%.' },
      { t: 'Contratarle para ir a los lugares que te aburren', fx: { pla: -5, ani: 6 }, ap: 'doble2', r: 'Va a los congresos por vos. Le va mejor que a vos.' },
    ],
  },
  {
    arco: 'doble', paso: 'doble2', gap: 2,
    t: 'Tu doble ahora da entrevistas, tiene opiniones y escribe. Sus libros, con tu nombre, son mejores que los tuyos.',
    ops: [
      { t: 'Ir a buscarle', ap: 'cara', r: 'Esta vez en serio.' },
      { t: 'Firmar sus libros y cobrar', fx: { pre: 12, pla: 15, tal: -5, ani: -6 }, r: 'Ganás premios por libros que no escribiste. De noche no podés dormir.' },
      { t: 'Dejarle tu vida y desaparecer', fin: 'doble' },
    ],
  },
  {
    arco: 'doble', paso: 'cara', gap: 1,
    t: 'Le encontrás en el bar de un hotel de Tandil. Es idéntic{o|a|e} a vos. Te mira con calma y dice: “Vos sos el doble”.',
    ops: [
      { t: 'Pelear por tu nombre', p: 0.5, ok: { fx: { fam: 10 }, r: 'Le ganás. Se va en el último tren. Nunca sabés si te creyó.' }, ko: { fin: 'doble' } },
      { t: 'Proponerle turnarse', fx: { pla: 10 }, paginas: 50, r: 'Uno escribe, el otro da entrevistas. El mejor arreglo de la historia de la literatura.' },
      { t: 'Pagar la cuenta e irte sin decir nada', fx: { ani: -8, tal: 4 }, r: 'Nunca más hablás del tema. A veces te preguntás quién volvió a Buenos Aires.' },
    ],
  },

  // ---------- EL FANTASMA ----------
  {
    arco: 'fantasma', paso: 'inicio', cond: s => !!fantasmaDe(s),
    t: s => `Una noche, el fantasma de ${fantasmaDe(s)} se sienta en el borde de tu cama. Huele a tabaco viejo. Quiere dictarte un libro.`,
    ops: [
      { t: 'Dejar que dicte', fx: { pre: 10, tal: 6 }, paginas: 100, ap: 'deuda', r: 'Escribís hasta el amanecer, durante un mes. El libro es extraordinario. La letra no es tuya.' },
      { t: 'Pedirle consejos y nada más', fx: { tal: 8 }, r: 'Te da tres consejos. El tercero no lo entendés hasta veinte años después.' },
      { t: 'Llamar a un cura', fx: { ani: -4 }, r: 'El cura no ve nada. El fantasma se ríe y se va.' },
    ],
  },
  {
    arco: 'fantasma', paso: 'deuda', gap: 2,
    t: s => `El libro dictado es un éxito. ${fantasmaDe(s) || 'El fantasma'} vuelve: quiere algo a cambio. Tu cuerpo, los jueves, para salir de bares.`,
    ops: [
      { t: 'Aceptar', ap: 'posesion', fx: { vic: 15, fam: 6 }, r: 'Los viernes te despertás con resaca y anécdotas que no recordás. Algunas te las cuentan otros, con admiración.' },
      { t: 'Engañarle con un acróstico de exorcismo', des: { tipo: 'acrostico', umbral: 55, ok: { fx: { ani: 8 }, r: 'Funciona. Se va riéndose. Te deja un último verso en el espejo empañado.' }, ko: { fx: { sal: -15 }, ap: 'posesion', r: 'No funciona. Se ofende. Ahora son los martes también.' } } },
      { t: 'Negarte', fx: { sal: -12, ani: -6 }, r: 'Se va, ofendido. Desde entonces hay un frío en tu casa que no se va con nada.' },
    ],
  },
  {
    arco: 'fantasma', paso: 'posesion', gap: 2,
    t: 'Ya no sabés qué días sos vos. Tus amigos dicen que los jueves sos más simpático.',
    ops: [
      { t: 'Dejarle quedarse para siempre', fin: 'fantasma' },
      { t: 'Ir a una médium de Parque Patricios', fx: { pla: -8 }, p: 0.6, ok: { fx: { ani: 10 }, r: 'La médium negocia. El fantasma se va a cambio de que publiques sus cartas. Trato justo.' }, ko: { fx: { ani: -10, vic: 6 }, r: 'La médium también queda poseída. Ahora son tres.' } },
    ],
  },

  // ---------- LA MECENAS ----------
  {
    arco: 'mecenas', paso: 'inicio', cond: s => s.obra.length >= 1 && s.st.pla < 40,
    t: 'Una viuda millonaria de San Isidro quiere financiar tu obra. A cambio, cenar con ella los jueves y leerle lo que escribís.',
    ops: [
      { t: 'Aceptar', fx: { pla: 30 }, ap: 'jaula', r: 'Las cenas son largas, el vino es francés y ella escucha como nadie te escuchó nunca.' },
      { t: 'Aceptar y no ir nunca', fx: { pla: 15, con: -4 }, ap: 'jaula', r: 'Cobrás el primer cheque. Ella te manda el chofer.' },
      { t: 'Rechazar: el arte no se vende', fx: { pre: 6 }, r: 'Ella sonríe, entiende, y financia a otro. Ese otro escribe sobre ella. Ella lo hace famoso.' },
    ],
  },
  {
    arco: 'mecenas', paso: 'jaula', gap: 2,
    t: 'La mecenas empieza a corregirte. Quiere que tu protagonista se parezca a su difunto marido, coronel de caballería.',
    ops: [
      { t: 'Obedecer', fx: { pla: 20, pre: -10 }, ap: 'herencia', r: 'Tu novela tiene un coronel noble y valiente. Es la peor que escribiste.' },
      { t: 'Escribirle la vida del marido como regalo', des: { tipo: ['contratapa', 'carta'], umbral: 55, ok: { fx: { pla: 20, ani: 6 }, ap: 'herencia', r: 'Llora toda la noche. Te dice que nadie lo había entendido como vos, y eso que no lo conociste.' }, ko: { fx: { pla: 5 }, ap: 'herencia', r: 'Le parece “correcto”. Te lo dice con una frialdad militar.' } } },
      { t: 'Romper el contrato', fx: { pla: -20, pre: 6, ani: 6 }, r: 'Te vas en colectivo de San Isidro a tu pieza. Libre y sin un peso. Como siempre.' },
    ],
  },
  {
    arco: 'mecenas', paso: 'herencia', gap: 3,
    t: 'La mecenas muere y te deja su estancia en Pergamino. Hay una condición en el testamento: no volver a publicar nunca más.',
    ops: [
      { t: 'Aceptar la estancia y el silencio', fin: 'estanciero' },
      { t: 'Rechazar la herencia', fx: { pre: 12, ani: 4 }, r: 'Los diarios no lo pueden creer. Vos tampoco. Escribís esa noche como para justificarlo.' },
      { t: 'Aceptar y publicar en secreto con otro nombre', fx: { pla: 50, ani: 6 }, flag: 'heteronimo', r: 'Escribís como Aurelio Bramante, un autor que no existe. Le va mejor que a vos.' },
    ],
  },

  // ---------- EL LIBRO ENTERRADO (se abre al enterrar un manuscrito) ----------
  {
    arco: 'enterrado', paso: 'jardin', gap: 4, cond: s => s.edad >= 55,
    t: 'Te acordás del manuscrito que enterraste en el jardín hace tantos años. ¿Seguirá ahí?',
    ops: [
      { t: 'Desenterrarlo', fx: { ani: 8 }, p: 0.6, ok: { fx: { tal: 6, pre: 6 }, paginas: 100, r: 'La lata está oxidada, las hojas amarillas. Lo leés: es mejor de lo que recordabas. Tu yo joven tenía razón.' }, ko: { fx: { ani: -6 }, r: 'Las hormigas se comieron la mitad. La otra mitad la publicás como “Lo que dejaron las hormigas”.' } },
      { t: 'Dejarlo para que lo encuentre otro', fx: { pre: 4 }, flag: 'legadoJardin', r: 'Alguien, algún día, va a cavar ahí.' },
    ],
  },
];

// ============================================================
// VIDA AFUERA: eventos que solo pasan donde vivís
// ============================================================
const lugar = (...ids) => s => ids.includes(s.lugar);
const afuera = s => s.lugar !== 'ba';

const EVENTOS_AFUERA = [
  {
    id: 'af_nostalgia', cond: afuera, rep: true, w: 6,
    t: 'Encontrás en un almacén de {lugar} un frasco de dulce de leche importado. Cuesta una fortuna.',
    ops: [
      { t: 'Comprarlo y comerlo a cucharadas llorando', fx: { pla: -4, ani: 8 }, r: 'Es malísimo. Lo terminás igual.' },
      { t: 'Escribir sobre la nostalgia', des: { tipo: ['carta', 'haiku', 'telegrama'], umbral: 55, ok: { fx: { tal: 4, pre: 4 }, r: 'Lo publica una revista de exiliados. Lo leen en veinte países.' }, ko: { fx: { ani: -4 }, r: 'Te sale un tango. Odiás los tangos. Lo tirás.' } } },
      { t: 'Volver a Buenos Aires', mudar: 'ba', r: 'Volvés. Ezeiza huele igual que siempre.' },
    ],
  },
  {
    id: 'af_idioma', cond: s => afuera(s) && LUGARES[s.lugar].idioma, w: 5,
    t: 'Llevás años en {lugar}. Un día te das cuenta de que soñás en otro idioma.',
    ops: [
      { t: 'Escribir tu próximo libro en ese idioma', fx: { pre: 10, tal: -3, con: 6 }, flag: 'bilingue', paginas: 30, r: 'Los críticos de allá dicen que escribís como un extranjero. Es un elogio.' },
      { t: 'Aferrarte al castellano', fx: { tal: 4, ani: -4 }, r: 'Tu castellano se vuelve más raro, más tuyo. Nadie habla así.' },
    ],
  },
  {
    id: 'af_papeles', cond: s => afuera(s) && !LUGARES[s.lugar].lis, w: 4,
    t: 'Se te vence la visa. La oficina de migraciones de {lugar} te da una semana para irte.',
    ops: [
      { t: 'Casarte por papeles con un amigo', fx: { ani: 4 }, p: 0.7, ok: { r: 'La boda es divertidísima. Te quedás.' }, ko: { mudar: 'ba', fx: { ani: -8 }, r: 'Los descubren. Te deportan. Volvés con una historia.' } },
      { t: 'Quedarte ilegal', fx: { ani: -6, pla: -6, tal: 3 }, r: 'Vivís con miedo, trabajás en negro y escribís como nunca.' },
      { t: 'Volver a Buenos Aires', mudar: 'ba', r: 'Volvés con dos valijas y un acento raro.' },
    ],
  },
  {
    id: 'af_trabajo', cond: s => afuera(s) && s.st.pla < 30, rep: true, w: 5,
    t: 'En {lugar} la plata no alcanza. Te ofrecen trabajo.',
    ops: [
      { t: 'Lavar platos en un restaurante', fx: { pla: 14, ani: -4, tal: 2 }, r: 'La cocina es un infierno con buenas historias.' },
      { t: 'Traducir manuales de lavarropas', fx: { pla: 16, tal: -2 }, r: 'Aprendés catorce sinónimos de “centrifugado”.' },
      { t: 'Dar clases de castellano', fx: { pla: 10, con: 6 }, r: 'Tus alumnos aprenden a decir “che” y “boludo”. Es tu legado.' },
    ],
  },
  // --- París
  {
    id: 'af_paris_buhardilla', cond: lugar('paris'), w: 6,
    t: 'Tu buhardilla de París tiene seis metros, una ventana redonda y un vecino que toca el violín a las tres de la mañana.',
    ops: [
      { t: 'Escribir con el violín de fondo', fx: { tal: 5, sal: -4 }, paginas: 40, r: 'Escribís al compás. Te sale un libro en tres por cuatro.' },
      { t: 'Hacerte amig{o|a|e} del violinista', fx: { con: 6, ani: 8 }, r: 'Es un ruso blanco que fue príncipe. Te cuenta su vida. Es una novela.' },
    ],
  },
  {
    id: 'af_mayo68', cond: s => s.lugar === 'paris' && s.anio >= 1967 && s.anio <= 1969,
    t: 'Mayo del 68. Los estudiantes levantan los adoquines del Barrio Latino. En las paredes dice “la imaginación al poder”.',
    ops: [
      { t: 'Escribir consignas en las paredes', des: { tipo: ['slogan', 'telegrama'], umbral: 55, ok: { fx: { fam: 8, pre: 6 }, r: 'Una frase tuya queda pintada en la Sorbona. Sale en las fotos de todo el mundo.' }, ko: { fx: { ani: -2 }, r: 'Tu consigna la tapan con otra mejor.' } } },
      { t: 'Mirar desde un café', fx: { tal: 3 }, paginas: 20, r: 'Observás. Tomás notas. Diez años después es tu mejor novela.' },
    ],
  },
  // --- Barcelona / Madrid
  {
    id: 'af_balcells', cond: s => s.lugar === 'barcelona' && s.anio >= 1962 && s.anio <= 2010, w: 6,
    t: 'Te invitan a una fiesta del Boom en Barcelona. Están todos: novelistas, editores, agentes, modelos. Hay un piano y nadie sabe tocarlo.',
    ops: [
      { t: 'Tocar el piano igual', fx: { fam: 8, con: 8 }, r: 'Tocás tres acordes. Todos cantan. Te contratan dos editoriales.' },
      { t: 'Hablar con la agente más temida', fx: { con: 10 }, flag: 'agente', r: 'Te dice: “Usted va a ganar mucho dinero o nada. Yo prefiero lo primero”.' },
      { t: 'Irte temprano a escribir', fx: { tal: 4, con: -2 }, paginas: 30, r: 'Mientras ellos bailan, vos escribís. Uno de los dos tiene razón.' },
    ],
  },
  {
    id: 'af_guerra_civil', cond: s => ['madrid', 'barcelona'].includes(s.lugar) && s.anio >= 1936 && s.anio <= 1939,
    t: 'Guerra Civil Española. Los poetas se dividen. Madrid resiste bajo las bombas.',
    ops: [
      { t: 'Quedarte y escribir para la República', fx: { pre: 10, fam: 6, sal: -10 }, p: 0.75, ok: { r: 'Tus poemas se leen en las trincheras. Sobrevivís de milagro.' }, ko: { fin: 'guerra' } },
      { t: 'Volver a Buenos Aires', mudar: 'ba', fx: { ani: -6 }, r: 'Volvés en un barco lleno de exiliados. Algunos se van a quedar para siempre en Buenos Aires.' },
      { t: 'Irte a México con los exiliados', mudar: 'mexico', fx: { con: 8 }, r: 'México abre las puertas. Llegás con poetas, filósofos y cineastas.' },
    ],
  },
  // --- México
  {
    id: 'af_infrarrealistas', cond: s => s.lugar === 'mexico' && s.anio >= 1975 && s.anio <= 1977,
    t: 'Unos poetas jóvenes que se llaman infrarrealistas te invitan a sabotear una lectura de un poeta consagrado. A gritos, desde el público.',
    ops: [
      { t: 'Ir y gritar un poema propio', des: { tipo: ['servilleta', 'telegrama'], umbral: 50, ok: { fx: { fam: 8, pre: 4, con: 6 }, r: 'Te sacan a empujones. Al otro día, todos hablan de vos.' }, ko: { fx: { con: -4 }, r: 'Te sacan a empujones y nadie te recuerda.' } } },
      { t: 'No ir: hay que respetar a los mayores', fx: { pre: 3 }, r: 'Uno de esos chicos va a ser famosísimo. Vos no fuiste.' },
    ],
  },
  {
    id: 'af_exiliados_mexico', cond: s => s.lugar === 'mexico' && s.anio >= 1976 && s.anio <= 1984, w: 6,
    t: 'Los domingos los exiliados argentinos se juntan en una casa de Coyoacán: asado con carne mexicana, mate con yerba de contrabando.',
    ops: [
      { t: 'Ir todos los domingos', fx: { con: 8, ani: 8 }, r: 'Es la Argentina que no existe más. La que existe no te deja volver.' },
      { t: 'Escribir la crónica de esos domingos', fx: { tal: 4, pre: 6 }, paginas: 30, r: 'Es tu libro más leído en el exilio.' },
    ],
  },
  // --- Nueva York
  {
    id: 'af_ny', cond: lugar('ny'), w: 6,
    t: 'Nueva York. Te ofrecen leer en un sótano del Village, entre un saxofonista y un poeta que recita desnudo.',
    ops: [
      { t: 'Leer en castellano', des: { tipo: D_POEMA, umbral: 55, ok: { fx: { fam: 8, con: 8 }, r: 'Nadie entiende nada. Te aplauden como a nadie.' }, ko: { fx: { ani: -4 }, r: 'Nadie entiende nada. Siguen hablando.' } } },
      { t: 'Leer desnud{o|a|e} también', fx: { fam: 12, pre: -4 }, r: 'Una foto tuya sale en una revista. No es la foto que esperabas.' },
    ],
  },
  {
    id: 'af_11s', cond: s => s.lugar === 'ny' && s.anio >= 2001 && s.anio <= 2002,
    t: 'Una mañana de septiembre el cielo de Manhattan se llena de humo. La ciudad entera se queda en silencio.',
    ops: [
      { t: 'Escribir sobre lo que viste', fx: { tal: 4, ani: -8, pre: 4 }, paginas: 30, r: 'No sabés si tenés derecho. Lo escribís igual.' },
      { t: 'Volver a Buenos Aires', mudar: 'ba', fx: { ani: -6 }, r: 'Volvés justo a tiempo para el corralito.' },
    ],
  },
  // --- La Habana
  {
    id: 'af_revolucion', cond: s => s.lugar === 'habana' && s.anio >= 1959 && s.anio <= 1962,
    t: 'Triunfa la Revolución. Los barbudos entran a La Habana. Te ofrecen dirigir una revista cultural.',
    ops: [
      { t: 'Aceptar', fx: { con: 12, pre: 6, fam: 6 }, flag: 'politico', r: 'Publicás a todos. Al principio, a todos.' },
      { t: 'Quedarte como observador', fx: { tal: 4 }, paginas: 30, r: 'Escribís un diario de la revolución. Vas a tardar treinta años en publicarlo.' },
    ],
  },
  {
    id: 'af_padilla', cond: s => s.lugar === 'habana' && s.anio >= 1968 && s.anio <= 1975,
    t: 'Detienen a un poeta amigo por un libro “contrarrevolucionario”. Lo obligan a leer una autocrítica pública. Te piden que firmes un apoyo.',
    ops: [
      { t: 'Firmar', fx: { con: 6, pre: -12, ani: -8 }, r: 'Firmás. Media Latinoamérica deja de hablarte. La otra media no te lo agradece.' },
      { t: 'Negarte e irte', mudar: 'ba', fx: { pre: 8 }, r: 'Te vas en el primer avión. Nunca más te dejan volver.' },
    ],
  },
  // --- Montevideo / Caracas
  {
    id: 'af_montevideo', cond: lugar('montevideo'), w: 6,
    t: 'Montevideo. Un escritor viejo te invita a su casa: vive en la cama, rodeado de libros policiales y botellas de whisky.',
    ops: [
      { t: 'Escucharlo toda la tarde', fx: { tal: 6, vic: 3 }, r: 'Te dice tres cosas sobre el estilo que valen más que una carrera de Letras.' },
      { t: 'Escribir un cuento sobre él', des: { tipo: D_PROSA, umbral: 55, ok: { fx: { pre: 8 }, r: 'Lo lee. Dice “y bueno”. Es el mayor elogio que le escuchaste.' }, ko: { fx: { ani: -4 }, r: 'Lo lee. No dice nada. Eso es peor.' } } },
    ],
  },
  {
    id: 'af_caracas', cond: lugar('caracas'), w: 6,
    t: 'En Caracas un diario te ofrece una columna semanal. Pagan en petrodólares.',
    ops: [
      { t: 'Aceptar', fx: { pla: 25, fam: 6, tal: -2 }, r: 'Por primera vez en tu vida tenés plata. Te comprás una máquina de escribir eléctrica.' },
      { t: 'Escribir una novela sobre la ciudad', fx: { tal: 4 }, paginas: 40, r: 'Caracas es una novela que se escribe sola. Vos la pasás en limpio.' },
    ],
  },
  // --- Tánger
  {
    id: 'af_tanger', cond: lugar('tanger'), w: 8,
    t: 'Tánger. Pasás las tardes en un café sobre el Estrecho fumando kif. Ya no sabés bien qué día es, ni de qué año.',
    ops: [
      { t: 'Escribir en ese estado', fx: { tal: 6, vic: 8, sal: -4 }, paginas: 40, r: 'Escribís páginas hermosas y desordenadas. Ningún editor las va a entender. Todavía.' },
      { t: 'Perderte en la Medina para siempre', fin: 'tanger' },
      { t: 'Volver a Buenos Aires antes de que sea tarde', mudar: 'ba', fx: { vic: -6 }, r: 'Volvés flac{o|a|e} y con la mirada rara. En Buenos Aires te dicen que estás igual.' },
    ],
  },
  // --- Katmandú
  {
    id: 'af_katmandu', cond: lugar('katmandu'), w: 8,
    t: 'Un monje te invita a pasar un retiro de silencio en un monasterio de las montañas. Un año sin hablar. Sin escribir.',
    ops: [
      { t: 'Aceptar y quedarte para siempre', fin: 'monje' },
      { t: 'Aceptar un año y volver', fx: { sal: 15, ani: 15, vic: -20, con: -10 }, paginas: 0, r: 'Volvés con la cabeza rapada y una paz que te dura casi un mes en Buenos Aires.' },
      { t: 'Seguir viaje por la ruta hippie', fx: { vic: 8, tal: 4 }, paginas: 20, r: 'Llegás a Goa con tres libretas llenas y sin documentos.' },
    ],
  },
  // --- El Bolsón
  {
    id: 'af_bolson', cond: lugar('bolson'), w: 8,
    t: 'En la comunidad de El Bolsón hacés dulce, cortás leña y escribís de noche junto a la estufa. Te proponen quedarte para siempre.',
    ops: [
      { t: 'Quedarte para siempre', fin: 'bolson' },
      { t: 'Publicar un poemario artesanal en la feria', fx: { pre: 6, ani: 10 }, run: s => s.obra.push({ titulo: 'Poemas de la chacra', anio: Math.floor(s.anio), editorial: 'edición artesanal, El Bolsón' }), r: 'Lo cosés a mano. Vendés ochenta ejemplares a mochileros. Es tu libro más querido.' },
      { t: 'Volver a la ciudad', mudar: 'ba', r: 'El primer colectivo que te toca te pisa el pie. Bienvenid{o|a|e}.' },
    ],
  },
  // --- Antártida
  {
    id: 'af_antartida', cond: lugar('antartida'), w: 10,
    t: 'Seis meses de noche polar en la base. El silencio es tan grande que escuchás tu propia letra.',
    ops: [
      { t: 'Escribir el gran libro blanco', fx: { tal: 8, ani: -6 }, paginas: 100, r: 'Escribís un libro entero sin una sola persona. Solo hielo, viento y una radio.' },
      { t: 'No volver nunca: quedarte como cronista de la base', fin: 'antartida' },
      { t: 'Volver en el primer avión', mudar: 'ba', fx: { ani: 6 }, r: 'En Buenos Aires hace 35 grados. Llorás de felicidad en Aeroparque.' },
    ],
  },
  // --- Carguero
  {
    id: 'af_carguero', cond: lugar('carguero'), w: 10,
    t: 'El carguero cruza el Pacífico. Una noche se levanta una tormenta que hace crujir el casco como un violín roto.',
    ops: [
      { t: 'Atarte al mástil y escribir', fx: { tal: 6, sal: -8 }, p: 0.85, ok: { paginas: 40, r: 'Sobrevivís. Tenés el mejor capítulo de tu vida, mojado.' }, ko: { fin: 'naufrago' } },
      { t: 'Bajarte en el próximo puerto', mudar: 'random', r: 'Te bajás donde para el barco. Total, todos los puertos son el mismo puerto.' },
      { t: 'Rezar con los marineros filipinos', fx: { ani: 6, con: 6 }, r: 'Rezás en tagalo sin saber. La tormenta pasa. Te dan un rosario de plástico que vas a tener toda la vida.' },
    ],
  },
];

// ============================================================
// DESTINOS DEL LIBRO TERMINADO
// Se muestran 3: siempre la editorial y otros dos sorteados.
// ============================================================
function destinosLibro(s) {
  const cm = sortearCtx(['cameo'], s);
  CTX.cameo = cm ? cm.cameo : null;
  const pool = [
    { t: 'Publicarlo por entregas en un diario', c: s => s.anio < 1975, libro: { via: 'folletin' } },
    { t: 'Autoeditarlo con tu plata', c: s => s.st.pla >= 15, libro: { via: 'auto' } },
    { t: 'Llevarlo vos a la editorial, en taxi', c: s => !s.arcos.manuscrito, p: 0.5, ok: { libro: { via: 'editorial' } }, ko: { abre: { id: 'manuscrito', paso: 'aparece' }, run: s => { s.paginas = 0; s.flags.manuscritoPerdido = true; }, fx: { ani: -12 }, r: 'Te bajás del taxi apurad{o|a|e}. El manuscrito se queda en el asiento de atrás. El taxi dobla la esquina.' } },
    { t: 'Quemarlo', c: s => !s.arcos.cenizas, fx: { ani: -10, pre: 2, tal: 4 }, run: s => { s.paginas = 0; s.flags.quemado = true; }, abre: { id: 'cenizas', paso: 'vecina' }, r: 'Lo quemás en el patio, como quería Kafka. Te sentís puro y vacío. La vecina mira desde el balcón.' },
    { t: 'Dárselo a un amigo para que opine', c: s => !s.arcos.ladron, fx: { con: 4 }, run: s => { s.paginas = 40; }, abre: { id: 'ladron', paso: 'inicio' }, r: 'Tito lo agarra con las dos manos. “Te lo devuelvo el lunes”, dice.' },
    { t: 'Enterrarlo en el jardín, en una lata', c: s => !s.arcos.enterrado, fx: { ani: 4 }, run: s => { s.paginas = 0; s.flags.enterrado = true; }, abre: { id: 'enterrado', paso: 'jardin' }, r: 'Cavás un pozo debajo del limonero. Algún día. O nunca.' },
    { t: 'Dárselo a {cameo} para que lo lea', c: () => !!CTX.cameo, cameo: true, p: s => 0.3 + s.st.tal / 250, ok: { fx: { pre: 12, con: 10 }, libro: { via: 'editorial' }, r: 'Te devuelve el manuscrito con una sola palabra en la primera página: “Publicalo”. Y una carta para un editor.' }, ko: { fx: { ani: -8 }, r: 'Te lo devuelve sin leer. O leído y sin palabras, que es peor.' } },
    { t: 'Tirarlo al mar en una botella', c: s => ['carguero', 'montevideo', 'habana', 'tanger', 'barcelona'].includes(s.lugar), fx: { ani: 6 }, run: s => { s.paginas = 0; s.flags.botella = true; }, r: 'La botella se aleja. Te sentís en paz y un poco idiota.' },
    { t: 'Guardarlo en un cajón: todavía no está listo', fx: { tal: 3, ani: -4 }, paginas: -40, r: 'Lo guardás. Lo vas a reescribir entero. Así se hace, dicen.' },
    { t: 'Mandarlo a un concurso con el nombre de tu primo', fx: { ani: 2 }, p: 0.35, ok: { fx: { pla: 15, ani: -4 }, run: s => { s.paginas = 0; }, r: 'Gana. Tu primo da entrevistas, viaja a la Feria de Frankfurt y te manda postales.' }, ko: { r: 'No gana. Tu primo nunca se entera. El manuscrito vuelve a tu mesa.' } },
  ];
  const disponibles = pool.filter(o => !o.c || o.c(s));
  const otras = disponibles.sort(() => Math.random() - 0.5).slice(0, 2);
  return [{ t: 'Mandarlo a {editorial}', libro: { via: 'editorial' } }, ...otras];
}

// ============================================================
// FINALES (los secretos están marcados con secreto: true)
// ============================================================
const FINALES = {
  vejez: { n: 'Hasta el final', obit: (s, a, e) => `Murió en ${a}, a los ${e} años, en ${s.lugar === 'ba' ? 'su casa' : LUGARES[s.lugar].n}, rodead{o|a|e} de libros${s.flags.hijo ? ' y de los suyos' : ''}.` },
  enfermedad: { n: 'La enfermedad', obit: (s, a, e) => `Murió en ${a}, a los ${e} años${s.lugar !== 'ba' ? `, en ${LUGARES[s.lugar].n}` : ''}, después de una enfermedad larga que convirtió en su último libro.` },
  cirrosis: { n: 'La última copa', obit: (s, a, e) => `Murió en ${a}, a los ${e} años, por el alcohol. El mozo de su bar dejó una copa servida en su mesa durante una semana.` },
  suicidio: { n: 'La hoja empezada', obit: (s, a, e) => `Se quitó la vida en ${a}, a los ${e} años. En la mesa quedó una hoja empezada.` },
  desaparecido: { n: 'Desaparecid{o|a|e}', obit: (s, a) => `En ${a} fue secuestrad{o|a|e} por un grupo de tareas. Es una de las personas desaparecidas por la dictadura. Sus textos siguieron circulando en fotocopias.` },
  guerra: { n: 'Bajo las bombas', obit: (s, a, e) => `Murió en ${a}, a los ${e} años, en ${LUGARES[s.lugar].n}, durante la Guerra Civil Española. Sus últimos poemas se leyeron en las trincheras.` },
  rimbaud: { n: 'Como Rimbaud', secreto: true, obit: (s, a) => `En ${a} dejó la literatura y se fue a Etiopía a comerciar café y armas. No volvió a escribir una línea. Dicen que en el puerto de Harar nadie sabía que había sido poeta.` },
  borges: { n: 'Personaje de un cuento', secreto: true, obit: (s, a) => `En ${a} entró a la Biblioteca Nacional detrás de un hombre ciego y no salió más. Años después, en un cuento de Borges, aparece una persona que busca un libro perdido en una biblioteca infinita. Tiene su cara.` },
  cautiverio: { n: 'El libro para una sola lectora', secreto: true, obit: (s, a) => `En ${a} eligió quedarse en la casa de campo de su lectora más fiel, escribiendo solo para ella. Cuando ella murió, encontraron cuarenta manuscritos en el sótano. Hoy son su obra completa.` },
  profeta: { n: 'Profeta del Delta', secreto: true, obit: (s, a) => `En ${a} fundó una comunidad en una isla del Delta con trescientos lectores vestidos de blanco. Sus libros se leen ahí como escrituras sagradas. Afuera, casi nadie los conoce.` },
  doble: { n: 'El doble', secreto: true, obit: (s, a) => `Desde ${a} nadie sabe bien quién siguió viviendo su vida. Su doble siguió publicando con su nombre: hay quien dice que sus mejores libros son de esa época.` },
  fantasma: { n: 'Poseíd{o|a|e}', secreto: true, obit: s => `Pasó sus últimos años compartiendo el cuerpo con el fantasma de ${fantasmaDe(s) || 'un escritor muerto'}. Nunca se supo cuál de los dos escribió los últimos libros.` },
  estanciero: { n: 'Rico y en silencio', secreto: true, obit: (s, a) => `En ${a} heredó una estancia en Pergamino a cambio de no volver a publicar. Cumplió. Murió rico, sin escribir una sola línea pública. Dicen que en la estancia hay un galpón lleno de cuadernos.` },
  incendio: { n: 'El incendio', secreto: true, obit: (s, a) => `En ${a} quemó toda su obra, publicada e inédita, en una fogata en la terraza. Solo sobrevivieron unas hojas que una vecina guardó en una caja de zapatos.` },
  tanger: { n: 'Perdid{o|a|e} en Tánger', secreto: true, obit: (s, a) => `En ${a} se internó en la Medina de Tánger y nunca más se supo de su paradero. Un músico dice haberle visto, años después, tocando el laúd en un café de Chefchaouen.` },
  monje: { n: 'El silencio', secreto: true, obit: (s, a) => `En ${a} entró a un monasterio budista en el Himalaya y tomó votos de silencio. Lo último que escribió fue una carta de despedida de una sola línea.` },
  bolson: { n: 'La chacra', secreto: true, obit: (s, a, e) => `Se quedó en El Bolsón para siempre. Cultivó frambuesas, crió cabras y escribió poemas que leía en el fogón. Murió a los ${e} años, feliz, rodead{o|a|e} de gente que nunca le preguntó por su carrera.` },
  antartida: { n: 'El cronista del hielo', secreto: true, obit: (s, a) => `Desde ${a} vivió en la Antártida como cronista de la base. Sus libros llegan una vez por año, en el avión de los suministros. Se publican en Buenos Aires como mensajes de otro planeta.` },
  naufrago: { n: 'El náufrago', secreto: true, obit: (s, a) => `En ${a} el carguero en el que viajaba se hundió en el Pacífico. Su cuerpo nunca apareció. Años después, en una isla de la Polinesia, encontraron un cuaderno firmado con su nombre, escrito hasta la última página.` },
};

// ============================================================
// MEMORIA ENTRE PARTIDAS
// ============================================================
let DIFUNTOS = [];
let FINALES_VISTOS = {};
try { DIFUNTOS = JSON.parse(localStorage.getItem('coplero_difuntos') || '[]'); } catch (e) { DIFUNTOS = []; }
try { FINALES_VISTOS = JSON.parse(localStorage.getItem('coplero_finales') || '{}'); } catch (e) { FINALES_VISTOS = {}; }

function difuntoPara(s) {
  if (!s || !s.lugar || s.lugar !== 'ba') return null;
  for (const d of DIFUNTOS) {
    if (d.id === s.id) continue;
    if (d.anioMuerte < s.anio && d.libro) return { ...d, vive: false };
    if (d.anioNac < s.anio - 40 && d.anioMuerte > s.anio) return { ...d, vive: true, edadAhora: Math.floor(s.anio - d.anioNac) };
  }
  return null;
}

function recordarDifunto(s, legadoTitulo) {
  const mejor = [...s.antologia].sort((a, b) => b.puntaje - a.puntaje)[0];
  const d = {
    id: s.id, seud: s.seud, anioNac: s.anioNac, anioMuerte: Math.floor(s.anio), legado: legadoTitulo,
    libro: s.obra.length ? s.obra[s.obra.length - 1].titulo : null,
    frase: mejor ? mejor.texto.split('\n')[0].slice(0, 160) : null,
  };
  DIFUNTOS = [d, ...DIFUNTOS.filter(x => x.id !== s.id)].slice(0, 12);
  try { localStorage.setItem('coplero_difuntos', JSON.stringify(DIFUNTOS)); } catch (e) { /* nada */ }
}

function registrarFinal(id) {
  FINALES_VISTOS[id] = true;
  try { localStorage.setItem('coplero_finales', JSON.stringify(FINALES_VISTOS)); } catch (e) { /* nada */ }
}
