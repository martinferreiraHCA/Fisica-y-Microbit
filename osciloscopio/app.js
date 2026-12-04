/* Osciloscopio · fisicabit
   El frente del instrumento: estado, mandos, medidas y lo que se le pide a cada fuente.
   - medir.js     cuentas (escalas, medidas, disparo por programa, espectro)
   - fuentes.js   micro:bit, entrada de audio y demostración
   - dibujo.js    la pantalla */

import { VDIV, SDIV, DIVX, POS_MAX, escalon, medir, autoajuste, espectro, pico, promediar, aCSV } from './medir.js';
import { FuenteMicrobit, FuenteAudio, FuenteDemo, RODILLO_DESDE, DEMO } from './fuentes.js';
import { Vista, COLORES } from './dibujo.js';
import { fmt, fmtHz, fmtT, fmtV, bonito } from '../generador/pantalla.js';
import { precargar, grabarHex } from '../generador/grabar.js';
import { hayUSB } from '../generador/microbit.js';

const FG = window.FGCore;
const $ = (s, r) => (r || document).querySelector(s);
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CLAVE = 'fisicabit_osciloscopio_v1';

/* ================= Estado ================= */
const canal = (on, pos, vdiv) => ({ on, vdiv, pos, acop: 'dc', sonda: 1, inv: false });
// Cada fuente recuerda sus propios mandos: la micro:bit mide de 0 a 3,3 V y el audio alrededor de cero
const ajustesDe = (f) => f === 'audio'
  ? { ch: [canal(true, 0, 0.2), canal(false, 0, 0.2), canal(false, 0, 0.2)], h: { sdiv: 0.002, pos: 0 }, trig: { modo: 'auto', canal: 0, sube: true, nivel: 0.05 } }
  : { ch: [canal(true, -3, 0.5), canal(f === 'demo', -3, 0.5), canal(false, -3, 0.5)], h: { sdiv: 0.005, pos: 0 }, trig: { modo: 'auto', canal: 0, sube: true, nivel: 1.65 } };
const estadoDef = () => ({
  v: 1, fuente: 'mb', sel: 0,
  por: { mb: ajustesDe('mb'), audio: ajustesDe('audio'), demo: ajustesDe('demo') },
  vista: { modo: 'yt', db: true, tramo: 1, medidas: true, cursores: 'no', ta: 3, tb: 7, va: 1, vb: -1, mate: 'no', promedio: 1, puntos: false },
  gen: { on: false, modo: 'pwm', wave: 'sine', freq: 50, vpp: 3.3, voff: 1.65, duty: 50 },
  mb: { vcc: 3.3 }, audio: { cal: 1 }
});
// Lo guardado se mezcla sobre los valores de fábrica: solo pasa lo que tiene el mismo tipo
function mezclar(def, x) {
  if (Array.isArray(def)) return def.map((d, i) => (x && Array.isArray(x) && i < x.length ? mezclar(d, x[i]) : d));
  if (def && typeof def === 'object') { const o = {}; for (const k of Object.keys(def)) o[k] = mezclar(def[k], x && typeof x === 'object' ? x[k] : undefined); return o; }
  if (typeof def === 'number') return typeof x === 'number' && Number.isFinite(x) ? x : def;
  return typeof x === typeof def ? x : def;
}
function validar(e) {
  if (!['mb', 'audio', 'demo'].includes(e.fuente)) e.fuente = 'mb';
  e.sel = lim(e.sel | 0, 0, 2);
  for (const f of ['mb', 'audio', 'demo']) {
    const a = e.por[f];
    for (const c of a.ch) { c.vdiv = escalon(VDIV, c.vdiv > 0 ? c.vdiv : 0.5, 0); c.pos = lim(c.pos, -POS_MAX, POS_MAX); if (!['dc', 'ac', 'gnd'].includes(c.acop)) c.acop = 'dc'; c.sonda = [1, 2, 10].includes(c.sonda) ? c.sonda : 1; }
    a.h.sdiv = escalon(SDIV, a.h.sdiv > 0 ? a.h.sdiv : 0.005, 0); a.h.pos = lim(a.h.pos, -4.6, 4.6);
    a.trig.canal = lim(a.trig.canal | 0, 0, 2); if (!['auto', 'normal'].includes(a.trig.modo)) a.trig.modo = 'auto'; a.trig.nivel = lim(a.trig.nivel, -100, 100);
  }
  const v = e.vista;
  if (!['yt', 'xy', 'fft'].includes(v.modo)) v.modo = 'yt';
  if (!['no', 't', 'v'].includes(v.cursores)) v.cursores = 'no';
  if (!['no', 'suma', 'resta', 'mult'].includes(v.mate)) v.mate = 'no';
  if (![1, 4, 16].includes(v.promedio)) v.promedio = 1;
  if (![1, 0.5, 0.2, 0.1].includes(v.tramo)) v.tramo = 1;
  const g = e.gen;
  if (!['pwm', 'ondas'].includes(g.modo)) g.modo = 'pwm';
  if (!['sine', 'square', 'triangle', 'sawup', 'dc'].includes(g.wave)) g.wave = 'sine';
  g.freq = lim(g.freq, g.modo === 'pwm' ? 4 : 0.01, g.modo === 'pwm' ? 5000 : 500); g.duty = lim(g.duty, 1, 99); g.vpp = lim(g.vpp, 0, 3.3); g.voff = lim(g.voff, 0, 3.3);
  e.mb.vcc = lim(e.mb.vcc, 1.8, 3.6); e.audio.cal = lim(e.audio.cal, 0.001, 100);
  return e;
}
let E = estadoDef();
try { const g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (g && g.v === 1) E = mezclar(estadoDef(), g); } catch (_) { /* sin memoria */ }
validar(E);
E.gen.on = false;                         // el generador incorporado arranca apagado
let reloj = 0;
const guardarLuego = () => { clearTimeout(reloj); reloj = setTimeout(() => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (_) {} }, 400); };

/* ================= Fuentes ================= */
const decir = (t, c) => { const e = $('#estado'); e.textContent = t || ''; e.className = c || ''; };
const F = {
  mb: new FuenteMicrobit({ estado: decir, cierre: () => { corriendo = false; decir('La micro:bit se desconectó', 'err'); armar(); sucio = true; } }),
  audio: new FuenteAudio(),
  demo: new FuenteDemo()
};
F.audio.nombres = ['IZQ', 'DER', '—']; F.demo.nombres = ['P0', 'P1', '—'];
const fu = () => F[E.fuente];
const A = () => E.por[E.fuente];
function enlazar() { F.mb.vcc = E.mb.vcc; F.audio.cal = E.audio.cal; F.mb.generador(E.gen); F.demo.generador(E.gen); }
const disponible = (i) => E.fuente === 'mb' ? !(i === 2 && E.gen.on) : (E.fuente === 'audio' ? !!F.audio.hay[i] : i < 2);

let corriendo = false, unico = false, forzado = null, espera = null, tPie = 0;
let ultima = null, acumulado = null, sucio = true, nTramas = 0, tEstado = '';
let mostrar = [null, null, null], med = [null, null, null], medias = [0, 0, 0], mate = null, medMate = null;
const giro = {};

// Lo que se le pide a la fuente, armado con los mandos
function pedido() {
  const a = A(), W = a.h.sdiv * DIVX, tc = a.trig.canal, c = a.ch[tc];
  const canales = a.ch.map((ch, i) => ch.on && disponible(i));
  const nivel = ((c.inv ? -a.trig.nivel : a.trig.nivel) + (c.acop === 'ac' ? medias[tc] : 0)) / c.sonda;
  // Con la escala muy agrandada, o en una captura única, se piden los 10 bits (tarda el doble en llegar)
  let fino = unico; a.ch.forEach((ch, i) => { if (canales[i] && ch.vdiv / ch.sonda <= 0.1) fino = true; });
  return {
    canales, ventana: W, antes: lim((5 + a.h.pos) * a.h.sdiv, 0, W),
    disp: { modo: unico ? 'normal' : a.trig.modo, canal: tc, nivel, sube: c.inv ? !a.trig.sube : a.trig.sube },
    hist: Math.max(0.003, c.vdiv * 0.15 / c.sonda), fino
  };
}

// Tensión del pin → lo que se ve: sonda, acople e inversión
function transformar(d, c) {
  // El valor medio se toma sobre ciclos enteros: si no, cambiaría con el pedazo de señal que entra en pantalla
  const q = medir(d, 1);
  const m = q && Number.isFinite(q.media) ? q.media * c.sonda : 0;
  const o = new Float32Array(d.length);
  if (c.acop !== 'gnd') { const off = c.acop === 'ac' ? m : 0, s = c.inv ? -1 : 1; for (let j = 0; j < d.length; j++) o[j] = (d[j] * c.sonda - off) * s; }
  return { o, media: m };
}
function recalcular() {
  const t = ultima, a = A();
  mostrar = [null, null, null]; med = [null, null, null]; mate = null; medMate = null;
  if (!t) return;
  for (let i = 0; i < 3; i++) {
    const d = t.canales[i], c = a.ch[i];
    if (!d || !c.on) continue;
    const r = transformar(d, c);
    mostrar[i] = r.o;
    // El medio que se usa para compensar el disparo en CA no sigue al ruido: solo cambia si se mueve de verdad
    if (Math.abs(r.media - medias[i]) > Math.max(0.01, c.vdiv * 0.05)) medias[i] = r.media;
    if (E.vista.medidas) med[i] = medir(r.o, t.dt);
  }
  if (E.vista.mate !== 'no') {
    const par = [0, 1, 2].filter(i => mostrar[i]);
    if (par.length >= 2) {
      const p = mostrar[par[0]], q = mostrar[par[1]], o = new Float32Array(Math.min(p.length, q.length)), op = E.vista.mate;
      for (let j = 0; j < o.length; j++) o[j] = op === 'suma' ? p[j] + q[j] : (op === 'resta' ? p[j] - q[j] : p[j] * q[j]);
      mate = { datos: o, a: par[0], b: par[1] };
      if (E.vista.medidas) medMate = medir(o, t.dt);
    }
  }
}

function recibir(t) {
  if (espera && espera.cond(t)) { const e = espera; espera = null; e.ok(t); }
  if (forzado) return;
  if (!ultima) tPie = 0;                   // la primera captura actualiza el pie enseguida
  if (E.vista.promedio > 1 && !t.rodillo && t.hubo === 1) { acumulado = promediar(acumulado, t, E.vista.promedio); ultima = acumulado; }
  else { acumulado = null; ultima = t; }
  nTramas++;
  recalcular(); sucio = true;
  const a = A();
  if (unico && (t.hubo === 1 || !(a.ch[a.trig.canal].on && disponible(a.trig.canal)))) { unico = false; correr(false); decir('Captura única lista', 'ok'); }
}

/* ================= Marcha ================= */
async function correr(si, uno) {
  const f = fu();
  if (si && !f.conectada) {
    if (E.fuente === 'audio') await conectarAudio(); else await conectarMb();
    return;
  }
  corriendo = si; unico = !!(si && uno);
  if (si) {
    acumulado = null; f.iniciar();
    if (uno) f.trama(pedido());            // lo que hubiera pendiente no vale: la captura única es la que viene
    decir(uno ? 'Esperando el disparo para la captura única…' : '');
  } else { forzado = null; await f.detener(); }
  armar(); sucio = true;
}
async function cambiarFuente(x) {
  if (x === E.fuente) return;
  const estaba = corriendo;
  await fu().detener();
  E.fuente = x; E.sel = 0; ultima = null; acumulado = null; unico = false; forzado = null; corriendo = false;
  decir('');
  if (x === 'demo' || (estaba && fu().conectada)) { corriendo = true; fu().iniciar(); }
  recalcular(); armar(); sucio = true; guardarLuego();
}
async function conectarMb() {
  if (!hayUSB()) { decir('Este navegador no puede hablar con la micro:bit por USB. Usá Chrome o Edge en una computadora.', 'err'); return; }
  decir('Elegí la micro:bit en la ventana del navegador…');
  try {
    const info = await F.mb.conectar('usb');
    decir('micro:bit V' + info.placa + ' conectada', 'ok');
    enlazar();
    corriendo = true; F.mb.iniciar();
  } catch (e) {
    const c = e && e.code;
    if (c === 'SIN_PROGRAMA') decir('La placa no tiene el programa de fisicabit: tocá «Grabar programa».', 'err');
    else if (c === 'PROGRAMA_VIEJO') decir('La placa tiene un programa sin osciloscopio (el anterior o la variante Bluetooth): tocá «Grabar programa».', 'err');
    else if (e && (e.name === 'NotFoundError' || /No port selected/i.test(e.message || ''))) decir('No elegiste ninguna micro:bit', 'err');
    else decir('No se pudo conectar: ' + ((e && e.message) || e), 'err');
  }
  armar(); sucio = true;
}
async function conectarAudio() {
  decir('Pidiendo permiso para usar la entrada de audio…');
  try {
    const r = await F.audio.conectar();
    decir('Entrada de audio a ' + fmt(r.sr / 1000, 1) + ' kHz · ' + (r.canales === 2 ? 'dos canales' : 'un canal'), 'ok');
    enlazar(); corriendo = true; F.audio.iniciar();
  } catch (e) {
    decir(e && e.code === 'SIN_AUDIO' ? 'Este navegador no deja usar la entrada de audio' : 'No se pudo usar la entrada de audio: permiso negado o sin micrófono', 'err');
  }
  armar(); sucio = true;
}

// Espera la próxima captura que cumpla una condición (para el autoajuste)
const proxima = (cond, ms) => new Promise(ok => { const e = { cond, ok }; espera = e; setTimeout(() => { if (espera === e) { espera = null; ok(null); } }, ms); });

// AUTO: mira la señal (primero rápido, después lento) y elige escalas y disparo
async function autoAjuste() {
  const f = fu();
  if (!f.conectada) { correr(true); return; }
  if (!corriendo) await correr(true);
  const a = A();
  if (!a.ch.some((c, i) => c.on && disponible(i))) a.ch[0].on = true;
  const canales = a.ch.map((c, i) => c.on && disponible(i));
  decir('Buscando la señal…');
  let elegido = null;
  for (const W of (E.fuente === 'audio' ? [0.04, 0.5] : [0.1, 1])) {
    forzado = { canales, ventana: W, antes: 0, disp: { modo: 'libre', canal: -1, nivel: 0, sube: true }, hist: 0.01, fino: true };
    const t = await proxima((x) => !x.rodillo && x.hubo === 0 && x.n * x.dt >= W * 0.7, W * 3000 + 5000);
    forzado = null;
    if (!t) continue;
    let mejor = null;
    for (let i = 0; i < 3; i++) {
      if (!t.canales[i] || !canales[i]) continue;
      const m = medir(transformar(t.canales[i], a.ch[i]).o, t.dt), aj = autoajuste(m);
      if (!aj) continue;
      a.ch[i].vdiv = aj.vdiv; a.ch[i].pos = aj.pos;
      // Dispara con el primer canal que tenga una señal que se repite
      if (aj.sdiv && m.ciclos >= 2) { if (!mejor) mejor = { i, aj }; }
      else if (!elegido) elegido = { i, aj, sinCiclos: true };
    }
    if (mejor) { elegido = mejor; break; }
  }
  if (!corriendo) return;
  if (elegido) {
    a.trig.canal = elegido.i; a.trig.nivel = Math.round(elegido.aj.nivel * 1000) / 1000; a.trig.modo = 'auto'; a.h.pos = 0;
    if (!elegido.sinCiclos) a.h.sdiv = lim(elegido.aj.sdiv, f.sdivMin, f.sdivMax);
    E.vista.modo = 'yt';
    decir(elegido.sinCiclos ? 'No se encontró una señal que se repita: se ajustó solo la escala vertical' : 'Escalas ajustadas', 'ok');
  } else decir('No llegó ninguna captura', 'err');
  acumulado = null; recalcular(); armar(); sucio = true; guardarLuego();
}

/* ================= Modelo de la pantalla ================= */
const NOM = (i) => fu().nombres[i];
function estadoPantalla() {
  const f = fu();
  if (!f.conectada) return { texto: 'SIN CONEXIÓN', color: '#9aa19d' };
  if (!corriendo) return { texto: 'DETENIDO', color: '#ff5a4d' };
  const e = f.estado;
  if (forzado) return { texto: 'AUTOAJUSTE', color: '#ffd400' };
  if (e === 'espera') return { texto: 'ESPERANDO', color: '#ff9f43' };
  if (e === 'auto') return { texto: 'AUTO', color: '#ffd400' };
  if (e === 'rodillo') return { texto: 'RODILLO', color: '#4be37a' };
  if (e === 'disparo') return { texto: 'DISPARADO', color: '#4be37a' };
  return { texto: unico ? 'ÚNICO' : 'CORRIENDO', color: '#4be37a' };
}
function modelo() {
  const a = A(), t = ultima, v = E.vista, f = fu();
  const m = { modo: v.modo, trazas: [], sdiv: a.h.sdiv, tIzq: -(5 + a.h.pos) * a.h.sdiv, rodillo: !!(t && t.rodillo), puntos: v.puntos, disparo: null, cursores: { modo: v.cursores, a: v.cursores === 't' ? v.ta : v.va, b: v.cursores === 't' ? v.tb : v.vb }, estado: estadoPantalla(), arriba: ['', '', ''], abajo: [] };
  if (t) {
    if (t.rodillo) m.tIzq = -a.h.sdiv * DIVX;
    for (let i = 0; i < 3; i++) {
      if (!mostrar[i]) continue;
      const t0 = t.rodillo ? -(t.n - 1) * t.dt : (-t.pre + (t.frac || 0)) * t.dt + ((t.desfase && t.desfase[i]) || 0);
      m.trazas.push({ canal: i, datos: mostrar[i], dt: t.dt, t0, vdiv: a.ch[i].vdiv, pos: a.ch[i].pos, color: COLORES[i], marca: String(i + 1) });
    }
    if (mate && m.trazas.length >= 2) m.trazas.push({ canal: 3, datos: mate.datos, dt: t.dt, t0: m.trazas[0].t0, vdiv: a.ch[mate.a].vdiv, pos: 0, color: COLORES[3], marca: 'M' });
  }
  const tc = a.trig.canal, c = a.ch[tc];
  if (c.on && disponible(tc)) m.disparo = { y: a.trig.nivel / c.vdiv + c.pos, x: 5 + a.h.pos, color: COLORES[tc] };
  // Renglón de arriba: base de tiempo, disparo y muestreo
  m.arriba[1] = 'H ' + fmtT(a.h.sdiv) + '/div' + (a.h.sdiv * DIVX >= RODILLO_DESDE ? ' · rodillo' : '');
  m.arriba[2] = (m.disparo ? 'T ' + (a.trig.sube ? '↑ ' : '↓ ') + NOM(tc) + ' ' + fmtV(a.trig.nivel, 3) + '   ' : '') + (t ? fmtHz(t.sr, 3).replace('Hz', 'S/s') : '');
  for (let i = 0; i < 3; i++) if (a.ch[i].on && disponible(i)) m.abajo.push({ color: COLORES[i], texto: (i + 1) + ' ' + NOM(i) + '  ' + fmtV(a.ch[i].vdiv) + '/div' + (a.ch[i].acop === 'ac' ? ' CA' : (a.ch[i].acop === 'gnd' ? ' GND' : '')) + (a.ch[i].sonda !== 1 ? ' ×' + a.ch[i].sonda : '') + (a.ch[i].inv ? ' inv' : '') });
  if (mate) m.abajo.push({ color: COLORES[3], texto: 'M ' + NOM(mate.a) + ({ suma: ' + ', resta: ' − ', mult: ' × ' })[v.mate] + NOM(mate.b) });
  // Otras vistas
  if (v.modo === 'xy') { if (m.trazas.length >= 2) { m.xy = { x: m.trazas[0], y: m.trazas[1] }; m.arriba[1] = 'X ' + NOM(m.trazas[0].canal) + ' · Y ' + NOM(m.trazas[1].canal); } else m.vacio = 'X-Y necesita dos canales encendidos'; }
  if (v.modo === 'fft' && t) {
    const tr = []; let tope = 0, pk = null;
    for (const z of m.trazas) {
      const e = espectro(z.datos, t.dt, FG.spectrum); if (!e) continue;
      tr.push({ amp: e.amp, df: e.df, color: z.color });
      const p = pico(e); if (p && (!pk || p.a > pk.a)) pk = p;
      for (let k = 1; k < e.amp.length; k++) if (e.amp[k] > tope) tope = e.amp[k];
    }
    if (tr.length) {
      const fMax = 0.5 / t.dt * v.tramo;
      if (v.db) { const arriba = Math.ceil(20 * Math.log10(Math.max(tope, 1e-6)) / 10) * 10; m.fft = { trazas: tr, fMax, db: true, tope: arriba, piso: arriba - 80, pico: pk && pk.f <= fMax ? pk : null }; }
      else m.fft = { trazas: tr, fMax, db: false, tope: 8 * bonito(Math.max(tope, 1e-4) * 1.15 / 8, true), pico: pk && pk.f <= fMax ? pk : null };
      m.arriba[1] = 'Espectro · 0 a ' + fmtHz(fMax, 3);
    } else m.vacio = 'Hacen falta más muestras para el espectro';
  }
  if (!t && !m.vacio) {
    if (!f.conectada) m.vacio = E.fuente === 'audio' ? 'Tocá CORRER para activar la entrada de audio' : 'Tocá CORRER para conectar la micro:bit por USB · o probá la DEMOSTRACIÓN';
    else if (!corriendo) m.vacio = 'Tocá CORRER';
    else if (f.estado === 'espera') m.vacio = 'Esperando el disparo…';
  }
  return m;
}

/* ================= Pie: medidas y lecturas ================= */
function pintarPie() {
  const a = A(), t = ultima, v = E.vista;
  let h = '';
  if (v.medidas) {
    const fila = (nombre, color, m) => '<tr><td style="color:' + color + '">' + esc(nombre) + '</td>' + (m ? [fmtV(m.pp, 3), fmtV(m.max, 3), fmtV(m.min, 3), fmtV(m.media, 3), fmtV(m.rms, 3), m.ciclos ? fmtHz(m.frec, 4) + (m.dudosa ? ' ?' : '') : '—', m.ciclos ? fmtT(m.periodo, 4) : '—', m.ciclos ? fmt(m.ciclo, 1) + ' %' : '—'] : ['—', '—', '—', '—', '—', '—', '—', '—']).map(x => '<td>' + x + '</td>').join('') + '</tr>';
    h = '<table><tr><th></th><th>Pico a pico</th><th>Máximo</th><th>Mínimo</th><th>Medio</th><th>Eficaz</th><th>Frecuencia</th><th>Período</th><th>Ciclo</th></tr>';
    let alguna = false;
    for (let i = 0; i < 3; i++) if (a.ch[i].on && disponible(i)) { h += fila((i + 1) + ' ' + NOM(i), COLORES[i], med[i]); alguna = true; }
    if (mate) h += fila('M', COLORES[3], medMate);
    h += '</table>';
    if (!alguna) h = '';
  }
  $('#medidas').innerHTML = h;
  const l = [];
  if (t) l.push('Muestreo <b>' + fmtHz(t.sr, 3).replace('Hz', 'S/s') + '</b>', '<b>' + t.n + '</b> puntos', '<b>' + t.bits + '</b> bits' + (ultima === acumulado && acumulado ? ' · promedio de <b>' + acumulado.cuenta + '</b>' : ''));
  if (v.cursores === 't' && v.modo === 'yt') {
    const izq = t && t.rodillo ? -a.h.sdiv * DIVX : -(5 + a.h.pos) * a.h.sdiv, ta = izq + v.ta * a.h.sdiv, tb = izq + v.tb * a.h.sdiv, d = tb - ta;
    l.push('A <b>' + fmtT(ta, 4) + '</b>', 'B <b>' + fmtT(tb, 4) + '</b>', 'Δt <b>' + fmtT(Math.abs(d), 4) + '</b>', '1/Δt <b>' + (d ? fmtHz(1 / Math.abs(d), 4) : '—') + '</b>');
  } else if (v.cursores === 'v' && v.modo === 'yt') {
    const c = a.ch[E.sel], va = (v.va - c.pos) * c.vdiv, vb = (v.vb - c.pos) * c.vdiv;
    l.push('Canal ' + (E.sel + 1), 'A <b>' + fmtV(va, 4) + '</b>', 'B <b>' + fmtV(vb, 4) + '</b>', 'ΔV <b>' + fmtV(Math.abs(va - vb), 4) + '</b>');
  }
  if (med.some(m => m && m.dudosa)) l.push('<span class="av">La señal parece más rápida de lo que se llega a muestrear: el dibujo puede engañar (aliasing).</span>');
  if (E.fuente === 'mb' && F.mb.conectada && F.mb.fallos >= 3) l.push('<span class="av">La micro:bit no está mandando capturas.</span>');
  if (E.fuente === 'audio' && E.audio.cal === 1) l.push('Escala relativa: 1 V = el máximo de la placa de sonido');
  $('#lect').innerHTML = l.map(x => '<span>' + x + '</span>').join('');
}

/* ================= Panel de mandos ================= */
const VAL = {
  vdiv: () => fmtV(A().ch[E.sel].vdiv), vpos: () => fmt(A().ch[E.sel].pos, 1) + ' div',
  sdiv: () => fmtT(A().h.sdiv), hpos: () => fmt(A().h.pos, 1) + ' div', nivel: () => fmtV(A().trig.nivel, 3)
};
const perilla = (k, titulo, col, ayuda) => `<div class="perilla" data-k="${k}" tabindex="0" role="slider" aria-label="${esc(titulo)}" title="${esc(ayuda)}"><div class="rueda${col ? ' col' : ''}" style="${col ? '--col:' + col + ';' : ''}transform:rotate(${giro[k] || 0}deg)"></div><div class="pv" data-pv="${k}">${VAL[k]()}</div><div class="pb"><button data-p="-1" aria-label="menos">◄</button><span>${titulo}</span><button data-p="1" aria-label="más">►</button></div></div>`;
const seg = (ruta, ops, actual) => '<div class="seg">' + ops.map(o => `<button class="btn chico${o[0] === actual ? ' act' : ''}" data-s="${ruta}" data-v='${JSON.stringify(o[0])}'${o[2] ? ' title="' + esc(o[2]) + '"' : ''}>${o[1]}</button>`).join('') + '</div>';
const fila = (r, c) => `<div class="fila"><span class="r">${r}</span>${c}</div>`;
const sec = (t, c, extra) => `<div class="sec"><div class="sec-t"><span>${t}</span>${extra || ''}</div><div class="sec-c">${c}</div></div>`;
const num = (ruta, v, u, dec) => `<input type="text" inputmode="decimal" data-n="${ruta}" value="${fmt(v, dec == null ? 2 : dec)}" autocomplete="off"> <span class="u">${u}</span>`;

function armar() {
  const a = A(), f = fu(), c = a.ch[E.sel], v = E.vista, g = E.gen, foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
  document.querySelectorAll('#fuentes .btn').forEach(b => b.classList.toggle('act', b.dataset.f === E.fuente));
  let h = `<div class="mando">
    <button class="btn ${corriendo ? 'para' : 'corre'}" data-a="marcha" id="b-marcha" title="Espacio">${corriendo ? '■ Detener' : '▶ Correr'}</button>
    <button class="btn${unico ? ' act' : ''}" data-a="unico" title="Una sola captura cuando se cumple el disparo, y se detiene">Único</button>
    <button class="btn" data-a="auto" title="Elige solo las escalas y el disparo">Auto</button></div><!--conexion-->`;
  // Vertical
  let chs = '<div class="chs">';
  for (let i = 0; i < 3; i++) {
    const dis = disponible(i), es = E.fuente === 'mb' && i === 2 && g.on;
    chs += `<button class="btn${E.sel === i ? ' sel' : ''}${a.ch[i].on && dis ? ' on' : ''}" style="--col:${COLORES[i]}" data-a="canal:${i}" ${dis ? '' : 'disabled'} title="Un toque lo elige; otro toque lo enciende o lo apaga"><span class="pt"></span>${i + 1} · ${es ? 'GEN' : esc(NOM(i))}</button>`;
  }
  chs += '</div>';
  h += sec('Vertical', chs +
    '<div class="perillas">' + perilla('vdiv', 'Volts/div', COLORES[E.sel], 'Cuántos volts vale cada cuadro. Rueda del mouse, arrastrar o flechas.') + perilla('vpos', 'Posición', COLORES[E.sel], 'Sube o baja la traza') + '</div>' +
    fila('Acople', seg('c.acop', [['dc', 'CC', 'Muestra la tensión tal cual'], ['ac', 'CA', 'Le quita el valor medio'], ['gnd', 'GND', 'Muestra dónde está el cero']], c.acop)) +
    fila('Sonda', seg('c.sonda', [[1, '×1'], [2, '×2', 'Divisor a la mitad'], [10, '×10', 'Divisor por diez']], c.sonda) + ` <label class="chk" style="margin-left:auto"><input type="checkbox" data-c="c.inv"${c.inv ? ' checked' : ''}> Invertir</label>`) +
    `<div class="fila"><button class="btn chico" data-a="vpos0">Posición a cero</button></div>`,
    `<span style="color:${COLORES[E.sel]}">canal ${E.sel + 1}</span>`);
  // Horizontal
  h += sec('Horizontal', '<div class="perillas">' + perilla('sdiv', 'Tiempo/div', '', 'Cuánto tiempo entra en cada cuadro') + perilla('hpos', 'Posición', '', 'Corre el instante del disparo hacia los lados') + '</div>' +
    `<div class="fila"><button class="btn chico" data-a="hpos0">Disparo al centro</button><span class="nota" id="h-nota" style="margin:0 0 0 auto">${notaH()}</span></div>`);
  // Disparo
  const cs = [0, 1, 2].filter(disponible).map(i => [i, (i + 1) + ' · ' + esc(NOM(i))]);
  h += sec('Disparo', '<div class="perillas">' + perilla('nivel', 'Nivel', COLORES[a.trig.canal], 'La tensión que tiene que cruzar la señal') +
    `<div style="flex:1; min-width:0">` + fila('Canal', seg('a.trig.canal', cs, a.trig.canal)) + fila('Flanco', seg('a.trig.sube', [[true, '↑ sube'], [false, '↓ baja']], a.trig.sube)) +
    fila('Modo', seg('a.trig.modo', [['auto', 'Auto', 'Dibuja aunque no haya disparo'], ['normal', 'Normal', 'Espera el disparo']], a.trig.modo)) + '</div></div>' +
    `<div class="fila"><button class="btn chico" data-a="nivel50" title="Pone el nivel en la mitad de la señal">Nivel al 50 %</button></div>`);
  // Ver
  h += sec('Ver', fila('Pantalla', seg('vista.modo', [['yt', 'Y-T', 'Tensión contra tiempo'], ['xy', 'X-Y', 'Un canal contra otro'], ['fft', 'Espectro', 'Qué frecuencias tiene la señal']], v.modo)) +
    (v.modo === 'fft' ? fila('Escala', seg('vista.db', [[true, 'dB'], [false, 'Lineal']], v.db)) + fila('Hasta', seg('vista.tramo', [[1, 'todo'], [0.5, '1/2'], [0.2, '1/5'], [0.1, '1/10']], v.tramo)) : '') +
    fila('Cursores', seg('vista.cursores', [['no', 'No'], ['t', 'Tiempo'], ['v', 'Tensión']], v.cursores)) +
    fila('Matemática', seg('vista.mate', [['no', 'No'], ['suma', 'A + B'], ['resta', 'A − B'], ['mult', 'A × B']], v.mate)) +
    fila('Promedio', seg('vista.promedio', [[1, 'No'], [4, '4'], [16, '16']], v.promedio)) +
    `<div class="fila"><label class="chk"><input type="checkbox" data-c="vista.medidas"${v.medidas ? ' checked' : ''}> Medidas</label><label class="chk" style="margin-left:14px"><input type="checkbox" data-c="vista.puntos"${v.puntos ? ' checked' : ''}> Marcar las muestras</label></div>`);
  // Generador incorporado
  if (E.fuente !== 'audio') {
    let gc = fila('Forma', seg('gen.modo', [['pwm', 'Cuadrada PWM', 'La hace el temporizador de la placa: no se interrumpe'], ['ondas', 'Otras formas']], g.modo));
    if (g.modo === 'ondas') gc += fila('', seg('gen.wave', [['sine', 'Seno'], ['square', 'Cuadr.'], ['triangle', 'Triang.'], ['sawup', 'Rampa'], ['dc', 'Continua']], g.wave));
    if (!(g.modo === 'ondas' && g.wave === 'dc')) gc += fila('Frecuencia', num('gen.freq', g.freq, 'Hz', g.freq < 10 ? 2 : 1));
    if (g.modo === 'pwm' || g.wave === 'square') gc += fila('Ciclo', num('gen.duty', g.duty, '%', 0));
    if (g.modo === 'ondas') { if (g.wave !== 'dc') gc += fila('Amplitud', num('gen.vpp', g.vpp, 'V pico a pico')); gc += fila(g.wave === 'dc' ? 'Tensión' : 'Nivel medio', num('gen.voff', g.voff, 'V')); }
    gc += `<p class="nota">${E.fuente === 'demo' ? 'Simulado: el generador se ve en <b>P0</b> y, a través de 10 kΩ, carga un capacitor de 1 µF que se ve en <b>P1</b>.' : 'Sale por <b>P2</b> (con el generador encendido, P2 no mide). ' + (g.modo === 'pwm' ? 'De 4 Hz a 5 kHz, entre 0 y 3,3 V.' : 'Es PWM: para verla suave hace falta un filtro RC.')}</p>`;
    h += sec('Generador' + (E.fuente === 'mb' ? ' · P2' : ' simulado'), gc, E.fuente === 'mb' ? `<label class="chk" style="color:#fff"><input type="checkbox" data-c="gen.on"${g.on ? ' checked' : ''}> encendido</label>` : '');
  }
  // Conexión
  let cx = '';
  if (E.fuente === 'mb') {
    const i = F.mb.info;
    cx = F.mb.conectada
      ? `<p class="nota" id="mb-estado" style="margin-top:0"><b>micro:bit V${i.placa}</b> por USB${F.mb.muestreo ? ' · ' + fmtHz(F.mb.muestreo, 3).replace('Hz', 'muestras/s') : ''}</p><div class="grupo"><button class="btn" data-a="descon">Desconectar</button><button class="btn" data-a="prog">Grabar programa…</button></div>`
      : `<div class="grupo"><button class="btn pri" data-a="con-usb" id="b-con">Conectar por USB</button><button class="btn" data-a="prog">Grabar programa…</button></div>${hayUSB() ? '' : '<p class="nota err">Este navegador no puede usar el puerto USB: hace falta Chrome o Edge en una computadora.</p>'}`;
    cx += fila('Tensión', num('mb.vcc', E.mb.vcc, 'V de la placa')) + '<p class="nota">Medí entre 3V y GND con un multímetro: todas las tensiones se calculan con ese valor. Entradas: <b>de 0 a 3,3 V</b>.</p>';
  } else if (E.fuente === 'audio') {
    cx = F.audio.conectada
      ? `<p class="nota" style="margin-top:0"><b>Entrada activa</b> · ${fmt(F.audio.sr / 1000, 1)} kHz</p><div class="grupo"><button class="btn" data-a="audio-des">Soltar la entrada</button></div>`
      : `<div class="grupo"><button class="btn pri" data-a="audio-con">Activar la entrada de audio</button></div>`;
    cx += fila('Escala', num('audio.cal', E.audio.cal, 'V al máximo')) + '<p class="nota">El navegador no sabe cuántos volts entran. Para calibrar, medí una señal conocida y cambiá este número hasta que la pantalla marque lo mismo.</p>';
  } else {
    cx = `<p class="nota" style="margin-top:0">No hay nada conectado: la señal sale de un circuito simulado (generador → ${DEMO.r / 1000} kΩ → capacitor de ${DEMO.c * 1e6} µF), con el ruido y los escalones de una micro:bit. Sirve para practicar con los mandos.</p>`;
  }
  const conexion = sec('Conexión', cx);
  $('#panel').innerHTML = f.conectada ? h + conexion : h.replace('<!--conexion-->', conexion);
  if (foco) { const p = $('.perilla[data-k="' + foco + '"]'); if (p) p.focus(); }
  pintarPie();
}
const notaH = () => A().h.sdiv * DIVX >= RODILLO_DESDE ? 'modo rodillo' : fmtT(A().h.sdiv * DIVX) + ' en pantalla';
// Solo los números de las perillas (mientras se gira no se rearma el panel)
function pintar() {
  const hn = $('#h-nota'); if (hn) hn.textContent = notaH();
  for (const k of Object.keys(VAL)) { const e = $('[data-pv="' + k + '"]'); if (e) { e.textContent = VAL[k](); e.previousElementSibling.style.transform = 'rotate(' + (giro[k] || 0) + 'deg)'; } }
  pintarPie();
}
function despues(estructural) { acumulado = null; recalcular(); if (estructural) armar(); else pintar(); sucio = true; guardarLuego(); }

function girar(k, d) {
  const a = A(), c = a.ch[E.sel], f = fu();
  if (k === 'vdiv') c.vdiv = escalon(VDIV, c.vdiv, -d);
  else if (k === 'vpos') c.pos = lim(Math.round((c.pos + d * 0.2) * 10) / 10, -POS_MAX, POS_MAX);
  else if (k === 'sdiv') a.h.sdiv = escalon(SDIV, a.h.sdiv, -d, f.sdivMin, f.sdivMax);
  else if (k === 'hpos') a.h.pos = lim(Math.round((a.h.pos + d * 0.2) * 10) / 10, -4.6, 4.6);
  else if (k === 'nivel') { const tc = a.ch[a.trig.canal]; a.trig.nivel = Math.round((a.trig.nivel + d * tc.vdiv / 10) * 1000) / 1000; }
  giro[k] = (giro[k] || 0) + d * 30;
  const rod = a.h.sdiv * DIVX >= RODILLO_DESDE;
  despues(k === 'sdiv' && rod !== girar.rod); girar.rod = rod;
}

// Rutas de los mandos: «c.» es el canal elegido, «a.» los ajustes de la fuente, lo demás cuelga del estado
function nodo(ruta) {
  const p = ruta.split('.'); let o = E;
  if (p[0] === 'c') { o = A().ch[E.sel]; p.shift(); } else if (p[0] === 'a') { o = A(); p.shift(); }
  while (p.length > 1) o = o[p.shift()];
  return [o, p[0]];
}
function leerNum(s) {
  s = String(s).trim().replace(/\s+/g, '').replace(',', '.');
  const m = /^([-+]?\d*\.?\d+(?:e[-+]?\d+)?)(k|m)?(hz|v|%)?$/i.exec(s);
  if (!m) return NaN;
  return parseFloat(m[1]) * (m[2] === 'k' || m[2] === 'K' ? 1000 : (m[2] === 'm' ? 0.001 : 1));
}

const ACCIONES = {
  marcha: () => correr(!corriendo),
  unico: () => { if (A().h.sdiv * DIVX >= RODILLO_DESDE) { decir('En modo rodillo no hay disparo: usá Detener', 'err'); return; } correr(true, true); },
  auto: () => autoAjuste(),
  // Un toque elige el canal (y lo enciende); otro toque lo apaga y los mandos pasan a uno que esté encendido
  canal: (i) => {
    i = +i; const a = A(), c = a.ch[i];
    if (E.sel !== i) { E.sel = i; c.on = true; }
    else { c.on = !c.on; if (!c.on) { const otro = [0, 1, 2].find(k => a.ch[k].on && disponible(k)); if (otro != null) E.sel = otro; } }
    despues(true);
  },
  fuente: (x) => cambiarFuente(x),
  vpos0: () => { A().ch[E.sel].pos = 0; despues(false); },
  hpos0: () => { A().h.pos = 0; despues(false); },
  nivel50: () => { const a = A(), m = med[a.trig.canal] || (mostrar[a.trig.canal] && medir(mostrar[a.trig.canal], 1)); if (m) { a.trig.nivel = Math.round((m.max + m.min) / 2 * 1000) / 1000; despues(false); } },
  'con-usb': () => conectarMb(),
  descon: async () => { corriendo = false; await F.mb.desconectar(); decir('micro:bit desconectada'); armar(); sucio = true; },
  'audio-con': () => conectarAudio(),
  'audio-des': async () => { corriendo = false; await F.audio.desconectar(); decir(''); armar(); sucio = true; },
  prog: () => { $('#prog-estado').textContent = ''; $('#prog-barra').hidden = true; $('#m-prog').classList.add('abierto'); precargar(); },
  'prog-usb': () => grabarHex($('#b-prog-hex').getAttribute('href'), {
    barra: $('#prog-barra'),
    estado: (html, cl) => { const e = $('#prog-estado'); e.innerHTML = html || ''; e.className = 'nota' + (cl ? ' ' + cl : ''); },
    antes: async () => { if (F.mb.conectada) { corriendo = false; await F.mb.desconectar(); armar(); } }
  }),
  ayuda: () => $('#m-ayuda').classList.add('abierto'),
  cerrar: () => document.querySelectorAll('.modal.abierto').forEach(m => m.classList.remove('abierto')),
  menu: () => { $('#menu-g').hidden = !$('#menu-g').hidden; },
  png: () => { $('#menu-g').hidden = true; vista.dibujar(); $('#pantalla').toBlob(b => bajar(b, 'osciloscopio.png')); },
  csv: () => {
    $('#menu-g').hidden = true;
    if (!ultima) { decir('Todavía no hay ninguna captura para guardar', 'err'); return; }
    bajar(new Blob(['﻿' + aCSV(ultima, [0, 1, 2].map(NOM), A().ch.map(c => c.sonda))], { type: 'text/csv;charset=utf-8' }), 'osciloscopio.csv');
  }
};
function bajar(blob, nombre) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); }

/* ================= Eventos ================= */
document.addEventListener('click', (ev) => {
  const t = ev.target;
  const p = t.closest('[data-p]');
  if (p) { girar(p.closest('.perilla').dataset.k, +p.dataset.p); return; }
  const s = t.closest('[data-s]');
  if (s) {
    const [o, k] = nodo(s.dataset.s), v = JSON.parse(s.dataset.v), a = A();
    // Al pasar a CA la traza baja lo que vale su medio: el nivel de disparo baja con ella (y al revés)
    if (s.dataset.s === 'c.acop' && E.sel === a.trig.canal && (o[k] === 'ac') !== (v === 'ac')) a.trig.nivel = Math.round((a.trig.nivel + (v === 'ac' ? -1 : 1) * medias[E.sel] * (o.inv ? -1 : 1)) * 1000) / 1000;
    o[k] = v; validar(E); despues(true); return;
  }
  const a = t.closest('[data-a]');
  if (a) { const [n, arg] = a.dataset.a.split(':'); if (ACCIONES[n]) ACCIONES[n](arg); return; }
  if (!t.closest('.con-menu')) $('#menu-g').hidden = true;
  if (t.classList && t.classList.contains('modal')) ACCIONES.cerrar();
});
document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.dataset.c) { const [o, k] = nodo(t.dataset.c); o[k] = t.checked; if (t.dataset.c === 'gen.on' && E.fuente === 'mb' && t.checked && E.sel === 2) E.sel = 0; despues(true); }
  else if (t.dataset.n) { const v = leerNum(t.value); if (Number.isFinite(v)) { const [o, k] = nodo(t.dataset.n); o[k] = v; validar(E); enlazar(); } despues(true); }
});
document.addEventListener('keydown', (ev) => {
  const t = ev.target, per = t.closest && t.closest('.perilla');
  if (ev.key === 'Escape') { ACCIONES.cerrar(); $('#menu-g').hidden = true; return; }
  if (per && ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].includes(ev.key)) { ev.preventDefault(); girar(per.dataset.k, ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 1 : -1); return; }
  if (t.tagName === 'INPUT' && t.type === 'text') { if (ev.key === 'Enter') t.blur(); return; }
  if (ev.key === ' ' && !ev.repeat && t.tagName !== 'BUTTON') { ev.preventDefault(); ACCIONES.marcha(); }
});
// Perillas: rueda del mouse y arrastre
$('#panel').addEventListener('wheel', (ev) => { const p = ev.target.closest('.perilla'); if (!p) return; ev.preventDefault(); girar(p.dataset.k, ev.deltaY < 0 ? 1 : -1); }, { passive: false });
let arr = null;
$('#panel').addEventListener('pointerdown', (ev) => { const r = ev.target.closest('.rueda'); if (!r) return; ev.preventDefault(); arr = { k: r.parentElement.dataset.k, y: ev.clientY, x: ev.clientX, id: ev.pointerId, resto: 0 }; r.parentElement.focus(); });
window.addEventListener('pointermove', (ev) => {
  if (arr && ev.pointerId === arr.id) {
    // Hacia arriba o hacia la derecha gira en sentido horario; cada 12 px es un paso (lo que sobra queda para el próximo)
    arr.resto += (arr.y - ev.clientY) + (ev.clientX - arr.x); arr.y = ev.clientY; arr.x = ev.clientX;
    const n = Math.trunc(arr.resto / 12);
    arr.resto -= n * 12;
    for (let i = 0; i < Math.abs(n); i++) girar(arr.k, Math.sign(n));
  }
  if (toca && ev.pointerId === toca.id) mover(ev);
});
window.addEventListener('pointerup', () => { arr = null; toca = null; });
// Pantalla: arrastrar el nivel de disparo, el cero de cada canal y los cursores
const cv = $('#pantalla'), vista = new Vista(cv);
let toca = null, ultimoModelo = null;
const enLienzo = (ev) => { const r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
cv.addEventListener('pointerdown', (ev) => { const [x, y] = enLienzo(ev), q = vista.cerca(x, y, ultimoModelo); if (!q) return; ev.preventDefault(); toca = { q, id: ev.pointerId }; mover(ev); });
function mover(ev) {
  const [x, y] = enLienzo(ev), a = A(), v = E.vista, dx = lim(vista.divX(x), 0, DIVX), dy = lim(vista.divY(y), -4, 4), q = toca.q;
  if (q === 'nivel') { const c = a.ch[a.trig.canal]; a.trig.nivel = Math.round((dy - c.pos) * c.vdiv * 1000) / 1000; }
  else if (q.startsWith('pos:')) { const i = +q.slice(4); if (i < 3) a.ch[i].pos = Math.round(dy * 10) / 10; }
  else if (q === 'cur:a') { if (v.cursores === 't') v.ta = dx; else v.va = dy; }
  else if (q === 'cur:b') { if (v.cursores === 't') v.tb = dx; else v.vb = dy; }
  despues(false);
}
window.addEventListener('pagehide', () => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (_) {} });

/* ================= Bucle ================= */
function tic(ahora) {
  requestAnimationFrame(tic);
  const f = fu();
  if (corriendo && f.conectada) { const t = f.trama(forzado || pedido()); if (t) recibir(t); }
  const e = estadoPantalla().texto;
  if (e !== tEstado) { tEstado = e; sucio = true; }
  if (sucio) { sucio = false; ultimoModelo = modelo(); vista.poner(ultimoModelo); }
  if (ahora - tPie > 300) { tPie = ahora; pintarPie(); const ms = $('#mb-estado'); if (ms && F.mb.muestreo && !/muestras/.test(ms.textContent)) armar(); }
}

enlazar();
girar.rod = A().h.sdiv * DIVX >= RODILLO_DESDE;
if (E.fuente === 'demo') { corriendo = true; F.demo.iniciar(); }
armar();
requestAnimationFrame(tic);
// Para las pruebas automáticas
window.__osc = { E: () => E, F, vista, ultima: () => ultima, med: () => med, corriendo: () => corriendo, modelo, pedido, tramas: () => nTramas };
