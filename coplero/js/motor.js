// ============================================================
// EL COPLERO — motor del juego e interfaz
// ============================================================

const $ = sel => document.querySelector(sel);
const app = () => $('#app');
const azar = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const enAnio = (item, anio) => anio >= item.y[0] && anio <= item.y[1];
const MAX_OPS = 3;

let S = null;        // estado de la partida
let CTX = {};        // contexto sorteado del evento actual
const GUARDADO = 'coplero_partida_v2';

// ---------------- Guardado ----------------
function guardar() { try { localStorage.setItem(GUARDADO, JSON.stringify(S)); } catch (e) { /* sin storage */ } }
function cargar() { try { return JSON.parse(localStorage.getItem(GUARDADO)); } catch (e) { return null; } }
function borrarGuardado() { try { localStorage.removeItem(GUARDADO); } catch (e) { /* nada */ } }

// ---------------- Género gramatical ----------------
// {masculino|femenino|neutro}
function G(txt, genero) {
  const i = { m: 0, f: 1, x: 2 }[genero ?? S?.genero ?? 'm'];
  return String(txt ?? '').replace(/\{([^{}|]*)\|([^{}|]*)\|([^{}|]*)\}/g, (_, a, b, c) => [a, b, c][i]);
}

// ---------------- Utilidades de mundo ----------------
function disponibles(lista, s, lug = s.lugar) {
  return lista.filter(x => enAnio(x, s.anio) && (x.lug || ['ba']).includes(lug));
}

function sortearCtx(claves, s) {
  const c = {};
  for (const k of claves || []) {
    if (k === 'bar') { const l = disponibles(BARES, s); if (!l.length) return null; c.bar = azar(l); }
    if (k === 'editorial') {
      let l = disponibles(EDITORIALES, s);
      if (!l.length) l = disponibles(EDITORIALES, s, 'ba');
      if (!l.length) return null;
      c.editorial = azar(l);
    }
    if (k === 'prensa') {
      let l = disponibles(PRENSA, s);
      if (!l.length || Math.random() < 0.4) l = disponibles(PRENSA, s, 'ba');
      if (!l.length) return null;
      c.prensa = azar(l);
    }
    if (k === 'cameo') {
      const l = disponibles(CAMEOS, s);
      if (!l.length) return null;
      const nuevos = l.filter(x => !s.cameos.includes(x.n));
      c.cameo = azar(nuevos.length && Math.random() < 0.8 ? nuevos : l);
    }
    if (k === 'premio') {
      const l = PREMIOS.filter(p => enAnio(p, s.anio) && (!p.gen || p.gen.includes(s.gen)));
      if (!l.length) return null;
      c.premio = azar(l);
    }
  }
  return c;
}

function rellenar(txt, s, c = CTX) {
  if (typeof txt === 'function') txt = txt(s, c);
  const ult = s.obra.length ? s.obra[s.obra.length - 1].titulo : 'tu libro';
  const out = String(txt || '')
    .replaceAll('{bar}', c.bar?.n ?? 'el bar')
    .replaceAll('{editorial}', c.editorial?.n ?? 'una editorial')
    .replaceAll('{cameo}', c.cameo?.n ?? 'alguien famoso')
    .replaceAll('{cameoD}', c.cameo?.d ?? '')
    .replaceAll('{cameoF}', c.cameo?.f ?? '')
    .replaceAll('{premio}', c.premio?.n ?? 'un premio')
    .replaceAll('{prensa}', c.prensa?.n ?? 'el diario')
    .replaceAll('{lugar}', LUGARES[s.lugar]?.n ?? 'Buenos Aires')
    .replaceAll('{libro}', GENEROS[s.gen].libro)
    .replaceAll('{nombre}', s.nombre)
    .replaceAll('{seud}', s.seud)
    .replaceAll('{anio}', Math.floor(s.anio))
    .replaceAll('{edad}', Math.floor(s.edad))
    .replaceAll('{ultimoLibro}', ult);
  return G(out, s.genero);
}

function capitalizar(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

// ---------------- Efectos ----------------
function aplicarFx(fx, s) {
  const delta = {};
  if (!fx) return delta;
  const m = MODOS[s.modo];
  const escala = m.anios > 3 ? 1.5 : 1.15;
  for (const k of Object.keys(fx)) {
    if (!STATS[k]) continue;
    let v = fx[k] * escala;
    const malo = (k === 'vic') ? v > 0 : v < 0;
    if (malo) v *= m.dureza;
    v = Math.round(v);
    const antes = s.st[k];
    s.st[k] = clamp(s.st[k] + v);
    const real = s.st[k] - antes;
    if (real) delta[k] = real;
  }
  return delta;
}

function sumarPaginas(n, s) {
  const escala = MODOS[s.modo].anios > 3 ? 1.5 : 1.15;
  s.paginas = Math.max(0, s.paginas + Math.round(n * (n > 0 ? escala : 1)));
}

// ---------------- Mudanzas ----------------
function destinoAzar(s, soloLis) {
  const l = Object.entries(LUGARES).filter(([k, v]) => k !== s.lugar && k !== 'ba' && enAnio(v, s.anio) && (soloLis ? v.lis : true));
  return l.length ? azar(l)[0] : 'ba';
}

function mudar(s, destino) {
  let d = destino;
  if (d === 'random') d = destinoAzar(s, false);
  if (d === 'lisergico') d = destinoAzar(s, true);
  if (!LUGARES[d] || d === s.lugar) return '';
  const antes = s.lugar;
  s.lugar = d;
  s.lugaresVividos = s.lugaresVividos || [];
  if (!s.lugaresVividos.includes(d)) s.lugaresVividos.push(d);
  if (d === 'ba') {
    s.log.push(`${Math.floor(s.anio)}: vuelve a Buenos Aires.`);
    return 'Volviste a Buenos Aires.';
  }
  s.log.push(`${Math.floor(s.anio)}: se va a vivir a ${LUGARES[d].n}.`);
  if (antes === 'ba') aplicarFx({ con: -6, tal: 2 }, s);
  return `Ahora vivís en ${LUGARES[d].n}: ${LUGARES[d].d}.`;
}

// ---------------- Inicio ----------------
function nuevaPartida(cfg) {
  const arq = ARQUETIPOS[cfg.arq];
  const st = { ...arq.st };
  if (cfg.gen === 'poeta') { st.pla -= 5; st.pre += 3; }
  if (cfg.gen === 'dramaturgo') { st.con += 5; }
  if (cfg.gen === 'cuentista') { st.tal += 2; }
  if (cfg.gen === 'novelista') { st.pla += 3; }
  if (cfg.modo === 'maldito') { st.pla = Math.max(0, st.pla - 10); st.vic += 10; st.ani -= 5; }
  const anio = EPOCAS[cfg.epoca].anio;
  const sorteables = [...ARCOS_SORTEABLES].sort(() => Math.random() - 0.5);
  S = {
    ...cfg, id: String(Date.now()) + Math.floor(Math.random() * 1000),
    anio, anioNac: anio - 20, edad: 20, turno: 0, st, lugar: 'ba', lugaresVividos: [],
    flags: {}, obra: [], premios: [], cameos: [], antologia: [], log: [], paginas: 20,
    vistos: {}, ultCrisis: -9, fin: null, epitafio: '',
    arcosSorteados: sorteables.slice(0, MODOS[cfg.modo].arcos), arcos: {},
    datos: { rival: azar(RIVALES), hijo: Math.random() < 0.5 ? 'Tu hijo' : 'Tu hija' },
  };
  S.log.push(`${anio}: llega a Buenos Aires con un cuaderno y veinte años.`);
  siguienteTurno();
}

// ---------------- Ciclo de turnos ----------------
function pasarTiempo(s) {
  const m = MODOS[s.modo];
  const dt = m.anios;
  s.anio += dt; s.edad += dt;
  const st = s.st;
  st.pla = clamp(st.pla - 1.4 * dt * m.dureza + (s.flags.profesor ? 3 * dt : 0) + (s.flags.abogado ? 3 * dt : 0) + (s.flags.vendido ? 1.5 * dt : 0) + s.obra.length * 0.5 * dt);
  let dSal = (st.vic / 40) * dt * m.dureza;
  if (s.flags.enfermo) dSal += 1 * dt;
  if (s.edad > 55) dSal += 0.6 * dt;
  if (s.edad > 68) dSal += 1.3 * dt;
  if (s.edad > 78) dSal += 2.5 * dt;
  st.sal = clamp(st.sal - dSal);
  if (s.modo === 'maldito') st.vic = clamp(st.vic + 0.9 * dt);
  st.ani = clamp(st.ani + (50 - st.ani) * 0.06 * dt - (st.pla < 10 ? 1 * dt : 0) - (st.sal < 30 ? 1 * dt : 0));
  st.fam = clamp(st.fam - 0.5 * dt);
  s.paginas += Math.round((5 + st.tal / 25) * dt);
  for (const k in st) st[k] = Math.round(st[k]);
}

function elegible(ev, s) {
  if (!ev.rep && s.vistos[ev.id]) return false;
  if (ev.ba && s.lugar !== 'ba') return false;
  if (ev.cond && !ev.cond(s)) return false;
  return true;
}

function capituloListo(ev, s) {
  const st = s.arcos[ev.arco];
  const gap = ev.gap ?? (MODOS[s.modo].anios > 3 ? 1 : 2);
  if (ev.paso === 'inicio' && !st) {
    if (!s.arcosSorteados.includes(ev.arco)) return false;
  } else {
    if (!st || st.paso !== ev.paso) return false;
    if (s.turno - st.ult < gap) return false;
  }
  return !ev.cond || ev.cond(s);
}

function sortearPonderado(lista) {
  const total = lista.reduce((a, e) => a + (e.w ?? 10), 0);
  let r = Math.random() * total;
  for (const e of lista) { r -= (e.w ?? 10); if (r <= 0) return e; }
  return lista[lista.length - 1];
}

function siguienteTurno() {
  const s = S;
  const m = MODOS[s.modo];
  if (s.turno > 0) pasarTiempo(s);
  s.turno++;
  s._mudanza = '';

  if (s.st.sal <= 0) return terminar(s.st.vic >= 55 ? 'cirrosis' : (s.edad >= 70 ? 'vejez' : 'enfermedad'));
  if (s.turno > m.turnos) return terminar('vejez');

  guardar();

  // 1) Crisis
  if (s.turno - s.ultCrisis >= 2) {
    const cr = CRISIS.filter(e => elegible(e, s));
    if (cr.length) { s.ultCrisis = s.turno; return jugarEvento(cr[0]); }
  }
  // 2) Historia argentina (desde afuera también se vive)
  const hist = HISTORIA.filter(e => !s.vistos[e.id] && e.anio <= s.anio && e.anio > s.anio - 7 && e.anio >= s.anioNac + 20);
  if (hist.length) return jugarEvento(hist.sort((a, b) => a.anio - b.anio)[0]);
  // 3) Consagración
  const cons = CONSAGRACION.filter(e => elegible(e, s));
  if (cons.length && Math.random() < 0.55) return jugarEvento(cons[0]);
  // 4) Historias con hilo
  const caps = ARCOS.filter(e => capituloListo(e, s));
  const urgente = caps.find(e => e.paso !== 'inicio');
  if (caps.length && Math.random() < (urgente ? 0.7 : 0.4)) return jugarEvento(urgente || azar(caps));
  // 5) Manuscrito listo
  if (s.paginas >= 100 && Math.random() < 0.75) return jugarEvento(EVENTOS.find(e => e.id === 'manuscrito_terminado'));
  // 6) Qué hacés con este tiempo
  if (s.turno % m.hubCada === 0) return mostrarHub();
  // 7) Evento suelto (afuera, pesan más los del lugar)
  const pool = s.lugar === 'ba' ? EVENTOS : [...EVENTOS, ...EVENTOS_AFUERA.map(e => ({ ...e, w: (e.w ?? 10) * 2.5 }))];
  return jugarEventoAzar(pool);
}

function jugarEventoAzar(lista) {
  const s = S;
  let candidatos = lista.filter(e => elegible(e, s) && e.id !== 'manuscrito_terminado');
  for (let i = 0; i < 12 && candidatos.length; i++) {
    const ev = sortearPonderado(candidatos);
    const c = sortearCtx(ev.ctx, s);
    if (c) return jugarEvento(ev, c);
    candidatos = candidatos.filter(x => x !== ev);
  }
  return mostrarHub();
}

// ---------------- Pantalla de evento ----------------
function jugarEvento(ev, ctx) {
  const s = S;
  CTX = ctx || sortearCtx(ev.ctx, s) || {};
  if (ev.id) s.vistos[ev.id] = true;
  if (ev.efecto) ev.efecto(s);
  const todas = (ev.opsFn ? ev.opsFn(s) : ev.ops).filter(o => !o.c || o.c(s));
  const ops = todas.slice(0, MAX_OPS);
  const esHistoria = ev.anio != null;
  let sello = '';
  if (esHistoria) sello = `Historia argentina · ${ev.anio}${s.lugar !== 'ba' ? ' · lo vivís desde ' + LUGARES[s.lugar].n : ''}`;
  else if (ev.arco) sello = `${ARCOS_INFO[ev.arco]}`;
  else if (EVENTOS_AFUERA.some(e => e.id === ev.id)) sello = LUGARES[s.lugar].n;
  const nota = ev.id === 'noche_oscura' || ev.id === 'confirmar_final'
    ? '<p class="nota-ayuda">Esto es un juego. Si en la vida real estás pasando por algo así, hablá con alguien. En Argentina: <b>135</b> (CABA y GBA, gratis) o <b>(011) 5275-1135</b> desde todo el país, las 24 horas.</p>' : '';
  pintar(`
    ${barraEstado()}
    <section class="tarjeta evento ${esHistoria ? 'historia' : ''} ${ev.arco ? 'arco' : ''}">
      ${sello ? `<div class="sello">${esc(sello)}</div>` : ''}
      <p class="texto">${esc(rellenar(ev.t, s))}</p>
      <div class="opciones">
        ${ops.map((o, i) => `<button class="opcion" data-i="${i}">${esc(rellenar(o.t, s))}${o.des ? ' <span class="chip-des">✍️ desafío</span>' : ''}</button>`).join('')}
      </div>
      ${nota}
    </section>`);
  document.querySelectorAll('.opcion').forEach(b => b.onclick = () => elegirOpcion(ev, ops[+b.dataset.i]));
}

function resolverP(p, s) { return typeof p === 'function' ? p(s) : p; }
const sinDes = op => { const { des, p, ok, ko, libro, premio, fin, sig, ...resto } = op; return resto; };

function elegirOpcion(ev, op) {
  const s = S;
  if (op.sig) {
    const sig = [...EVENTOS, ...CRISIS, ...EVENTOS_BAR].find(e => e.id === op.sig);
    return jugarEvento(sig, CTX);
  }
  if (op.fin) return terminar(op.fin);
  if (op.cameo && CTX.cameo && !s.cameos.includes(CTX.cameo.n)) {
    s.cameos.push(CTX.cameo.n);
    s.log.push(`${Math.floor(s.anio)}: conoce a ${CTX.cameo.n}${CTX.bar ? ' en ' + CTX.bar.n : ''}.`);
  }
  if (op.premio) return flujoPremio(CTX.premio);
  if (op.libro) return flujoLibro(op.libro.via);
  if (op.des) {
    const tipo = Array.isArray(op.des.tipo) ? azar(op.des.tipo) : op.des.tipo;
    return mostrarDesafio(tipo, (res) => {
      const rama = res.puntaje >= (op.des.umbral ?? 55) ? op.des.ok : op.des.ko;
      const d1 = aplicarRama(sinDes(op), s);
      finalizar(ev, op, rama, d1, res);
    });
  }
  const d1 = aplicarRama(sinDes(op), s);
  let rama = null;
  if (op.p != null) rama = Math.random() < resolverP(op.p, s) ? op.ok : op.ko;
  finalizar(ev, op, rama, d1, null);
}

function finalizar(ev, op, rama, delta, res) {
  const s = S;
  if (rama) delta = sumarDeltas(delta, aplicarRama(rama, s));
  // avance de la historia con hilo
  if (ev.arco) {
    const ap = rama?.ap ?? op.ap;
    s.arcos[ev.arco] = { paso: ap || 'fin', ult: s.turno };
    if (!ap) s.log.push(`${Math.floor(s.anio)}: se cierra la historia de “${ARCOS_INFO[ev.arco]}”.`);
  }
  if (ev.post) ev.post(s);
  if (rama?.fin) return terminar(rama.fin);
  if (rama?.libro) return flujoLibro(rama.libro.via, rellenar(rama.r, s));
  const texto = [rellenar(rama ? rama.r : op.r, s), s._mudanza].filter(Boolean).join(' ');
  s._mudanza = '';
  mostrarResultado(texto, delta, res);
}

function aplicarRama(rama, s) {
  if (!rama) return {};
  const d = aplicarFx(rama.fx, s);
  if (rama.paginas) sumarPaginas(rama.paginas, s);
  if (rama.flag) {
    s.flags[rama.flag] = true;
    const textos = { exilio: 'se exilia', profesor: 'empieza a dar clases en Filosofía y Letras', pareja: 'se enamora', hijo: 'tiene un hijo', vendido: 'escribe por encargo', agente: 'consigue agente literaria', politico: 'se compromete políticamente', abogado: 'estudia Derecho', enfermo: 'enferma', bilingue: 'empieza a escribir en otro idioma', robo: 'publica como propio un manuscrito ajeno', heteronimo: 'publica en secreto con otro nombre' };
    if (textos[rama.flag]) s.log.push(`${Math.floor(s.anio)}: ${textos[rama.flag]}.`);
  }
  if (rama.unflag) s.flags[rama.unflag] = false;
  if (rama.abre && !s.arcos[rama.abre.id]) s.arcos[rama.abre.id] = { paso: rama.abre.paso, ult: s.turno };
  if (rama.run) rama.run(s);
  if (rama.mudar) s._mudanza = mudar(s, rama.mudar);
  return d;
}

function sumarDeltas(a, b) {
  const r = { ...a };
  for (const k in b) r[k] = (r[k] || 0) + b[k];
  return r;
}

function chipsDelta(delta) {
  const ks = Object.keys(delta).filter(k => delta[k]);
  if (!ks.length) return '';
  return `<div class="deltas">${ks.map(k => {
    const v = delta[k];
    const bueno = k === 'vic' ? v < 0 : v > 0;
    return `<span class="delta ${bueno ? 'bien' : 'mal'}">${STATS[k].ico} ${STATS[k].n} ${v > 0 ? '+' : ''}${v}</span>`;
  }).join('')}</div>`;
}

function mostrarResultado(texto, delta, desafio) {
  guardar();
  pintar(`
    ${barraEstado()}
    <section class="tarjeta resultado">
      ${desafio ? bloqueCorreccion(desafio) : ''}
      <p class="texto">${esc(texto)}</p>
      ${chipsDelta(delta)}
      <button class="primario" id="seguir">Seguir →</button>
    </section>`);
  $('#seguir').onclick = siguienteTurno;
}

// ---------------- Qué hacés con este tiempo (3 opciones) ----------------
function mostrarHub() {
  const s = S;
  const enCasa = s.lugar === 'ba';
  const destino = enCasa ? destinoAzar(s, Math.random() < 0.35) : null;
  const pool = [
    { t: 'Salir de bares', d: 'Ahí está la literatura que no está en los libros.', bares: true, w: 10 },
    { t: 'Trabajar de lo que sea', d: 'Plata para el alquiler, menos tiempo para escribir.', fx: { pla: 16, ani: -3, tal: -1 }, paginas: -5, r: 'Cumplís horario. Escribís en los recreos, en el colectivo, en el baño.', w: s.st.pla < 40 ? 9 : 2 },
    enCasa && destino !== 'ba' && s.edad < 70 && { t: `Irte a vivir a ${LUGARES[destino].n}`, d: capitalizar(LUGARES[destino].d) + '.', c: s.st.pla >= 8 || LUGARES[destino].lis, fx: { pla: -8, ani: 6 }, mudar: destino, r: 'Hacés una valija con tres libros y una muda de ropa.', w: 5 },
    !enCasa && { t: 'Volver a Buenos Aires', d: 'Volver, con la frente marchita.', mudar: 'ba', fx: { ani: 6 }, r: 'Ezeiza, taxi, autopista. La ciudad te recibe como si nunca te hubieras ido.', w: 7 },
    !enCasa && { t: 'Mudarte a otra ciudad', d: 'Ya que estás afuera, seguir de largo.', mudar: 'random', fx: { pla: -6, con: 2 }, r: 'Otra valija, otro idioma, otra ventana.', w: 3 },
    { t: 'Dar un taller literario', d: 'Plata, discípulos y paciencia.', c: s.obra.length > 0 || s.st.pre >= 25, fx: { pla: 9, con: 5, ani: 2, tal: -1 }, r: 'Tus alumnos escriben sobre sus abuelas. Algunos, muy bien. Te da miedo.', w: 3 },
    { t: 'Presentarte a un premio', d: 'Sobre cerrado, seudónimo y fe.', c: s.obra.length > 0, premio: true, w: 5 },
    { t: 'Dejar el alcohol', d: 'Un tiempo. Por la salud.', c: s.st.vic >= 35, fx: { vic: -18, sal: 8, ani: -4 }, r: 'Los primeros días tiemblan las manos. Después tiembla menos todo.', w: 8 },
    { t: 'Irte unos meses a un pueblo de las sierras de Córdoba', d: 'Aire puro, ni una librería en 50 kilómetros.', fx: { sal: 10, ani: 8, pla: -6, con: -2 }, paginas: 15, r: 'Dormís, caminás, mirás pájaros. Volvés con la cara curtida y un cuaderno a la mitad.', w: s.st.sal < 50 || s.st.ani < 40 ? 7 : 2 },
  ].filter(a => a && a.c !== false);
  const elegidas = [{ t: 'Encerrarte a escribir', d: 'Páginas, a costa del cuerpo y los amigos.', fx: { sal: -3, ani: -2, con: -2, tal: 2 }, paginas: 45, r: 'Escribís como si te persiguieran. Avanzás mucho.' }];
  let resto = pool;
  while (elegidas.length < 3 && resto.length) {
    const a = sortearPonderado(resto);
    elegidas.push(a);
    resto = resto.filter(x => x !== a);
  }

  pintar(`
    ${barraEstado()}
    <section class="tarjeta hub">
      <div class="sello">${Math.floor(s.anio)} · ${Math.floor(s.edad)} años · ${esc(LUGARES[s.lugar].n)}</div>
      <p class="texto">¿Qué hacés con este tiempo?</p>
      <div class="opciones">
        ${elegidas.map((a, i) => `<button class="opcion" data-i="${i}"><b>${esc(G(a.t))}</b><small>${esc(G(a.d))}</small></button>`).join('')}
      </div>
    </section>`);
  document.querySelectorAll('.opcion').forEach(b => b.onclick = () => {
    const a = elegidas[+b.dataset.i];
    if (a.bares) return elegirBar();
    if (a.premio) {
      const c = sortearCtx(['premio'], s);
      return c ? flujoPremio(c.premio) : mostrarResultado('No hay convocatorias abiertas este año.', {});
    }
    const d = aplicarRama(a, s);
    const texto = [G(a.r), s._mudanza].filter(Boolean).join(' ');
    s._mudanza = '';
    mostrarResultado(texto, d);
  });
}

function elegirBar() {
  const s = S;
  const bares = disponibles(BARES, s).sort(() => Math.random() - 0.5).slice(0, 3);
  pintar(`
    ${barraEstado()}
    <section class="tarjeta hub">
      <p class="texto">¿A dónde vas esta noche?</p>
      <div class="opciones">
        ${bares.map((b, i) => `<button class="opcion" data-i="${i}"><b>${esc(capitalizar(b.n))}</b><small>${esc(b.d)}</small></button>`).join('')}
      </div>
    </section>`);
  document.querySelectorAll('.opcion').forEach(b => b.onclick = () => {
    const bar = bares[+b.dataset.i];
    s.baresVisitados = s.baresVisitados || {};
    s.baresVisitados[bar.n] = (s.baresVisitados[bar.n] || 0) + 1;
    const cand = EVENTOS_BAR.filter(e => !e.cond || e.cond(s));
    for (let i = 0; i < 12; i++) {
      const ev = sortearPonderado(cand);
      const c = sortearCtx(ev.ctx, s);
      if (c) { c.bar = bar; return jugarEvento({ ...ev, rep: true }, c); }
    }
    jugarEvento({ ...EVENTOS_BAR.find(e => e.id === 'bar_ginebra') }, { bar });
  });
}

// ---------------- Libros ----------------
function probEditorial(ed, s) {
  const t = s.st;
  let q;
  if (ed.tipo === 'pres') q = (t.tal * 0.5 + t.pre * 0.35 + t.con * 0.15) / 100;
  else if (ed.tipo === 'com') q = (t.fam * 0.45 + t.con * 0.35 + t.tal * 0.2) / 100;
  else if (ed.tipo === 'indie') q = (t.tal * 0.6 + t.con * 0.4) / 100;
  else q = (t.con * 0.6 + t.tal * 0.4) / 100;
  const primerLibro = s.obra.length === 0 ? 0.2 : 0;
  return clamp(q * 1.25 + 0.1 + primerLibro + s.obra.length * 0.05, 0.25, 0.92);
}

function flujoLibro(via, previo) {
  const s = S;
  const ed = via === 'editorial' ? (CTX.editorial || sortearCtx(['editorial'], s).editorial) : null;
  const diario = via === 'folletin' ? (sortearCtx(['prensa'], s)?.prensa?.n || 'un diario') : null;
  mostrarDesafio('titulo', (resT) => {
    const titulo = resT.texto.trim() || 'Sin título';
    const acepta = via !== 'editorial' || Math.random() < probEditorial(ed, s);
    let delta = {};
    let texto;
    if (!acepta) {
      delta = aplicarFx({ ani: -10 }, s);
      texto = `${ed.n} te devuelve “${titulo}” con una carta de formulario: “No se ajusta a nuestra línea editorial”. El manuscrito sigue ahí, esperando otra puerta.`;
      return mostrarResultado([previo, texto].filter(Boolean).join(' '), delta, resT);
    }
    const bonus = Math.round((resT.puntaje - 50) / 10);
    let fx;
    if (via === 'auto') fx = { ani: 8, fam: 2 + bonus, pre: -1, pla: -15 };
    else if (via === 'folletin') fx = { ani: 8, fam: 8 + bonus, pre: -2, pla: 8 };
    else if (ed.tipo === 'pres') fx = { ani: 12, fam: 4 + bonus, pre: 10, pla: 4 };
    else if (ed.tipo === 'com') fx = { ani: 10, fam: 10 + bonus, pre: 1, pla: 14 };
    else if (ed.tipo === 'indie') fx = { ani: 12, fam: 5 + bonus, pre: 7, pla: 2, con: 3 };
    else fx = { ani: 10, fam: 6 + bonus, pre: 4, pla: 2, con: 5 };
    delta = aplicarFx(fx, s);
    s.paginas = Math.max(0, s.paginas - 100);
    const frase = [...s.antologia].reverse().find(a => (a.tipo === 'primera_frase' || a.tipo === 'continuar') && !a.usada);
    if (frase) frase.usada = true;
    const editorial = ed ? ed.n : via === 'folletin' ? `por entregas en ${diario}` : 'edición de autor';
    const libro = { titulo, anio: Math.floor(s.anio), editorial, frase: frase?.texto || '' };
    s.obra.push(libro);
    s.log.push(`${libro.anio}: publica “${titulo}” (${editorial}).`);
    if (ed) texto = `${ed.n} acepta “${titulo}”. Un día llega la caja con los ejemplares. Abrís uno, lo olés, y por un segundo todo tiene sentido.`;
    else if (via === 'folletin') texto = `“${titulo}” sale por entregas en ${diario}. Los lectores esperan el capítulo de cada domingo; una señora te para en la calle para preguntarte si el protagonista se salva.`;
    else texto = `Imprimís trescientos ejemplares de “${titulo}” en una imprenta de Avellaneda. La mitad terminan debajo de tu cama. La otra mitad, en manos de alguien.`;
    if (s.obra.length === 1) texto += ' Es tu primer libro. Nadie te lo puede sacar.';
    mostrarResultadoConExtra([previo, texto].filter(Boolean).join(' '), delta, resT, 'dedicatoria');
  });
}

function mostrarResultadoConExtra(texto, delta, res, tipoExtra) {
  guardar();
  pintar(`
    ${barraEstado()}
    <section class="tarjeta resultado">
      ${bloqueCorreccion(res)}
      <p class="texto">${esc(texto)}</p>
      ${chipsDelta(delta)}
      <div class="fila">
        <button class="secundario" id="extra">✍️ Escribir la dedicatoria</button>
        <button class="primario" id="seguir">Seguir →</button>
      </div>
    </section>`);
  $('#seguir').onclick = siguienteTurno;
  $('#extra').onclick = () => mostrarDesafio(tipoExtra, (r) => {
    const ult = S.obra[S.obra.length - 1];
    if (ult) ult[tipoExtra] = r.texto;
    const d = aplicarFx({ ani: Math.round((r.puntaje - 50) / 12) }, S);
    mostrarResultado('Queda impresa en la primera página. Para siempre, o hasta la próxima reedición.', d, r);
  });
}

// ---------------- Premios ----------------
function flujoPremio(premio) {
  const s = S;
  if (!premio) return mostrarResultado('No hay convocatorias este año.', {});
  const t = s.st;
  const q = (t.tal * 0.45 + t.pre * 0.35 + t.con * 0.2) / 100;
  const prob = clamp(q * 1.25 - 0.13 * (premio.niv - 1) - 0.08 + (s.premios.length ? 0.05 : 0), 0.04, 0.85);
  if (Math.random() < prob) {
    s.premios.push({ n: premio.n, anio: Math.floor(s.anio), niv: premio.niv });
    s.log.push(`${Math.floor(s.anio)}: gana el ${premio.n}.`);
    const d = aplicarFx({ pre: 4 * premio.niv, fam: 4 * premio.niv, pla: 6 * premio.niv, ani: 12 }, s);
    const texto = `¡Ganaste el ${premio.n}! El jurado destacó “una voz singular”, que es lo que dicen siempre, pero esta vez es sobre vos.`;
    if (premio.niv >= 2) return pintarConDesafioOpcional(texto, d, 'discurso', 'Dar el discurso de aceptación');
    return mostrarResultado(texto, d);
  }
  const d = aplicarFx({ ani: -6 }, s);
  mostrarResultado(azar([
    `El ${premio.n} se lo dan a un amigo del jurado. Lo sabías. Igual duele.`,
    `Quedás finalista del ${premio.n}. Mención especial. Te dan un diploma y un sándwich de miga.`,
    `El ${premio.n} queda desierto. Ni siquiera perdiste contra alguien: perdiste contra la nada.`,
  ]), d);
}

function pintarConDesafioOpcional(texto, delta, tipo, etiqueta) {
  guardar();
  pintar(`
    ${barraEstado()}
    <section class="tarjeta resultado">
      <p class="texto">${esc(texto)}</p>
      ${chipsDelta(delta)}
      <div class="fila">
        <button class="secundario" id="extra">✍️ ${esc(etiqueta)}</button>
        <button class="primario" id="seguir">Seguir →</button>
      </div>
    </section>`);
  $('#seguir').onclick = siguienteTurno;
  $('#extra').onclick = () => mostrarDesafio(tipo, (r) => {
    const d = aplicarFx({ fam: Math.round((r.puntaje - 40) / 8), ani: Math.round((r.puntaje - 50) / 10) }, S);
    mostrarResultado(r.puntaje >= 60 ? 'Ovación. Tu discurso circula al día siguiente en todas las redacciones.' : 'Aplausos de compromiso. Alguien tose en la tercera fila.', d, r);
  });
}

// ---------------- Desafíos de escritura ----------------
function mostrarDesafio(tipo, alTerminar) {
  const s = S;
  const d = DESAFIOS[tipo];
  const prep = prepararDesafio(tipo, s);
  const extra = prep.extra;
  const filas = Math.max(2, Math.min(14, d.lineas + 1));
  pintar(`
    ${barraEstado()}
    <section class="tarjeta desafio">
      <div class="sello">✍️ Desafío · ${esc(d.titulo)}</div>
      <p class="texto">${esc(prep.consigna)}</p>
      ${prep.previo ? `<blockquote class="poema">${prep.previo.map(esc).join('<br>')}<span class="hueco"> …</span></blockquote>` : ''}
      <textarea id="escrito" rows="${filas}" maxlength="1500"></textarea>
      <div class="contador" id="contador"></div>
      <div class="fila">
        <button class="secundario" id="blanco">Me quedo en blanco</button>
        <button class="primario" id="entregar">Entregar</button>
      </div>
    </section>`);
  const ta = $('#escrito');
  ta.focus();
  ta.oninput = () => {
    const v = ta.value;
    const lineas = v.split('\n').filter(x => x.trim());
    let info = `${palabrasDe(v).length} palabras`;
    if (tipo === 'verso' && v.trim()) info += ` · ${silabasVerso(lineas[0] || '')} sílabas · rima: ${riman(ultimaPalabra(lineas[0] || ''), extra.rimaCon)}`;
    if (['copla', 'haiku', 'soneto'].includes(tipo) && v.trim()) info += ` · ${lineas.length} versos · sílabas: ${lineas.map(silabasVerso).join(' · ')}`;
    if (tipo === 'acrostico') info += ` · ${lineas.map(l => l[0]?.toUpperCase()).join('')} / ${extra.letras.join('')}`;
    if (tipo === 'lipograma') info += ` · letras E: ${(v.match(/[eéEÉ]/g) || []).length}`;
    if (tipo === 'palabras') info += ` · usadas: ${extra.lista.filter(w => v.toLowerCase().includes(w.toLowerCase().slice(0, Math.max(4, w.length - 1)))).length}/5`;
    $('#contador').textContent = info;
  };
  const entregar = (texto) => {
    const res = corregir(tipo, texto, s, extra);
    res.texto = texto.trim();
    res.tipo = tipo;
    if (texto.trim()) {
      s.antologia.push({
        tipo, titulo: d.titulo, texto: texto.trim(), puntaje: res.puntaje,
        anio: Math.floor(s.anio), edad: Math.floor(s.edad), previo: prep.previo ? prep.previo.join('\n') : null,
      });
    }
    alTerminar(res);
  };
  $('#entregar').onclick = () => entregar(ta.value);
  $('#blanco').onclick = () => entregar('');
}

function bloqueCorreccion(res) {
  const [v, frase] = veredicto(res.puntaje);
  const prensa = disponibles(PRENSA, S, 'ba');
  const medio = prensa.length ? azar(prensa).n : 'la crítica';
  return `
    <div class="correccion">
      ${res.texto ? `<blockquote class="escrito">${esc(res.texto).replace(/\n/g, '<br>')}</blockquote>` : ''}
      <div class="puntaje"><span class="num">${res.puntaje}</span><span class="veredicto">${esc(v)}</span></div>
      <p class="critica">Según ${esc(medio)}: “${esc(frase)}”</p>
      ${res.notas.length ? `<ul class="notas">${res.notas.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
    </div>`;
}

// ---------------- Barra de estado ----------------
function barraEstado() {
  const s = S;
  const m = MODOS[s.modo];
  const prog = Math.min(100, Math.round((s.turno / m.turnos) * 100));
  return `
    <header class="estado">
      <div class="quien">
        <div><b>${esc(s.seud)}</b> <span class="sub">${esc(G(ARQUETIPOS[s.arq].n))} · ${esc(G(GENEROS[s.gen].n))}</span></div>
        <div class="sub">${Math.floor(s.anio)} · ${Math.floor(s.edad)} años · 📍 ${esc(LUGARES[s.lugar].n)} · ${s.obra.length} ${s.obra.length === 1 ? 'libro' : 'libros'} · ${s.premios.length} premios</div>
      </div>
      <div class="stats">
        ${Object.keys(STATS).map(k => `
          <div class="stat ${k === 'vic' ? 'inv' : ''}" title="${STATS[k].n}">
            <span class="ico">${STATS[k].ico}</span>
            <span class="barra"><i style="width:${s.st[k]}%"></i></span>
            <span class="lbl">${STATS[k].n}</span>
          </div>`).join('')}
      </div>
      <div class="paginas" title="Cuando llegás a 100 páginas tenés un manuscrito">📄 Manuscrito: <span class="barra"><i style="width:${Math.min(100, s.paginas)}%"></i></span> ${Math.min(100, s.paginas)}/100</div>
      <div class="progreso"><i style="width:${prog}%"></i></div>
    </header>`;
}

function pintar(html) {
  app().innerHTML = html;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---------------- Final ----------------
function terminar(causa) {
  const s = S;
  s.fin = FINALES[causa] ? causa : 'vejez';
  borrarGuardado();
  registrarFinal(s.fin);
  mostrarDesafio('epitafio', (res) => {
    s.epitafio = res.texto;
    mostrarFinal();
  });
}

function legado(s) {
  const st = s.st;
  const cerv = s.premios.some(p => p.niv === 4);
  if (s.flags.nobel) return ['Premio Nobel', 'La Academia Sueca le puso en la historia. La historia le puso en los manuales escolares, que es otra forma de morir.'];
  if (s.flags.nobelRechazado) return ['Quien rechazó el Nobel', 'El gesto más famoso de su carrera fue decir que no.'];
  if (cerv) return ['Clásico de la lengua', 'Su nombre está en una calle, en un colegio y en una lista de lecturas obligatorias.'];
  if (!s.obra.length) return ['Inédit{o|a|e} etern{o|a|e}', 'Nunca publicó. Sus cuadernos están en una caja, en un placard, esperando a alguien.'];
  if (st.pre >= 70 && st.fam >= 55) return ['Clásico argentino', 'Le leen en el secundario y le citan en los bares. Las dos cosas a la vez, que es rarísimo.'];
  if (st.tal >= 70 && s.edad < 55 && st.fam < 45) return ['Leyenda póstuma', 'En vida no le leyó nadie. Diez años después de su muerte lo descubrió una editorial independiente y ahora es de culto.'];
  if (st.pre >= 55 && st.fam < 45) return ['Escritor{|a|e} de culto', 'Pocos lectores, pero fanáticos. Hay gente que se tatuó sus versos.'];
  if (st.fam >= 55 && st.pre < 35) return ['Best-seller olvidable', 'Vendió muchísimo. Sus libros hoy se consiguen a cien pesos en las mesas de saldo de Corrientes.'];
  if (st.vic >= 60) return ['Poeta maldit{o|a|e}', 'De sus libros se habla poco. De sus noches, todavía se habla en los bares.'];
  if (s.premios.length >= 2) return ['Escritor{|a|e} premiad{o|a|e}', 'Tuvo premios, reseñas y una vida digna. Le faltó ese libro que lo cambia todo. O no.'];
  return ['Nota al pie', 'Aparece en una nota al pie de una tesis doctoral. Alguien, algún día, la va a leer.'];
}

function listaY(arr) { return arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' y ' + arr[arr.length - 1]; }

function obituario(s) {
  const a = Math.floor(s.anio);
  const e = Math.floor(s.edad);
  const partes = [];
  partes.push(`${s.seud}${s.seud !== s.nombre ? ` (${s.nombre})` : ''} nació en ${s.anioNac} y fue ${G(GENEROS[s.gen].n).toLowerCase()}.`);
  if (s.obra.length) partes.push(`Publicó ${s.obra.length === 1 ? 'un solo libro' : s.obra.length + ' libros'}: ${s.obra.map(l => `“${l.titulo}” (${l.anio})`).join(', ')}.`);
  else partes.push('No llegó a publicar ningún libro.');
  if (s.premios.length) partes.push(`Recibió ${s.premios.map(p => `el ${p.n} (${p.anio})`).join(', ')}.`);
  if (s.cameos.length) partes.push(`Compartió mesa con ${listaY(s.cameos.slice(0, 6))}.`);
  if (s.lugaresVividos?.length) partes.push(`Vivió en ${listaY(s.lugaresVividos.map(l => LUGARES[l].n))}.`);
  if (s.flags.exilio) partes.push('Conoció el exilio.');
  if (s.flags.profesor) partes.push('Fue profesor{|a|e} en Filosofía y Letras.');
  if (s.flags.bilingue) partes.push('Terminó escribiendo en otro idioma.');
  const fb = s.baresVisitados ? Object.entries(s.baresVisitados).sort((x, y) => y[1] - x[1])[0] : null;
  if (fb) partes.push(`Su mesa de siempre estaba en ${fb[0]}.`);
  partes.push(FINALES[s.fin].obit(s, a, e));
  if (s.flags.legadoJardin || (s.flags.enterrado && !s.arcos.enterrado?.paso?.startsWith?.('fin'))) partes.push('Décadas después, al remodelar una casa, alguien encontró un manuscrito suyo enterrado en una lata debajo de un limonero.');
  if (s.flags.botella) partes.push('Dicen que una botella con uno de sus manuscritos apareció en una playa de Chile.');
  if (s.flags.robo) partes.push('Su mejor libro, según se supo después, no lo había escrito.');
  return G(partes.join(' '), s.genero);
}

function mostrarFinal() {
  const s = S;
  const [titulo, bajada] = legado(s).map(x => G(x, s.genero));
  recordarDifunto(s, titulo);
  const mejor = [...s.antologia].sort((a, b) => b.puntaje - a.puntaje)[0];
  const fin = FINALES[s.fin];
  const total = Object.keys(FINALES).length;
  const vistos = Object.keys(FINALES_VISTOS).filter(k => FINALES[k]).length;
  const ayuda = s.fin === 'suicidio' ? `
    <div class="nota-ayuda grande">
      Esto es un juego. Si en la vida real estás pasando por algo así, no estás solo: hablá con alguien.
      En Argentina, el Centro de Asistencia al Suicida atiende las 24 horas: <b>135</b> (gratis desde CABA y GBA) o <b>(011) 5275-1135</b> desde todo el país.
    </div>` : '';
  pintar(`
    <section class="final">
      <div class="sello">${s.anioNac} – ${Math.floor(s.anio)} · Final: ${esc(G(fin.n))}${fin.secreto ? ' (secreto)' : ''}</div>
      <h1>${esc(s.seud)}</h1>
      <h2>${esc(titulo)}</h2>
      <p class="bajada">${esc(bajada)}</p>
      ${s.epitafio ? `<blockquote class="epitafio">${esc(s.epitafio).replace(/\n/g, '<br>')}</blockquote>` : ''}
      ${ayuda}
      <h3>Obituario</h3>
      <p class="obit">${esc(obituario(s))}</p>
      <h3>Al final de su vida</h3>
      <div class="stats final-stats">
        ${Object.keys(STATS).map(k => `<div class="stat ${k === 'vic' ? 'inv' : ''}"><span class="ico">${STATS[k].ico}</span><span class="barra"><i style="width:${s.st[k]}%"></i></span><span class="lbl">${STATS[k].n} ${s.st[k]}</span></div>`).join('')}
      </div>
      ${s.obra.length ? `<h3>Obra</h3><ul class="obra">${s.obra.map(l => `<li><b>${esc(l.titulo)}</b> <span class="sub">(${l.anio}, ${esc(l.editorial)})</span>${l.dedicatoria ? `<br><i>${esc(l.dedicatoria)}</i>` : ''}${l.frase ? `<br>“${esc(l.frase)}”` : ''}</li>`).join('')}</ul>` : ''}
      ${s.antologia.length ? `<h3>Antología personal</h3><div class="antologia">${s.antologia.map(a => `
        <div class="pieza"><div class="sub">${esc(a.titulo)} · ${a.anio} · ${a.puntaje}/100</div>${a.previo ? `<div class="previo">${esc(a.previo).replace(/\n/g, '<br>')}</div>` : ''}<div>${esc(a.texto).replace(/\n/g, '<br>')}</div></div>`).join('')}</div>` : ''}
      <h3>Cronología</h3>
      <ul class="crono">${s.log.map(l => `<li>${esc(G(l, s.genero))}</li>`).join('')}</ul>
      <h3>Finales descubiertos: ${vistos} de ${total}</h3>
      ${listaFinales()}
      <div class="fila">
        <button class="secundario" id="imagen">📷 Descargar imagen</button>
        <button class="secundario" id="copiar">📋 Copiar resumen</button>
        <button class="primario" id="otra">Vivir otra vida</button>
      </div>
      <canvas id="lienzo" width="1080" height="1350" hidden></canvas>
    </section>`);
  $('#otra').onclick = portada;
  $('#imagen').onclick = () => descargarImagen(titulo, mejor);
  $('#copiar').onclick = () => {
    const txt = `📜 EL COPLERO\n${s.seud} (${s.anioNac}–${Math.floor(s.anio)})\n${titulo} · Final: ${G(fin.n, s.genero)}\n${s.obra.length} libros · ${s.premios.length} premios\n${mejor ? `“${mejor.texto}”` : ''}`;
    navigator.clipboard?.writeText(txt).then(() => { $('#copiar').textContent = '✅ Copiado'; }, () => {});
  };
}

function listaFinales() {
  return `<ul class="finales">${Object.entries(FINALES).map(([k, f]) => FINALES_VISTOS[k]
    ? `<li class="visto">${esc(G(f.n))}${f.secreto ? ' ✦' : ''}</li>`
    : `<li class="oculto">${f.secreto ? '??? ✦' : '???'}</li>`).join('')}</ul>`;
}

function envolver(ctx, texto, x, y, ancho, alto) {
  const palabras = texto.split(/\s+/);
  let linea = '';
  for (const p of palabras) {
    const prueba = linea ? linea + ' ' + p : p;
    if (ctx.measureText(prueba).width > ancho && linea) { ctx.fillText(linea, x, y); linea = p; y += alto; }
    else linea = prueba;
  }
  if (linea) ctx.fillText(linea, x, y);
  return y + alto;
}

function descargarImagen(titulo, mejor) {
  const s = S;
  const c = $('#lienzo');
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f3ecdf'; ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = '#2b2620'; ctx.lineWidth = 6; ctx.strokeRect(50, 50, 980, 1250);
  ctx.fillStyle = '#2b2620'; ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif'; ctx.fillText('EL COPLERO', 540, 150);
  ctx.font = '30px Georgia, serif'; ctx.fillText(`${s.anioNac} – ${Math.floor(s.anio)}`, 540, 260);
  ctx.font = 'bold 84px Georgia, serif'; envolver(ctx, s.seud, 540, 370, 880, 90);
  ctx.font = 'italic 54px Georgia, serif'; ctx.fillStyle = '#8a2c1f'; ctx.fillText(titulo, 540, 520);
  ctx.fillStyle = '#2b2620'; ctx.font = '34px Georgia, serif';
  ctx.fillText(`${G(GENEROS[s.gen].n)} · ${s.obra.length} libros · ${s.premios.length} premios`, 540, 600);
  if (mejor) {
    ctx.font = 'italic 40px Georgia, serif';
    const t = mejor.texto.replace(/\n/g, ' / ');
    envolver(ctx, `“${t.length > 220 ? t.slice(0, 217) + '…' : t}”`, 540, 740, 860, 56);
  }
  if (s.epitafio) {
    ctx.font = '30px Georgia, serif'; ctx.fillText('Epitafio:', 540, 1110);
    ctx.font = 'italic 34px Georgia, serif'; envolver(ctx, s.epitafio.replace(/\n/g, ' / ').slice(0, 120), 540, 1160, 860, 44);
  }
  ctx.font = '26px Georgia, serif'; ctx.fillText('¿Y vos qué escritor hubieras sido?', 540, 1270);
  const a = document.createElement('a');
  a.download = `coplero-${s.seud.replace(/\s+/g, '-').toLowerCase()}.png`;
  a.href = c.toDataURL('image/png');
  a.click();
}

// ---------------- Portada y creación de personaje ----------------
function portada() {
  const guardada = cargar();
  const vistos = Object.keys(FINALES_VISTOS).filter(k => FINALES[k]).length;
  pintar(`
    <section class="portada">
      <div class="sello">Un simulador de carrera literaria</div>
      <h1>El Coplero</h1>
      <p class="bajada">Encarná a un escritor en Buenos Aires (o en París, o en Tánger). Publicá, ganá premios, perdé amigos, tomá ginebra con Borges. Llegá al Nobel, a una nota al pie o a un final que nadie esperaba.</p>
      <div class="fila col">
        ${guardada && !guardada.fin ? `<button class="primario" id="continuar">Continuar la vida de ${esc(guardada.seud)} (${Math.floor(guardada.anio)})</button>` : ''}
        <button class="${guardada && !guardada.fin ? 'secundario' : 'primario'}" id="empezar">Empezar una vida nueva</button>
      </div>
      ${vistos ? `<div class="portada-finales"><p class="sub">Finales descubiertos: ${vistos} de ${Object.keys(FINALES).length}</p>${listaFinales()}</div>` : ''}
      ${DIFUNTOS.length ? `<p class="sub">Tus escritores anteriores: ${esc(DIFUNTOS.slice(0, 5).map(d => `${d.seud} (${d.anioNac}–${d.anioMuerte})`).join(', '))}. Quizás te los cruces.</p>` : ''}
      <p class="nota">Prototipo. Contiene alcohol, depresión, dictaduras y muerte: como la literatura argentina.</p>
    </section>`);
  if ($('#continuar')) $('#continuar').onclick = () => { S = guardada; siguienteTurno(); };
  $('#empezar').onclick = () => { borrarGuardado(); paso1({}); };
}

function pantallaEleccion(titulo, subtitulo, opciones, alElegir, volver, genero) {
  pintar(`
    <section class="tarjeta eleccion">
      <div class="sello">${esc(subtitulo)}</div>
      <p class="texto">${esc(titulo)}</p>
      <div class="opciones">
        ${opciones.map(([k, o]) => `<button class="opcion" data-k="${k}"><b>${esc(G(o.n, genero))}</b><small>${esc(G(o.d, genero))}</small></button>`).join('')}
      </div>
      ${volver ? '<button class="link" id="volver">← Volver</button>' : ''}
    </section>`);
  document.querySelectorAll('.opcion').forEach(b => b.onclick = () => alElegir(b.dataset.k));
  if (volver) $('#volver').onclick = volver;
}

function paso1(cfg) {
  pantallaEleccion('¿Qué intensidad querés?', 'Paso 1 de 6 · Modo', Object.entries(MODOS), k => paso2({ ...cfg, modo: k }), portada);
}
function paso2(cfg) {
  const ops = Object.entries(EPOCAS).map(([k, e]) => [k, { n: `${e.n} (${e.anio})`, d: e.d }]);
  pantallaEleccion('¿En qué época empezás a escribir?', 'Paso 2 de 6 · Época', ops, k => paso3({ ...cfg, epoca: k }), () => paso1(cfg));
}
function paso3(cfg) {
  pantallaEleccion('¿Cómo te nombra el juego?', 'Paso 3 de 6 · Quién sos', Object.entries(IDENTIDADES), k => paso4({ ...cfg, genero: k }), () => paso2(cfg));
}
function paso4(cfg) {
  pantallaEleccion(G('¿Qué clase de escritor{|a|e} sos?', cfg.genero), 'Paso 4 de 6 · Personalidad', Object.entries(ARQUETIPOS), k => paso5({ ...cfg, arq: k }), () => paso3(cfg), cfg.genero);
}
function paso5(cfg) {
  pantallaEleccion('¿Qué escribís?', 'Paso 5 de 6 · Género', Object.entries(GENEROS), k => paso6({ ...cfg, gen: k }), () => paso4(cfg), cfg.genero);
}

const NOMBRES = {
  m: ['Ernesto', 'Horacio', 'Raúl', 'Néstor', 'Aurelio', 'Ramón', 'Tomás', 'Bruno', 'Julián', 'Osvaldo'],
  f: ['Julia', 'Beatriz', 'Elvira', 'Olga', 'Delia', 'Inés', 'Celia', 'Lucía', 'Norma', 'Teresa'],
};
const APELLIDOS = ['Ferrari', 'Iturbe', 'Gómez Lynch', 'Rossi', 'Aldao', 'Pereyra', 'Sosa', 'Vidal', 'Lagos', 'Medina', 'Basualdo', 'Kaplan', 'Ortiz', 'Quiroga Paz', 'Benedetti Ruiz'];
const SEUDONIMOS = {
  m: ['El Tano Verso', 'Juan Sin Tinta', 'Pablo Grappa', 'El Mudo Ibáñez', 'Simón del Arrabal'],
  f: ['Lucía de la Niebla', 'Rosa Insomnio', 'Alba Tranvía', 'Delfina Óxido', 'Ceniza Ortiz'],
  x: ['Niebla Ortiz', 'Ceniza', 'Alex Tranvía', 'Sáez del Arrabal', 'Grappa'],
};

function paso6(cfg) {
  const lista = cfg.genero === 'x' ? [...NOMBRES.m, ...NOMBRES.f] : NOMBRES[cfg.genero];
  const nom = `${azar(lista)} ${azar(APELLIDOS)}`;
  pintar(`
    <section class="tarjeta eleccion">
      <div class="sello">Paso 6 de 6 · Nombre</div>
      <p class="texto">¿Cómo te llamás? ¿Y cómo vas a firmar?</p>
      <label>Nombre real<input id="nombre" value="${esc(nom)}" maxlength="40"></label>
      <label>Seudónimo (o tu nombre, si te animás)<input id="seud" value="${esc(azar(SEUDONIMOS[cfg.genero]))}" maxlength="40"></label>
      <div class="resumen sub">${esc(MODOS[cfg.modo].n)} · ${esc(EPOCAS[cfg.epoca].n)} · ${esc(G(ARQUETIPOS[cfg.arq].n, cfg.genero))} · ${esc(G(GENEROS[cfg.gen].n, cfg.genero))}</div>
      <div class="fila">
        <button class="link" id="volver">← Volver</button>
        <button class="primario" id="go">Empezar a vivir</button>
      </div>
    </section>`);
  $('#volver').onclick = () => paso5(cfg);
  $('#go').onclick = () => {
    const nombre = $('#nombre').value.trim() || nom;
    const seud = $('#seud').value.trim() || nombre;
    nuevaPartida({ ...cfg, nombre, seud });
  };
}

window.addEventListener('DOMContentLoaded', portada);
