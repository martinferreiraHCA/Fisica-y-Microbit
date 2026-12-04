/* Generador de señales y osciloscopio · fisicabit
   Enlace con la micro:bit que tiene grabado `programa-microbit.ts`.

   La página manda órdenes de texto, una por línea, por USB (Web Serial) o por
   Bluetooth (servicio UART). La placa contesta cada una con K (hecho) o E (no
   la entendió). Las órdenes:

     ?                                  → GEN,versión,placa(1|2),portadora µs,marcha,modo,osciloscopio(0|1)
     C,pin,forma,mHz,amp,nivel,fase,ancho   una salida completa
     F,pin,mHz                          solo la frecuencia (sin rearmar la onda)
     A,pin,pos,hex                      16 puntos de la onda arbitraria (64 en total)
     B,pin,modo,f1 mHz,f2 mHz,ms,log    barrido (modo 0 = sin barrido)
     P,período µs,a0,a1,a2              PWM directo: período y anchos 0..1023
     M,0|1                              0 formas de onda · 1 PWM directo
     W,µs                               período de la portadora PWM
     R,0|1                              detener / iniciar
     Y                                  poner en fase las tres salidas
     → T,n                              la placa avisa cuántas veces por segundo actualiza

   Osciloscopio (solo en la variante USB del programa; las usa ../osciloscopio/):
     E,máscara                          pines que pasan a ser entradas (bit 0 = P0 … bit 2 = P2)
     O,id,n,bytes,dt µs,modo,pin,nivel,flanco,pre,espera ms    una captura de n muestras por entrada
                                        (modo 0 sin disparo · 1 automático · 2 normal)
     → o,id,n,máscara,bytes,µs,intervalos,pre,disparó,µs por lectura   d,hex …   z,id
     S,dt µs                            registro continuo (0 lo detiene)  → :hex por muestra · U,cuenta,ms
     X                                  cancela la captura o el registro */

export const UART_SERVICIO = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
export const VERSION_PROGRAMA = 2;
export const LIM = { fMin: 0.001, fMax: 2000, pwmMin: 4, pwmMax: 50000 };
export const FORMAS_MB = { sine: 1, square: 2, triangle: 3, sawup: 3, sawdown: 3, white: 4, dc: 5, arb: 6 };

const lim = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- Protocolo (funciones puras) ---------- */

export function mHz(hz) { return lim(Math.round((+hz || 0) * 1000), 1, 2000000); }

// La frecuencia que de verdad sale: el programa redondea el avance de fase
export function frecReal(hz) {
  const m = mHz(hz);
  return m < 4000 ? Math.round(m * 268.435456) / 268.435456 / 1000 : Math.round(m * 0.268435456) / 0.268435456 / 1000;
}

export function ordenCanal(i, c, vcc) {
  const forma = c.on ? (FORMAS_MB[c.wave] || 0) : 0;
  const amp = c.wave === 'dc' ? 0 : lim(Math.round((+c.vpp || 0) / vcc * 1023), 0, 1023);
  const nivel = lim(Math.round((+c.voff || 0) / vcc * 1023), 0, 1023);
  const fase = Math.round((((+c.phase || 0) % 360) + 360) % 360 / 360 * 256) & 255;
  let ancho = 128;
  if (c.wave === 'square') ancho = lim(Math.round((+c.duty || 0) * 256), 1, 255);
  else if (c.wave === 'triangle') ancho = lim(Math.round((+c.sym || 0) * 256), 0, 256);
  else if (c.wave === 'sawup') ancho = 256;
  else if (c.wave === 'sawdown') ancho = 0;
  return ['C', i, forma, mHz(c.freq), amp, nivel, fase, ancho].join(',');
}

// tabla: un período en -1..1, de cualquier largo → 4 órdenes de 16 puntos
export function ordenesArb(i, tabla) {
  const n = tabla.length > 2000 ? tabla.length - 1 : tabla.length, out = [];
  let hex = '';
  for (let k = 0; k < 64; k++) {
    const v = +tabla[Math.floor(k * n / 64)] || 0;
    hex += lim(Math.round((v + 1) * 127.5), 0, 255).toString(16).padStart(2, '0');
  }
  for (let k = 0; k < 4; k++) out.push(['A', i, k * 16, hex.substr(k * 32, 32)].join(','));
  return out;
}

export function ordenBarrido(i, c) {
  const s = c.sweep || {};
  if (!c.on || !s.on || c.wave === 'dc' || c.wave === 'white') return ['B', i, 0, 1, 1, 1000, 0].join(',');
  const modo = s.mode === 'updown' ? 2 : (s.mode === 'once' ? 3 : 1);
  return ['B', i, modo, mHz(s.f1), mHz(s.f2), lim(Math.round((+s.time || 1) * 1000), 100, 86400000), s.log === false ? 0 : 1].join(',');
}

export function periodoPwm(hz) {
  const us = lim(Math.round(1e6 / lim(+hz || 1, 0.1, 1e6)), 4, 262000);
  return { us, real: 1e6 / us };
}
export function ordenPwm(pwm) {
  const a = [0, 1, 2].map(k => (pwm.on[k] ? lim(Math.round((+pwm.duty[k] || 0) * 10.23), 0, 1023) : 0));
  return ['P', periodoPwm(pwm.freq).us, a[0], a[1], a[2]].join(',');
}

// Portadora por defecto de cada placa (µs) y la que se usa
export function portadoraDe(mb, placa) {
  const p = +mb.portadora || 0;
  return p >= 16 ? Math.round(p) : (placa === 1 ? 512 : 64);
}

// Lista ordenada [clave, orden] con toda la configuración. tablas[i]: onda arbitraria de la salida i.
// conOsc: el programa de la placa también es osciloscopio (variante USB) y entiende la orden E.
export function ordenesConfig(mb, tablas, marcha, placa, conOsc) {
  const out = [], vcc = lim(+mb.vcc || 3.3, 1.8, 3.6);
  // Qué pines son entradas del osciloscopio: el generador pide los tres como salidas
  if (conOsc) out.push(['E', 'E,' + ((mb.entradas | 0) & 7)]);
  out.push(['W', 'W,' + portadoraDe(mb, placa)]);
  for (let i = 0; i < 3; i++) {
    const c = mb.ch[i];
    if (c.on && c.wave === 'arb' && tablas && tablas[i]) ordenesArb(i, tablas[i]).forEach((o, k) => out.push(['A' + i + '.' + k, o]));
  }
  for (let i = 0; i < 3; i++) out.push(['C' + i, ordenCanal(i, mb.ch[i], vcc)]);
  for (let i = 0; i < 3; i++) out.push(['B' + i, ordenBarrido(i, mb.ch[i])]);
  out.push(['P', ordenPwm(mb.pwm)]);
  out.push(['M', 'M,' + (mb.modo === 'pwm' ? 1 : 0)]);
  out.push(['R', 'R,' + (marcha ? 1 : 0)]);
  return out;
}

// Variante del programa: con o sin Bluetooth y con órdenes de arranque (programa autónomo)
export function variantePrograma(src, opc) {
  opc = opc || {};
  let fuera = false;        // entre «//SIN-BT (» y «//SIN-BT )» va lo que la variante Bluetooth no lleva (el osciloscopio)
  return src.split('\n').map(l => {
    if (/^\s*\/\/SIN-BT \(\s*$/.test(l)) { fuera = !!opc.bt; return null; }
    if (/^\s*\/\/SIN-BT \)\s*$/.test(l)) { fuera = false; return null; }
    if (fuera) return null;
    const m = /^(\s*)\/\/BT (.*)$/.exec(l);
    if (m) return opc.bt ? m[1] + m[2] : null;
    if (/^\s*\/\/INICIO\s*$/.test(l)) return opc.inicio && opc.inicio.length ? opc.inicio.map(o => 'orden(' + JSON.stringify(o) + ', false)').join('\n') : null;
    return l;
  }).filter(l => l !== null).join('\n');
}

/* ---------- Transportes ---------- */

export const hayUSB = () => typeof navigator !== 'undefined' && !!navigator.serial;
export const hayBLE = () => typeof navigator !== 'undefined' && !!navigator.bluetooth;

export async function abrirUSB() {
  const port = await navigator.serial.requestPort({ filters: [{ usbVendorId: 0x0d28 }] });
  await port.open({ baudRate: 115200 });
  const t = { tipo: 'usb', nombre: 'USB', lote: 110, onDatos: null, onCierre: null };
  const writer = port.writable.getWriter(), reader = port.readable.getReader();
  const enc = new TextEncoder(), dec = new TextDecoder();
  let cerrado = false;
  (async () => {
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value && t.onDatos) t.onDatos(dec.decode(value, { stream: true }));
      }
    } catch (_) { /* se desconectó */ }
    if (!cerrado && t.onCierre) t.onCierre();
  })();
  t.escribir = (s) => writer.write(enc.encode(s));
  t.cerrar = async () => {
    cerrado = true;
    try { await reader.cancel(); } catch (_) {}
    try { reader.releaseLock(); } catch (_) {}
    try { writer.releaseLock(); } catch (_) {}
    try { await port.close(); } catch (_) {}
  };
  return t;
}

export async function abrirBLE() {
  const device = await navigator.bluetooth.requestDevice({
    filters: [{ namePrefix: 'BBC micro:bit' }, { namePrefix: 'uBit' }],
    optionalServices: [UART_SERVICIO]
  });
  const t = { tipo: 'ble', nombre: device.name || 'Bluetooth', lote: 0, onDatos: null, onCierre: null };
  let cerrado = false;
  device.addEventListener('gattserverdisconnected', () => { if (!cerrado && t.onCierre) t.onCierre(); });
  let server = null, ultimo = null;
  for (let intento = 0; intento < 3 && !server; intento++) {
    try { server = await device.gatt.connect(); } catch (e) { ultimo = e; await new Promise(r => setTimeout(r, 700)); }
  }
  if (!server) throw ultimo || new Error('No se pudo conectar');
  let servicio;
  try { servicio = await server.getPrimaryService(UART_SERVICIO); }
  catch (e) { try { device.gatt.disconnect(); } catch (_) {} const err = new Error('SIN_UART'); err.code = 'SIN_UART'; throw err; }
  // Se eligen por lo que saben hacer, no por su número: una avisa (llegan datos), la otra se escribe
  const chars = await servicio.getCharacteristics();
  let avisa = null, escribe = null;
  for (const ch of chars) {
    if (ch.properties.notify || ch.properties.indicate) avisa = ch;
    if (ch.properties.write || ch.properties.writeWithoutResponse) escribe = ch;
  }
  if (!avisa || !escribe) { try { device.gatt.disconnect(); } catch (_) {} const err = new Error('SIN_UART'); err.code = 'SIN_UART'; throw err; }
  const dec = new TextDecoder(), enc = new TextEncoder();
  avisa.addEventListener('characteristicvaluechanged', (ev) => { if (t.onDatos) t.onDatos(dec.decode(ev.target.value)); });
  await avisa.startNotifications();
  t.escribir = async (s) => {
    const b = enc.encode(s);
    for (let i = 0; i < b.length; i += 20) {
      const trozo = b.slice(i, i + 20);
      if (escribe.properties.writeWithoutResponse && escribe.writeValueWithoutResponse) await escribe.writeValueWithoutResponse(trozo);
      else if (escribe.writeValueWithResponse) await escribe.writeValueWithResponse(trozo);
      else await escribe.writeValue(trozo);
    }
  };
  t.cerrar = async () => { cerrado = true; try { await avisa.stopNotifications(); } catch (_) {} try { device.gatt.disconnect(); } catch (_) {} };
  return t;
}

/* ---------- La placa: cola de órdenes con confirmación y puesta al día ---------- */

export class Placa {
  // avisos: { estado(texto, clase), info(placa), velocidad(n), cierre() }
  constructor(avisos) {
    this.avisos = avisos || {};
    this.t = null;
    this.info = null;            // { version, placa, portadora, marcha, modo }
    this.velocidad = 0;
    this._buf = '';
    this._esperas = [];          // funciones que esperan una respuesta, en orden
    this._enviado = new Map();   // clave → última orden confirmada
    this._deseado = null;
    this._ocupado = false;
    this._otra = false;
    this._cola = Promise.resolve();   // las órdenes salen de a un lote por vez
    this.espera = 700;           // ms por orden
  }
  get conectada() { return !!this.t; }

  async conectar(transporte) {
    this.t = transporte;
    this._buf = ''; this._esperas = []; this._enviado.clear(); this.info = null; this.velocidad = 0; this._cola = Promise.resolve();
    if (transporte.tipo === 'ble') this.espera = 2500;
    transporte.onDatos = (s) => this._datos(s);
    transporte.onCierre = () => this._cierre();
    // La placa puede estar ocupada o tener otro programa: se pregunta hasta tres veces
    let r = null;
    for (let i = 0; i < 3 && !r; i++) {
      try { const x = await this._orden('?', i === 0 ? 900 : 1500); if (/^GEN,/.test(x)) r = x; } catch (_) {}
    }
    if (!r) { await this.desconectar(); const e = new Error('SIN_PROGRAMA'); e.code = 'SIN_PROGRAMA'; throw e; }
    const p = r.split(',');
    this.info = { version: +p[1], placa: +p[2] === 1 ? 1 : 2, portadora: +p[3], marcha: p[4] === '1', modo: +p[5], osc: p[6] === '1' };
    if (this.avisos.info) this.avisos.info(this.info);
    return this.info;
  }
  async desconectar() {
    const t = this.t; this.t = null; this._deseado = null;
    this._esperas.forEach(f => f(null)); this._esperas = [];
    if (t) { t.onCierre = null; try { await t.cerrar(); } catch (_) {} }
  }
  _cierre() {
    this.t = null; this._deseado = null;
    this._esperas.forEach(f => f(null)); this._esperas = [];
    if (this.avisos.cierre) this.avisos.cierre();
  }
  _datos(s) {
    this._buf += s;
    let i;
    while ((i = this._buf.indexOf('\n')) >= 0) {
      const l = this._buf.slice(0, i).trim();
      this._buf = this._buf.slice(i + 1);
      if (l === 'K' || l === 'E' || /^GEN,/.test(l)) { const f = this._esperas.shift(); if (f) f(l); }
      else if (/^T,\d+$/.test(l)) { this.velocidad = +l.slice(2); if (this.avisos.velocidad) this.avisos.velocidad(this.velocidad); }
      else if (l && this.avisos.linea) this.avisos.linea(l);      // datos del osciloscopio
    }
    if (this._buf.length > 400) this._buf = this._buf.slice(-100);
  }
  // Manda un lote de órdenes y espera una respuesta por cada una. Los lotes van de a uno:
  // por Bluetooth una línea viaja en trozos de 20 bytes y dos órdenes mandadas a la vez se
  // mezclarían; además así cada respuesta corresponde, sin dudas, a su orden.
  _lote(lineas, espera) {
    const turno = this._cola.then(() => this._loteYa(lineas, espera));
    this._cola = turno.catch(() => {});
    return turno;
  }
  async _loteYa(lineas, espera) {
    if (!this.t) throw new Error('desconectada');
    const t = this.t;
    const prom = lineas.map(() => new Promise((res, rej) => {
      let hecho = false;
      const f = (v) => { if (hecho) return; hecho = true; clearTimeout(reloj); v === null ? rej(new Error('desconectada')) : res(v); };
      const reloj = setTimeout(() => { if (hecho) return; hecho = true; const k = this._esperas.indexOf(f); if (k >= 0) this._esperas.splice(k, 1); rej(new Error('SIN_RESPUESTA')); }, (espera || this.espera) + 150 * lineas.length);
      this._esperas.push(f);
    }));
    prom.forEach(p => p.catch(() => {}));
    await t.escribir(lineas.map(l => l + '\n').join(''));
    return Promise.all(prom);
  }
  async _orden(linea, espera) { return (await this._lote([linea], espera))[0]; }
  // Una orden suelta, con su respuesta (K o E)
  orden(linea, espera) { return this._orden(linea, espera); }

  // Pone la placa al día con la configuración: solo manda lo que cambió
  aplicar(pares) {
    this._deseado = pares;
    if (this._ocupado) { this._otra = true; return this._promesa; }
    this._promesa = this._alDia();
    return this._promesa;
  }
  async _alDia() {
    this._ocupado = true;
    let rechazos = 0;
    try {
      do {
        this._otra = false;
        const pares = this._deseado; if (!pares || !this.t) break;
        const falta = [];
        for (const [clave, orden] of pares) {
          const antes = this._enviado.get(clave);
          if (antes === orden) continue;
          let manda = orden;
          if (antes && clave[0] === 'C') {
            // Si solo cambió la frecuencia, va la orden corta (la onda no se interrumpe)
            const a = antes.split(','), b = orden.split(',');
            if (a.length === b.length && a.every((v, k) => k === 3 || v === b[k])) manda = 'F,' + b[1] + ',' + b[3];
          }
          falta.push([clave, orden, manda]);
        }
        const tam = this.t.lote || 0;
        while (falta.length && this.t && !this._otra) {
          const lote = [falta.shift()];
          let bytes = lote[0][2].length + 1;
          while (tam && falta.length && bytes + falta[0][2].length + 1 <= tam) { bytes += falta[0][2].length + 1; lote.push(falta.shift()); }
          let r;
          try { r = await this._lote(lote.map(x => x[2])); }
          catch (e) {
            if (!this.t) return false;
            r = await this._lote(lote.map(x => x[2]));       // un reintento
          }
          let mal = false;
          lote.forEach((x, k) => { if (r[k] === 'K') this._enviado.set(x[0], x[1]); else { this._enviado.delete(x[0]); mal = true; } });
          if (mal && rechazos < 2) { rechazos++; this._otra = true; }      // la placa no entendió una orden: se manda otra vez
        }
      } while (this._otra && this.t);
      return true;
    } catch (e) {
      if (this.avisos.estado) this.avisos.estado(e && e.message === 'SIN_RESPUESTA' ? 'La micro:bit no responde' : 'Se perdió la conexión con la micro:bit', 'err');
      return false;
    } finally {
      this._ocupado = false;
    }
  }
  // Pone en fase las salidas, después de terminar de mandar la configuración pendiente
  async fases() {
    if (!this.t) return;
    try { if (this._ocupado && this._promesa) await this._promesa; await this._orden('Y'); } catch (_) {}
  }
  // Olvida lo último que se mandó con esa clave: la próxima vez se manda de nuevo
  olvidar(clave) { this._enviado.delete(clave); }
}
