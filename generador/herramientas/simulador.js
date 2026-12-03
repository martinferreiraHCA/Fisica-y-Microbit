// Simulador del programa de la micro:bit (programa-microbit.ts): lo corre en Node con un reloj
// virtual y con los pines, el puerto serie, el Bluetooth y la pantalla simulados. No reemplaza
// la prueba en una placa de verdad: sirve para comprobar la lógica (frecuencias, fases, tablas,
// órdenes) cada vez que se toca el programa.
// Uso: node simulador.js      (necesita el paquete «typescript»: npm install -g typescript)
const fs = require('fs'), path = require('path'), vm = require('vm');
let ts;
try { ts = require('typescript'); } catch (_) { ts = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'typescript')); }

// Variante del programa: 'usb', 'bt' (con las líneas //BT) o 'auto' (con órdenes de arranque)
function variante(nombre) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'programa-microbit.ts'), 'utf8');
  const inicio = nombre === 'auto' ? ['C,0,1,440000,1023,512,0,128', 'R,1'] : null;
  return src.split('\n').map(l => {
    const m = /^(\s*)\/\/BT (.*)$/.exec(l);
    if (m) return nombre === 'bt' ? m[1] + m[2] : null;
    if (/^\s*\/\/INICIO\s*$/.test(l)) return inicio ? inicio.map(o => 'orden(' + JSON.stringify(o) + ', false)').join('\n') : null;
    return l;
  }).filter(l => l !== null).join('\n');
}

function crear(variant, opts) {
  opts = opts || {};
  const src = variante(variant);
  const js = ts.transpileModule(src, { compilerOptions: { target: 'ES2017' } }).outputText;
  const S = { t: opts.t0 || 0, costo: opts.costo || 35, escrituras: [], periodos: [], digitales: [], tx: [], btTx: [], guion: [], sondas: [], foreverFn: null, btHandler: null, btRx: [], leds: [], pausas: 0, stall: [] };
  const buf = (n) => { const a = new Uint8Array(n); a.getUint8 = (i) => { if (i < 0 || i >= n) throw new Error('fuera de rango ' + i); return a[i]; }; a.setUint8 = (i, v) => { if (i < 0 || i >= n) throw new Error('fuera de rango ' + i); a[i] = v; }; return a; };
  const M = Object.create(Math);
  M.idiv = (a, b) => (a / b) | 0;
  M.constrain = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  M.randomRange = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k];
  const ctx = {
    Math: M, parseInt, console,
    AnalogPin: { P0: 100, P1: 101, P2: 102 }, DigitalPin: { P0: 100, P1: 101, P2: 102 }, Button: { A: 1 }, Delimiters: { NewLine: 10 },
    control: {
      hardwareVersion: () => opts.v1 ? '1' : '2.2',
      micros: () => {
        S.t += S.costo;
        if (S.limite != null && S.t >= S.limite) throw S.ALTO;
        while (S.stall.length && S.t >= S.stall[0][0]) { S.t += S.stall[0][1]; S.stall.shift(); }
        return S.t % 1073741824;
      }
    },
    pins: {
      createBuffer: buf,
      analogWritePin: (p, v) => { if (!(v >= 0 && v <= 1023) || (v | 0) !== v) throw new Error('analogWrite fuera de rango: ' + v); S.escrituras.push([S.t, p - 100, v]); },
      analogSetPeriod: (p, us) => S.periodos.push([S.t, p - 100, us]),
      digitalWritePin: (p, v) => S.digitales.push([S.t, p - 100, v])
    },
    serial: {
      setRxBufferSize() {}, delimiters: (d) => String.fromCharCode(d),
      readString: () => { while (S.sondas.length && S.sondas[0][0] <= S.t) { const q = S.sondas.shift(); q[1](vm.runInContext(q[2], ctx)); } let out = ''; while (S.guion.length && S.guion[0][0] <= S.t) out += S.guion.shift()[1]; return out; },
      writeString: (s) => S.tx.push([S.t, s])
    },
    bluetooth: {
      startUartService() {}, onUartDataReceived: (d, fn) => { S.btHandler = fn; },
      uartReadUntil: () => S.btRx.shift() || '', uartWriteString: (s) => S.btTx.push([S.t, s])
    },
    basic: {
      showLeds: (s, ms) => { if (ms !== 0) throw new Error('showLeds sin intervalo 0'); S.leds.push(s.replace(/\s+/g, '')); },
      forever: (fn) => { S.foreverFn = fn; },
      pause: (ms) => { S.pausas++; S.t += 2000; while (S.btRx.length && S.btHandler) S.btHandler(); }
    },
    input: { buttonIsPressed: () => !!S.boton }
  };
  vm.createContext(ctx);
  vm.runInContext(js, ctx);
  S.ctx = ctx;
  S.leer = (expr) => vm.runInContext(expr, ctx);
  // Corre el «para siempre» hasta el instante dado (µs)
  S.ALTO = { alto: true };
  // (si el programa está dentro de generar(), el reloj lo interrumpe al llegar a «hasta»)
  S.correr = (hasta) => { let n = 0; S.limite = hasta; try { while (S.t < hasta) { S.foreverFn(); S.t += 20000; while (S.btRx.length && S.btHandler) S.btHandler(); if (++n > 1e7) throw new Error('no avanza'); } } catch (e) { if (e !== S.ALTO) throw e; } finally { S.limite = null; } };
  S.enviar = (t, txt) => S.guion.push([t, txt]);
  return S;
}
module.exports = { crear, variante };

if (require.main === module) {
  const { FGCore: C } = require('../dsp.js');
  let fails = 0;
  const ok = (c, m, x) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m + (x !== undefined ? '  → ' + x : '')); };
  // Señal en escalones → frecuencia por cruces del nivel medio (subiendo)
  function frecuencia(w, pin, mid, desde, hasta) {
    const e = w.filter(x => x[1] === pin && x[0] >= desde && x[0] <= hasta); let first = -1, last = -1, n = 0;
    for (let i = 1; i < e.length; i++) if (e[i - 1][2] < mid && e[i][2] >= mid) { if (first < 0) first = e[i][0]; else { last = e[i][0]; n++; } }
    return n ? n * 1e6 / (last - first) : 0;
  }
  const valorEn = (w, pin, t) => { let v = null; for (const x of w) { if (x[1] !== pin) continue; if (x[0] > t) break; v = x[2]; } return v; };

  // 1) Arranque, saludo y seno de 100 Hz
  {
    const S = crear('bt');
    S.enviar(0, '?\n'); S.enviar(1000, 'C,0,1,100000,1023,512,0,128\nR,1\n'); S.enviar(3.0e6, 'R,0\n');
    S.correr(3.2e6);
    const tx = S.tx.map(x => x[1].trim());
    ok(tx[0] === 'GEN,1,2,64,0,0', 'saludo', tx[0]);
    ok(tx[1] === 'K' && tx[2] === 'K', 'cada orden se confirma con K');
    const tl = tx.filter(x => /^T,/.test(x));
    ok(tl.length === 1 && Math.abs(+tl[0].slice(2) - 1e6 / 35) < 600, 'informa una vez las actualizaciones por segundo', tl.join(' '));
    const f = frecuencia(S.escrituras, 0, 512, 0.5e6, 2.9e6);
    ok(Math.abs(f - 100) < 0.01, 'seno 100 Hz en P0', f.toFixed(4) + ' Hz');
    const vs = S.escrituras.filter(x => x[1] === 0 && x[0] > 0.5e6 && x[0] < 2.9e6).map(x => x[2]);
    ok(Math.max(...vs) === 1023 && Math.min(...vs) === 0, 'recorre de 0 a 1023');
    ok(S.periodos.length === 1 && S.periodos[0][2] === 64 && S.periodos[0][1] === 0, 'portadora de 64 µs solo en el pin usado', JSON.stringify(S.periodos));
    ok(S.digitales.some(d => d[1] === 0 && d[2] === 0 && d[0] > 3.0e6) && !S.digitales.some(d => d[1] !== 0), 'al detener, P0 queda en 0 V y no toca P1/P2');
    ok(S.leds.length >= 3, 'cambia el dibujo de la pantalla');
    let err = 0; // forma respecto del seno ideal
    for (const x of S.escrituras) if (x[1] === 0 && x[0] > 1e6 && x[0] < 1.05e6) { const t0 = S.escrituras.find(y => y[1] === 0)[0]; }
    ok(S.pausas > 5, 'variante Bluetooth: cede el control cada tanto', S.pausas + ' pausas');
  }
  // 2) Variante USB: no cede nunca mientras genera; orden de arranque incluida (autónomo)
  {
    const S = crear('auto');
    ok(S.leer('marcha') === true && S.leer('forma[0]') === 1 && S.leer('frec[0]') === 440000, 'programa autónomo: arranca con la configuración grabada');
    S.enviar(2.0e6, 'R,0\n'); S.correr(2.2e6);
    ok(S.pausas === 0, 'variante USB: sin pausas mientras genera');
    const f = frecuencia(S.escrituras, 0, 512, 0.2e6, 1.9e6);
    ok(Math.abs(f - 440) < 0.05, '440 Hz', f.toFixed(4));
  }
  // 3) Frecuencias bajas (fase por milisegundo) y altas
  for (const [mHz, dur] of [[500, 21e6], [10, 301e6], [3999, 11e6], [4000, 11e6], [1000000, 2e6], [2000000, 2e6]]) {
    const S = crear('usb'); S.guion.length = 0;
    S.enviar(0, `C,0,2,${mHz},1023,512,0,128\nR,1\n`); S.enviar(dur, 'R,0\n'); S.correr(dur + 1e5);
    const f = frecuencia(S.escrituras, 0, 512, 0, dur), esp = mHz / 1000;
    ok(Math.abs(f - esp) / esp < 3e-4, `cuadrada ${esp} Hz`, f.toFixed(6) + ' Hz (lento=' + S.leer('lento[0]') + ', inc=' + S.leer('inc[0]') + ')');
  }
  // 4) Desfase entre P0 y P1, y sincronismo
  {
    const S = crear('usb'); S.guion.length = 0;
    S.enviar(0, 'C,0,2,50000,1023,512,0,128\nC,1,2,50000,1023,512,64,128\nC,2,2,100000,1023,512,0,64\nR,1\n'); S.enviar(1e6, 'R,0\n'); S.correr(1.1e6);
    const sub = (pin) => S.escrituras.filter(x => x[1] === pin && x[2] === 1023 && x[0] > 0.3e6).map(x => x[0]);
    const a = sub(0), b = sub(1);
    const d = ((a[3] - b[3]) % 20000 + 20000) % 20000;
    ok(Math.abs(d - 5000) < 200, 'P1 adelanta 90° a P0 (5 ms a 50 Hz)', d + ' µs');
    const c2 = S.escrituras.filter(x => x[1] === 2 && x[0] > 0.3e6); let alto = 0, tot = 0;
    for (let i = 1; i < c2.length; i++) { const dtt = c2[i][0] - c2[i - 1][0]; tot += dtt; if (c2[i - 1][2] === 1023) alto += dtt; }
    ok(Math.abs(alto / tot - 0.25) < 0.01, 'P2 a 100 Hz con ciclo de trabajo 25 %', (alto / tot).toFixed(4));
  }
  // 5) Tablas iguales a las formas de la página
  {
    const S = crear('usb'); S.guion.length = 0;
    const casos = [['sine', 1, 128, 0.5, 0.5], ['square', 2, 77, 77 / 256, 0.5], ['triangle', 3, 128, 0.5, 0.5], ['triangle', 3, 51, 0.5, 51 / 256], ['sawup', 3, 256, 0.5, 1], ['sawdown', 3, 0, 0.5, 0]];
    for (const [w, cod, an, duty, sym] of casos) {
      for (const fase of [0, 37]) {
        S.ctx.orden(`C,0,${cod},1000,800,400,${fase},${an}`, false); S.ctx.armarTabla(0);
        let e = 0; for (let i = 0; i < 256; i++) { const ideal = 100 + 100 * C.wave(w, ((i + fase) & 255) / 256, 0, duty, sym, null); e = Math.max(e, Math.abs(S.leer(`tabla[0][${i}]`) - ideal)); }
        ok(e <= 0.51 || (w !== 'sine' && e <= 1.01), `tabla ${w} (ancho ${an}, fase ${fase}) coincide con la página`, 'error máx ' + e.toFixed(2) + ' LSB');
      }
    }
    // arbitraria: 64 puntos en dos órdenes
    const pts = []; for (let i = 0; i < 64; i++) pts.push(Math.round(127.5 + 127.5 * Math.sin(2 * Math.PI * i / 64) * Math.cos(2 * Math.PI * 3 * i / 64)));
    const hex = pts.map(v => v.toString(16).padStart(2, '0')).join('');
    for (let k = 0; k < 4; k++) S.ctx.orden(`A,1,${k * 16},${hex.substr(k * 32, 32)}`, false);
    S.ctx.orden('C,1,6,1000,1023,512,0,128', false); S.ctx.armarTabla(1);
    let e = 0; for (let i = 0; i < 256; i += 4) e = Math.max(e, Math.abs(S.leer(`tabla[1][${i}]`) - pts[i >> 2]));
    ok(e <= 1, 'tabla arbitraria de 64 puntos', 'error máx ' + e);
    ok(S.leer('arbi[1][63]') === pts[63] && S.leer('arbi[1][0]') === pts[0], 'los 64 puntos llegan en orden');
  }
  // 6) Continua, ruido y niveles
  {
    const S = crear('usb'); S.guion.length = 0;
    S.enviar(0, 'C,0,5,1000,0,777,0,128\nC,1,4,1000,400,600,0,128\nR,1\n'); S.enviar(0.5e6, 'R,0\n'); S.correr(0.6e6);
    const p0 = S.escrituras.filter(x => x[1] === 0).map(x => x[2]), p1 = S.escrituras.filter(x => x[1] === 1).slice(1).map(x => x[2]);
    ok(p0.length === 2 && p0[1] === 777, 'continua: escribe el nivel exacto de 10 bits una sola vez', JSON.stringify(p0));
    const mn = Math.min(...p1), mx = Math.max(...p1), mean = p1.reduce((a, b) => a + b, 0) / p1.length;
    ok(mn >= 400 && mx <= 800 && Math.abs(mean - 600) < 10 && p1.length > 1000, 'ruido dentro de la amplitud pedida', `${mn}..${mx}, media ${mean.toFixed(1)}`);
  }
  // 7) Barrido
  {
    const S = crear('usb'); S.guion.length = 0; const T0 = S.t;
    const FQ = '(lento[0] ? inc[0] / 268.435456 : inc[0] / 0.268435456) / 1000', fs = [];
    S.enviar(T0, 'C,0,2,100000,1023,512,0,128\nB,0,1,100000,1600000,2000,1\nR,1\n');
    for (const dt of [0.5e6, 1.0e6, 1.5e6, 2.5e6]) S.sondas.push([T0 + 20000 + dt, (v) => fs.push(v), FQ]);
    S.correr(T0 + 2.6e6);
    ok(Math.abs(fs[0] - 200) < 8 && Math.abs(fs[1] - 400) < 16 && Math.abs(fs[2] - 800) < 32 && Math.abs(fs[3] - 200) < 8, 'barrido log 100→1600 Hz en 2 s', fs.map(v => v.toFixed(0)).join(', '));
    S.enviar(S.t, 'B,0,0,1,1,1000,0\n'); S.correr(S.t + 1e5);
    ok(Math.abs(S.leer('inc[0]') - Math.round(100000 * 0.268435456)) < 1, 'al quitar el barrido vuelve a la frecuencia del canal');
    S.enviar(S.t, 'B,0,3,1000,5000,1000,0\n'); S.correr(S.t + 3e6);
    ok(Math.abs(S.leer(FQ) - 5) < 0.01, 'barrido lineal «una vez» de 1 a 5 Hz: queda en 5 Hz', S.leer(FQ).toFixed(3));
    const S2 = crear('usb'); S2.guion.length = 0; const U0 = S2.t, g = [];
    S2.enviar(U0, 'C,0,2,100000,1023,512,0,128\nB,0,2,100000,500000,1000,0\nR,1\n');
    for (const dt of [0.5e6, 1.0e6, 1.5e6, 2.0e6]) S2.sondas.push([U0 + 20000 + dt, (v) => g.push(v), FQ]);
    S2.correr(U0 + 2.2e6);
    ok(Math.abs(g[0] - 300) < 12 && Math.abs(g[1] - 500) < 12 && Math.abs(g[2] - 300) < 12 && Math.abs(g[3] - 100) < 12, 'barrido lineal ida y vuelta 100↔500 Hz', g.map(v => v.toFixed(0)).join(', '));
  }
  // 8) PWM directo y cambio de modo
  {
    const S = crear('usb'); S.guion.length = 0;
    S.enviar(0, 'C,0,1,100000,1023,512,0,128\nR,1\n'); S.enviar(2e5, 'P,250,512,100,0\nM,1\n'); S.enviar(6e5, 'M,0\n'); S.enviar(9e5, 'R,0\n'); S.correr(1e6);
    const per = S.periodos.filter(x => x[2] === 250);
    ok(per.length === 3, 'PWM directo: período de 250 µs en los tres pines');
    const w = S.escrituras.filter(x => x[0] > 2e5 && x[0] < 2.6e5);
    ok([512, 100, 0].every((d, i) => w.some(x => x[1] === i && x[2] === d)), 'PWM directo: un ciclo de trabajo por pin');
    ok(S.escrituras.filter(x => x[0] > 3e5 && x[0] < 5.9e5).length === 0, 'PWM directo: lo hace el temporizador, el programa no escribe más');
    ok(S.periodos.some(x => x[0] > 6e5 && x[1] === 0 && x[2] === 64), 'al volver a formas de onda repone la portadora');
    ok(S.digitales.some(x => x[0] > 6e5 && x[0] < 8e5 && x[1] === 1) && S.digitales.some(x => x[0] > 6e5 && x[0] < 8e5 && x[1] === 2), 'al volver, los pines apagados quedan en 0 V');
    ok(Math.abs(frecuencia(S.escrituras, 0, 512, 6.5e5, 8.9e5) - 100) < 0.5, 'y P0 sigue con su seno de 100 Hz');
  }
  // 9) El reloj da la vuelta (2^30 µs ≈ 18 min) y pausas largas: la frecuencia no se corre
  {
    const S = crear('usb', { t0: 1073741824 - 1.5e6 }); S.guion.length = 0; const T0 = S.t;
    S.enviar(T0, 'C,0,2,100000,1023,512,0,128\nR,1\n'); S.stall.push([T0 + 2.0e6, 70000]); S.stall.push([T0 + 2.5e6, 3000]); S.enviar(T0 + 3e6, 'R,0\n'); S.correr(T0 + 3.1e6);
    const sub = S.escrituras.filter(x => x[1] === 0 && x[2] === 1023).map(x => x[0] - T0);
    const enPausa = (t) => (t >= 2.0e6 - 100 && t <= 2.07e6 + 200) || (t >= 2.5e6 - 100 && t <= 2.503e6 + 200);
    const errs = sub.slice(2).filter(t => !enPausa(t)).map(t => { const k = Math.round((t - sub[1]) / 10000); return Math.abs(t - sub[1] - k * 10000); });
    ok(sub.some(t => t > 2.6e6) && sub.some(t => t < 1.4e6) && sub.some(t => t > 1.6e6 && t < 1.9e6), 'sigue generando antes y después del desborde');
    ok(Math.max(...errs) < 80, 'flancos cada 10 ms exactos a través del desborde del reloj y de dos pausas', 'error máx ' + Math.max(...errs) + ' µs en ' + sub.length + ' flancos');
  }
  // 10) Botón A, órdenes inválidas, líneas partidas, V1
  {
    const S = crear('usb', { v1: true }); S.guion.length = 0;
    S.ctx.orden('R,0', false); S.correr(S.t + 5e4); S.tx.length = 0;
    S.enviar(S.t, '?\nZZ\nC,9,1,1,1,1,1,1\nC,0,x,y\n\r\nF,0,25'); S.enviar(S.t + 3e4, '0000\r\n'); S.correr(S.t + 1e5);
    const tx = S.tx.map(x => x[1].trim());
    ok(tx[0] === 'GEN,1,1,512,0,0', 'V1: portadora de 512 µs', tx[0]);
    ok(tx[1] === 'E' && tx[2] === 'E' && tx[3] === 'E' && tx[4] === 'K' && tx.length === 5, 'órdenes inválidas → E; línea partida en dos lecturas → K', tx.join(' '));
    ok(S.leer('frec[0]') === 250000, 'F cambia solo la frecuencia');
    S.boton = true; S.correr(S.t + 5e4); S.boton = false; S.correr(S.t + 5e4);
    ok(S.leer('marcha') === true, 'botón A: inicia');
    S.boton = true; S.correr(S.t + 5e4); S.boton = false; S.correr(S.t + 5e4);
    ok(S.leer('marcha') === false, 'botón A: detiene');
    S.ctx.orden('C,1,1,99999999,5000,-4,300,999', false);
    ok(S.leer('frec[1]') === 2000000 && S.leer('amp[1]') === 1023 && S.leer('nivel[1]') === 0 && S.leer('fase[1]') === 44 && S.leer('ancho[1]') === 256, 'valores fuera de rango se recortan');
  }
  // 11) Bluetooth: la orden llega por el servicio UART y se responde por ahí
  {
    const S = crear('bt');
    S.enviar(0, 'C,0,1,100000,1023,512,0,128\nR,1\n'); S.correr(3e5);
    S.btRx.push('F,0,200000'); S.correr(S.t + 2.6e6);
    ok(S.btTx.some(x => x[1] === 'K\n') && S.leer('frec[0]') === 200000, 'orden por Bluetooth mientras genera', JSON.stringify(S.btTx.map(x => x[1])));
    ok(S.btTx.some(x => /^T,\d+/.test(x[1])), 'la medida de velocidad vuelve por Bluetooth');
    ok(Math.abs(frecuencia(S.escrituras, 0, 512, S.t - 1e6, S.t) - 200) < 0.5, '200 Hz después de la orden');
  }
  console.log(fails ? `\n${fails} FALLARON` : '\nTodo bien');
  process.exit(fails ? 1 : 0);
}
