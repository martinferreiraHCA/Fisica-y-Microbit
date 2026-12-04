// Cuentas del osciloscopio (medir.js) sin navegador: escalas, decodificación de las capturas de
// la placa, disparo por programa, medidas, autoajuste, espectro, promedio y CSV.
// Uso: node probar-medidas.js
const path = require('path'), { pathToFileURL } = require('url');
const { FGCore: C } = require('../../generador/dsp.js');
let fails = 0;
const ok = (c, m, x) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m + (x !== undefined ? '  → ' + x : '')); };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;

(async () => {
  const M = await import(pathToFileURL(path.join(__dirname, '..', 'medir.js')).href);
  const onda = (n, dt, f) => Float32Array.from({ length: n }, (_, i) => f(i * dt));

  console.log('— escalas');
  ok(M.VDIV.every((v, i) => !i || v > M.VDIV[i - 1]) && M.SDIV.every((v, i) => !i || v > M.SDIV[i - 1]), 'las listas 1-2-5 están ordenadas');
  ok(M.escalon(M.VDIV, 0.5, 1) === 1 && M.escalon(M.VDIV, 0.5, -1) === 0.2 && M.escalon(M.VDIV, 10, 3) === 10 && M.escalon(M.VDIV, 0.005, -1) === 0.005, 'un paso arriba, uno abajo y los topes');
  ok(M.escalon(M.VDIV, 0.37, 0) === 0.5 && M.escalon(M.SDIV, 0.0031, 0) === 0.002, 'un valor cualquiera cae en el escalón más cercano', M.escalon(M.VDIV, 0.37, 0) + ' · ' + M.escalon(M.SDIV, 0.0031, 0));
  ok(M.escalon(M.SDIV, 0.001, -3, 0.0005, 10) === 0.0005 && M.escalon(M.SDIV, 5, 2, 0.0005, 1) === 1, 'respeta el mínimo y el máximo de cada fuente');

  console.log('— capturas de la placa');
  const hex8 = (a) => a.map(v => v.toString(16).padStart(2, '0')).join('');
  let c = M.encabezado('o,7,4,3,1,900,3,1,1,130');
  ok(c && c.id === 7 && c.n === 4 && c.mask === 3 && c.bytes === 1 && c.pre === 1 && c.hubo === 1 && c.entre === 130, 'lee el encabezado');
  ok(M.encabezado('o,1,0,1,1,0,0,0,0,0') === null && M.encabezado('x,1') === null && M.encabezado('o,1,4,1,3,0,0,0,0,0') === null && M.encabezado('o,1,4,0,1,0,0,0,0,0') === null, 'rechaza encabezados que no sirven');
  c.hex = hex8([0, 64, 128, 255, 255, 128, 64, 0]);
  let t = M.decodificar(c, 3.3, 0.001);
  ok(t && t.n === 4 && t.bits === 8 && t.canales[0] && t.canales[1] && !t.canales[2], 'dos entradas de 8 bits: P0 y P1');
  ok(cerca(t.dt, 0.0003, 1e-9), 'el tiempo entre muestras es el que midió la placa (900 µs en 3 pasos)', t.dt);
  ok(cerca(t.canales[0][2], 128.5 / 256 * 3.3, 1e-5) && cerca(t.canales[1][0], 255.5 / 256 * 3.3, 1e-5) && cerca(t.canales[0][0], 0.5 / 256 * 3.3, 1e-6), '8 bits → volts (al centro de cada escalón)');
  ok(t.desfase[0] === 0 && cerca(t.desfase[1], 0.00013, 1e-9), 'P1 se lee 130 µs después que P0');
  c.hex = c.hex.slice(2);
  ok(M.decodificar(c, 3.3, 0.001) === null, 'si faltan datos no inventa nada');
  c = M.encabezado('o,2,3,4,2,0,0,0,0,246'); c.hex = '0000' + 'ff01' + 'ff03';
  t = M.decodificar(c, 3.3, 0.002);
  ok(t && t.bits === 10 && !t.canales[0] && cerca(t.canales[2][1], 511 / 1023 * 3.3, 1e-5) && cerca(t.canales[2][2], 3.3, 1e-6) && t.canales[2][0] === 0, '10 bits, byte bajo primero, por P2');
  ok(cerca(t.dt, 0.002, 1e-12), 'sin tiempo medido usa el pedido');

  console.log('— disparo por programa');
  const dt = 1 / 20000;
  const seno = onda(4000, dt, x => 1.65 + Math.sin(2 * Math.PI * 50 * x));
  let cr = M.cruces(seno, 1.65, true, 0.05, 0, seno.length);
  ok(cr.length === 9 && cr.every((x, i) => !i || cerca(x - cr[i - 1], 400, 0.01)), 'seno de 50 Hz en 0,2 s: un cruce por ciclo al subir', cr.length + ' cruces');
  let bj = M.cruces(seno, 1.65, false, 0.05, 0, seno.length);
  ok(bj.length === 10 && cerca(bj[0], 200, 0.01), 'y al bajar, medio ciclo después', bj[0].toFixed(2));
  const sucio = Float32Array.from(seno, (v, i) => v + 0.03 * Math.sin(i * 2.7));
  ok(M.cruces(sucio, 1.65, true, 0.1, 0, sucio.length).length === 9 && M.cruces(sucio, 1.65, true, 0, 0, sucio.length).length > 9, 'la histéresis evita los disparos falsos por ruido');
  ok(cerca(M.cruces(seno, 2.15, true, 0.05, 0, seno.length)[0], 400 / 12, 0.02), 'con otro nivel, el cruce se corre lo que corresponde (30° = 33,3 muestras)', M.cruces(seno, 2.15, true, 0.05, 0, seno.length)[0].toFixed(3));
  let u = M.ultimoCruce(seno, 1.65, true, 0.05, 500, 500);
  ok(cerca(u, 3200, 0.01), 'el último cruce que deja 500 muestras a cada lado', u);
  ok(M.ultimoCruce(seno, 3.2, true, 0.05, 500, 500) === -1 && M.ultimoCruce(new Float32Array(4000).fill(1), 1.65, true, 0.05, 100, 100) === -1, 'sin cruce devuelve -1');
  ok(cerca(M.ultimoCruce(seno, 1.65, true, 0.05, 100, 3500), 400, 0.01) && M.ultimoCruce(seno, 1.65, true, 0.05, 100, 3700) === -1, 'solo vale un cruce con lugar a los dos lados');
  const escalon = Float32Array.from({ length: 4000 }, (_, i) => i < 300 ? 0 : 3);
  u = M.ultimoCruce(escalon, 1.5, true, 0.05, 10, 10);
  ok(cerca(u, 299.5, 0.01), 'buscando hacia atrás de a tramos encuentra uno viejo', u);

  console.log('— medidas');
  let m = M.medir(seno, dt);
  ok(cerca(m.frec, 50, 0.01) && cerca(m.periodo, 0.02, 1e-5) && m.ciclos === 8, 'seno: 50 Hz, 20 ms', m.frec.toFixed(4) + ' Hz');
  ok(cerca(m.pp, 2, 0.001) && cerca(m.max, 2.65, 0.001) && cerca(m.min, 0.65, 0.001), 'pico a pico, máximo y mínimo');
  ok(cerca(m.media, 1.65, 0.002) && cerca(m.rmsCA, Math.SQRT1_2, 0.002) && cerca(m.rms, Math.hypot(1.65, Math.SQRT1_2), 0.002), 'media y valores eficaces (sobre ciclos enteros)', m.media.toFixed(4) + ' · ' + m.rmsCA.toFixed(4));
  ok(cerca(m.ciclo, 50, 0.3), 'ciclo de trabajo del seno: 50 %', m.ciclo.toFixed(2));
  const cuad = onda(4000, dt, x => ((x * 100) % 1) < 0.25 ? 3.3 : 0);
  m = M.medir(cuad, dt);
  ok(cerca(m.frec, 100, 0.05) && cerca(m.ciclo, 25, 0.3) && cerca(m.media, 0.825, 0.01) && cerca(m.rms, 1.65, 0.01), 'cuadrada de 100 Hz al 25 %: ciclo, media y eficaz', m.frec.toFixed(3) + ' Hz · ' + m.ciclo.toFixed(2) + ' % · ' + m.rms.toFixed(3) + ' V');
  m = M.medir(new Float32Array(500).fill(1.2), dt);
  ok(m.ciclos === 0 && Number.isNaN(m.frec) && cerca(m.media, 1.2, 1e-6) && m.pp === 0 && cerca(m.rms, 1.2, 1e-6), 'continua: sin frecuencia, con media');
  m = M.medir(onda(600, 1 / 1000, x => Math.sin(2 * Math.PI * 330 * x)), 1 / 1000);
  ok(m.dudosa, 'avisa cuando hay menos de 4 muestras por ciclo');
  ok(M.medir(new Float32Array(0), dt) === null, 'sin muestras no mide');

  console.log('— autoajuste');
  let a = M.autoajuste(M.medir(seno, dt));
  ok(a.vdiv === 0.5 && cerca(a.nivel, 1.65, 0.001) && a.sdiv === 0.005, 'seno de 2 Vpp a 50 Hz → 500 mV/div y 5 ms/div', JSON.stringify(a));
  ok(cerca(a.pos * a.vdiv, -1.65, a.vdiv / 2 + 1e-9), 'centra la señal en la pantalla', a.pos + ' div');
  a = M.autoajuste(M.medir(onda(4000, dt, x => 0.02 * Math.sin(2 * Math.PI * 1000 * x)), dt));
  ok(a.vdiv === 0.01 && a.sdiv === 0.0002, 'señal de 40 mVpp a 1 kHz → 10 mV/div y 200 µs/div (2 ciclos)', JSON.stringify(a));
  const ciclosVistos = [0.3, 7, 49.9, 50.1, 60, 120, 333, 440, 999, 1001].map(f => { const s = M.autoajuste({ pp: 1, max: 1, min: 0, ciclos: 3, periodo: 1 / f, dudosa: false }).sdiv; return s * 10 * f; });
  ok(ciclosVistos.every(n => n >= 1.87 && n <= 5.01), 'a cualquier frecuencia quedan entre 2 y 5 ciclos en pantalla (aunque la medida baile un poco)', ciclosVistos.map(n => n.toFixed(2)).join(' '));
  a = M.autoajuste(M.medir(new Float32Array(500).fill(3.3), dt));
  ok(a.sdiv === null && a.vdiv === 0.1 && a.pos === -33 && cerca(a.nivel, 3.3, 1e-6), 'continua de 3,3 V: solo ajusta lo vertical, hasta donde la posición alcanza para centrarla', JSON.stringify(a));
  ok(M.autoajuste(null) === null, 'sin medida no ajusta');
  a = M.autoajuste({ pp: 0.5, max: 1.9, min: 1.4, ciclos: 3, periodo: 0.01, dudosa: false });
  ok(a.vdiv === 0.1 && a.pos === -16.5, 'un rizado de 0,5 V sobre 1,65 V: 100 mV/div y la traza corrida 16,5 divisiones para que quede al centro', JSON.stringify(a));
  a = M.autoajuste({ pp: 0.02, max: 3.31, min: 3.29, ciclos: 0, periodo: NaN, dudosa: false });
  ok(a.vdiv === 0.1 && Math.abs(a.pos) <= M.POS_MAX && Math.abs(3.3 / a.vdiv + a.pos) <= 4, 'si el rizado es mínimo no agranda tanto que la traza se escape de la pantalla', JSON.stringify(a));

  console.log('— espectro');
  const dos = onda(4096, 1 / 8000, x => 1 + Math.sin(2 * Math.PI * 500 * x) + 0.25 * Math.sin(2 * Math.PI * 1500 * x));
  const e = M.espectro(dos, 1 / 8000, C.spectrum);
  ok(e && e.n === 4096 && cerca(e.df, 8000 / 4096, 1e-9) && e.fMax === 4000, 'usa la potencia de 2 más grande que entra');
  const p = M.pico(e);
  ok(cerca(p.f, 500, 1) && cerca(p.a, 1, 0.05), 'el pico mayor: 500 Hz y 1 V de amplitud', p.f.toFixed(2) + ' Hz · ' + p.a.toFixed(3) + ' V');
  const k3 = Math.round(1500 / e.df);
  ok(cerca(Math.max(e.amp[k3 - 1], e.amp[k3], e.amp[k3 + 1]), 0.25, 0.03), 'el tercer armónico mide 0,25 V', Math.max(e.amp[k3 - 1], e.amp[k3], e.amp[k3 + 1]).toFixed(3));
  ok(e.amp[0] < 0.01, 'el valor medio no aparece en el espectro');
  ok(M.espectro(new Float32Array(10), 1e-3, C.spectrum) === null, 'con muy pocas muestras no hay espectro');

  console.log('— promedio y CSV');
  const tr = (v) => ({ n: 4, dt: 0.001, pre: 1, hubo: 1, canales: [Float32Array.from([v, v, v, v]), null, null] });
  let ac = M.promediar(null, tr(1), 4);
  ac = M.promediar(ac, tr(2), 4); ac = M.promediar(ac, tr(3), 4);
  ok(ac.cuenta === 3 && cerca(ac.canales[0][0], 2, 1e-6), 'promedio de 1, 2 y 3 → 2');
  for (let i = 0; i < 30; i++) ac = M.promediar(ac, tr(5), 4);
  ok(ac.cuenta === 4 && cerca(ac.canales[0][0], 5, 0.01), 'después sigue a la señal (promedio móvil)', ac.canales[0][0].toFixed(4));
  ok(M.promediar(ac, Object.assign(tr(9), { n: 5 }), 4).cuenta === 1, 'si cambia la captura empieza de nuevo');
  const csv = M.aCSV({ n: 3, dt: 0.001, pre: 1, canales: [Float32Array.from([0.5, 1, 1.5]), null, Float32Array.from([3, 2, 1])] }, ['P0', 'P1', 'P2'], [10, 1, 1]);
  ok(csv === 't (s);P0 (V);P2 (V)\r\n-0,001;5;3\r\n0;10;2\r\n0,001;15;1\r\n', 'CSV con punto y coma, coma decimal, tiempo desde el disparo y la sonda aplicada', JSON.stringify(csv));

  console.log(fails ? '\n' + fails + ' FALLARON' : '\nTodo bien');
  process.exit(fails ? 1 : 0);
})();
