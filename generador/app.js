/* Generador de señales · fisicabit
   La página: guarda la configuración (el «estado»), arma los controles, y
   cada vez que algo cambia lo manda a la salida de audio y a la micro:bit,
   y vuelve a dibujar la pantalla. */

/* global FGCore */
import { SalidaAudio, wav } from './audio.js';
import { Pantalla, COLORES, miniatura, fmt, fmtSig, fmtHz, fmtT, fmtV, bonito } from './pantalla.js';
import * as MB from './microbit.js';
import { PREAJUSTES, SERIES, serie, arbDef, compilar, tablaDe, nombreDe, N_ARM, N_PTS } from './arb.js';
import { EXPERIMENTOS } from './experimentos.js';

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CLAVE = 'fisicabit_generador_v1';
const NOMBRES = { sine: 'seno', square: 'cuadrada', triangle: 'triangular', sawup: 'rampa ↑', sawdown: 'rampa ↓', white: 'ruido blanco', pink: 'ruido rosa', brown: 'ruido marrón', dc: 'continua', arb: 'arbitraria' };
const ICONO = {
  sine: 'M1 8 C5 -2 9 -2 12 8 S19 18 23 8', square: 'M1 13 V3 H12 V13 H23 V3', triangle: 'M1 8 L6.5 3 L17.5 13 L23 8',
  sawup: 'M1 13 L12 3 V13 L23 3 V13', sawdown: 'M1 3 L12 13 V3 L23 13 V3',
  ruido: 'M1 8 L3 4 L5 11 L7 6 L9 13 L11 3 L13 9 L15 5 L17 12 L19 7 L21 10 L23 4',
  dc: 'M1 5 H23', arb: 'M1 11 H5 L7 4 L10 13 L13 7 L16 9 L18 3 L23 10'
};
ICONO.white = ICONO.ruido;
const FORMAS_A = [['sine', 'Seno'], ['square', 'Cuadrada'], ['triangle', 'Triangular'], ['sawup', 'Rampa ↑'], ['sawdown', 'Rampa ↓'], ['ruido', 'Ruido'], ['arb', 'Arbitraria']];
const FORMAS_M = [['sine', 'Seno'], ['square', 'Cuadrada'], ['triangle', 'Triangular'], ['sawup', 'Rampa ↑'], ['sawdown', 'Rampa ↓'], ['white', 'Ruido'], ['dc', 'Continua'], ['arb', 'Arbitraria']];
const MODULADORAS = [['sine', 'Seno'], ['square', 'Cuadrada'], ['triangle', 'Triangular'], ['sawup', 'Rampa ↑'], ['sawdown', 'Rampa ↓']];
const BASES = []; for (let e = -5; e <= 1; e++) for (const m of [1, 2, 5]) BASES.push(+(m * Math.pow(10, e)).toPrecision(1));
const TRAMOS = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
const EJEMPLOS = ['sin(t) + sin(3*t)/3', 'abs(sin(t))', 'x < 0.2', 'exp(-5*x) * sin(10*t)', 'sin(t) * sin(10*t)', 'tri(x)^3', 'sin(t + 2*sin(3*t))', 'floor(8*x)/3.5 - 1'];
const RC_SVG = '<svg class="rc-svg" viewBox="0 0 260 96" aria-label="Filtro RC: la resistencia va en serie con la salida y el capacitor de la salida a masa"><g fill="none" stroke="#000" stroke-width="2" stroke-linejoin="round">'
  + '<path d="M34 26 H70"/><rect x="70" y="17" width="54" height="18" fill="#fff"/><path d="M124 26 H214"/><path d="M166 26 V44 M150 44 H182 M150 52 H182 M166 52 V74"/><path d="M34 74 H214"/></g>'
  + '<g fill="#000"><circle cx="34" cy="26" r="4"/><circle cx="34" cy="74" r="4"/><circle cx="166" cy="26" r="3"/><circle cx="166" cy="74" r="3"/></g>'
  + '<g fill="#fff" stroke="#000" stroke-width="2"><circle cx="214" cy="26" r="4"/><circle cx="214" cy="74" r="4"/></g>'
  + '<g font-family="Montserrat, Arial" font-size="10" font-weight="700" text-anchor="middle"><text x="34" y="14">P0</text><text x="34" y="92">GND</text><text x="97" y="12">R</text><text x="194" y="52">C</text><text x="214" y="14">salida</text><text x="214" y="92">masa</text></g></svg>';

/* ================= Estado ================= */
function canalAudio(on) { const c = FGCore.defChan(440); c.on = on; c.arb = arbDef(); return c; }
function canalMb(i) {
  return { on: i === 0, wave: 'sine', freq: 100, vpp: 3.3, voff: 1.65, phase: 0, duty: 0.5, sym: 0.5,
    sweep: { on: false, f1: 10, f2: 200, time: 10, log: true, mode: 'saw' }, arb: arbDef() };
}
function estadoDef() {
  return {
    v: 1, salida: 'audio',
    vista: { modo: 'yt', base: 0, span: 0, db: false, rc: false },
    audio: { master: 0.8, route: 'stereo', lock: { on: false, n: 1, m: 1 }, sr: 0, cal: 0, ch: [canalAudio(true), canalAudio(false)] },
    mb: { modo: 'ondas', vcc: 3.3, portadora: 0, variante: 'usb', rc: { r: 1000, c: 1 }, ch: [0, 1, 2].map(canalMb),
      pwm: { freq: 1000, duty: [50, 50, 50], on: [true, false, false] } }
  };
}
const puntos = (p) => Array.isArray(p) && p.length >= 8 && p.length <= 4096 && p.every(v => typeof v === 'number' && isFinite(v)) ? p.map(v => lim(v, -1, 1)) : null;
// Copia `x` sobre los valores de fábrica, aceptando solo lo que tiene la forma esperada
function mezclar(def, x) {
  if (Array.isArray(def)) return Array.isArray(x) && x.length === def.length ? def.map((d, i) => mezclar(d, x[i])) : def;
  if (def && typeof def === 'object') {
    if (!x || typeof x !== 'object') return def;
    const o = {};
    for (const k of Object.keys(def)) o[k] = k === 'pts' ? puntos(x[k]) : mezclar(def[k], x[k]);
    return o;
  }
  if (typeof def === 'number') return typeof x === 'number' && isFinite(x) ? x : def;
  if (typeof def === 'boolean') return typeof x === 'boolean' ? x : def;
  if (typeof def === 'string') return typeof x === 'string' && x.length < 400 ? x : def;
  return def;
}
function validar(e) {
  if (e.salida !== 'mb') e.salida = 'audio';
  if (!/^(yt|xy|fft)$/.test(e.vista.modo)) e.vista.modo = 'yt';
  if (e.mb.modo !== 'pwm') e.mb.modo = 'ondas';
  if (e.mb.variante !== 'bt') e.mb.variante = 'usb';
  e.mb.vcc = lim(e.mb.vcc, 1.8, 3.6);
  return e;
}
let E = estadoDef();
try { const g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (g) E = validar(mezclar(estadoDef(), g)); } catch (_) { /* sin memoria: valores de fábrica */ }

const marcha = { audio: false, mb: false };
const abiertos = {};                      // secciones plegables que el usuario abrió o cerró
const leer = (ruta) => ruta.split('.').reduce((o, k) => (o == null ? o : o[k]), E);
function poner(ruta, v) { const p = ruta.split('.'), u = p.pop(); p.reduce((o, k) => o[k], E)[u] = v; }
let relojGuardar = 0;
function guardarLuego() {
  clearTimeout(relojGuardar);
  relojGuardar = setTimeout(() => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (_) { /* memoria llena o bloqueada */ } }, 500);
}
function decir(texto, clase) { const e = $('#estado'); e.textContent = texto || ''; e.className = clase || ''; }

/* ================= Números ================= */
// Acepta coma o punto, y los sufijos k, M, m y µ («2,5k» = 2500)
function leerNum(t) {
  const m = /^\s*([-+−]?(?:\d+[.,]?\d*|[.,]\d+)(?:e[-+]?\d+)?)\s*(.*)$/i.exec(String(t));
  if (!m) return NaN;
  const v = parseFloat(m[1].replace(',', '.').replace('−', '-')), s = /^([kKMmµu])(?:[hH][zZ])?$/.exec(m[2].trim()), p = s ? s[1] : '';
  return v * (p === 'k' || p === 'K' ? 1e3 : p === 'M' ? 1e6 : p === 'm' ? 1e-3 : (p === 'µ' || p === 'u') ? 1e-6 : 1);
}
const rango = (el) => [el.dataset.min !== undefined ? +el.dataset.min : -Infinity, el.dataset.max !== undefined ? +el.dataset.max : Infinity];
const decimales = (el) => (el.dataset.d !== undefined ? +el.dataset.d : 3);
// Flechas ↑ ↓: suman o restan en la cifra que está a la izquierda del cursor
function flecha(el, dir) {
  const txt = el.value.trim(), limpio = txt.replace(',', '.').replace('−', '-');
  let v = leerNum(txt);
  if (isNaN(v)) return;
  const [mn, mx] = rango(el);
  let exp = 0, pos = el.selectionStart == null ? txt.length : el.selectionStart, coma = limpio.length, dec = 0;
  const simple = /^[-+]?\d*\.?\d*$/.test(limpio);
  if (simple) {
    if (limpio.indexOf('.') >= 0) { coma = limpio.indexOf('.'); dec = limpio.length - coma - 1; }
    exp = pos <= coma ? coma - pos : -(pos - coma - 1);
    if (limpio[0] === '-' && pos <= 1) exp = Math.max(0, coma - 2);
  }
  dec = Math.max(dec, -exp, 0);
  v = lim(+(v + dir * Math.pow(10, exp)).toFixed(Math.min(9, dec)), mn, mx);
  const nuevo = v.toFixed(Math.min(9, dec)).replace('.', ',');
  const nComa = nuevo.indexOf(',') < 0 ? nuevo.length : nuevo.indexOf(',');
  el.value = nuevo;
  const np = simple ? lim(pos <= coma ? nComa - (coma - pos) : nComa + (pos - coma), 0, nuevo.length) : nuevo.length;
  try { el.setSelectionRange(np, np); } catch (_) { /* algunos campos no dejan mover el cursor */ }
  poner(el.dataset.b, v / (+el.dataset.k || 1));
  despues(false);
}

/* ================= Piezas de la interfaz ================= */
const svg = (d) => '<svg viewBox="0 0 24 16" aria-hidden="true"><path d="' + d + '"/></svg>';
function num(ruta, o) {
  o = o || {};
  return '<input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" class="num' + (o.cl ? ' ' + o.cl : '') + '" data-b="' + ruta + '" data-t="n"'
    + (o.min !== undefined ? ' data-min="' + o.min + '"' : '') + (o.max !== undefined ? ' data-max="' + o.max + '"' : '')
    + (o.k ? ' data-k="' + o.k + '"' : '') + (o.d !== undefined ? ' data-d="' + o.d + '"' : '') + (o.r ? ' data-r' : '') + '>';
}
function desl(ruta, o) {
  return '<input type="range" class="desl" tabindex="-1" data-b="' + ruta + '" data-t="' + (o.log ? 'rlog' : 'r') + '" data-min="' + o.min + '" data-max="' + o.max + '"'
    + (o.k ? ' data-k="' + o.k + '"' : '') + ' min="' + (o.log ? 0 : o.min) + '" max="' + (o.log ? 1000 : o.max) + '" step="' + (o.log ? 1 : (o.paso || 1)) + '">';
}
const u = (t) => '<span class="u">' + t + '</span>';
const fila = (rotulo, cuerpo, extra) => '<div class="f"><span class="r">' + rotulo + '</span><div class="fc">' + cuerpo + '</div>' + (extra || '') + '</div>';
const interruptor = (ruta) => '<label class="int" title="Encender o apagar"><input type="checkbox" data-b="' + ruta + '" data-t="c" data-r><span></span></label>';
const casilla = (ruta, texto, r) => '<label class="chk"><input type="checkbox" data-b="' + ruta + '" data-t="c"' + (r ? ' data-r' : '') + '> ' + texto + '</label>';
function lista(ruta, pares, o) {
  o = o || {};
  return '<select data-b="' + ruta + '" data-t="s"' + (o.num ? ' data-num' : '') + (o.r ? ' data-r' : '') + '>' + pares.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') + '</select>';
}
function seg(ruta, pares, o) {
  o = o || {};
  return '<div class="seg">' + pares.map(([v, t]) => '<button class="btn chico" data-s="' + ruta + '" data-v="' + v + '"' + (o.bool ? ' data-bool' : '') + (o.r ? ' data-r' : '') + '>' + t + '</button>').join('') + '</div>';
}
function sec(clave, titulo, et, cuerpo) {
  const ab = abiertos[clave] !== undefined ? abiertos[clave] : !!et;
  return '<details class="sec" data-d="' + clave + '"' + (ab ? ' open' : '') + '><summary>' + titulo + (et ? '<span class="et">' + et + '</span>' : '') + '</summary>' + cuerpo + '</details>';
}
function botonesForma(ruta, formas, actual) {
  return '<div class="formas">' + formas.map(([v, t]) => {
    const act = v === 'ruido' ? FGCore.isNoise(actual) : actual === v;
    return '<button class="fo' + (act ? ' act' : '') + '" data-a="forma:' + ruta + ':' + v + '">' + svg(ICONO[v]) + t + '</button>';
  }).join('') + '</div>';
}
function frecuencia(ruta, o) {
  return '<div class="f"><span class="r">Frecuencia</span><div class="fc">' + num(ruta, { min: o.min, max: o.max, cl: 'gr', d: o.d }) + u('Hz') + '</div>'
    + '<div class="fc desl">' + [['÷10', 0.1], ['÷2', 0.5], ['×2', 2], ['×10', 10]].map(([t, k]) => '<button class="btn chico" data-a="mul:' + ruta + ':' + k + ':' + o.min + ':' + o.max + '">' + t + '</button>').join('') + '</div>'
    + desl(ruta, { log: true, min: o.dmin, max: o.dmax }) + (o.id ? '<div class="info desl" id="' + o.id + '"></div>' : '') + '</div>';
}
function barrido(r, k, s, o) {
  let h = casilla(r + '.sweep.on', 'Barrer la frecuencia', true);
  if (s.on) {
    h += fila('Desde', num(r + '.sweep.f1', { min: o.min, max: o.max }) + u('Hz'))
      + fila('Hasta', num(r + '.sweep.f2', { min: o.min, max: o.max }) + u('Hz'))
      + fila('Duración', num(r + '.sweep.time', { min: 0.1, max: 3600, d: 2 }) + u('s'))
      + fila('Escala', seg(r + '.sweep.log', [['true', 'Logarítmica'], ['false', 'Lineal']], { bool: true }))
      + fila('Al llegar', lista(r + '.sweep.mode', [['saw', 'Vuelve a empezar'], ['updown', 'Va y vuelve'], ['once', 'Se queda ahí']]));
    if (o.vivo) h += fila('Ahora', '<output id="a' + k + '-sw" style="font-weight:800; min-width:74px">—</output><button class="btn chico" data-a="fijar:' + k + '" title="Detiene el barrido y deja la frecuencia de este momento">Fijar</button>');
  }
  return sec(o.clave, 'Barrido', s.on ? 'Activo' : '', h);
}
const lineaArb = (ref, arb) => '<div class="arb-l"><canvas data-mini="' + ref + '"></canvas><div><b>' + esc(nombreDe(arb)) + '</b><button class="btn chico" data-a="arb:' + ref + '">Editar onda</button></div></div>';
const topeAudio = () => Math.max(20000, Math.floor(((audio.lista && audio.sr) || E.audio.sr || 48000) * 0.45));

function tarjetaAudio(k) {
  const a = E.audio, c = a.ch[k], r = 'audio.ch.' + k, eng = k === 1 && a.lock.on, ruido = FGCore.isNoise(c.wave), fmx = topeAudio();
  let h = '<section class="canal t' + k + (c.on ? '' : ' apagado') + '"><header><span class="pas">CH' + (k + 1) + '</span><div><b>Canal ' + (k + 1) + '</b><small>'
    + (k ? 'derecho · anillo de la ficha' : 'izquierdo · punta de la ficha') + '</small></div>' + interruptor(r + '.on') + '</header>';
  h += botonesForma(r + '.wave', FORMAS_A, c.wave);
  if (ruido) h += fila('Tipo', seg(r + '.wave', [['white', 'Blanco'], ['pink', 'Rosa'], ['brown', 'Marrón']], { r: true }));
  if (c.wave === 'arb') h += lineaArb('a' + k, c.arb);
  if (!ruido) {
    if (eng) h += fila('Frecuencia', '<output id="a1-eng" style="font-weight:800"></output>');
    else if (c.sweep.on) h += fila('Frecuencia', '<span class="info" style="margin:0">la pone el barrido</span>');
    else h += frecuencia(r + '.freq', { min: 0.01, max: fmx, dmin: 1, dmax: 20000, id: 'a' + k + '-f' });
  }
  h += '<div class="f"><span class="r">Amplitud</span><div class="fc">' + num(r + '.amp', { min: 0, max: 100, k: 100, d: 1 }) + u('%') + '</div>'
    + desl(r + '.amp', { min: 0, max: 100, k: 100, paso: 0.5 }) + '<div class="info desl" id="a' + k + '-amp"></div></div>';
  if (!ruido) {
    h += fila('Fase', num(r + '.phase', { min: -360, max: 360, d: 1 }) + u('°')
      + [0, 90, 180, 270].map(g => '<button class="btn chico" data-a="pon:' + r + '.phase:' + g + '">' + g + '°</button>').join(''));
    if (c.wave === 'square') h += '<div class="f"><span class="r">Ciclo de trabajo</span><div class="fc">' + num(r + '.duty', { min: 1, max: 99, k: 100, d: 1 }) + u('%') + '</div>' + desl(r + '.duty', { min: 1, max: 99, k: 100, paso: 0.5 }) + '</div>';
    if (c.wave === 'triangle') h += '<div class="f"><span class="r">Simetría</span><div class="fc">' + num(r + '.sym', { min: 0, max: 100, k: 100, d: 1 }) + u('%') + '</div>' + desl(r + '.sym', { min: 0, max: 100, k: 100, paso: 0.5 }) + '</div>';
  }
  h += casilla(r + '.invert', 'Invertir (dar vuelta la onda)');
  if (k === 1) {
    let e = casilla('audio.lock.on', 'Enganchar al canal 1', true);
    if (a.lock.on) e += fila('Relación', num('audio.lock.n', { min: 1, max: 64, d: 0, cl: 'ch' }) + u(':') + num('audio.lock.m', { min: 1, max: 64, d: 0, cl: 'ch' }),
      '<div class="info desl">El canal 2 hace N ciclos por cada M del canal 1, siempre con la misma fase.</div>');
    h += sec('a1.eng', 'Enganche de fase', a.lock.on ? a.lock.n + ':' + a.lock.m : '', e);
  }
  // Modulación
  const m = c.mod;
  let cm = fila('Tipo', seg(r + '.mod.type', [['off', 'No'], ['am', 'AM'], ['fm', 'FM'], ['pm', 'PM']], { r: true }));
  if (m.type !== 'off') {
    cm += fila('Moduladora', lista(r + '.mod.wave', MODULADORAS)) + fila('Frecuencia', num(r + '.mod.freq', { min: 0.01, max: 5000 }) + u('Hz'));
    if (m.type === 'am') cm += fila('Profundidad', num(r + '.mod.depth', { min: 0, max: 100, k: 100, d: 1 }) + u('%'));
    if (m.type === 'fm') cm += fila('Desviación', num(r + '.mod.dev', { min: 0, max: 10000 }) + u('Hz'), '<div class="info desl">La frecuencia sube y baja esa cantidad alrededor de la elegida.</div>');
    if (m.type === 'pm') cm += fila('Desviación', num(r + '.mod.idx', { min: 0, max: 3600, d: 1 }) + u('°'));
    if (eng && m.type === 'fm') cm += '<div class="info al">Con el canal enganchado la FM no actúa.</div>';
  }
  h += sec('a' + k + '.mod', 'Modulación', m.type === 'off' ? '' : m.type.toUpperCase(), cm);
  if (!ruido && !eng) {
    h += barrido(r, k, c.sweep, { min: 0.01, max: fmx, vivo: true, clave: 'a' + k + '.sw' });
    let cb = casilla(r + '.burst.on', 'Mandar ráfagas', true);
    if (c.burst.on) cb += fila('Ciclos', num(r + '.burst.cycles', { min: 1, max: 100000, d: 0 })) + fila('Cada', num(r + '.burst.period', { min: 0.5, max: 3600000, k: 1000, d: 2 }) + u('ms'), '<div class="info desl" id="a' + k + '-bu"></div>');
    h += sec('a' + k + '.bu', 'Ráfaga', c.burst.on ? 'Activa' : '', cb);
  }
  return h + '</section>';
}

function tarjetaMb(i) {
  const m = E.mb, c = m.ch[i], r = 'mb.ch.' + i, vcc = m.vcc, per = c.wave !== 'white' && c.wave !== 'dc';
  let h = '<section class="canal t' + i + (c.on ? '' : ' apagado') + '"><header><span class="pas">P' + i + '</span><div><b>Salida P' + i + '</b><small>pin ' + i + ' de la micro:bit · masa en GND</small></div>' + interruptor(r + '.on') + '</header>';
  h += botonesForma(r + '.wave', FORMAS_M, c.wave);
  if (c.wave === 'arb') h += lineaArb('m' + i, c.arb);
  if (per) h += c.sweep.on ? fila('Frecuencia', '<span class="info" style="margin:0">la pone el barrido</span>') : frecuencia(r + '.freq', { min: MB.LIM.fMin, max: MB.LIM.fMax, dmin: 0.1, dmax: MB.LIM.fMax });
  if (c.wave !== 'dc') h += '<div class="f"><span class="r">Amplitud</span><div class="fc">' + num(r + '.vpp', { min: 0, max: vcc, d: 2 }) + u('V pico a pico') + '</div>' + desl(r + '.vpp', { min: 0, max: vcc, paso: 0.01 }) + '</div>';
  h += '<div class="f"><span class="r">' + (c.wave === 'dc' ? 'Tensión' : 'Nivel medio') + '</span><div class="fc">' + num(r + '.voff', { min: 0, max: vcc, d: 2 }) + u('V') + '</div>' + desl(r + '.voff', { min: 0, max: vcc, paso: 0.01 }) + '</div>';
  if (per) {
    h += fila('Fase', num(r + '.phase', { min: -360, max: 360, d: 1 }) + u('°') + [0, 90, 120, 180, 240].map(g => '<button class="btn chico" data-a="pon:' + r + '.phase:' + g + '">' + g + '°</button>').join(''));
    if (c.wave === 'square') h += '<div class="f"><span class="r">Ciclo de trabajo</span><div class="fc">' + num(r + '.duty', { min: 1, max: 99, k: 100, d: 1 }) + u('%') + '</div>' + desl(r + '.duty', { min: 1, max: 99, k: 100, paso: 0.5 }) + '</div>';
    if (c.wave === 'triangle') h += '<div class="f"><span class="r">Simetría</span><div class="fc">' + num(r + '.sym', { min: 0, max: 100, k: 100, d: 1 }) + u('%') + '</div>' + desl(r + '.sym', { min: 0, max: 100, k: 100, paso: 0.5 }) + '</div>';
  }
  h += '<div class="info" id="m' + i + '-info"></div>';
  if (per) h += barrido(r, i, c.sweep, { min: MB.LIM.fMin, max: MB.LIM.fMax, vivo: false, clave: 'm' + i + '.sw' });
  return h + '</section>';
}

function tarjetaPwm() {
  let h = '<section class="canal tp"><header><span class="pas">PWM</span><div><b>PWM directo</b><small>una cuadrada exacta, con la misma frecuencia en P0, P1 y P2</small></div></header>';
  h += frecuencia('mb.pwm.freq', { min: MB.LIM.pwmMin, max: MB.LIM.pwmMax, dmin: MB.LIM.pwmMin, dmax: MB.LIM.pwmMax, d: 2, id: 'pwm-info' });
  for (let i = 0; i < 3; i++) {
    h += '<div class="fila-pwm t' + i + '"><div style="display:flex; align-items:center"><span class="pas">P' + i + '</span>' + interruptor('mb.pwm.on.' + i) + '</div>'
      + '<div class="fc">' + num('mb.pwm.duty.' + i, { min: 0, max: 100, d: 1, cl: 'ch' }) + u('%') + '</div>' + desl('mb.pwm.duty.' + i, { min: 0, max: 100, paso: 0.5 }) + '<div class="info" id="pwm-' + i + '"></div></div>';
  }
  return h + '</section>';
}

function botonGrande() {
  const anda = marcha[E.salida];
  return '<button class="btn gr ' + (anda ? 'anda' : 'pri') + '" id="b-marcha" data-a="marcha" title="Barra espaciadora">' + (anda ? '<i class="luz"></i>Detener' : '► Iniciar') + '</button>';
}

function panelAudio() {
  const a = E.audio;
  let h = botonGrande();
  h += '<div class="tit">Nivel de salida</div>'
    + '<div class="med"><span>IZQ</span><div class="m-barra" id="med-0"><i></i><b></b></div><output id="db-0">—</output></div>'
    + '<div class="med"><span>DER</span><div class="m-barra" id="med-1"><i></i><b></b></div><output id="db-1">—</output></div>'
    + '<div id="recorte">RECORTE: la señal supera el máximo de la salida. Bajá la amplitud o el volumen.</div>'
    + '<div class="f"><span class="r">Volumen</span><div class="fc">' + num('audio.master', { min: 0, max: 100, k: 100, d: 0, cl: 'ch' }) + u('%') + '</div>' + desl('audio.master', { min: 0, max: 100, k: 100 }) + '</div>';
  h += '<div class="tit">Salidas</div>' + seg('audio.route', [['stereo', 'Estéreo'], ['mono', 'Mono (suma)'], ['swap', 'Cruzado']], { r: true })
    + '<p class="info" id="ruta-info"></p><div class="grupo"><button class="btn" data-a="sync" title="Los dos canales vuelven a empezar juntos, cada uno con su fase">Sincronizar fases</button></div>';
  h += '<div class="tit">Calibración en volts</div>';
  if (a.cal > 0) h += '<div class="dato"><span>Pico al 100 % de amplitud y de volumen</span><b>' + fmtV(a.cal) + '</b></div><p class="info">Vale mientras no cambies el volumen del sistema ni de equipo.</p><div class="grupo"><button class="btn chico" data-a="cal-quitar">Quitar calibración</button></div>';
  else h += '<p class="nota">Poné el canal 1 en <b>seno</b> (entre 50 y 400 Hz), iniciá la salida, medí con un multímetro en alterna (V~) entre la punta y la masa, y escribí lo que marca.</p>'
    + '<div class="f"><span class="r">Medido</span><div class="fc"><input type="text" class="num" id="cal-v" inputmode="decimal" placeholder="0,000" autocomplete="off">' + u('V ef.') + '<button class="btn chico" data-a="cal">Calibrar</button></div></div>';
  h += '<div class="tit">Placa de sonido</div>' + fila('Muestreo', lista('audio.sr', [[0, 'Automático'], [44100, '44 100 Hz'], [48000, '48 000 Hz'], [96000, '96 000 Hz'], [192000, '192 000 Hz']], { num: true, r: true }))
    + '<div class="dato" id="placa-info"></div>'
    + '<p class="nota" style="margin-top:12px">La salida de audio solo deja pasar alterna: una tensión continua o una onda de menos de unos 10 Hz no salen. Para eso está la micro:bit.</p>';
  return h;
}

function panelMb() {
  const m = E.mb, pwm = m.modo === 'pwm';
  let h = botonGrande();
  h += '<div class="tit">Conexión</div><div id="mb-estado" class="nota"></div><div class="grupo" id="mb-botones"></div>';
  h += '<div class="tit">Programa de la placa</div><p class="nota">La placa necesita el programa del generador. Se graba una sola vez.</p>'
    + '<div class="grupo"><button class="btn" data-a="prog">Grabar programa…</button><button class="btn" data-a="auto" title="Abre en MakeCode un programa que arranca solo con esta configuración, sin la computadora">Programa autónomo</button></div>';
  h += '<div class="tit">Modo</div>' + seg('mb.modo', [['ondas', 'Formas de onda'], ['pwm', 'PWM directo']], { r: true })
    + '<p class="info">' + (pwm ? 'Una onda cuadrada exacta hecha por el temporizador de la placa: sirve para frecuencias altas, LED, motores y servos.' : 'Cada pin con su forma, frecuencia, amplitud y fase. La tensión se arma con PWM: para verla suave hace falta el filtro RC.') + '</p>';
  h += '<div class="tit">Tensión de la placa</div>' + fila('Alimentación', num('mb.vcc', { min: 1.8, max: 3.6, d: 2, r: true }) + u('V'))
    + '<p class="info">Medila con un multímetro entre 3V y GND: con USB suele dar entre 3,2 y 3,3 V; con pilas, menos. Todas las tensiones de la página se calculan con este valor.</p>';
  if (!pwm) h += '<div class="tit">Portadora PWM</div>' + fila('Período', lista('mb.portadora', [[0, 'Automático'], [32, '32 µs · 31,3 kHz'], [64, '64 µs · 15,6 kHz'], [128, '128 µs · 7,8 kHz'], [256, '256 µs · 3,9 kHz'], [512, '512 µs · 1,95 kHz'], [1024, '1024 µs · 977 Hz'], [2048, '2048 µs · 488 Hz']], { num: true }))
    + '<p class="info" id="port-info"></p>';
  h += '<div class="tit">Filtro RC</div>' + RC_SVG + fila('Resistencia', num('mb.rc.r', { min: 1, max: 10000000, d: 0 }) + u('Ω')) + fila('Capacitor', num('mb.rc.c', { min: 0.0001, max: 100000, d: 4 }) + u('µF'))
    + '<div class="dato" id="rc-info"></div><p class="info" id="rc-consejo"></p>';
  if (!pwm) h += '<div class="grupo"><button class="btn" data-a="sync" title="Las tres salidas vuelven a empezar juntas, cada una con su fase">Sincronizar fases</button></div>';
  h += '<p class="nota" style="margin-top:14px"><b>Cuidado:</b> cada pin entrega pocos miliampere y como máximo 3,3 V. Un LED con su resistencia, sí; un parlante o un motor necesitan un transistor o un amplificador.</p>';
  return h;
}

function estadoMb() {
  const e = $('#mb-estado'), b = $('#mb-botones');
  if (!e || !b) return;
  if (placa.conectada && placa.info) {
    const i = placa.info;
    e.innerHTML = '<div class="dato"><span>Placa</span><b>micro:bit V' + i.placa + '</b><span>Conexión</span><b>' + (placa.t.tipo === 'usb' ? 'cable USB' : 'Bluetooth') + '</b>'
      + (placa.velocidad ? '<span>Actualiza la salida</span><b>' + fmt(placa.velocidad, 0) + ' veces por segundo</b>' : '') + '</div>'
      + (i.placa === 1 ? '<p class="info">En la micro:bit V1 la salida es más lenta y tiene menos resolución que en la V2.</p>' : '');
    b.innerHTML = '<button class="btn" data-a="mb-desc">Desconectar</button>';
  } else {
    e.innerHTML = MB.hayUSB() || MB.hayBLE() ? 'Sin conectar.' : '<span class="info al">Este navegador no puede conectarse a la placa. Usá Chrome o Edge.</span>';
    b.innerHTML = '<button class="btn pri" data-a="mb-con:usb"' + (MB.hayUSB() ? '' : ' disabled') + '>Conectar por USB</button><button class="btn" data-a="mb-con:ble"' + (MB.hayBLE() ? '' : ' disabled') + '>Por Bluetooth</button>';
  }
}

function botonMarcha() {
  const b = $('#b-marcha'), c = $('#b-marcha2'), anda = marcha[E.salida];
  if (b) b.outerHTML = botonGrande();
  c.textContent = anda ? '■ Detener' : '► Iniciar';       // el botón de la barra, para pantallas angostas
  c.classList.toggle('pri', !anda);
  $$('#salidas .btn').forEach(x => x.classList.toggle('anda', !!marcha[x.dataset.v]));
}

// Arma las tarjetas y el panel. Solo hace falta cuando cambia qué controles hay.
function armar() {
  const foco = document.activeElement, d = foco && foco.dataset ? foco.dataset : {};
  const clave = d.b ? '[data-b="' + d.b + '"][data-t="' + d.t + '"]' : (d.s ? '[data-s="' + d.s + '"][data-v="' + d.v + '"]' : (d.a ? '[data-a="' + d.a + '"]' : ''));
  const aud = E.salida === 'audio';
  $('#tarjetas').innerHTML = aud ? tarjetaAudio(0) + tarjetaAudio(1) : (E.mb.modo === 'pwm' ? tarjetaPwm() : [0, 1, 2].map(tarjetaMb).join(''));
  $('#panel').innerHTML = aud ? panelAudio() : panelMb();
  $('#v-base').hidden = E.vista.modo !== 'yt';
  $('#v-span').hidden = $('#v-db').hidden = E.vista.modo !== 'fft';
  $('#v-rc').hidden = aud;
  $('#b-wav').hidden = !aud;
  $('#v-nota').textContent = aud ? 'Vista previa calculada' : 'Vista previa calculada · la tensión real depende del filtro';
  pintar(); minis(); botonMarcha(); estadoMb();
  if (clave && foco && !document.body.contains(foco)) { const n = $(clave); if (n) n.focus({ preventScroll: true }); }
}

// Pone en cada control el valor que hay en el estado
function pintar() {
  const foco = document.activeElement;
  for (const el of $$('[data-b]')) {
    const v = leer(el.dataset.b), t = el.dataset.t, k = +el.dataset.k || 1;
    if (v === undefined) continue;
    if (t === 'c') el.checked = !!v;
    else if (t === 'n') { if (el !== foco) el.value = fmt(v * k, decimales(el)); }
    else if (t === 'r') el.value = v * k;
    else if (t === 'rlog') { const a = +el.dataset.min, b = +el.dataset.max; el.value = Math.round(1000 * Math.log(lim(v, a, b) / a) / Math.log(b / a)); }
    else if (t === 's') el.value = String(v);
  }
  for (const el of $$('[data-s]')) el.classList.toggle('act', String(leer(el.dataset.s)) === el.dataset.v);
}
function minis() {
  for (const cv of $$('canvas[data-mini]')) {
    const ref = cv.dataset.mini, k = +ref[1];
    miniatura(cv, ref[0] === 'a' ? tablasA[k] : tablasM[k]);
  }
}

function despues(estructural) {
  tablas();
  if (estructural) armar(); else pintar();
  lecturas(); empujar(); dibujar(); guardarLuego();
}

/* ================= Motores: audio y micro:bit ================= */
const audio = new SalidaAudio(alMedir);
const placa = new MB.Placa({
  estado: (t, c) => decir(t, c),
  velocidad: () => estadoMb(),
  cierre: () => { marcha.mb = false; decir('Se desconectó la micro:bit', 'err'); armar(); }
});
let srUsado = 0;
const tablasA = [null, null], clavesA = ['', ''], tablasM = [null, null, null], clavesM = ['', '', ''];

// Rehace las tablas de las ondas arbitrarias que cambiaron
function tablas() {
  E.audio.ch.forEach((c, k) => { const cl = JSON.stringify(c.arb); if (cl !== clavesA[k]) { clavesA[k] = cl; tablasA[k] = tablaDe(c.arb); audio.tabla(k, tablasA[k]); } });
  E.mb.ch.forEach((c, k) => { const cl = JSON.stringify(c.arb); if (cl !== clavesM[k]) { clavesM[k] = cl; tablasM[k] = tablaDe(c.arb); } });
}
function paramsAudio() {
  const a = E.audio;
  return { master: a.master, route: a.route, lock: { on: a.lock.on, n: a.lock.n, m: a.lock.m }, ch: a.ch.map(c => { const o = JSON.parse(JSON.stringify(c)); delete o.arb; return o; }) };
}
function enviarMb() { if (placa.conectada && placa.info) placa.aplicar(MB.ordenesConfig(E.mb, tablasM, marcha.mb, placa.info.placa)); }
function empujar() {
  audio.poner(paramsAudio());
  if (audio.lista && (E.audio.sr || 0) !== srUsado) {      // cambió el muestreo: hay que abrir la placa de sonido de nuevo
    srUsado = E.audio.sr || 0;
    if (marcha.audio) audio.iniciar(srUsado).then(() => { armar(); lecturas(); }).catch(falloAudio);
    else audio.cerrar().then(() => lecturas());
  }
  enviarMb();
}
function falloAudio(e) { marcha.audio = false; botonMarcha(); decir('No se pudo abrir la salida de audio: ' + ((e && e.message) || e), 'err'); }

async function alternar() {
  if (E.salida === 'audio') {
    if (marcha.audio) {
      audio.detener(); marcha.audio = false;
      setTimeout(() => { if (!marcha.audio) alMedir({ pkL: 0, pkR: 0, clip: false, f: [0, 0], u: [0, 0] }); }, 280);
    } else {
      try { tablas(); audio.poner(paramsAudio()); srUsado = E.audio.sr || 0; await audio.iniciar(srUsado); marcha.audio = true; decir(''); }
      catch (e) { falloAudio(e); return; }
    }
  } else {
    if (!placa.conectada) { decir('Primero conectá la micro:bit (panel de la derecha)', 'err'); return; }
    marcha.mb = !marcha.mb;
    placa.olvidar('R');             // la placa también se inicia y detiene con su botón A
    enviarMb();
  }
  botonMarcha(); lecturas();
}

let picoRet = [0, 0], recorteT = 0, ultimaF = [0, 0];
// Llega 20 veces por segundo desde el hilo de audio
function alMedir(s) {
  ultimaF = s.f || ultimaF;
  if (E.salida !== 'audio') return;
  const pk = [s.pkL, s.pkR];
  if (s.clip) recorteT = performance.now();
  const rec = recorteT > 0 && performance.now() - recorteT < 1500;
  for (let k = 0; k < 2; k++) {
    const b = document.getElementById('med-' + k);
    if (!b) return;
    const db = pk[k] > 1e-5 ? 20 * Math.log10(pk[k]) : -100, x = lim((db + 60) / 60, 0, 1);
    picoRet[k] = Math.max(x, picoRet[k] - 0.012);
    b.firstElementChild.style.width = (x * 100).toFixed(1) + '%';
    b.lastElementChild.style.left = 'calc(' + (picoRet[k] * 100).toFixed(1) + '% - 2px)';
    b.classList.toggle('clip', rec);
    document.getElementById('db-' + k).textContent = db <= -99 ? '−∞ dB' : fmt(db, 1).replace('-', '−') + ' dB';
    const o = document.getElementById('a' + k + '-sw');
    if (o) o.textContent = marcha.audio && s.f ? fmtHz(s.f[k], 4) : '—';
  }
  const r = document.getElementById('recorte');
  if (r) r.classList.toggle('si', rec);
}

/* ================= Lecturas ================= */
const NOTAS = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
function nota(f) {
  if (!(f >= 16 && f <= 20000)) return '';
  const n = 12 * Math.log2(f / 440) + 69, r = Math.round(n), c = Math.round((n - r) * 100);
  return NOTAS[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1) + (c ? ' ' + (c > 0 ? '+' : '−') + Math.abs(c) + ' ¢' : '');
}
function fEfA(k) {
  const a = E.audio, c = a.ch[k];
  if (k === 1 && a.lock.on) return fEfA(0) * a.lock.n / a.lock.m;
  return c.sweep.on ? c.sweep.f1 : c.freq;
}
function fTopeA(k) {
  const a = E.audio, c = a.ch[k], eng = k === 1 && a.lock.on, b = eng ? a.ch[0] : c;
  if (FGCore.isNoise(c.wave)) return 0;
  let f = b.sweep.on ? Math.max(b.sweep.f1, b.sweep.f2) : b.freq;
  if (eng) f *= a.lock.n / a.lock.m;
  else if (c.mod.type === 'fm') f += c.mod.dev;
  return f;
}
// Tensiones de un canal de audio, si la salida está calibrada
function voltsA(k) {
  const a = E.audio, c = a.ch[k];
  if (!(a.cal > 0)) return null;
  const vp = c.amp * a.master * a.cal;
  let pp = 2, rms = null;
  if (c.wave === 'sine') rms = Math.SQRT1_2;
  else if (c.wave === 'square') rms = 1;
  else if (c.wave === 'triangle' || c.wave === 'sawup' || c.wave === 'sawdown' || c.wave === 'white') rms = 1 / Math.sqrt(3);
  else if (c.wave === 'arb' && tablasA[k]) {
    const t = tablasA[k]; let s = 0, lo = 1, hi = -1;
    for (let i = 0; i < t.length - 1; i++) { s += t[i] * t[i]; if (t[i] < lo) lo = t[i]; if (t[i] > hi) hi = t[i]; }
    rms = Math.sqrt(s / (t.length - 1)); pp = hi - lo;
  }
  return { vpp: pp * vp, vrms: rms === null ? null : rms * vp };
}
const activaM = (i) => (E.mb.modo === 'pwm' ? E.mb.pwm.on[i] : E.mb.ch[i].on);
const tauRC = () => Math.max(1e-9, E.mb.rc.r * E.mb.rc.c * 1e-6);
function fEfM(i) {
  const m = E.mb, c = m.ch[i];
  if (m.modo === 'pwm') return m.pwm.on[i] ? MB.periodoPwm(m.pwm.freq).real : 0;
  if (!c.on || c.wave === 'dc' || c.wave === 'white') return 0;
  return c.sweep.on ? c.sweep.f1 : MB.frecReal(c.freq);
}
function fTopeM(i) {
  const m = E.mb, c = m.ch[i];
  if (m.modo === 'pwm') return fEfM(i);
  if (!c.on || c.wave === 'dc' || c.wave === 'white') return 0;
  return c.sweep.on ? Math.max(c.sweep.f1, c.sweep.f2) : c.freq;
}
const poner$ = (id, html, clase) => { const e = document.getElementById(id); if (e) { e.innerHTML = html; if (clase !== undefined) e.className = clase; } };

function lecturas() {
  const a = E.audio, m = E.mb, L = [];
  if (E.salida === 'audio') {
    for (let k = 0; k < 2; k++) {
      const c = a.ch[k], eng = k === 1 && a.lock.on, ruido = FGCore.isNoise(c.wave), f = fEfA(k), v = voltsA(k);
      let t = c.on ? NOMBRES[c.wave] : 'apagado';
      if (c.on) {
        if (!ruido) t += ' · ' + (!eng && c.sweep.on ? fmtHz(c.sweep.f1, 4) + ' → ' + fmtHz(c.sweep.f2, 4) : fmtHz(f, 6));
        t += ' · ' + (v ? fmtV(v.vpp) + ' pico a pico' : fmt(c.amp * 100, 1) + ' %');
        if (c.mod.type !== 'off') t += ' · ' + c.mod.type.toUpperCase();
        if (!eng && !ruido && c.burst.on) t += ' · ráfagas';
      }
      L.push('<span style="color:' + COLORES[k] + '"><b>CH' + (k + 1) + '</b>' + esc(t) + '</span>');
      if (f > 0) {
        const lam = 343 / f, n = nota(f);
        poner$('a' + k + '-f', 'Período ' + fmtT(1 / f) + (n ? ' · ' + n : '') + ' · en el aire λ ≈ ' + (lam >= 1 ? fmtSig(lam, 3) + ' m' : fmtSig(lam * 100, 3) + ' cm'));
      }
      poner$('a' + k + '-amp', v ? '≈ ' + fmtV(v.vpp) + ' pico a pico' + (v.vrms !== null ? ' · ' + fmtV(v.vrms) + ' eficaces' : '') : '');
      if (c.burst.on && f > 0) {
        const dur = c.burst.cycles / f;
        poner$('a' + k + '-bu', dur < c.burst.period ? 'Ráfaga de ' + fmtT(dur, 3) + ' y ' + fmtT(c.burst.period - dur, 3) + ' de silencio' : 'La ráfaga dura más que el intervalo: no hay silencio', 'info desl' + (dur < c.burst.period ? '' : ' al'));
      }
    }
    poner$('a1-eng', fmtHz(fEfA(1), 6) + ' (canal 1 × ' + a.lock.n + '/' + a.lock.m + ')');
    poner$('ruta-info', a.route === 'mono' ? 'La suma de los dos canales sale igual por la punta y por el anillo.' : a.route === 'swap' ? 'Canal 1 por el anillo (derecho) y canal 2 por la punta (izquierdo).' : 'Canal 1 por la punta (izquierdo) y canal 2 por el anillo (derecho).');
    poner$('placa-info', audio.lista
      ? '<span>Muestreo</span><b>' + fmt(audio.sr, 0) + ' Hz</b><span>Retardo de salida</span><b>' + fmtT(audio.latencia, 2) + '</b><span>Motor</span><b>' + (audio.modo === 'worklet' ? 'hilo de audio' : 'compatibilidad') + '</b>'
      : '<span>La salida se abre al tocar Iniciar.</span>');
  } else {
    const pwm = m.modo === 'pwm', pp = MB.periodoPwm(m.pwm.freq);
    for (let i = 0; i < 3; i++) {
      const c = m.ch[i];
      let t;
      if (pwm) t = m.pwm.on[i] ? 'PWM · ' + fmtHz(pp.real, 5) + ' · ' + fmt(m.pwm.duty[i], 1) + ' %' : 'apagada';
      else if (!c.on) t = 'apagada';
      else {
        const lo = c.wave === 'dc' ? c.voff : c.voff - c.vpp / 2, hi = c.wave === 'dc' ? c.voff : c.voff + c.vpp / 2, corta = lo < -0.005 || hi > m.vcc + 0.005;
        const per = c.wave !== 'dc' && c.wave !== 'white', fr = MB.frecReal(c.freq);
        t = c.wave === 'white' ? 'ruido' : NOMBRES[c.wave];
        if (per) t += ' · ' + (c.sweep.on ? fmtHz(c.sweep.f1, 4) + ' → ' + fmtHz(c.sweep.f2, 4) : fmtHz(c.freq, 6));
        t += c.wave === 'dc' ? ' · ' + fmt(c.voff, 2) + ' V' : ' · de ' + fmt(Math.max(0, lo), 2) + ' a ' + fmt(Math.min(m.vcc, hi), 2) + ' V';
        let inf = c.wave === 'dc' ? 'Tensión fija de ' + fmt(c.voff, 2) + ' V (con el filtro RC).' : 'Va de ' + fmt(Math.max(0, lo), 2) + ' V a ' + fmt(Math.min(m.vcc, hi), 2) + ' V.';
        if (corta) inf += ' <b style="color:#c62828">Se recorta: no puede bajar de 0 V ni pasar de ' + fmt(m.vcc, 2) + ' V.</b>';
        if (per && !c.sweep.on) inf += ' Período ' + fmtT(1 / c.freq) + (Math.abs(fr - c.freq) > c.freq * 5e-5 ? ' · la placa entrega ' + fmtSig(fr, 6) + ' Hz.' : '.');
        poner$('m' + i + '-info', inf);
      }
      L.push('<span style="color:' + COLORES[i] + '"><b>P' + i + '</b>' + esc(t) + '</span>');
      poner$('pwm-' + i, m.pwm.on[i] ? 'En alto ' + fmtT(pp.us * 1e-6 * m.pwm.duty[i] / 100, 3) + ' de cada ' + fmtT(pp.us * 1e-6, 4) + ' · valor medio ' + fmt(m.vcc * m.pwm.duty[i] / 100, 2) + ' V' : 'Apagada: el pin queda en 0 V.');
    }
    poner$('pwm-info', 'Período de ' + fmt(pp.us, 0) + ' µs' + (Math.abs(pp.real - m.pwm.freq) > m.pwm.freq * 1e-6 ? ': la placa entrega ' + fmtSig(pp.real, 6) + ' Hz (el período se cuenta en microsegundos enteros).' : '.'));
    infoRC();
  }
  $('#lecturas').innerHTML = L.join('');
  // Cuadro del programa
  const bt = m.variante === 'bt', h = $('#b-prog-hex');
  h.href = bt ? 'generador-bluetooth.hex' : 'generador-usb.hex';
  h.setAttribute('download', bt ? 'fisicabit-generador-bluetooth.hex' : 'fisicabit-generador-usb.hex');
  poner$('prog-var', bt ? 'Con Bluetooth la placa se maneja sin cable (también desde el celular, con Chrome en Android). El programa además sigue aceptando el cable USB. La onda sale un poco menos pareja, porque la radio le saca tiempo a la placa.'
    : 'La forma más simple y la que da la mejor onda. La placa queda conectada a la computadora, que además la alimenta. Funciona en Chrome y Edge.');
}

function infoRC() {
  const m = E.mb, tau = tauRC(), fc = 1 / (2 * Math.PI * tau), pwm = m.modo === 'pwm', ver = placa.info ? placa.info.placa : 2;
  const us = MB.portadoraDe(m, ver), fp = pwm ? MB.periodoPwm(m.pwm.freq).real : 1e6 / us;
  const riz = Math.min(m.vcc, m.vcc / (4 * fp * tau));
  let h = '<span>Frecuencia de corte</span><b>' + fmtHz(fc, 3) + '</b><span>Constante de tiempo R·C</span><b>' + fmtT(tau, 3) + '</b>'
    + '<span>' + (pwm ? 'Ondulación que queda' : 'Portadora que queda') + '</span><b>≈ ' + fmtV(riz, 2) + ' pico a pico</b>';
  let consejo;
  if (pwm) consejo = 'En PWM directo el filtro deja el valor medio: ciclo de trabajo × ' + fmt(m.vcc, 2) + ' V. Sin filtro, la salida es la cuadrada.';
  else {
    let peor = null;
    for (let i = 0; i < 3; i++) {
      const f = fTopeM(i);
      if (f > 0) { const g = 1 / Math.sqrt(1 + (f / fc) * (f / fc)); if (!peor || g < peor.g) peor = { i, f, g }; }
    }
    if (peor) h += '<span>Un seno de ' + fmtHz(peor.f, 3) + ' (P' + peor.i + ')</span><b>pasa el ' + fmt(peor.g * 100, 0) + ' %, atrasa ' + fmt(Math.atan(peor.f / fc) * 180 / Math.PI, 0) + '°</b>';
    if (peor && peor.g < 0.9) consejo = 'El filtro achica la señal: usá un capacitor o una resistencia más chicos.';
    else if (riz > 0.03 * m.vcc) consejo = 'Queda bastante portadora: usá un capacitor más grande' + (peor ? ' o una portadora más rápida.' : '.');
    else consejo = 'Buen filtro para esta señal.';
    poner$('port-info', 'Ahora: ' + fmt(us, 0) + ' µs (' + fmtHz(1e6 / us, 3) + ')' + (m.portadora ? '' : ', el valor de fábrica de la micro:bit V' + ver) + '. Más rápida: se filtra más fácil, pero tiene menos niveles de tensión. Más lenta: más niveles, pero pide un filtro más fuerte.');
  }
  poner$('rc-info', h);
  poner$('rc-consejo', consejo);
}

/* ================= La pantalla ================= */
const pant = new Pantalla($('#pantalla'));
let pedido = false;
function dibujar() {
  if (pedido) return;
  pedido = true;
  requestAnimationFrame(() => {
    pedido = false;
    try { pant.poner(E.salida === 'audio' ? escenaAudio() : escenaMb()); } catch (e) { console.error(e); }
  });
}
const escalar = (d, k) => { for (let i = 0; i < d.length; i++) d[i] *= k; return d; };
function buscarPicos(s, df, color, db, ref) {
  let mx = 0;
  for (let i = 0; i < s.length; i++) if (s[i] > mx) mx = s[i];
  const umbral = db ? ref * 1e-3 : mx * 0.02, out = [];
  for (let i = 2; i < s.length - 1; i++) {
    if (s[i] > umbral && s[i] > s[i - 1] && s[i] >= s[i + 1]) {
      // Parábola por los tres puntos (en logaritmo): afina la frecuencia y la amplitud del pico
      const a0 = Math.log(s[i - 1] + 1e-12), b0 = Math.log(s[i]), c0 = Math.log(s[i + 1] + 1e-12), den = a0 - 2 * b0 + c0, d = den ? 0.5 * (a0 - c0) / den : 0;
      out.push({ f: (i + d) * df, a: Math.exp(b0 - 0.25 * (a0 - c0) * d), color });
    }
  }
  out.sort((p, q) => q.a - p.a);
  return out.slice(0, 12);
}
function rotulos(picos, db, ref, rot) {
  picos.sort((p, q) => q.a - p.a);
  for (const p of picos) {
    if (!p.t1) p.t1 = fmtHz(p.f, 4);
    if (!p.t2) p.t2 = db ? fmt(20 * Math.log10(p.a / ref), 1).replace('-', '−') + ' dB' : rot(p.a);
  }
  return picos;
}
const tramoAuto = (top, mx) => bonito(lim(top || 1000, 10, mx));

function escenaAudio() {
  const a = E.audio, v = E.vista, cal = a.cal > 0, kv = cal ? a.cal * Math.max(a.master, 1e-6) : 100;
  const rot = cal ? (x) => fmtV(x) : (x) => fmtSig(x, 3) + ' %';
  const act = [0, 1].filter(k => a.ch[k].on && a.ch[k].amp > 0), ruido = (k) => FGCore.isNoise(a.ch[k].wave);
  const P = paramsAudio(), vacio = act.length ? '' : 'Los dos canales están apagados';
  if (v.modo === 'yt') {
    let T = v.base > 0 ? v.base * 10 : 0;
    if (!T) {
      for (const k of act) {
        const c = a.ch[k], eng = k === 1 && a.lock.on;
        if (ruido(k)) { T = Math.max(T, 0.02); continue; }
        const f = fEfA(k);
        if (f > 0) T = Math.max(T, 3 / f);
        if (c.mod.type !== 'off' && c.mod.freq > 0) T = Math.max(T, 2 / c.mod.freq);
        if (!eng && c.burst.on) T = Math.max(T, 2.2 * c.burst.period);
      }
      T = bonito(lim(T || 0.01, 1e-4, 500) / 10) * 10;
    }
    let fm = 0;
    for (const k of act) fm = Math.max(fm, fTopeA(k));
    const n = Math.round(lim(T * fm * 32, 8000, 240000));
    const r = FGCore.render(P, tablasA, n / T, n, { ideal: true });
    const mono = a.route === 'mono', cruz = a.route === 'swap', div = bonito((mono ? 2 : 1) * kv / 4, true);
    escalar(r.L, kv); escalar(r.R, kv);
    const trazas = [];
    if (mono) { if (act.length) trazas.push({ datos: r.L, color: '#f2f2f2' }); }
    else {
      if (a.ch[1].on) trazas.push({ datos: cruz ? r.L : r.R, color: COLORES[1] });
      if (a.ch[0].on) trazas.push({ datos: cruz ? r.R : r.L, color: COLORES[0] });
    }
    return { modo: 'yt', trazas, ventana: T, yMin: -4 * div, yMax: 4 * div, rotY: rot, vacio,
      lineas: mono ? [{ y: kv, texto: 'máximo de la salida' }, { y: -kv, abajo: true }] : [],
      titulo: mono ? 'Suma de los dos canales' : '', pie: fmtT(T / 10, 3) + '/div · ' + rot(div) + '/div' };
  }
  if (v.modo === 'xy') {
    const f1 = ruido(0) ? 0 : fEfA(0), f2 = ruido(1) ? 0 : fEfA(1);
    let T = a.lock.on && f1 > 0 ? a.lock.m / f1 : 6 * Math.max(f1 > 0 ? 1 / f1 : 0, f2 > 0 ? 1 / f2 : 0);
    T = lim(T || 0.05, 1e-4, 20);
    const fm = Math.max(fTopeA(0), fTopeA(1), 1 / T), n = Math.round(lim(T * fm * 120, 4000, 80000));
    const r = FGCore.render(Object.assign({}, P, { route: 'stereo' }), tablasA, n / T, n, { ideal: true });
    return { modo: 'xy', x: escalar(r.L, kv), y: escalar(r.R, kv), rx: [-kv, kv], ry: [-kv, kv], rotX: rot, rotY: rot, ejes: ['canal 1', 'canal 2'],
      colores: [COLORES[0], COLORES[1]], nota: a.lock.on ? 'relación ' + a.lock.n + ':' + a.lock.m : '' };
  }
  let span = v.span;
  if (!span) {
    let top = 0;
    for (const k of act) { const c = a.ch[k]; top = Math.max(top, ruido(k) ? 20000 : fTopeA(k) * (c.wave === 'sine' ? 3 : 16) + (c.mod.type !== 'off' ? 4 * c.mod.freq : 0)); }
    span = tramoAuto(top, 20000);
  }
  const N = 16384, r = FGCore.render(Object.assign({}, P, { route: 'stereo', master: 1 }), tablasA, span * 8, N, { ideal: false });
  const trazas = [];
  let picos = [], tope = 0;
  for (const k of [1, 0]) {
    if (!a.ch[k].on) continue;
    const s = FGCore.spectrum(k ? r.R : r.L).subarray(0, N / 8);
    for (let i = 0; i < s.length; i++) { s[i] *= kv; if (s[i] > tope) tope = s[i]; }
    trazas.push({ amp: s, color: COLORES[k] });
    if (!ruido(k)) picos = picos.concat(buscarPicos(s, span / s.length, COLORES[k], v.db, kv));
  }
  return { modo: 'fft', trazas, picos: rotulos(picos, v.db, kv, rot), fMax: span, db: v.db, ref: kv, tope: 8 * bonito((tope || kv) * 1.15 / 8, true), rotY: rot, vacio,
    pie: fmtHz(span / 10, 3) + '/div' + (v.db ? ' · 10 dB/div' : ' · amplitud de cada componente') };
}

// Lo que entrega cada pin de la micro:bit (sin la portadora), muestra por muestra
function muestrasMb(sr, n, o) {
  const m = E.mb, vcc = m.vcc, tau = o.filtro ? tauRC() : 0, alfa = tau > 0 ? 1 - Math.exp(-1 / (sr * tau)) : 1, out = [];
  const pwm = m.modo === 'pwm', fPwm = MB.periodoPwm(m.pwm.freq).real;
  for (let i = 0; i < 3; i++) {
    const d = new Float32Array(n), c = m.ch[i];
    out.push(d);
    if (!activaM(i)) continue;
    const kind = pwm ? 'square' : c.wave, duty = pwm ? lim(m.pwm.duty[i] / 100, 0, 1) : c.duty;
    const med = pwm ? vcc / 2 : c.voff, amp = pwm ? vcc / 2 : (kind === 'dc' ? 0 : c.vpp / 2);
    const sw = !pwm && c.sweep.on && kind !== 'dc' && kind !== 'white' ? c.sweep : null;
    const f0 = pwm ? fPwm : MB.frecReal(c.freq);
    const pre = tau > 0 && !sw ? Math.min(Math.ceil(5 * tau * sr), 60000) : 0;   // el filtro arranca antes, para llegar estable a t = 0
    let ph = ((pwm ? 0 : c.phase / 360) - f0 * pre / sr) % 1;
    if (ph < 0) ph += 1;
    let y = pwm ? vcc * duty : med;
    for (let j = -pre; j < n; j++) {
      let f = f0, w;
      if (sw) {
        let p = Math.max(0, j) / sr / sw.time;
        if (sw.mode === 'once') p = Math.min(1, p); else if (sw.mode === 'updown') { p %= 2; if (p > 1) p = 2 - p; } else p %= 1;
        f = sw.log ? sw.f1 * Math.pow(sw.f2 / sw.f1, p) : sw.f1 + (sw.f2 - sw.f1) * p;
      }
      if (kind === 'white') w = Math.random() * 2 - 1;
      else if (kind === 'dc') w = 0;
      else if (pwm && duty <= 0) w = -1;
      else if (pwm && duty >= 1) w = 1;
      else w = FGCore.wave(kind, ph, o.suave ? f / sr : 0, duty, c.sym, tablasM[i]);
      let x = med + amp * w;
      x = x < 0 ? 0 : (x > vcc ? vcc : x);
      if (tau > 0) { y += (x - y) * alfa; x = y; }
      if (j >= 0) d[j] = x;
      ph += f / sr; ph -= Math.floor(ph);
    }
  }
  return out;
}

function escenaMb() {
  const m = E.mb, v = E.vista, pwm = m.modo === 'pwm', idx = [0, 1, 2].filter(activaM);
  const div = bonito(m.vcc / 7.2, true), rot = (x) => fmt(x, 2) + ' V', vacio = idx.length ? '' : 'Las tres salidas están apagadas';
  const titulo = v.rc ? 'Después del filtro RC' : (pwm ? 'Directo del pin' : 'Forma ideal, sin la portadora');
  if (v.modo === 'yt') {
    let T = v.base > 0 ? v.base * 10 : 0;
    if (!T) {
      for (const i of idx) { const f = fEfM(i); if (f > 0) T = Math.max(T, 3 / f); else if (!pwm && m.ch[i].wave === 'white') T = Math.max(T, 0.05); }
      T = bonito(lim(T || 1, 1e-4, 500) / 10) * 10;
    }
    let fm = 0;
    for (const i of idx) fm = Math.max(fm, fTopeM(i));
    const n = Math.round(lim(T * fm * 32, 8000, 240000)), d = muestrasMb(n / T, n, { filtro: v.rc });
    return { modo: 'yt', trazas: idx.slice().reverse().map(i => ({ datos: d[i], color: COLORES[i] })), ventana: T, yMin: -div, yMax: 7 * div, rotY: rot, vacio, titulo,
      lineas: [{ y: m.vcc, color: 'rgba(255,255,255,.42)', texto: fmt(m.vcc, 2) + ' V' }], pie: fmtT(T / 10, 3) + '/div · ' + fmtV(div) + '/div' };
  }
  if (v.modo === 'xy') {
    const f1 = fEfM(0), f2 = fEfM(1);
    const T = lim(6 * Math.max(f1 > 0 ? 1 / f1 : 0, f2 > 0 ? 1 / f2 : 0) || 1, 1e-4, 60), fm = Math.max(fTopeM(0), fTopeM(1), 1 / T);
    const n = Math.round(lim(T * fm * 120, 4000, 80000)), d = muestrasMb(n / T, n, { filtro: v.rc });
    return { modo: 'xy', x: d[0], y: d[1], rx: [-div, 7 * div], ry: [-div, 7 * div], rotX: rot, rotY: rot, ejes: ['P0', 'P1'], colores: [COLORES[0], COLORES[1]], nota: titulo.toLowerCase() };
  }
  let span = v.span;
  if (!span) {
    let top = 0;
    for (const i of idx) top = Math.max(top, !pwm && m.ch[i].wave === 'white' ? 2000 : fTopeM(i) * (!pwm && m.ch[i].wave === 'sine' ? 3 : 16));
    span = tramoAuto(top || 100, 100000);
  }
  const N = 16384, d = muestrasMb(span * 8, N, { filtro: v.rc, suave: true }), trazas = [];
  let picos = [], tope = 0;
  for (const i of idx.slice().reverse()) {
    let media = 0;
    for (let j = 0; j < N; j++) media += d[i][j];
    media /= N;
    for (let j = 0; j < N; j++) d[i][j] -= media;
    const s = FGCore.spectrum(d[i]).subarray(0, N / 8);
    s[0] = Math.abs(media);                      // la componente continua, en 0 Hz
    for (let j = 0; j < s.length; j++) if (s[j] > tope) tope = s[j];
    trazas.push({ amp: s, color: COLORES[i] });
    if (pwm || m.ch[i].wave !== 'white') picos = picos.concat(buscarPicos(s, span / s.length, COLORES[i], v.db, m.vcc));
    if (media > 0.01) picos.push({ f: 0, a: media, color: COLORES[i], t1: 'continua' });
  }
  return { modo: 'fft', trazas, picos: rotulos(picos, v.db, m.vcc, rot), fMax: span, db: v.db, ref: m.vcc, tope: 8 * bonito((tope || m.vcc) * 1.15 / 8, true), rotY: rot, vacio,
    pie: fmtHz(span / 10, 3) + '/div' + (v.db ? ' · 10 dB/div · 0 dB = ' + fmt(m.vcc, 2) + ' V' : ' · amplitud de cada componente') + (v.rc ? ' · con filtro RC' : '') };
}

/* ================= Editor de ondas arbitrarias ================= */
let arbRef = null, arbCopia = '', arbSerie = 'cuad', arbN = 5;
const arbCanal = () => (arbRef[0] === 'a' ? E.audio.ch[+arbRef[1]] : E.mb.ch[+arbRef[1]]);
const arbTabla = () => (arbRef[0] === 'a' ? tablasA[+arbRef[1]] : tablasM[+arbRef[1]]);
function lienzo(cv) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  return { g, w, h };
}
function arrastre(cv, f) {
  let abajo = false;
  const pos = (e, primero) => { const r = cv.getBoundingClientRect(); f(lim((e.clientX - r.left) / r.width, 0, 1), lim((e.clientY - r.top) / r.height, 0, 1), primero); };
  cv.addEventListener('pointerdown', (e) => { abajo = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ } pos(e, true); e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => { if (abajo) pos(e, false); });
  const fin = () => { abajo = false; };
  cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
}
function abrirArb(ref) {
  arbRef = ref; arbCopia = JSON.stringify(arbCanal().arb);
  $('#arb-tit').textContent = 'Onda arbitraria · ' + (ref[0] === 'a' ? 'canal ' + (+ref[1] + 1) : 'salida P' + ref[1]);
  $('#arb-nota').textContent = ref[0] === 'm' ? 'La micro:bit usa 64 puntos por período.' : '';
  $('#m-arb').classList.add('abierto');
  armarArb();
}
function arbCambio() { despues(false); vistaArb(); minis(); }
function vistaArb() { const cv = $('#arb-vista'); if (cv && arbRef) miniatura(cv, arbTabla()); }
function dibujarBarras() {
  const cv = $('#arb-barras');
  if (!cv) return;
  const { g, w, h } = lienzo(cv), a = arbCanal().arb.harm.a, bw = w / N_ARM, base = h - 18, alto = base - 6;
  g.font = "700 10px Montserrat, Arial, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  for (let k = 0; k < N_ARM; k++) {
    const x = k * bw, hh = alto * lim(+a[k] || 0, 0, 1);
    g.fillStyle = '#ececec'; g.fillRect(x + 3, 6, bw - 6, alto);
    g.fillStyle = '#000'; g.fillRect(x + 3, base - hh, bw - 6, hh);
    g.fillText(String(k + 1), x + bw / 2, h - 5);
  }
}
function dibujarPts() {
  const cv = $('#arb-dibujo');
  if (!cv) return;
  const { g, w, h } = lienzo(cv), p = arbCanal().arb.pts || [];
  g.strokeStyle = '#d0d0d0'; g.lineWidth = 1; g.beginPath();
  for (let j = 1; j < 4; j++) { g.moveTo(0, Math.round(h * j / 4) + 0.5); g.lineTo(w, Math.round(h * j / 4) + 0.5); g.moveTo(Math.round(w * j / 4) + 0.5, 0); g.lineTo(Math.round(w * j / 4) + 0.5, h); }
  g.stroke();
  g.strokeStyle = '#000'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i < p.length; i++) { const x = (i + 0.5) / p.length * w, y = 4 + (1 - p[i]) / 2 * (h - 8); i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
}
function armarArb() {
  const a = arbCanal().arb;
  $$('#m-arb .arb-tabs .btn').forEach(b => b.classList.toggle('act', b.dataset.a === 'arb-tipo:' + a.tipo));
  let h;
  if (a.tipo === 'harm') {
    h = '<p class="nota">Cada barra es la amplitud de un armónico: el 1.º tiene la frecuencia elegida, el 2.º el doble, el 3.º el triple… Arrastrá las barras o elegí una serie conocida.</p><canvas id="arb-barras"></canvas>'
      + '<div class="fases-r">Fase de cada armónico, en grados</div><div class="fases">' + a.harm.p.map((p, k) => '<input type="text" inputmode="decimal" data-fase="' + k + '" value="' + fmt(p, 1) + '" aria-label="Fase del armónico ' + (k + 1) + '">').join('') + '</div>'
      + '<div class="grupo">' + SERIES.map(s => '<button class="btn chico' + (arbSerie === s.id ? ' act' : '') + '" data-a="arb-serie:' + s.id + '">' + s.nombre + '</button>').join('') + '</div>'
      + '<div class="f"><span class="r">Armónicos</span><div class="fc"><button class="btn chico" data-a="arb-n:-1">−</button><b style="min-width:26px; text-align:center">' + arbN + '</b><button class="btn chico" data-a="arb-n:1">+</button><span class="info" style="margin:0">hasta cuál llega la serie</span></div></div>';
  } else if (a.tipo === 'pts') {
    h = '<p class="nota">Dibujá un período con el mouse o con el dedo. Lo que ves es lo que sale, repetido una y otra vez.</p><canvas id="arb-dibujo"></canvas>'
      + '<div class="grupo"><button class="btn chico" data-a="arb-pts:borrar">Borrar</button><button class="btn chico" data-a="arb-pts:suavizar">Suavizar</button><button class="btn chico" data-a="arb-pts:invertir">Dar vuelta</button><button class="btn chico" data-a="arb-pts:espejo">Espejar</button></div>';
  } else if (a.tipo === 'formula') {
    h = '<p class="nota">Escribí la altura de la onda en función de <b>x</b> (de 0 a 1 a lo largo de un período) o de <b>t</b> (de 0 a 2π).</p>'
      + '<input type="text" id="arb-formula" value="' + esc(a.formula) + '" spellcheck="false" autocomplete="off" aria-label="Fórmula"><div id="arb-error"></div>'
      + '<div class="ej">' + EJEMPLOS.map((e, i) => '<button class="btn chico" data-a="arb-ej:' + i + '">' + esc(e) + '</button>').join('') + '</div>'
      + '<p class="info">Funciones: sin, cos, tan, abs, sqrt, exp, ln, log, floor, sign, min(a, b), max(a, b), pow(a, b), mod(a, b), cuad(x), tri(x), sierra(x), azar(). Operadores: + − * / ^ y las comparaciones &lt; y &gt;, que valen 1 o 0. La onda se ajusta sola para ocupar toda la amplitud.</p>';
  } else {
    h = '<div class="pre-g">' + PREAJUSTES.map(p => '<button class="pre' + (a.pre === p.id ? ' act' : '') + '" data-a="arb-pre:' + p.id + '"><canvas data-pre="' + p.id + '"></canvas>' + esc(p.nombre) + '<small>' + esc(p.nota) + '</small></button>').join('') + '</div>';
  }
  $('#arb-cuerpo').innerHTML = h;
  for (const cv of $$('canvas[data-pre]')) miniatura(cv, FGCore.tableFromFn(PREAJUSTES.find(p => p.id === cv.dataset.pre).f));
  const barras = $('#arb-barras'), dib = $('#arb-dibujo'), form = $('#arb-formula');
  if (barras) {
    dibujarBarras();
    arrastre(barras, (x, y) => {
      const r = barras.getBoundingClientRect(), k = Math.min(N_ARM - 1, Math.floor(x * N_ARM));
      arbCanal().arb.harm.a[k] = +lim(1 - (y * r.height - 6) / (r.height - 24), 0, 1).toFixed(2);
      dibujarBarras(); arbCambio();
    });
    $('.fases').addEventListener('change', (ev) => {
      const k = +ev.target.dataset.fase, v = leerNum(ev.target.value);
      if (!isNaN(v)) arbCanal().arb.harm.p[k] = lim(v, -360, 360);
      ev.target.value = fmt(arbCanal().arb.harm.p[k], 1);
      arbCambio();
    });
  }
  if (dib) {
    dibujarPts();
    let ult = null;
    arrastre(dib, (x, y, primero) => {
      const p = arbCanal().arb.pts, i = Math.min(N_PTS - 1, Math.floor(x * N_PTS)), r = dib.getBoundingClientRect();
      const v = +lim(1 - 2 * (y * r.height - 4) / (r.height - 8), -1, 1).toFixed(3);
      if (primero || !ult) p[i] = v;
      else { const pasos = Math.abs(i - ult.i), s = Math.sign(i - ult.i); for (let q = 0; q <= pasos; q++) p[ult.i + s * q] = +(ult.v + (v - ult.v) * (pasos ? q / pasos : 1)).toFixed(3); }
      ult = { i, v };
      dibujarPts(); arbCambio();
    });
  }
  if (form) form.addEventListener('input', () => {
    try { compilar(form.value); arbCanal().arb.formula = form.value; $('#arb-error').textContent = ''; arbCambio(); }
    catch (e) { $('#arb-error').textContent = e.message; }
  });
  vistaArb();
}

/* ================= Programa de la micro:bit ================= */
const URL_GRABADOR = 'https://cdn.jsdelivr.net/npm/@microbit/microbit-connection@0.1.0/+esm';
let grabador = null;
function precargarGrabador() {
  if (!grabador && navigator.usb) grabador = import(URL_GRABADOR).catch(() => { grabador = null; return null; });
  return grabador;
}
function estadoProg(html, clase) { const e = $('#prog-estado'); e.innerHTML = html || ''; e.className = 'nota' + (clase ? ' ' + clase : ''); e.style.color = clase === 'err' ? '#c62828' : ''; }
function errorGrabado(e) {
  const n = (e && e.name) || '', m = (e && e.message) || String(e);
  if (n === 'NotFoundError' || /no device selected|cancel/i.test(m)) return 'No elegiste ninguna micro:bit. Conectala por USB y probá de nuevo.';
  if (/secur|denied|permission|gesture/i.test(m)) return 'El navegador bloqueó el acceso al USB. Tocá de nuevo «Grabar por USB» y aceptá el permiso.';
  if (/claim interface|in use|busy|access/i.test(m)) return 'La micro:bit está ocupada por otro programa o por otra pestaña (¿MakeCode abierto?). Cerralos y probá de nuevo.';
  return 'No se pudo grabar por USB (' + esc(m) + '). Descargá el .hex y arrastralo al disco MICROBIT.';
}
async function grabarUSB() {
  const barra = $('#prog-barra');
  if (!navigator.usb) { estadoProg('Este navegador no puede grabar por USB. Usá Chrome o Edge en una computadora, o descargá el .hex y arrastralo al disco <b>MICROBIT</b>.', 'err'); return; }
  barra.hidden = false; barra.classList.add('sin'); barra.firstElementChild.style.width = '';
  estadoProg('Preparando el grabador…');
  const mc = await precargarGrabador();
  if (!mc) { barra.hidden = true; estadoProg('No se pudo cargar el grabador (¿sin internet?). Descargá el .hex y arrastralo al disco <b>MICROBIT</b>.', 'err'); return; }
  if (placa.conectada) { await placa.desconectar(); marcha.mb = false; armar(); }
  let usb = null;
  try {
    estadoProg('Elegí la micro:bit en la ventana del navegador…');
    usb = mc.createWebUSBConnection();
    await usb.connect();
    estadoProg('Leyendo el programa…');
    const r = await fetch($('#b-prog-hex').getAttribute('href'));
    if (!r.ok) throw new Error('no se encontró el archivo .hex');
    const hex = await r.text();
    if (hex.indexOf(':') < 0) throw new Error('el archivo .hex no es válido');
    estadoProg('Grabando… <b>no desconectes la placa</b>.');
    await usb.flash(mc.createUniversalHexFlashDataSource(hex), {
      partial: true,
      progress: (p) => { if (p == null || isNaN(p)) return; barra.classList.remove('sin'); barra.firstElementChild.style.width = lim(p <= 1 ? p * 100 : p, 0, 100).toFixed(0) + '%'; }
    });
    barra.classList.remove('sin'); barra.firstElementChild.style.width = '100%';
    estadoProg('<b>Listo.</b> El programa quedó grabado: la placa muestra una raya. Cerrá este cuadro y tocá «Conectar».');
  } catch (e) {
    barra.hidden = true;
    estadoProg(errorGrabado(e), 'err');
  } finally {
    try { if (usb) await usb.disconnect(); } catch (_) { /* ya estaba suelta */ }
    barra.classList.remove('sin');
  }
}
// Abre el código en el editor MakeCode del sitio (pestaña nueva)
async function abrirEnMakeCode(inicio) {
  const w = window.open('', '_blank');        // se abre ya, dentro del clic, para que el navegador no la bloquee
  try {
    const r = await fetch('programa-microbit.ts');
    if (!r.ok) throw new Error('no se encontró el programa');
    const bt = E.mb.variante === 'bt', codigo = MB.variantePrograma(await r.text(), { bt, inicio });
    const carga = encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify({ nombre: inicio ? 'Generador autónomo' : 'Generador de señales', codigo, bt })))));
    const url = new URL('../', location.href).href + '#makecode=' + carga;
    if (w) w.location.href = url; else location.href = url;
  } catch (e) {
    if (w) w.close();
    decir('No se pudo abrir el programa: ' + e.message, 'err');
  }
}
async function conectarMb(tipo) {
  try {
    decir('Elegí la micro:bit en la ventana del navegador…');
    const t = tipo === 'usb' ? await MB.abrirUSB() : await MB.abrirBLE();
    decir('Conectando con la placa…');
    const info = await placa.conectar(t);
    marcha.mb = info.marcha;                  // si ya estaba generando, sigue
    decir('micro:bit V' + info.placa + ' conectada', 'ok');
    armar(); lecturas(); enviarMb();
  } catch (e) {
    if (e && (e.name === 'NotFoundError' || e.name === 'AbortError')) { decir(''); return; }   // cerró la ventana sin elegir
    decir(e && e.code === 'SIN_PROGRAMA' ? 'Esa placa no tiene el programa del generador: tocá «Grabar programa»'
      : e && e.code === 'SIN_UART' ? 'El programa de esa placa no tiene Bluetooth: grabá la variante «Por Bluetooth»'
        : /open|in use|busy/i.test((e && e.message) || '') ? 'No se pudo abrir el puerto: ¿la placa está en uso en otra pestaña?' : 'No se pudo conectar: ' + ((e && e.message) || e), 'err');
    armar();
  }
}

/* ================= Archivos ================= */
function bajar(blob, nombre) {
  const a = document.createElement('a'), url = URL.createObjectURL(blob);
  a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function infoWav() {
  const sr = +$('#wav-sr').value, mx = Math.floor(60e6 / (sr * 4)), s = leerNum($('#wav-seg').value);
  $('#wav-info').textContent = s > 0 ? 'El archivo va a pesar ' + fmtSig(lim(s, 0.1, mx) * sr * 4 / 1e6, 3) + ' MB. Duración máxima: ' + mx + ' s.' : 'Escribí la duración en segundos.';
}
function cargar(obj) {
  E = validar(mezclar(estadoDef(), obj));
  for (const k of Object.keys(abiertos)) delete abiertos[k];
  $('#aviso').hidden = true;
  despues(true);
}
function experimento(id) {
  const x = EXPERIMENTOS.find(z => z.id === id), d = estadoDef();
  if (!x) return;
  if (x.g === 'audio') E.audio = Object.assign(d.audio, { sr: E.audio.sr, cal: E.audio.cal });
  else E.mb = Object.assign(d.mb, { vcc: E.mb.vcc, variante: E.mb.variante, portadora: E.mb.portadora });
  E.salida = x.g; E.vista = d.vista;
  x.f(E);
  for (const k of Object.keys(abiertos)) delete abiertos[k];
  $('#aviso-t').textContent = x.nombre; $('#aviso-x').textContent = x.texto; $('#aviso').hidden = false;
  despues(true);
  if (x.g === 'audio') audio.sincronizar(); else placa.fases();
  $('.zona').scrollTop = 0;
}
function cerrarCuadro(m) {
  m.classList.remove('abierto');
  if (m.id === 'm-arb') { arbRef = null; armar(); lecturas(); }
}

/* ================= Acciones de los botones ================= */
const ACCIONES = {
  marcha: () => alternar(),
  menu: () => { const m = $('#menu-exp'); m.hidden = !m.hidden; },
  exp: ([id]) => { $('#menu-exp').hidden = true; experimento(id); },
  restablecer: () => { $('#menu-exp').hidden = true; cargar({ salida: E.salida }); decir('Valores de fábrica', 'ok'); },
  'cerrar-aviso': () => { $('#aviso').hidden = true; },
  ayuda: () => $('#m-ayuda').classList.add('abierto'),
  cerrar: (_, b) => cerrarCuadro(b.closest('.modal')),
  abrir: () => $('#archivo').click(),
  guardar: () => bajar(new Blob([JSON.stringify(E, null, 1)], { type: 'application/json' }), 'generador-fisicabit.json'),
  wav: () => { infoWav(); $('#m-wav').classList.add('abierto'); },
  'wav-bajar': () => {
    const sr = +$('#wav-sr').value, s = leerNum($('#wav-seg').value);
    if (!(s > 0)) { infoWav(); return; }
    tablas();
    bajar(wav(paramsAudio(), tablasA, lim(s, 0.1, Math.floor(60e6 / (sr * 4))), sr), 'senal-fisicabit.wav');
    $('#m-wav').classList.remove('abierto');
  },
  sync: () => { if (E.salida === 'audio') audio.sincronizar(); else placa.fases(); decir('Fases sincronizadas', 'ok'); },
  forma: ([ruta, v]) => { if (v === 'ruido') v = FGCore.isNoise(leer(ruta)) ? leer(ruta) : 'white'; poner(ruta, v); despues(true); },
  mul: ([ruta, k, mn, mx]) => { poner(ruta, lim(+(leer(ruta) * +k).toPrecision(12), +mn, +mx)); despues(false); },
  pon: ([ruta, v]) => { poner(ruta, +v); despues(false); },
  fijar: ([k]) => { const c = E.audio.ch[+k]; if (marcha.audio && ultimaF[+k] > 0) c.freq = +ultimaF[+k].toPrecision(5); c.sweep.on = false; despues(true); },
  cal: () => {
    const v = leerNum($('#cal-v').value), a = E.audio, c = a.ch[0];
    if (!(v > 0)) { decir('Escribí la tensión que marca el multímetro, en volts', 'err'); return; }
    if (!c.on || c.wave !== 'sine' || c.amp < 0.05 || a.master < 0.05 || c.mod.type !== 'off' || c.sweep.on || c.burst.on || a.route !== 'stereo') {
      decir('Para calibrar: canal 1 encendido, en seno, sin modulación, barrido ni ráfaga, y salida en estéreo', 'err'); return;
    }
    a.cal = v * Math.SQRT2 / (c.amp * a.master);
    decir('Calibrado: ' + fmtV(a.cal) + ' de pico al 100 %', 'ok');
    despues(true);
  },
  'cal-quitar': () => { E.audio.cal = 0; despues(true); },
  arb: ([ref]) => abrirArb(ref),
  'arb-tipo': ([t]) => {
    const a = arbCanal().arb;
    if (t === 'pts' && !a.pts) { const tb = arbTabla(); a.pts = Array.from({ length: N_PTS }, (_, i) => +tb[i * (FGCore.TABLE_N / N_PTS)].toFixed(3)); }   // parte de la onda que había
    a.tipo = t; armarArb(); arbCambio();
  },
  'arb-pre': ([id]) => { const a = arbCanal().arb; a.tipo = 'pre'; a.pre = id; armarArb(); arbCambio(); },
  'arb-serie': ([id]) => { arbSerie = id; arbCanal().arb.harm = serie(id, arbN); armarArb(); arbCambio(); },
  'arb-n': ([d]) => { arbN = lim(arbN + +d, 1, N_ARM); arbCanal().arb.harm = serie(arbSerie, arbN); armarArb(); arbCambio(); },
  'arb-pts': ([que]) => {
    const a = arbCanal().arb, p = a.pts, n = p.length;
    if (que === 'borrar') p.fill(0);
    else if (que === 'invertir') a.pts = p.map(v => -v);
    else if (que === 'espejo') a.pts = p.slice().reverse();
    else a.pts = p.map((_, i) => +((p[(i - 2 + n) % n] + p[(i - 1 + n) % n] + p[i] + p[(i + 1) % n] + p[(i + 2) % n]) / 5).toFixed(3));
    dibujarPts(); arbCambio();
  },
  'arb-ej': ([i]) => { const f = $('#arb-formula'); f.value = EJEMPLOS[+i]; f.dispatchEvent(new Event('input')); },
  'arb-deshacer': () => { arbCanal().arb = JSON.parse(arbCopia); armarArb(); arbCambio(); },
  'mb-con': ([tipo]) => conectarMb(tipo),
  'mb-desc': async () => { await placa.desconectar(); marcha.mb = false; decir('micro:bit desconectada'); armar(); },
  prog: () => { estadoProg(''); $('#prog-barra').hidden = true; $('#m-prog').classList.add('abierto'); precargarGrabador(); },
  'prog-usb': () => grabarUSB(),
  'prog-mk': () => abrirEnMakeCode(null),
  auto: () => { tablas(); abrirEnMakeCode(MB.ordenesConfig(E.mb, tablasM, true, placa.info ? placa.info.placa : 2).map(x => x[1])); }
};

/* ================= Eventos ================= */
document.addEventListener('click', (ev) => {
  if (!ev.target.closest('.con-menu')) $('#menu-exp').hidden = true;
  if (ev.target.classList && ev.target.classList.contains('modal')) { cerrarCuadro(ev.target); return; }
  const b = ev.target.closest('[data-s], [data-a]');
  if (!b) return;
  if (b.dataset.s) {
    let v = b.dataset.v;
    if (b.dataset.bool !== undefined) v = v === 'true';
    poner(b.dataset.s, v);
    despues(b.dataset.r !== undefined);
    return;
  }
  const p = b.dataset.a.split(':'), f = ACCIONES[p[0]];
  if (f) f(p.slice(1), b, ev);
});
document.addEventListener('input', (ev) => {
  const el = ev.target, t = el.dataset && el.dataset.b ? el.dataset.t : '';
  if (t === 'r') poner(el.dataset.b, +el.value / (+el.dataset.k || 1));
  else if (t === 'rlog') { const a = +el.dataset.min, b = +el.dataset.max; poner(el.dataset.b, +(a * Math.pow(b / a, +el.value / 1000)).toPrecision(3)); }
  else { if (el.id === 'wav-seg') infoWav(); return; }
  despues(false);
});
document.addEventListener('change', (ev) => {
  const el = ev.target, t = el.dataset && el.dataset.b ? el.dataset.t : '';
  if (el.id === 'wav-sr') { infoWav(); return; }
  if (t === 'n') {
    const v = leerNum(el.value), [mn, mx] = rango(el), k = +el.dataset.k || 1;
    if (!isNaN(v)) poner(el.dataset.b, lim(v, mn, mx) / k);
    el.value = fmt(leer(el.dataset.b) * k, decimales(el));
  } else if (t === 'c') poner(el.dataset.b, el.checked);
  else if (t === 's') poner(el.dataset.b, el.dataset.num !== undefined ? +el.value : el.value);
  else return;
  despues(el.dataset.r !== undefined);
});
document.addEventListener('toggle', (ev) => { const d = ev.target; if (d.dataset && d.dataset.d) abiertos[d.dataset.d] = d.open; }, true);
document.addEventListener('keydown', (ev) => {
  const el = ev.target;
  if (ev.key === 'Escape') { const m = $('.modal.abierto'); if (m) cerrarCuadro(m); $('#menu-exp').hidden = true; return; }
  if ((ev.key === 'ArrowUp' || ev.key === 'ArrowDown') && el.dataset && el.dataset.t === 'n') { ev.preventDefault(); flecha(el, ev.key === 'ArrowUp' ? 1 : -1); return; }
  if (ev.code === 'Space' && !/^(INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY)$/.test(el.tagName) && !$('.modal.abierto')) { ev.preventDefault(); alternar(); }
});
$('#archivo').addEventListener('change', async (ev) => {
  const f = ev.target.files[0];
  ev.target.value = '';
  if (!f) return;
  try {
    const o = JSON.parse(await f.text());
    if (!o || typeof o !== 'object' || !o.audio || !o.mb) throw new Error('no es una configuración del generador');
    cargar(o);
    decir('Configuración «' + f.name + '» abierta', 'ok');
  } catch (e) { decir('No se pudo abrir el archivo: ' + e.message, 'err'); }
});
window.addEventListener('pagehide', () => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (_) { /* sin memoria */ } });

/* ================= Arranque ================= */
$('#sel-base').innerHTML = '<option value="0">Automática</option>' + BASES.map(b => '<option value="' + b + '">' + fmtT(b, 3) + ' por división</option>').join('');
$('#sel-span').innerHTML = '<option value="0">Automático</option>' + TRAMOS.map(t => '<option value="' + t + '">' + fmtHz(t, 3) + '</option>').join('');
$('#ay-rc').innerHTML = RC_SVG;
{
  let h = '';
  for (const [g, t] of [['audio', 'Por el jack de audio'], ['mb', 'Por la micro:bit']]) {
    h += '<div class="g">' + t + '</div>' + EXPERIMENTOS.filter(x => x.g === g).map(x => '<button data-a="exp:' + x.id + '">' + esc(x.nombre) + '<small>' + esc(x.nota) + '</small></button>').join('');
  }
  $('#menu-exp').innerHTML = h + '<div class="g">Empezar de nuevo</div><button data-a="restablecer">Valores de fábrica<small>Deja todo como al abrir la página por primera vez</small></button>';
}
despues(true);
if (location.protocol === 'file:') decir('Abrí la página desde fisicabit.com (o un servidor): desde un archivo el navegador bloquea partes', 'err');
