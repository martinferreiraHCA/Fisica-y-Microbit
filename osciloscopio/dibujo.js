/* Osciloscopio · fisicabit
   La pantalla: retícula de 10 × 8 divisiones, trazas, marcas de cero, de disparo y cursores.
   No sabe nada de fuentes ni de controles: dibuja el «modelo» que le arma app.js.

   modelo = {
     modo: 'yt' | 'xy' | 'fft',
     trazas: [{ datos, dt, t0, vdiv, pos, color, nombre, marca }],   // datos ya en volts de pantalla
     sdiv, tIzq,                 // segundos por división y tiempo en el borde izquierdo
     rodillo, puntos,
     disparo: { y (div desde el centro), x (div desde la izquierda), color } | null,
     cursores: { modo: 'no'|'t'|'v', a, b, color },                   // en divisiones
     arriba: [izquierda, centro, derecha], abajo: [{ texto, color }], estado: { texto, color },
     fft: { trazas:[{ amp, df, color }], fMax, db, tope, piso, pico }, xy: { x, y }, vacio: texto
   } */

import { DIVX, DIVY } from './medir.js';
import { fmtHz, fmtV } from '../generador/pantalla.js';

export const COLORES = ['#ffd400', '#35c8ff', '#ff6ad5', '#ffffff'];
const FONDO = '#0b0e0d', RET = 'rgba(255,255,255,.16)', RET2 = 'rgba(255,255,255,.34)', TXT = '#cfd6d2';

export class Vista {
  constructor(cv) {
    this.cv = cv; this.g = cv.getContext('2d'); this.m = null; this._pend = false;
    this.a = { x: 0, y: 0, w: 1, h: 1 };
    new ResizeObserver(() => this.pedir()).observe(cv);
  }
  poner(m) { this.m = m; this.pedir(); }
  pedir() { if (this._pend) return; this._pend = true; requestAnimationFrame(() => { this._pend = false; this.dibujar(); }); }

  // Conversión entre píxeles (del lienzo, en CSS) y divisiones
  divX(px) { return (px - this.a.x) / this.a.w * DIVX; }                       // desde la izquierda
  divY(px) { return (this.a.y + this.a.h / 2 - px) / this.a.h * DIVY; }        // desde el centro, hacia arriba
  pxX(d) { return this.a.x + d / DIVX * this.a.w; }
  pxY(d) { return this.a.y + this.a.h / 2 - d / DIVY * this.a.h; }

  dibujar() {
    const cv = this.cv, g = this.g, r = cv.getBoundingClientRect(), k = Math.min(window.devicePixelRatio || 1, 2.5);
    const W = Math.max(50, Math.round(r.width)), H = Math.max(50, Math.round(r.height));
    if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = FONDO; g.fillRect(0, 0, W, H);
    const a = this.a = { x: 26, y: 24, w: W - 26 - 22, h: H - 24 - 26 };
    const m = this.m; if (!m) return;
    g.font = '600 11px Montserrat, sans-serif'; g.textBaseline = 'middle';
    this._reticula(g, a, m.modo);
    g.save(); g.beginPath(); g.rect(a.x, a.y, a.w, a.h); g.clip();
    if (m.modo === 'fft') this._fft(g, a, m.fft);
    else if (m.modo === 'xy') this._xy(g, a, m);
    else this._yt(g, a, m);
    if (m.modo === 'yt') this._cursores(g, a, m.cursores);
    g.restore();
    if (m.modo === 'yt') this._marcas(g, a, m);
    this._textos(g, a, W, H, m);
    if (m.vacio) { g.fillStyle = 'rgba(11,14,13,.78)'; g.fillRect(a.x + 1, a.y + a.h / 2 - 22, a.w - 2, 44); g.fillStyle = TXT; g.textAlign = 'center'; g.font = '600 13px Montserrat, sans-serif'; g.fillText(m.vacio, a.x + a.w / 2, a.y + a.h / 2); }
  }

  _reticula(g, a, modo) {
    g.lineWidth = 1;
    for (let i = 0; i <= DIVX; i++) { const x = Math.round(a.x + a.w * i / DIVX) + 0.5; g.strokeStyle = i === DIVX / 2 && modo !== 'fft' ? RET2 : RET; g.beginPath(); g.moveTo(x, a.y); g.lineTo(x, a.y + a.h); g.stroke(); }
    for (let j = 0; j <= DIVY; j++) { const y = Math.round(a.y + a.h * j / DIVY) + 0.5; g.strokeStyle = j === DIVY / 2 && modo !== 'fft' ? RET2 : RET; g.beginPath(); g.moveTo(a.x, y); g.lineTo(a.x + a.w, y); g.stroke(); }
    if (modo === 'fft') return;
    // Rayitas de las subdivisiones sobre los ejes centrales (5 por división)
    g.strokeStyle = RET2; g.beginPath();
    const cx = Math.round(a.x + a.w / 2) + 0.5, cy = Math.round(a.y + a.h / 2) + 0.5;
    for (let i = 0; i <= DIVX * 5; i++) { const x = Math.round(a.x + a.w * i / (DIVX * 5)) + 0.5; g.moveTo(x, cy - 3); g.lineTo(x, cy + 3); }
    for (let j = 0; j <= DIVY * 5; j++) { const y = Math.round(a.y + a.h * j / (DIVY * 5)) + 0.5; g.moveTo(cx - 3, y); g.lineTo(cx + 3, y); }
    g.stroke();
  }

  _yt(g, a, m) {
    const ancho = m.sdiv * DIVX;
    for (const t of m.trazas) {
      const d = t.datos, n = d.length; if (!n) continue;
      const X = (i) => a.x + ((t.t0 + i * t.dt) - m.tIzq) / ancho * a.w;
      const Y = (v) => a.y + a.h / 2 - (v / t.vdiv + t.pos) * a.h / DIVY;
      // Solo lo que cae en la pantalla
      const i0 = Math.max(0, Math.floor((m.tIzq - t.t0) / t.dt) - 1), i1 = Math.min(n - 1, Math.ceil((m.tIzq + ancho - t.t0) / t.dt) + 1);
      if (i1 <= i0) continue;
      const porPx = (i1 - i0) / a.w;
      g.strokeStyle = t.color; g.fillStyle = t.color; g.lineWidth = 1.6; g.lineJoin = 'round'; g.shadowColor = t.color; g.shadowBlur = 4;
      g.beginPath();
      if (porPx > 2.5) {
        // Muchas muestras por píxel: una raya vertical del mínimo al máximo de cada columna
        let col = -1, mn = 0, mx = 0, ini = true;
        for (let i = i0; i <= i1; i++) {
          const c = Math.floor(X(i)), v = d[i];
          if (c !== col) { if (col >= 0) { if (ini) { g.moveTo(col + 0.5, Y(mn)); ini = false; } else g.lineTo(col + 0.5, Y(mn)); g.lineTo(col + 0.5, Y(mx)); } col = c; mn = mx = v; }
          else { if (v < mn) mn = v; if (v > mx) mx = v; }
        }
        if (col >= 0) { g.lineTo(col + 0.5, Y(mn)); g.lineTo(col + 0.5, Y(mx)); }
      } else {
        for (let i = i0; i <= i1; i++) { const x = X(i), y = Y(d[i]); if (i === i0) g.moveTo(x, y); else g.lineTo(x, y); }
      }
      g.stroke(); g.shadowBlur = 0;
      if (m.puntos || porPx < 0.06) { for (let i = i0; i <= i1; i++) { g.beginPath(); g.arc(X(i), Y(d[i]), 2.2, 0, 6.2832); g.fill(); } }
    }
  }

  _xy(g, a, m) {
    const p = m.xy; if (!p) return;
    const n = Math.min(p.x.datos.length, p.y.datos.length);
    g.strokeStyle = p.y.color; g.lineWidth = 1.5; g.shadowColor = p.y.color; g.shadowBlur = 4; g.beginPath();
    for (let i = 0; i < n; i++) {
      const x = a.x + a.w / 2 + (p.x.datos[i] / p.x.vdiv + p.x.pos) * a.w / DIVX, y = a.y + a.h / 2 - (p.y.datos[i] / p.y.vdiv + p.y.pos) * a.h / DIVY;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke(); g.shadowBlur = 0;
  }

  _fft(g, a, f) {
    if (!f) return;
    const Y = f.db
      ? (v) => a.y + (f.tope - 20 * Math.log10(Math.max(v, 1e-9))) / (f.tope - f.piso) * a.h
      : (v) => a.y + a.h - v / f.tope * a.h;
    for (const t of f.trazas) {
      const n = t.amp.length, kMax = Math.min(n - 1, Math.floor(f.fMax / t.df));
      g.strokeStyle = t.color; g.lineWidth = 1.4; g.shadowColor = t.color; g.shadowBlur = 3; g.beginPath();
      for (let k = 0; k <= kMax; k++) { const x = a.x + k * t.df / f.fMax * a.w, y = Math.min(a.y + a.h, Y(t.amp[k])); if (k === 0) g.moveTo(x, y); else g.lineTo(x, y); }
      g.stroke(); g.shadowBlur = 0;
    }
    if (f.pico) {
      const x = a.x + f.pico.f / f.fMax * a.w, y = Math.max(a.y + 12, Y(f.pico.a));
      g.fillStyle = '#fff'; g.textAlign = x > a.x + a.w - 120 ? 'right' : 'left';
      g.fillText(fmtHz(f.pico.f, 4) + ' · ' + fmtV(f.pico.a, 3), x + (g.textAlign === 'right' ? -6 : 6), y - 8);
      g.beginPath(); g.arc(x, y, 3, 0, 6.2832); g.fill();
    }
  }

  _cursores(g, a, c) {
    if (!c || c.modo === 'no') return;
    g.setLineDash([6, 4]); g.lineWidth = 1.2; g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.textAlign = 'left';
    for (const [k, v] of [['A', c.a], ['B', c.b]]) {
      g.beginPath();
      if (c.modo === 't') { const x = Math.round(this.pxX(v)) + 0.5; g.moveTo(x, a.y); g.lineTo(x, a.y + a.h); g.stroke(); g.fillText(k, x + 4, a.y + a.h - 10); }
      else { const y = Math.round(this.pxY(v)) + 0.5; g.moveTo(a.x, y); g.lineTo(a.x + a.w, y); g.stroke(); g.fillText(k, a.x + a.w - 16, y - 8); }
    }
    g.setLineDash([]);
  }

  // Marcas fuera de la retícula: cero de cada canal (izquierda), nivel de disparo (derecha) e instante (arriba)
  _marcas(g, a, m) {
    g.font = '800 10px Montserrat, sans-serif'; g.textAlign = 'center';
    m.trazas.forEach((t) => {
      if (!t.marca) return;
      const y0 = a.y + a.h / 2 - t.pos * a.h / DIVY, y = Math.min(a.y + a.h, Math.max(a.y, y0));
      g.fillStyle = t.color; g.beginPath();
      g.moveTo(4, y - 7); g.lineTo(17, y - 7); g.lineTo(24, y); g.lineTo(17, y + 7); g.lineTo(4, y + 7); g.closePath(); g.fill();
      g.fillStyle = '#000'; g.fillText(y0 < a.y ? '▲' : (y0 > a.y + a.h ? '▼' : t.marca), 11.5, y + 0.5);
    });
    const d = m.disparo;
    if (d) {
      const y0 = this.pxY(d.y), y = Math.min(a.y + a.h, Math.max(a.y, y0)), x = a.x + a.w;
      g.fillStyle = d.color; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 9, y - 7); g.lineTo(x + 21, y - 7); g.lineTo(x + 21, y + 7); g.lineTo(x + 9, y + 7); g.closePath(); g.fill();
      g.fillStyle = '#000'; g.fillText('T', x + 14, y + 0.5);
      if (!m.rodillo) {
        const xt = Math.min(a.x + a.w, Math.max(a.x, this.pxX(d.x)));
        g.fillStyle = d.color; g.beginPath(); g.moveTo(xt, a.y + 1); g.lineTo(xt - 6, a.y - 8); g.lineTo(xt + 6, a.y - 8); g.closePath(); g.fill();
      }
    }
  }

  _textos(g, a, W, H, m) {
    g.font = '700 11px Montserrat, sans-serif'; g.textBaseline = 'middle';
    const yA = 11, yB = H - 12;
    let x = a.x;
    if (m.estado) {
      const w = g.measureText(m.estado.texto).width + 14;
      g.fillStyle = m.estado.color; g.fillRect(x, yA - 8, w, 16); g.fillStyle = '#000'; g.textAlign = 'left'; g.fillText(m.estado.texto, x + 7, yA + 0.5); x += w + 10;
    }
    g.fillStyle = TXT; g.textAlign = 'left'; if (m.arriba && m.arriba[0]) g.fillText(m.arriba[0], x, yA + 0.5);
    g.textAlign = 'center'; if (m.arriba && m.arriba[1]) g.fillText(m.arriba[1], a.x + a.w / 2, yA + 0.5);
    g.textAlign = 'right'; if (m.arriba && m.arriba[2]) g.fillText(m.arriba[2], a.x + a.w, yA + 0.5);
    g.textAlign = 'left'; x = a.x;
    for (const t of (m.abajo || [])) { g.fillStyle = t.color || TXT; g.fillText(t.texto, x, yB); x += g.measureText(t.texto).width + 18; }
    if (m.modo === 'fft' && m.fft) {
      g.fillStyle = TXT; g.textAlign = 'right'; g.fillText(fmtHz(m.fft.fMax / DIVX, 3) + '/div · ' + (m.fft.db ? '10 dB/div' : fmtV(m.fft.tope / DIVY, 3) + '/div'), a.x + a.w, yB);
    }
  }

  // Qué hay cerca de un punto (para arrastrar): 'nivel', 'pos:i', 'cur:a', 'cur:b' o ''
  cerca(px, py, m) {
    if (!m || m.modo !== 'yt') return '';
    const a = this.a;
    if (m.cursores && m.cursores.modo !== 'no') {
      const c = m.cursores, dA = c.modo === 't' ? Math.abs(px - this.pxX(c.a)) : Math.abs(py - this.pxY(c.a)), dB = c.modo === 't' ? Math.abs(px - this.pxX(c.b)) : Math.abs(py - this.pxY(c.b));
      if (Math.min(dA, dB) < 12 && px > a.x && px < a.x + a.w) return dA <= dB ? 'cur:a' : 'cur:b';
    }
    if (m.disparo && px > a.x + a.w - 14 && Math.abs(py - this.pxY(m.disparo.y)) < 14) return 'nivel';
    if (px < a.x + 12) { let mejor = '', d = 14; m.trazas.forEach((t) => { if (!t.marca) return; const e = Math.abs(py - (a.y + a.h / 2 - t.pos * a.h / DIVY)); if (e < d) { d = e; mejor = 'pos:' + t.canal; } }); if (mejor) return mejor; }
    return '';
  }
}
