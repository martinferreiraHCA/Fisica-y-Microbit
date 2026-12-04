/* Osciloscopio · fisicabit
   De dónde vienen las señales. Las tres fuentes se usan igual:

     fuente.iniciar() / fuente.detener()
     fuente.trama(pedido)  → una captura nueva, o null si todavía no hay
     fuente.estado         → 'espera' | 'disparo' | 'auto' | 'rodillo' | ''

   pedido = { canales:[bool×3], ventana (s), antes (s a la izquierda del disparo),
              disp:{ modo:'auto'|'normal', canal, nivel (V), sube }, fino }
   trama  = { n, dt (s), pre (muestra del disparo), hubo (0 sin disparo · 1 disparó · 2 automático),
              canales:[Float32Array|null ×3] en volts, desfase:{canal: s}, rodillo, bits, sr }

   · Microbit: la placa captura por bloques (con disparo propio) o manda un registro continuo.
   · Continua: base de las que tienen la señal entera en memoria (audio y demostración);
     el disparo se busca por programa. */

import * as MB from '../generador/microbit.js';
import { encabezado, decodificar, ultimoCruce } from './medir.js';

const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const pausa = (ms) => new Promise(r => setTimeout(r, ms));
export const RODILLO_DESDE = 2;          // ventanas de 2 s o más se ven pasar (modo rodillo)

/* ================= micro:bit ================= */

export class FuenteMicrobit {
  constructor(avisos) {
    this.tipo = 'mb';
    this.nombres = ['P0', 'P1', 'P2'];
    this.sdivMin = 0.0005; this.sdivMax = 10;
    this.avisos = avisos || {};
    this.placa = new MB.Placa({
      estado: (t, c) => this.avisos.estado && this.avisos.estado(t, c),
      cierre: () => { this.activo = false; this.avisos.cierre && this.avisos.cierre(); },
      linea: (l) => this._linea(l)
    });
    this.vcc = 3.3;
    this.activo = false; this.estado = '';
    this.pedido = null; this.gen = null;
    this._nueva = null; this._cap = null; this._esperas = new Map(); this._id = 0;
    this._libre = {};                 // tiempo entre muestras a toda velocidad, medido, según cuántas entradas
    this._rod = null;                 // registro continuo en curso
    this.muestreo = 0; this.fallos = 0;
  }
  get conectada() { return this.placa.conectada; }
  get info() { return this.placa.info; }
  get nMax() { const i = this.placa.info; return i && i.placa === 1 ? 250 : 500; }

  // Solo por USB: la variante Bluetooth del programa no trae el osciloscopio (no entra en la V1)
  async conectar() {
    const info = await this.placa.conectar(await MB.abrirUSB());
    if (!(info.version >= 2 && info.osc)) { await this.placa.desconectar(); const e = new Error('PROGRAMA_VIEJO'); e.code = 'PROGRAMA_VIEJO'; throw e; }
    this._libre = {}; this._mask = -1; this._genFirma = '';
    return info;
  }
  async desconectar() { this.activo = false; try { if (this.placa.conectada) await this.placa.orden('X', 1500); } catch (_) {} await this.placa.desconectar(); }

  iniciar() { if (this.activo) return; this.activo = true; this._bucle(); }
  async detener() { this.activo = false; this.estado = ''; }

  // Generador incorporado: sale por P2 (g = null lo apaga)
  generador(g) { this.gen = g; }

  trama(pedido) {
    this.pedido = pedido;
    if (this._rod && this._rod.n > 1) return this._tramaRodillo(pedido);
    const t = this._nueva; this._nueva = null; return t;
  }

  /* --- lo que llega de la placa --- */
  _linea(l) {
    const c0 = l.charCodeAt(0);
    if (c0 === 58) {                                   // «:» una muestra del registro
      const r = this._rod; if (!r) return;
      const nc = r.pines.length;
      if (l.length !== 1 + 4 * nc) return;
      for (let k = 0; k < nc; k++) r.datos[k][r.pos] = parseInt(l.substr(1 + 4 * k, 4), 16) / 1023 * this.vcc;
      r.pos = (r.pos + 1) % r.cap; r.n = Math.min(r.n + 1, r.cap); r.total++;
    } else if (c0 === 100 && l.charCodeAt(1) === 44) { // «d,» datos de una captura
      if (this._cap) this._cap.hex += l.slice(2);
    } else if (c0 === 111) {                           // «o,» encabezado
      this._cap = encabezado(l);
    } else if (c0 === 122) {                           // «z,» fin
      const id = +l.slice(2), c = this._cap; this._cap = null;
      const f = this._esperas.get(id); if (!f) return;
      this._esperas.delete(id);
      f(c && c.id === id ? c : null);
    } else if (c0 === 85) {                            // «U,cuenta,ms» ritmo real del registro
      const p = l.split(','), r = this._rod;
      if (r && p.length >= 3) { const c = +p[1], ms = +p[2]; if (r.u0 && c > r.u0[0]) { r.dt = (ms - r.u0[1]) / (c - r.u0[0]) / 1000; r.medido = true; } else if (!r.u0) r.u0 = [c, ms]; }
    }
  }

  /* --- plan de una captura por bloques --- */
  plan(p, mask) {
    const pines = [0, 1, 2].filter(k => mask & (1 << k)), nc = pines.length, i = this.placa.info || { placa: 2 };
    const libre = this._libre[this._claveLibre(nc)] || (i.placa === 1 ? 0.00017 : 0.00028) * nc;
    const nMax = this.nMax;
    let n, dt;
    if (p.ventana / libre <= nMax) { dt = 0; n = lim(Math.ceil(p.ventana / libre * 1.05) + 6, 32, nMax); }
    else { n = nMax; dt = Math.ceil(p.ventana / (nMax - 2) * 1e6); }
    const paso = dt ? dt / 1e6 : libre;
    const con = p.disp.modo !== 'libre' && pines.includes(p.disp.canal);
    const pre = con ? lim(Math.round(p.antes / paso), 2, n - 3) : 0;
    const bytes = p.fino || n * nc <= 300 ? 2 : 1;
    return {
      n, dt, bytes, pre, paso,
      modo: !con ? 0 : (p.disp.modo === 'normal' ? 2 : 1),
      pin: con ? p.disp.canal : pines[0],
      nivel: lim(Math.round(p.disp.nivel / this.vcc * 1023), 9, 1014),
      sube: p.disp.sube ? 1 : 0,
      espera: lim(Math.round((p.ventana * 2 + 0.06) * 1000), 60, 3000)
    };
  }
  _claveLibre(nc) { return nc + (this.gen && this.gen.on && this.gen.modo !== 'pwm' ? 'g' : ''); }

  // Órdenes del generador incorporado y de los pines de entrada (solo se manda lo que cambió)
  _config(mask) {
    const g = this.gen, on = !!(g && g.on);
    const apag = { on: false, wave: 'sine', freq: 100, vpp: 0, voff: 0, phase: 0, duty: 0.5, sym: 0.5, sweep: { on: false } };
    const c2 = on && g.modo !== 'pwm' ? { on: true, wave: g.wave, freq: g.freq, vpp: g.wave === 'dc' ? 0 : g.vpp, voff: g.voff, phase: 0, duty: g.duty / 100, sym: 0.5, sweep: { on: false } } : apag;
    const mb = { vcc: this.vcc, portadora: 0, entradas: mask, modo: on && g.modo === 'pwm' ? 'pwm' : 'ondas', ch: [apag, apag, c2], pwm: { freq: on ? g.freq : 1000, duty: [0, 0, on ? g.duty : 0], on: [false, false, on && g.modo === 'pwm'] } };
    const i = this.placa.info || { placa: 2 };
    return MB.ordenesConfig(mb, [null, null, null], on, i.placa, true);
  }

  async _bucle() {
    const P = this.placa;
    try {
      while (this.activo && P.conectada) {
        const p = this.pedido;
        if (!p) { await pausa(30); continue; }
        let mask = 0; p.canales.forEach((on, k) => { if (on && !(k === 2 && this.gen && this.gen.on)) mask |= 1 << k; });
        const cfg = this._config(mask), firmaCfg = cfg.map(x => x[1]).join('|');
        if (firmaCfg !== this._genFirma) { await P.aplicar(cfg); this._genFirma = firmaCfg; this._mask = mask; }
        if (!mask) { this.estado = ''; await this._pararRodillo(); await pausa(80); continue; }
        if (p.ventana >= RODILLO_DESDE) { await this._rodillo(p, mask); continue; }
        await this._pararRodillo();
        // --- una captura ---
        const pl = this.plan(p, mask), id = (this._id = (this._id % 30000) + 1);
        const firma = JSON.stringify(pl) + mask + firmaCfg;
        let listo = null; const llega = new Promise(r => { this._esperas.set(id, (c) => { listo = c || false; r(); }); });
        const t0 = Date.now();
        const r = await P.orden(['O', id, pl.n, pl.bytes, pl.dt, pl.modo, pl.pin, pl.nivel, pl.sube, pl.pre, pl.espera].join(','), 6000);
        if (r !== 'K') { this._esperas.delete(id); await pausa(100); continue; }
        if (pl.modo === 0) this.estado = '';           // con disparo, el cartel no parpadea entre captura y captura
        // Cuánto puede tardar: juntar las muestras, esperar el disparo y transmitir
        const car = [0, 1, 2].filter(k => mask & (1 << k)).length * pl.n * pl.bytes * 2;
        const tope = pl.n * pl.paso * 1000 * 2.6 + car * 0.12 + 2500 + (pl.modo === 1 ? pl.espera : 0);
        let cancelada = false, porCambio = false;
        while (listo === null) {
          await Promise.race([llega, pausa(40)]);
          if (listo !== null) break;
          const q = this.pedido, cambio = !this.activo || !q || this._firmaDe(q) !== firma;
          if (cambio || (pl.modo !== 2 && Date.now() - t0 > tope)) { cancelada = true; porCambio = cambio; break; }
          if (pl.modo === 2 && Date.now() - t0 > 400) this.estado = 'espera';
        }
        if (cancelada) {
          this._esperas.delete(id);
          try { await P.orden('X', 6000); } catch (_) {}
          if (!porCambio) this.fallos++;
          continue;
        }
        if (!listo) continue;
        const t = decodificar(listo, this.vcc, pl.paso);
        if (!t) { this.fallos++; continue; }
        this.fallos = 0;
        // Si mientras tanto cambiaron los mandos, esta captura ya no es la que se pidió
        if (!this.pedido || this._firmaDe(this.pedido) !== firma) continue;
        if (pl.dt === 0) this._libre[this._claveLibre([0, 1, 2].filter(k => mask & (1 << k)).length)] = t.dt;
        t.sr = 1 / t.dt; this.muestreo = t.sr;
        this.estado = t.hubo === 1 ? 'disparo' : (t.hubo === 2 ? 'auto' : '');
        this._nueva = t;
      }
    } catch (e) {
      if (P.conectada && this.avisos.estado) this.avisos.estado(e && e.message === 'SIN_RESPUESTA' ? 'La micro:bit no responde' : 'Se perdió la conexión con la micro:bit', 'err');
    }
    try { if (P.conectada) { await this._pararRodillo(); await P.orden('X', 3000); } } catch (_) {}
    this.estado = '';
    if (this.activo && P.conectada) { await pausa(500); if (this.activo && P.conectada) this._bucle(); }
  }
  _firmaDe(p) {
    let mask = 0; p.canales.forEach((on, k) => { if (on && !(k === 2 && this.gen && this.gen.on)) mask |= 1 << k; });
    if (!mask) return 'nada';
    if (p.ventana >= RODILLO_DESDE) return 'rodillo';
    return JSON.stringify(this.plan(p, mask)) + mask + this._config(mask).map(x => x[1]).join('|');
  }

  /* --- registro continuo (señales lentas) --- */
  dtRodillo(p, mask) {
    const nc = [0, 1, 2].filter(k => mask & (1 << k)).length;
    return Math.max(p.ventana / 500, 0.0015 + 0.001 * nc);
  }
  async _rodillo(p, mask) {
    const dt = this.dtRodillo(p, mask), us = Math.round(dt * 1e6), clave = us + '/' + mask + '/' + this._genFirma;
    if (!this._rod || this._rod.clave !== clave) {
      const pines = [0, 1, 2].filter(k => mask & (1 << k)), cap = 2600;
      this._rod = { clave, pines, cap, datos: pines.map(() => new Float32Array(cap)), pos: 0, n: 0, total: 0, dt: us / 1e6, u0: null, medido: false };
      const r = await this.placa.orden('S,' + us, 6000);
      if (r !== 'K') { this._rod = null; await pausa(200); return; }
      this.estado = 'rodillo';
    }
    await pausa(60);
  }
  async _pararRodillo() {
    if (!this._rod) return;
    this._rod = null;
    try { await this.placa.orden('S,0', 6000); } catch (_) {}
  }
  _tramaRodillo(p) {
    const r = this._rod, n = Math.min(r.n, Math.max(2, Math.ceil(p.ventana / r.dt) + 1));
    const canales = [null, null, null];
    r.pines.forEach((pin, k) => {
      const a = new Float32Array(n), d = r.datos[k];
      for (let i = 0; i < n; i++) a[i] = d[(r.pos - n + i + r.cap * 2) % r.cap];
      canales[pin] = a;
    });
    this.muestreo = 1 / r.dt;
    return { n, dt: r.dt, pre: n - 1, hubo: 0, rodillo: true, bits: 10, canales, desfase: {}, sr: 1 / r.dt, total: r.total };
  }
}

/* ================= Fuentes con la señal entera en memoria ================= */

class Continua {
  constructor(sr, segundos) {
    this.sr = sr; this.cap = Math.ceil(sr * segundos);
    this.mem = [new Float32Array(this.cap), new Float32Array(this.cap), new Float32Array(this.cap)];
    this.hay = [true, true, false];
    this.pos = 0; this.total = 0;
    this.activo = false; this.estado = ''; this.muestreo = sr;
    this._ultimo = -1; this._tSin = 0; this._tUlt = 0;
  }
  // Cambia el ritmo de muestreo de la memoria (la placa de sonido decide el suyo)
  _ritmo(sr) {
    if (sr === this.sr) return;
    this.sr = sr; this.muestreo = sr; this.cap = Math.ceil(sr * 11);
    this.mem = [new Float32Array(this.cap), new Float32Array(this.cap), new Float32Array(this.cap)];
    this.pos = 0; this.total = 0;
  }
  // Agrega un bloque de muestras (un Float32Array por canal, o null)
  _agregar(bloques, n) {
    for (let c = 0; c < 3; c++) {
      const b = bloques[c], m = this.mem[c];
      if (!b) continue;
      let p = this.pos;
      for (let i = 0; i < n; i++) { m[p] = b[i]; if (++p >= this.cap) p = 0; }
    }
    this.pos = (this.pos + n) % this.cap; this.total += n;
  }
  // Las últimas n muestras de un canal, en orden
  _ultimas(c, n) {
    const o = new Float32Array(n), m = this.mem[c];
    let p = (this.pos - n + this.cap * 2) % this.cap;
    for (let i = 0; i < n; i++) { o[i] = m[p]; if (++p >= this.cap) p = 0; }
    return o;
  }
  trama(p) {
    if (!this.activo) return null;
    this._poner && this._poner();
    const sr = this.sr, dt = 1 / sr, hay = Math.min(this.total, this.cap);
    const act = [0, 1, 2].filter(c => p.canales[c] && this.hay[c]);
    if (!act.length || hay < 16) return null;
    if (p.ventana >= RODILLO_DESDE) {
      const n = Math.min(hay, Math.ceil(p.ventana * sr));
      // Para dibujar alcanza con unos miles de puntos: se toma uno de cada tantos
      const salto = Math.max(1, Math.floor(n / 4000)), m = Math.floor(n / salto);
      const canales = [null, null, null];
      for (const c of act) { const u = this._ultimas(c, m * salto), o = new Float32Array(m); for (let i = 0; i < m; i++) o[i] = u[i * salto]; canales[c] = o; }
      this.estado = 'rodillo';
      return { n: m, dt: dt * salto, pre: m - 1, hubo: 0, rodillo: true, bits: this.bits, canales, desfase: {}, sr: sr / salto, total: this.total };
    }
    const n = lim(Math.ceil(p.ventana * sr * 1.05) + 8, 32, Math.min(hay, 200000));
    const pre = lim(Math.round(p.antes * sr), 2, n - 3), post = n - pre;
    const ahora = performance.now();
    let hubo = 0, fin = -1, frac = 0;
    const tc = p.disp.canal;
    if (p.disp.modo !== 'libre' && act.includes(tc)) {
      // Se busca en lo más reciente: lo justo para encontrar un cruce
      const mirar = Math.min(hay, n * 3 + Math.ceil(sr * 0.25));
      const d = this._ultimas(tc, mirar), pp = p.hist || 0.02;
      const x = ultimoCruce(d, p.disp.nivel, p.disp.sube, pp, pre + 1, post);
      if (x >= 0) {
        const abs = this.total - mirar + Math.ceil(x);
        if (abs !== this._ultimo) { this._ultimo = abs; this._tUlt = ahora; hubo = 1; fin = mirar - (Math.ceil(x) + post); frac = Math.ceil(x) - x; }
        else if (p.disp.modo === 'normal' || ahora - this._tUlt < Math.max(120, p.ventana * 2000)) return null;      // es el mismo de antes: no hay nada nuevo
      } else if (p.disp.modo === 'normal') { this.estado = 'espera'; return null; }
      else if (ahora - this._tUlt < Math.max(120, p.ventana * 2000 + 60)) return null;       // automático: espera un poco antes de mostrar sin disparo
      if (!hubo) hubo = 2;
    }
    if (fin < 0) fin = 0;
    const canales = [null, null, null];
    for (const c of act) { const u = this._ultimas(c, n + fin); canales[c] = fin ? u.subarray(0, n) : u; }
    this.estado = hubo === 1 ? 'disparo' : (hubo === 2 ? 'auto' : '');
    // frac: el cruce cayó entre dos muestras; se corre todo para que el disparo no tiemble
    return { n, dt, pre, hubo, frac, rodillo: false, bits: this.bits, canales, desfase: {}, sr };
  }
}

/* ---------- Entrada de audio (micrófono o línea) ---------- */

const CAPTURA = `class Captura extends AudioWorkletProcessor {
  process(inputs) {
    const e = inputs[0];
    if (e && e[0]) { const a = new Float32Array(e[0]), b = e[1] ? new Float32Array(e[1]) : null; this.port.postMessage([a, b], b ? [a.buffer, b.buffer] : [a.buffer]); }
    return true;
  }
}
registerProcessor('fisicabit-captura', Captura);`;

export class FuenteAudio extends Continua {
  constructor() {
    super(48000, 11);
    this.tipo = 'audio';
    this.nombres = ['Izquierdo', 'Derecho', '—'];
    this.sdivMin = 0.00005; this.sdivMax = 1;
    this.bits = 16; this.cal = 1;            // volts que corresponden al máximo de la placa de sonido
    this.ctx = null; this.flujo = null;
  }
  get conectada() { return !!this.ctx; }
  async conectar() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { const e = new Error('SIN_AUDIO'); e.code = 'SIN_AUDIO'; throw e; }
    // Sin los «arreglos» para la voz: se quiere la señal tal cual entra
    this.flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: { ideal: 2 } } });
    const ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    const url = URL.createObjectURL(new Blob([CAPTURA], { type: 'text/javascript' }));
    try { await ctx.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
    const src = ctx.createMediaStreamSource(this.flujo);
    const nodo = new AudioWorkletNode(ctx, 'fisicabit-captura', { numberOfInputs: 1, numberOfOutputs: 0, channelCount: 2, channelCountMode: 'explicit', channelInterpretation: 'discrete' });
    const dos = (src.channelCount || 1) >= 2;
    this.hay = [true, dos, false];
    this._ritmo(ctx.sampleRate);
    nodo.port.onmessage = (ev) => {
      const [a, b] = ev.data, k = this.cal;
      if (k !== 1) { for (let i = 0; i < a.length; i++) a[i] *= k; if (b) for (let i = 0; i < b.length; i++) b[i] *= k; }
      this._agregar([a, dos ? b : null, null], a.length);
    };
    src.connect(nodo);
    this.ctx = ctx; this.nodo = nodo; this.src = src;
    if (ctx.state === 'suspended') await ctx.resume();
    return { sr: ctx.sampleRate, canales: dos ? 2 : 1 };
  }
  async desconectar() {
    this.activo = false;
    try { if (this.src) this.src.disconnect(); } catch (_) {}
    try { if (this.flujo) this.flujo.getTracks().forEach(t => t.stop()); } catch (_) {}
    try { if (this.ctx) await this.ctx.close(); } catch (_) {}
    this.ctx = null; this.flujo = null;
  }
  iniciar() { this.activo = true; this._tUlt = 0; }
  async detener() { this.activo = false; this.estado = ''; }
  generador() {}
}

/* ---------- Demostración: un generador, una resistencia y un capacitor simulados ---------- */

export const DEMO = { r: 10000, c: 1e-6 };       // 10 kΩ y 1 µF: constante de tiempo de 10 ms

export function ondaGen(g, t) {
  // Tensión del generador incorporado en el instante t (segundos)
  const f = g.freq, ph = (t * f) % 1;
  if (g.modo === 'pwm') return ph < g.duty / 100 ? 3.3 : 0;
  const a = g.vpp / 2;
  let w = 0;
  if (g.wave === 'sine') w = Math.sin(2 * Math.PI * ph);
  else if (g.wave === 'square') w = ph < g.duty / 100 ? 1 : -1;
  else if (g.wave === 'triangle') w = ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph;
  else if (g.wave === 'sawup') w = 2 * ph - 1;
  else if (g.wave === 'dc') return lim(g.voff, 0, 3.3);
  return lim(g.voff + a * w, 0, 3.3);
}

export class FuenteDemo extends Continua {
  constructor() {
    super(20000, 11);
    this.tipo = 'demo';
    this.nombres = ['P0 · generador', 'P1 · capacitor', '—'];
    this.sdivMin = 0.0001; this.sdivMax = 1;
    this.bits = 10;
    this.gen = null; this._t = 0; this._y = 0; this._reloj = 0;
    this.ruido = 0.004;
  }
  get conectada() { return true; }
  async conectar() { return {}; }
  async desconectar() { this.activo = false; }
  iniciar() { this.activo = true; this._reloj = performance.now(); this._tUlt = 0; }
  async detener() { this.activo = false; this.estado = ''; }
  generador(g) { this.gen = g; }
  // Fabrica las muestras que corresponden al tiempo que pasó
  _poner(forzar) {
    const ahora = performance.now();
    let n = forzar || Math.floor((ahora - this._reloj) / 1000 * this.sr);
    if (n <= 0) return;
    if (!forzar) this._reloj += n / this.sr * 1000;
    if (n > this.cap) { this._t += (n - this.cap) / this.sr; n = this.cap; }
    const g = this.gen || { modo: 'pwm', wave: 'square', freq: 50, vpp: 3.3, voff: 1.65, duty: 50 };       // en la demostración el generador está siempre encendido
    const a = new Float32Array(n), b = new Float32Array(n), dt = 1 / this.sr, k = 1 - Math.exp(-dt / (DEMO.r * DEMO.c));
    let y = this._y, t = this._t;
    const q = 3.3 / 1023;
    for (let i = 0; i < n; i++) {
      const x = ondaGen(g, t);
      y += (x - y) * k;
      a[i] = Math.round((x + (Math.random() - 0.5) * 2 * this.ruido) / q) * q;
      b[i] = Math.round((y + (Math.random() - 0.5) * 2 * this.ruido) / q) * q;
      t += dt;
    }
    this._y = y; this._t = t;
    this._agregar([a, b, null], n);
  }
}
