/* Generador de señales · fisicabit
   La pantalla: dibuja la señal como en un osciloscopio (tensión en función
   del tiempo), un canal contra el otro (X-Y, figuras de Lissajous) y el
   espectro (qué frecuencias tiene la señal y con cuánta amplitud).
   No calcula la señal: recibe una «escena» ya armada y la dibuja. */

export const COLORES = ['#ffd400', '#35c8ff', '#ff6ad5'];
const FONDO = '#0b0e0d', RETICULA = 'rgba(255,255,255,.13)', EJE = 'rgba(255,255,255,.34)', TEXTO = '#9fa8a3';
const FUENTE = "600 10px Montserrat, 'Segoe UI', Arial, sans-serif";

/* ---------- Números con coma decimal ---------- */
export function fmt(v, dec) {
  if (!isFinite(v)) return '—';
  let s = (+v).toFixed(dec === undefined ? 3 : Math.max(0, Math.min(9, dec)));
  if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
  if (s === '-0') s = '0';
  return s.replace('.', ',');
}
// n cifras significativas
export function fmtSig(v, n) {
  if (!isFinite(v)) return '—';
  if (v === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(v)));
  return fmt(v, Math.max(0, (n || 4) - 1 - e));
}
export function fmtHz(f, n) {
  const a = Math.abs(f);
  if (a >= 1e6) return fmtSig(f / 1e6, n || 5) + ' MHz';
  if (a >= 1000) return fmtSig(f / 1000, n || 5) + ' kHz';
  if (a >= 1 || a === 0) return fmtSig(f, n || 5) + ' Hz';
  return fmtSig(f * 1000, n || 4) + ' mHz';
}
export function fmtT(s, n) {
  const a = Math.abs(s);
  if (a >= 1 || a === 0) return fmtSig(s, n || 4) + ' s';
  if (a >= 1e-3) return fmtSig(s * 1e3, n || 4) + ' ms';
  return fmtSig(s * 1e6, n || 4) + ' µs';
}
export function fmtV(v, n) {
  const a = Math.abs(v);
  if (a >= 1 || a === 0) return fmtSig(v, n || 3) + ' V';
  return fmtSig(v * 1000, n || 3) + ' mV';
}
// El primer valor «redondo» (1, 2, 5 o también 2,5) que no es menor que v
export function bonito(v, con25) {
  if (!(v > 0)) return 1;
  const e = Math.pow(10, Math.floor(Math.log10(v))), m = v / e;
  const pasos = con25 ? [1, 2, 2.5, 5, 10] : [1, 2, 5, 10];
  for (const p of pasos) if (m <= p * 1.0000001) return +(p * e).toPrecision(6);
  return 10 * e;
}

export class Pantalla {
  constructor(cv) {
    this.cv = cv; this.g = cv.getContext('2d'); this.esc = null; this._pedido = false;
    if (window.ResizeObserver) new ResizeObserver(() => this.pedir()).observe(cv);
    else window.addEventListener('resize', () => this.pedir());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.pedir());
  }
  poner(esc) { this.esc = esc; this.pedir(); }
  pedir() {
    if (this._pedido) return;
    this._pedido = true;
    requestAnimationFrame(() => { this._pedido = false; this.dibujar(); });
  }
  dibujar() {
    const cv = this.cv, w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = this.g;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = FONDO; g.fillRect(0, 0, w, h);
    const e = this.esc;
    if (!e) return;
    g.font = FUENTE; g.lineJoin = 'round'; g.lineCap = 'round';
    const a = { x: 50, y: 12, w: Math.max(60, w - 50 - 14), h: Math.max(40, h - 12 - 24) };
    if (e.modo === 'xy') this._xy(g, a, e);
    else if (e.modo === 'fft') this._fft(g, a, e);
    else this._yt(g, a, e);
    if (e.vacio) {
      g.fillStyle = TEXTO; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = "600 12px Montserrat, 'Segoe UI', Arial, sans-serif";
      g.fillText(e.vacio, a.x + a.w / 2, a.y + a.h / 2 - 14);
    }
  }

  _reticula(g, a, nx, ny, ejeX, ejeY) {
    g.lineWidth = 1;
    g.strokeStyle = RETICULA;
    g.beginPath();
    for (let i = 0; i <= nx; i++) { const x = Math.round(a.x + a.w * i / nx) + 0.5; g.moveTo(x, a.y); g.lineTo(x, a.y + a.h); }
    for (let j = 0; j <= ny; j++) { const y = Math.round(a.y + a.h * j / ny) + 0.5; g.moveTo(a.x, y); g.lineTo(a.x + a.w, y); }
    g.stroke();
    // Ejes con marcas chicas, como en la pantalla de un osciloscopio
    g.strokeStyle = EJE;
    g.beginPath();
    if (ejeY !== null && ejeY !== undefined) {
      const y = Math.round(a.y + a.h * ejeY) + 0.5;
      g.moveTo(a.x, y); g.lineTo(a.x + a.w, y);
      for (let i = 0; i <= nx * 5; i++) { const x = Math.round(a.x + a.w * i / (nx * 5)) + 0.5; g.moveTo(x, y - 2); g.lineTo(x, y + 2); }
    }
    if (ejeX !== null && ejeX !== undefined) {
      const x = Math.round(a.x + a.w * ejeX) + 0.5;
      g.moveTo(x, a.y); g.lineTo(x, a.y + a.h);
      for (let j = 0; j <= ny * 5; j++) { const y = Math.round(a.y + a.h * j / (ny * 5)) + 0.5; g.moveTo(x - 2, y); g.lineTo(x + 2, y); }
    }
    g.stroke();
  }
  _pie(g, a, texto, arriba) {
    if (!texto) return;
    g.font = FUENTE; g.textBaseline = 'middle'; g.textAlign = 'right';
    const w = g.measureText(texto).width + 12, y = arriba ? a.y + 5 : a.y + a.h - 21;
    g.fillStyle = 'rgba(11,14,13,.82)'; g.fillRect(a.x + a.w - w - 5, y, w, 16);
    g.fillStyle = '#e8ece9'; g.fillText(texto, a.x + a.w - 11, y + 8.5);
  }

  /* ---- Tensión en función del tiempo ---- */
  _yt(g, a, e) {
    const span = e.yMax - e.yMin;
    const cero = (e.yMin < 0 && e.yMax > 0) ? e.yMax / span : null;
    this._reticula(g, a, 10, 8, null, cero);
    g.fillStyle = TEXTO; g.textBaseline = 'middle'; g.textAlign = 'right';
    const cada = a.h / 8 < 15 ? 2 : 1;
    for (let j = 0; j <= 8; j += cada) g.fillText(e.rotY(e.yMax - span * j / 8), a.x - 6, a.y + a.h * j / 8);
    g.textAlign = 'center'; g.textBaseline = 'top';
    const paso = a.w / 10 < 46 ? 2 : 1;
    for (let i = 0; i <= 10; i += paso) { g.textAlign = i === 10 ? 'right' : 'center'; g.fillText(i === 0 ? '0' : fmtT(e.ventana * i / 10, 3), a.x + a.w * i / 10 + (i === 10 ? 10 : 0), a.y + a.h + 6); }
    const Y = (v) => a.y + (e.yMax - v) / span * a.h;
    g.save();
    g.beginPath(); g.rect(a.x, a.y - 1, a.w, a.h + 2); g.clip();
    for (const l of (e.lineas || [])) {
      g.strokeStyle = l.color || '#ff5a4d'; g.lineWidth = 1; g.setLineDash([5, 4]);
      g.beginPath(); g.moveTo(a.x, Y(l.y)); g.lineTo(a.x + a.w, Y(l.y)); g.stroke(); g.setLineDash([]);
      if (l.texto) { g.fillStyle = l.color || '#ff5a4d'; g.textAlign = 'left'; g.textBaseline = l.abajo ? 'top' : 'bottom'; g.fillText(l.texto, a.x + 6, Y(l.y) + (l.abajo ? 3 : -3)); }
    }
    for (const tr of e.trazas) {
      const d = tr.datos, n = d.length;
      if (!n) continue;
      g.strokeStyle = tr.color; g.lineWidth = tr.fino ? 1 : 1.7; g.globalAlpha = tr.alfa || 1;
      g.shadowColor = tr.color; g.shadowBlur = tr.fino ? 0 : 5;
      g.beginPath();
      const cols = Math.round(a.w * 2);
      if (n <= cols * 2) {
        for (let i = 0; i < n; i++) { const x = a.x + a.w * i / (n - 1 || 1), y = Y(d[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      } else {
        // Muchas más muestras que píxeles: en cada columna se dibuja del mínimo al máximo
        for (let c = 0; c < cols; c++) {
          const i0 = Math.floor(c * n / cols), i1 = Math.max(i0 + 1, Math.floor((c + 1) * n / cols));
          let lo = d[i0], hi = lo;
          for (let i = i0 + 1; i < i1; i++) { const v = d[i]; if (v < lo) lo = v; else if (v > hi) hi = v; }
          const x = a.x + a.w * (c + 0.5) / cols, y0 = Y(d[i0]), y1 = Y(d[i1 - 1]);
          c ? g.lineTo(x, y0) : g.moveTo(x, y0);
          g.lineTo(x, Y(hi)); g.lineTo(x, Y(lo)); g.lineTo(x, y1);
        }
      }
      g.stroke();
    }
    g.restore();
    this._pie(g, a, e.pie);
    this._pie(g, a, e.titulo, true);
  }

  /* ---- Un canal contra el otro ---- */
  _xy(g, a, e) {
    const lado = Math.min(a.w, a.h), b = { x: a.x + (a.w - lado) / 2, y: a.y + (a.h - lado) / 2, w: lado, h: lado };
    this._reticula(g, b, 8, 8, 0.5, 0.5);
    const rx = e.rx, ry = e.ry;
    g.fillStyle = TEXTO; g.textBaseline = 'middle'; g.textAlign = 'right';
    for (let j = 0; j <= 8; j += 2) g.fillText(e.rotY(ry[1] - (ry[1] - ry[0]) * j / 8), b.x - 6, b.y + b.h * j / 8);
    g.textAlign = 'center'; g.textBaseline = 'top';
    for (let i = 0; i <= 8; i += 2) g.fillText(e.rotX(rx[0] + (rx[1] - rx[0]) * i / 8), b.x + b.w * i / 8, b.y + b.h + 6);
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = e.colores[0]; g.fillText('X: ' + e.ejes[0], b.x + b.w + 14, b.y + 12);
    g.fillStyle = e.colores[1]; g.fillText('Y: ' + e.ejes[1], b.x + b.w + 14, b.y + 28);
    if (e.nota) { g.fillStyle = TEXTO; g.fillText(e.nota, b.x + b.w + 14, b.y + 50); }
    const n = Math.min(e.x.length, e.y.length);
    if (!n) return;
    g.save();
    g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip();
    g.strokeStyle = '#7dff9b'; g.shadowColor = '#7dff9b'; g.shadowBlur = 5; g.lineWidth = 1.5;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const x = b.x + (e.x[i] - rx[0]) / (rx[1] - rx[0]) * b.w, y = b.y + (ry[1] - e.y[i]) / (ry[1] - ry[0]) * b.h;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    g.restore();
  }

  /* ---- Espectro ---- */
  _fft(g, a, e) {
    this._reticula(g, a, 10, 8, null, null);
    const piso = -80;
    const Y = (v) => {
      if (e.db) { const d = v > 0 ? 20 * Math.log10(v / e.ref) : piso; return a.y + Math.min(1, Math.max(0, d / piso)) * a.h; }
      return a.y + (1 - Math.min(1, v / e.tope)) * a.h;
    };
    g.fillStyle = TEXTO; g.textBaseline = 'middle'; g.textAlign = 'right';
    const cada = a.h / 8 < 15 ? 2 : 1;
    for (let j = 0; j <= 8; j += cada) g.fillText(e.db ? (j === 0 ? '0 dB' : String(piso * j / 8)) : e.rotY(e.tope * (1 - j / 8)), a.x - 6, a.y + a.h * j / 8);
    g.textAlign = 'center'; g.textBaseline = 'top';
    const paso = a.w / 10 < 52 ? 2 : 1;
    for (let i = 0; i <= 10; i += paso) { g.textAlign = i === 10 ? 'right' : 'center'; g.fillText(i === 0 ? '0' : fmtHz(e.fMax * i / 10, 3), a.x + a.w * i / 10 + (i === 10 ? 10 : 0), a.y + a.h + 6); }
    g.save();
    g.beginPath(); g.rect(a.x, a.y, a.w, a.h); g.clip();
    const cols = Math.round(a.w);
    for (const tr of e.trazas) {
      const d = tr.amp, n = d.length;
      g.beginPath();
      g.moveTo(a.x, a.y + a.h);
      for (let c = 0; c <= cols; c++) {
        const i0 = Math.floor(c * n / (cols + 1)), i1 = Math.max(i0 + 1, Math.floor((c + 1) * n / (cols + 1)));
        let hi = 0;
        for (let i = i0; i < i1 && i < n; i++) if (d[i] > hi) hi = d[i];
        g.lineTo(a.x + c, Y(hi));
      }
      g.lineTo(a.x + a.w, a.y + a.h);
      g.closePath();
      g.globalAlpha = 0.22; g.fillStyle = tr.color; g.fill();
      g.globalAlpha = 1; g.strokeStyle = tr.color; g.lineWidth = 1.4; g.stroke();
    }
    // Rótulos de los picos, de mayor a menor, sin que se pisen
    const puestos = [];
    g.textAlign = 'center'; g.textBaseline = 'bottom';
    for (const p of (e.picos || [])) {
      const x = a.x + p.f / e.fMax * a.w, y = Math.max(a.y + 26, Y(p.a) - 4);
      if (x < a.x + 4 || x > a.x + a.w - 4) continue;
      const w = Math.max(g.measureText(p.t1).width, g.measureText(p.t2 || '').width) + 8;
      const caja = { x0: x - w / 2, x1: x + w / 2, y0: y - 24, y1: y };
      if (puestos.some(q => caja.x0 < q.x1 && caja.x1 > q.x0 && caja.y0 < q.y1 && caja.y1 > q.y0)) continue;
      puestos.push(caja);
      g.fillStyle = p.color; g.fillText(p.t1, x, y - 11);
      g.fillStyle = '#e8ece9'; if (p.t2) g.fillText(p.t2, x, y);
    }
    g.restore();
    this._pie(g, a, e.pie, true);
  }
}

// Dibuja un período de una tabla en un lienzo chico (negro sobre blanco)
export function miniatura(cv, tabla, color) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth || cv.width, h = cv.clientHeight || cv.height;
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  g.strokeStyle = '#cfcfcf'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(0, Math.round(h / 2) + 0.5); g.lineTo(w, Math.round(h / 2) + 0.5); g.stroke();
  if (!tabla) return;
  const n = tabla.length - 1, m = 3;
  g.strokeStyle = color || '#000'; g.lineWidth = 1.6; g.lineJoin = 'round';
  g.beginPath();
  const pts = Math.min(n, Math.round(w * 2));
  for (let i = 0; i <= pts; i++) {
    const v = tabla[Math.min(n, Math.round(i * n / pts))], x = w * i / pts, y = m + (1 - v) / 2 * (h - 2 * m);
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
}
