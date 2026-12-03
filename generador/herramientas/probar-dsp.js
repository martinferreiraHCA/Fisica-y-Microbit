// Pruebas numéricas del núcleo DSP (dsp.js): frecuencia, amplitud, fase, formas de onda,
// modulaciones, barridos, ráfagas, enganche de fase, tablas, espectro.
// Uso: node probar-dsp.js
const { FGCore: C, fgCoreFactory } = require('../dsp.js');
let fails = 0;
function ok(cond, msg, extra) { if (!cond) fails++; console.log((cond ? 'ok   ' : 'FAIL ') + msg + (extra !== undefined ? '  → ' + extra : '')); }
const SR = 48000;
function P(mut) { const p = C.defParams(); p.master = 1; p.ch[1].on = false; mut && mut(p); return p; }
function zc(x, sr) { // frecuencia por cruces por cero ascendentes (interpolados)
  let first = -1, last = -1, n = 0;
  for (let i = 1; i < x.length; i++) if (x[i - 1] < 0 && x[i] >= 0) { const t = i - 1 + (-x[i - 1]) / (x[i] - x[i - 1]); if (first < 0) first = t; else { last = t; n++; } }
  return n > 0 ? n * sr / (last - first) : 0;
}
function peak(x) { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return m; }
function rms(x) { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / x.length); }

// 1) La función se puede serializar y reconstruir (así entra al AudioWorklet)
{
  const C2 = (new Function('return (' + fgCoreFactory.toString() + ')()'))();
  ok(typeof C2.Generator === 'function' && C2.TABLE_N === 2048, 'fgCoreFactory es autónoma (toString → eval)');
}
// 2) Frecuencia y amplitud del seno
for (const f of [0.5, 50, 440, 1000, 12345.678, 20000]) {
  const n = f < 10 ? SR * 20 : SR * 2;
  const r = C.render(P(p => { p.ch[0].freq = f; p.ch[0].amp = 0.8; }), null, SR, n, { ideal: false });
  const fm = zc(r.L, SR);
  ok(Math.abs(fm - f) / f < 2e-6, `seno ${f} Hz`, fm.toFixed(6) + ' Hz, pico ' + peak(r.L).toFixed(4));
  ok(Math.abs(peak(r.L) - 0.8) < 0.01, `  amplitud 0.8 a ${f} Hz`, peak(r.L).toFixed(4));
  ok(peak(r.R) === 0, '  canal 2 apagado = silencio');
}
// 3) RMS de las formas
{
  const mk = (w, extra) => C.render(P(p => { p.ch[0].wave = w; p.ch[0].freq = 100; p.ch[0].amp = 1; Object.assign(p.ch[0], extra || {}); }), null, SR, SR, { ideal: true }).L;
  ok(Math.abs(rms(mk('sine')) - Math.SQRT1_2) < 1e-3, 'RMS seno = 0.7071', rms(mk('sine')).toFixed(4));
  ok(Math.abs(rms(mk('square')) - 1) < 1e-3, 'RMS cuadrada = 1', rms(mk('square')).toFixed(4));
  ok(Math.abs(rms(mk('triangle')) - 1 / Math.sqrt(3)) < 1e-3, 'RMS triangular = 0.5774', rms(mk('triangle')).toFixed(4));
  ok(Math.abs(rms(mk('sawup')) - 1 / Math.sqrt(3)) < 1e-3, 'RMS rampa = 0.5774', rms(mk('sawup')).toFixed(4));
  const sq = mk('square', { duty: 0.25 }); let hi = 0; for (const v of sq) if (v > 0) hi++;
  ok(Math.abs(hi / sq.length - 0.25) < 1e-3, 'cuadrada con ciclo de trabajo 25 %', (hi / sq.length).toFixed(4));
  const tr = mk('triangle', { sym: 0.2 }); let up = 0; for (let i = 1; i < tr.length; i++) if (tr[i] > tr[i - 1]) up++;
  ok(Math.abs(up / tr.length - 0.2) < 2e-3, 'triangular con simetría 20 %', (up / tr.length).toFixed(4));
  const s0 = mk('sine'), t0 = mk('triangle'), u0 = mk('sawup'), d0 = mk('sawdown');
  ok(Math.abs(s0[0]) < 1e-9 && s0[1] > 0, 'seno: fase 0 = cruce por cero subiendo');
  ok(Math.abs(t0[0]) < 1e-6 && t0[1] > 0, 'triangular: fase 0 = cruce por cero subiendo');
  ok(Math.abs(u0[0]) < 1e-6 && u0[1] > 0, 'rampa ↑: fase 0 = cruce por cero subiendo');
  ok(Math.abs(d0[0]) < 1e-6 && d0[1] < 0, 'rampa ↓: fase 0 = cruce por cero bajando');
}
// 4) Fase entre canales
{
  const r = C.render(P(p => { p.ch[1].on = true; p.ch[0].freq = p.ch[1].freq = 1000; p.ch[0].amp = p.ch[1].amp = 1; p.ch[1].phase = 90; }), null, SR, 4800, { ideal: true });
  let err = 0; for (let i = 0; i < 4800; i++) err = Math.max(err, Math.abs(r.R[i] - Math.cos(2 * Math.PI * 1000 * i / SR)));
  ok(err < 1e-6, 'CH2 con fase 90° = coseno', err.toExponential(2));
}
// 5) Enganche N:M (Lissajous 3:2) durante mucho tiempo, sin deriva
{
  const g = new C.Generator(SR, { ideal: true });
  g.setParams(P(p => { p.ch[1].on = true; p.ch[0].freq = 200.123; p.ch[0].amp = p.ch[1].amp = 1; p.lock = { on: true, n: 3, m: 2 }; p.ch[1].phase = 30; }));
  const L = new Float32Array(SR), R = new Float32Array(SR); let err = 0, t = 0;
  for (let blk = 0; blk < 120; blk++) { g.process(L, R, SR, 0); if (blk === 119) for (let i = 0; i < SR; i++) { const tt = (t + i) / SR; err = Math.max(err, Math.abs(R[i] - Math.sin(2 * Math.PI * 200.123 * 1.5 * tt + Math.PI / 6))); } t += SR; }
  ok(err < 2e-3, 'CH2 enganchado 3:2 tras 2 minutos', err.toExponential(2));
  ok(Math.abs(g.takeStats().f[1] - 300.1845) < 1e-6, 'frecuencia informada del canal enganchado');
}
// 6) Barrido
{
  const p = P(q => { q.ch[0].amp = 1; q.ch[0].sweep = { on: true, f1: 100, f2: 1600, time: 2, log: true, mode: 'saw' }; });
  const g = new C.Generator(SR, { ideal: true }); g.setParams(p);
  const L = new Float32Array(SR / 2);
  const fs = []; for (let k = 0; k < 5; k++) { g.process(L, null, SR / 2, 0); fs.push(g.takeStats().f[0]); }
  ok(Math.abs(fs[0] - 200) < 0.5 && Math.abs(fs[1] - 400) < 1 && Math.abs(fs[2] - 800) < 2 && Math.abs(fs[3] - 1600) < 4, 'barrido log 100→1600 Hz en 2 s: 200, 400, 800, 1600', fs.map(v => v.toFixed(1)).join(', '));
  ok(Math.abs(fs[4] - 200) < 0.5, 'barrido «repetir» vuelve a empezar', fs[4].toFixed(1));
  p.ch[0].sweep.mode = 'updown'; p.ch[0].sweep.log = false;
  const g2 = new C.Generator(SR, { ideal: true }); g2.setParams(p);
  const fs2 = []; for (let k = 0; k < 8; k++) { g2.process(L, null, SR / 2, 0); fs2.push(g2.takeStats().f[0]); }
  ok(Math.abs(fs2[1] - 850) < 1 && Math.abs(fs2[3] - 1600) < 1 && Math.abs(fs2[5] - 850) < 1 && Math.abs(fs2[7] - 100) < 1, 'barrido lineal ida y vuelta', fs2.map(v => v.toFixed(0)).join(', '));
  p.ch[0].sweep.mode = 'once';
  const g3 = new C.Generator(SR, { ideal: true }); g3.setParams(p);
  for (let k = 0; k < 10; k++) g3.process(L, null, SR / 2, 0);
  ok(Math.abs(g3.takeStats().f[0] - 1600) < 1e-6, 'barrido «una vez» queda en la frecuencia final');
}
// 7) Ráfaga: N ciclos cada período
{
  const r = C.render(P(p => { p.ch[0].freq = 1000; p.ch[0].amp = 1; p.ch[0].burst = { on: true, cycles: 3, period: 0.01 }; }), null, SR, 4800, { ideal: true });
  let on = 0; for (let i = 0; i < 480; i++) if (r.L[i] !== 0) on++;
  ok(Math.abs(on - 144) <= 3, 'ráfaga: 3 ciclos de 1 kHz = 144 muestras activas de 480', on);
  let same = true; for (let i = 0; i < 480; i++) if (Math.abs(r.L[i] - r.L[i + 480 * 5]) > 1e-9) same = false;
  ok(same, 'ráfaga: se repite idéntica cada período');
  ok(Math.abs(r.L[150]) === 0 && Math.abs(r.L[470]) === 0, 'ráfaga: silencio entre trenes');
}
// 8) Modulación
{
  const r = C.render(P(p => { p.ch[0].freq = 1000; p.ch[0].amp = 1; p.ch[0].mod = { type: 'am', wave: 'sine', freq: 10, depth: 1 }; }), null, SR, SR, { ideal: true });
  let env = []; for (let k = 0; k < 20; k++) { let m = 0; for (let i = 0; i < 2400; i++) m = Math.max(m, Math.abs(r.L[k * 2400 + i])); env.push(m); }
  ok(Math.max(...env) > 0.97 && Math.min(...env) < 0.55, 'AM 100 %: la envolvente sube y baja', env.slice(0, 4).map(v => v.toFixed(2)).join(' '));
  const sp = C.spectrum(C.render(P(p => { p.ch[0].freq = 3000; p.ch[0].amp = 1; p.ch[0].mod = { type: 'am', wave: 'sine', freq: 375, depth: 1 }; }), null, SR, 8192, { ideal: true }).L);
  const bin = f => Math.round(f * 8192 / SR);
  ok(Math.abs(sp[bin(3000)] - 0.5) < 0.02 && Math.abs(sp[bin(3375)] - 0.25) < 0.02 && Math.abs(sp[bin(2625)] - 0.25) < 0.02, 'AM: portadora 0.5 y bandas laterales 0.25', [sp[bin(2625)], sp[bin(3000)], sp[bin(3375)]].map(v => v.toFixed(3)).join(' '));
  const fm = C.render(P(p => { p.ch[0].freq = 1000; p.ch[0].amp = 1; p.ch[0].mod = { type: 'fm', wave: 'square', freq: 1, dev: 200 }; }), null, SR, SR, { ideal: true }).L;
  ok(Math.abs(zc(fm.subarray(0, 23000), SR) - 1200) < 1 && Math.abs(zc(fm.subarray(25000, 47000), SR) - 800) < 1, 'FM con moduladora cuadrada: 1200 Hz y 800 Hz');
}
// 9) polyBLEP: mucho menos aliasing que la cuadrada ingenua
{
  const f = 4567, n = 32768;
  const alias = (ideal) => { const sp = C.spectrum(C.render(P(p => { p.ch[0].wave = 'square'; p.ch[0].freq = f; p.ch[0].amp = 0.5; }), null, SR, n, { ideal }).L); let worst = 0; for (let i = 8; i < sp.length; i++) { const fr = i * SR / n; let nearH = false; for (let h = 1; h * f < SR / 2; h += 2) if (Math.abs(fr - h * f) < 40) nearH = true; if (!nearH && fr < 3500) worst = Math.max(worst, sp[i]); } return worst; };
  const a0 = alias(true), a1 = alias(false);
  ok(a1 < a0 / 4, 'cuadrada 4567 Hz: tonos falsos por debajo de 3.5 kHz', 'ingenua ' + (20 * Math.log10(a0)).toFixed(1) + ' dB → polyBLEP ' + (20 * Math.log10(a1)).toFixed(1) + ' dB');
}
// 10) Tablas y armónicos
{
  const amps = []; for (let k = 1; k <= 31; k++) amps.push(k % 2 ? 1 / k : 0);
  const tb = C.tableFromHarmonics(amps, null);
  const r = C.render(P(p => { p.ch[0].wave = 'arb'; p.ch[0].freq = 100; p.ch[0].amp = 1; }), [tb, null], SR, 8192 * 4, { ideal: true });
  const sp = C.spectrum(r.L), bin = fq => Math.round(fq * 32768 / SR);
  const h1 = sp[bin(100)], h3 = sp[bin(300)], h5 = sp[bin(500)], h2 = sp[bin(200)];
  ok(Math.abs(h3 / h1 - 1 / 3) < 0.01 && Math.abs(h5 / h1 - 0.2) < 0.01 && h2 / h1 < 0.005, 'onda por armónicos impares 1/n: relación 1 : 1/3 : 1/5', [h1, h2, h3, h5].map(v => v.toFixed(3)).join(' '));
  const tp = C.tableFromPoints([0, 1, 0, -1]);
  ok(Math.abs(tp[512] - 1) < 1e-6 && Math.abs(tp[1536] + 1) < 1e-6 && tp[2048] === tp[0], 'tabla desde puntos (triangular de 4 puntos)');
}
// 11) Ruido
{
  for (const w of ['white', 'pink', 'brown']) {
    const x = C.render(P(p => { p.ch[0].wave = w; p.ch[0].amp = 1; }), null, SR, SR * 2, { ideal: false }).L;
    let mean = 0; for (const v of x) mean += v; mean /= x.length;
    ok(peak(x) <= 1 && rms(x) > 0.1 && Math.abs(mean) < 0.1, 'ruido ' + w, 'rms ' + rms(x).toFixed(3) + ', pico ' + peak(x).toFixed(3) + ', media ' + mean.toFixed(4));
  }
}
// 12) Salida mono, recorte y arranque suave
{
  const r = C.render(P(p => { p.route = 'mono'; p.ch[1].on = true; p.ch[0].amp = p.ch[1].amp = 0.8; p.ch[0].freq = 440; p.ch[1].freq = 444; }), null, SR, SR, { ideal: false });
  ok(r.stats.clip === true && peak(r.L) <= 1, 'mono con 0.8 + 0.8: recorta en ±1 y lo avisa');
  let eq = true; for (let i = 0; i < SR; i++) if (r.L[i] !== r.R[i]) eq = false;
  ok(eq, 'mono: L = R');
  const g = new C.Generator(SR); g.setParams(P(p => { p.ch[0].amp = 1; })); g.setRun(true);
  const L = new Float32Array(4800); g.process(L, null, 4800, 0);
  ok(peak(L.subarray(0, 20)) < 0.2 && peak(L.subarray(2400)) > 0.99, 'arranque con rampa suave (sin clic)');
  g.setRun(false); g.process(L, null, 4800, 0);
  ok(peak(L.subarray(2400)) < 1e-4, 'al detener baja a silencio');
}
// 13) Parámetros inválidos no rompen
{
  const g = new C.Generator(SR); g.setParams({ ch: [{ freq: 'x', amp: 9, wave: 'zzz', sweep: { on: true, f1: -5, f2: 1e9, time: 0 } }, null], lock: { on: true, n: 0, m: 1e9 }, master: NaN });
  const L = new Float32Array(1000), R = new Float32Array(1000); g.setRun(true); g.process(L, R, 1000, 0);
  ok(L.every(isFinite) && R.every(isFinite), 'parámetros inválidos → salida finita');
}
console.log(fails ? `\n${fails} FALLARON` : '\nTodo bien');
process.exit(fails ? 1 : 0);
