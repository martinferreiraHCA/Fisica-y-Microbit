/* Osciloscopio · fisicabit
   Cuentas sin pantalla: escalas 1-2-5, decodificación de lo que manda la placa, disparo por
   programa, medidas automáticas, autoajuste, espectro y exportación. Todo son funciones puras:
   se prueban en Node con herramientas/probar-medidas.js. */

// Escalas en pasos 1-2-5, como las perillas de cualquier osciloscopio
export const VDIV = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];                       // volts por división
export const SDIV = [0.00005, 0.0001, 0.0002, 0.0005, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];   // segundos por división
export const DIVX = 10, DIVY = 8;
export const POS_MAX = 40;                 // cuántas divisiones se puede correr una traza (para ver un rizado chico montado sobre una continua)

const lim = (v, a, b) => Math.min(b, Math.max(a, v));

// El escalón más cercano de la lista y el que está a `pasos` de distancia
export function cercano(lista, v) {
  let m = 0;
  for (let i = 1; i < lista.length; i++) if (Math.abs(Math.log(lista[i] / v)) < Math.abs(Math.log(lista[m] / v))) m = i;
  return m;
}
export function escalon(lista, v, pasos, min, max) {
  const i = lim(cercano(lista, v) + pasos, 0, lista.length - 1);
  return lim(lista[i], min == null ? lista[0] : min, max == null ? lista[lista.length - 1] : max);
}

/* ---------- Lo que manda la placa ---------- */

// Encabezado «o,id,n,máscara,bytes,µs,intervalos,pre,disparó,µs por lectura» → objeto
export function encabezado(linea) {
  const p = linea.split(',');
  if (p[0] !== 'o' || p.length < 10) return null;
  const c = { id: +p[1], n: +p[2], mask: +p[3], bytes: +p[4], lapso: +p[5], pasos: +p[6], pre: +p[7], hubo: +p[8], entre: +p[9], hex: '' };
  return Number.isFinite(c.n) && c.n > 0 && (c.bytes === 1 || c.bytes === 2) && c.mask > 0 ? c : null;
}
// Captura completa → tensiones en el pin. Devuelve null si faltan datos.
export function decodificar(c, vcc, dtPedido) {
  const pines = [0, 1, 2].filter(k => c.mask & (1 << k));
  if (c.hex.length !== pines.length * c.n * c.bytes * 2) return null;
  const canales = [null, null, null];
  pines.forEach((pin, k) => {
    const a = new Float32Array(c.n), base = k * c.n * c.bytes * 2;
    for (let i = 0; i < c.n; i++) {
      const o = base + i * c.bytes * 2;
      a[i] = c.bytes === 2
        ? (parseInt(c.hex.substr(o, 2), 16) + 256 * parseInt(c.hex.substr(o + 2, 2), 16)) / 1023 * vcc
        : (parseInt(c.hex.substr(o, 2), 16) + 0.5) / 256 * vcc;
    }
    canales[pin] = a;
  });
  // El tiempo entre muestras es el que midió la placa; si no pudo medirlo, el pedido
  const dt = c.pasos > 0 && c.lapso > 0 ? c.lapso / c.pasos * 1e-6 : (dtPedido || 0.0003);
  return { n: c.n, dt, pre: c.pre, hubo: c.hubo, bits: c.bytes === 2 ? 10 : 8, canales, desfase: pines.map((pin, k) => [pin, k * c.entre * 1e-6]).reduce((o, x) => { o[x[0]] = x[1]; return o; }, {}) };
}

/* ---------- Disparo por programa (entrada de audio y demostración) ---------- */

// Cruces del nivel en un sentido, con histéresis. Devuelve posiciones con fracción de muestra.
export function cruces(d, nivel, sube, hist, desde, hasta) {
  const out = [];
  let armado = false;
  const a = Math.max(0, desde | 0), b = Math.min(d.length, hasta == null ? d.length : hasta | 0);
  for (let i = a; i < b; i++) {
    const v = d[i];
    if (sube) {
      if (v < nivel - hist) armado = true;
      else if (armado && v >= nivel) { armado = false; const p = d[i - 1]; out.push(i - 1 + (v === p ? 1 : (nivel - p) / (v - p))); }
    } else {
      if (v > nivel + hist) armado = true;
      else if (armado && v <= nivel) { armado = false; const p = d[i - 1]; out.push(i - 1 + (v === p ? 1 : (p - nivel) / (p - v))); }
    }
  }
  return out;
}
// El último cruce que deja `antes` muestras a la izquierda y `despues` a la derecha (-1 si no hay)
export function ultimoCruce(d, nivel, sube, hist, antes, despues) {
  const tope = d.length - despues;
  // Se mira hacia atrás de a tramos: lo normal es encontrarlo enseguida
  for (let fin = tope, tramo = Math.max(256, despues + antes); fin > antes; fin -= tramo) {
    const ini = Math.max(antes, fin - tramo);
    const c = cruces(d, nivel, sube, hist, Math.max(0, ini - Math.min(ini, tramo)), fin).filter(x => x >= ini && x < tope);
    if (c.length) return c[c.length - 1];
    if (ini <= antes) break;
  }
  return -1;
}

/* ---------- Medidas automáticas ---------- */

// d: muestras (en las unidades que se quieran medir) · dt: segundos entre muestras
export function medir(d, dt) {
  const n = d.length;
  if (!n) return null;
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < n; i++) { const v = d[i]; if (v < min) min = v; if (v > max) max = v; }
  const pp = max - min, medio = (max + min) / 2;
  const r = { min, max, pp, media: NaN, rms: NaN, rmsCA: NaN, frec: NaN, periodo: NaN, ciclo: NaN, ciclos: 0, dudosa: false };
  // Ciclos enteros entre el primer y el último cruce por el nivel medio (subiendo)
  let a = 0, b = n - 1;
  const cr = pp > 0 ? cruces(d, medio, true, pp * 0.12, 0, n) : [];
  if (cr.length >= 2) {
    a = cr[0]; b = cr[cr.length - 1];
    r.ciclos = cr.length - 1;
    r.periodo = (b - a) / r.ciclos * dt;
    r.frec = 1 / r.periodo;
    r.dudosa = r.periodo < 4 * dt;          // menos de 4 muestras por ciclo: puede ser un espejismo (aliasing)
  }
  // Media y valor eficaz sobre ciclos enteros (o sobre todo el tramo si no hay ciclos)
  const i0 = Math.ceil(a), i1 = Math.max(i0 + 1, Math.floor(b) + (r.ciclos ? 0 : 1));
  let s = 0, s2 = 0, alto = 0, m = 0;
  for (let i = i0; i < i1 && i < n; i++) { const v = d[i]; s += v; s2 += v * v; if (v > medio) alto++; m++; }
  if (m) {
    r.media = s / m;
    r.rms = Math.sqrt(s2 / m);
    r.rmsCA = Math.sqrt(Math.max(0, s2 / m - r.media * r.media));
    if (r.ciclos) r.ciclo = alto / m * 100;
  }
  return r;
}

// Elige escalas para ver bien una señal: devuelve { vdiv, pos, nivel, sdiv } (sdiv null si no hay ciclos)
export function autoajuste(m) {
  if (!m) return null;
  const pp = Math.max(m.pp, 0.02), centro = (m.max + m.min) / 2;
  // La escala más chica en la que la señal ocupa hasta 6 de las 8 divisiones… y en la que la
  // perilla de posición alcanza para traerla al centro
  let vdiv = VDIV[VDIV.length - 1];
  for (const v of VDIV) if (pp <= v * 6 && Math.abs(centro) / v <= POS_MAX) { vdiv = v; break; }
  const pos = lim(Math.round(-centro / vdiv * 2) / 2, -POS_MAX, POS_MAX);
  const out = { vdiv, pos, nivel: centro, sdiv: null };
  if (m.ciclos >= 1 && !m.dudosa) {
    const quiero = m.periodo * 1.875 / DIVX;     // la primera escala que muestra casi dos ciclos: quedan entre 2 y 5 en pantalla
    out.sdiv = SDIV[SDIV.length - 1];
    for (const s of SDIV) if (s >= quiero) { out.sdiv = s; break; }
  }
  return out;
}

/* ---------- Espectro ---------- */

// Amplitud de pico de cada componente. `fft` es FGCore.spectrum (el mismo del generador).
export function espectro(d, dt, spectrum) {
  let n = 1; while (n * 2 <= d.length) n *= 2;
  if (n < 16) return null;
  let media = 0; for (let i = d.length - n; i < d.length; i++) media += d[i]; media /= n;
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = d[d.length - n + i] - media;
  const amp = spectrum(x);
  return { amp, df: 1 / (n * dt), fMax: 0.5 / dt, n };
}
// Pico más alto, afinado con una parábola sobre el logaritmo de tres puntos
export function pico(e) {
  let k = 1; for (let i = 2; i < e.amp.length - 1; i++) if (e.amp[i] > e.amp[k]) k = i;
  if (k < 1 || k >= e.amp.length - 1 || !(e.amp[k] > 0)) return null;
  const a = Math.log(e.amp[k - 1] || 1e-12), b = Math.log(e.amp[k]), c = Math.log(e.amp[k + 1] || 1e-12);
  const d = (a - c) / (2 * (a - 2 * b + c) || 1);
  return { f: (k + lim(d, -0.5, 0.5)) * e.df, a: e.amp[k] };
}

/* ---------- Promedio y exportación ---------- */

// Promedio de capturas iguales (mismas muestras y mismo ritmo). Devuelve el acumulado nuevo.
export function promediar(ac, t, veces) {
  if (!ac || ac.n !== t.n || Math.abs(ac.dt - t.dt) > t.dt * 0.02 || ac.pre !== t.pre || !!ac.rodillo !== !!t.rodillo) ac = null;
  const k = ac ? Math.min(ac.cuenta + 1, veces) : 1;
  const canales = t.canales.map((d, i) => {
    if (!d) return null;
    const v = ac && ac.canales[i] ? ac.canales[i] : null;
    if (!v) return Float32Array.from(d);
    const o = new Float32Array(d.length);
    for (let j = 0; j < d.length; j++) o[j] = v[j] + (d[j] - v[j]) / k;
    return o;
  });
  return Object.assign({}, t, { canales, cuenta: k });
}

// Texto CSV: una fila por muestra, tiempo en segundos respecto del disparo
export function aCSV(t, nombres, escala) {
  const act = [0, 1, 2].filter(i => t.canales[i]);
  const num = (v) => (Math.round(v * 1e6) / 1e6).toString().replace('.', ',');
  const filas = ['t (s);' + act.map(i => nombres[i] + ' (V)').join(';')];
  for (let j = 0; j < t.n; j++) filas.push(num((j - (t.pre || 0)) * t.dt) + ';' + act.map(i => num(t.canales[i][j] * (escala ? escala[i] : 1))).join(';'));
  return filas.join('\r\n') + '\r\n';
}
