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
  let fuera = false;
  return src.split('\n').map(l => {
    if (/^\s*\/\/SIN-BT \(\s*$/.test(l)) { fuera = nombre === 'bt'; return null; }
    if (/^\s*\/\/SIN-BT \)\s*$/.test(l)) { fuera = false; return null; }
    if (fuera) return null;
    const m = /^(\s*)\/\/BT (.*)$/.exec(l);
    if (m) return nombre === 'bt' ? m[1] + m[2] : null;
    if (/^\s*\/\/INICIO\s*$/.test(l)) return inicio ? inicio.map(o => 'orden(' + JSON.stringify(o) + ', false)').join('\n') : null;
    return l;
  }).filter(l => l !== null).join('\n');
}

// El programa tiene bucles que no terminan (generar, capturar). Para poder correrlo de a tramos
// se lo convierte: cada función pasa a ser un generador y cada lectura del reloj es un punto donde
// la simulación puede quedar en pausa hasta que se le dé más tiempo.
function pausable(src) {
  const nombres = []; src.replace(/^function (\w+)\(/gm, (_, n) => { nombres.push(n); return _; });
  const llamada = new RegExp('(^|[^.\\w])(' + nombres.join('|') + ')\\(', 'g');
  const lineas = src.split('\n').map(l => {
    if (/^function \w+\(/.test(l)) return l.replace(/^function (\w+)\(/, 'function* __g_$1(');
    l = l.replace(/function \(\)/g, 'function* ()');
    if (/^\s/.test(l)) return l.replace(llamada, '$1yield* __g_$2(').replace(/control\.micros\(\)/g, '(yield* __micros())');
    const m = new RegExp('^(' + nombres.join('|') + ')\\((.*)\\)\\s*$').exec(l);
    return m ? '__run(__g_' + m[1] + '(' + m[2] + '))' : l;
  });
  return lineas.join('\n') + '\n' + nombres.map(n => `function ${n}(...a) { return __run(__g_${n}(...a)) }`).join('\n') + '\n';
}

function crear(variant, opts) {
  opts = opts || {};
  const src = pausable(variante(variant));
  const js = ts.transpileModule(src, { compilerOptions: { target: 'ES2017' } }).outputText;
  const S = { t: opts.t0 || 0, costo: opts.costo || 35, costoAdc: opts.costoAdc || 130, costoTx: opts.costoTx || 0, entradaFn: opts.entrada || null,
    escrituras: [], periodos: [], digitales: [], lecturas: [], tx: [], btTx: [], guion: [], sondas: [], foreverFn: null, btHandler: null, btRx: [], leds: [], pausas: 0, stall: [], hilo: null, limite: null };
  const envolver = (a) => {
    const n = a.length, rango = (i, k) => { if (i < 0 || i + k > n) throw new Error('fuera de rango ' + i + ' de ' + n); };
    a.getUint8 = (i) => { rango(i, 1); return a[i]; };
    a.setUint8 = (i, v) => { rango(i, 1); a[i] = v; };
    a.setNumber = (f, i, v) => { rango(i, 2); if (f === 1) { a[i] = v & 255; a[i + 1] = (v >> 8) & 255; } else if (f === 2) { a[i] = (v >> 8) & 255; a[i + 1] = v & 255; } else throw new Error('formato'); };
    a.slice = (off, len) => { rango(off, len); return envolver(Uint8Array.prototype.slice.call(a, off, off + len)); };
    a.toHex = () => Array.from(a, x => x.toString(16).padStart(2, '0')).join('');
    return a;
  };
  const buf = (n) => envolver(new Uint8Array(n));
  const M = Object.create(Math);
  M.idiv = (a, b) => (a / b) | 0;
  M.constrain = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  M.randomRange = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k];
  const ctx = {
    Math: M, parseInt, console,
    AnalogPin: { P0: 100, P1: 101, P2: 102 }, DigitalPin: { P0: 100, P1: 101, P2: 102 }, Button: { A: 1 }, Delimiters: { NewLine: 10 }, NumberFormat: { UInt16LE: 1, UInt16BE: 2 },
    control: { hardwareVersion: () => opts.v1 ? '1' : '2.2' },
    // El reloj: cada lectura cuesta un rato; si se acabó el tramo, la simulación queda en pausa acá
    __micros: function* () {
      S.t += S.costo;
      while (S.stall.length && S.t >= S.stall[0][0]) { S.t += S.stall[0][1]; S.stall.shift(); }
      while (S.limite != null && S.t >= S.limite) yield;
      return S.t % 1073741824;
    },
    __run: (g) => { const l = S.limite; S.limite = null; let r; do { r = g.next(); } while (!r.done); S.limite = l; return r.value; },
    pins: {
      createBuffer: buf,
      analogWritePin: (p, v) => { if (!(v >= 0 && v <= 1023) || (v | 0) !== v) throw new Error('analogWrite fuera de rango: ' + v); S.escrituras.push([S.t, p - 100, v]); },
      analogSetPeriod: (p, us) => S.periodos.push([S.t, p - 100, us]),
      digitalWritePin: (p, v) => S.digitales.push([S.t, p - 100, v]),
      // Entrada analógica: opts.entrada(pin, t en µs) devuelve la cuenta de 0 a 1023
      analogReadPin: (p) => { S.t += S.costoAdc; const v = S.entradaFn ? Math.max(0, Math.min(1023, Math.round(S.entradaFn(p - 100, S.t)))) : 0; S.lecturas.push([S.t, p - 100, v]); return v; }
    },
    serial: {
      setRxBufferSize() {}, delimiters: (d) => String.fromCharCode(d),
      readString: () => { while (S.sondas.length && S.sondas[0][0] <= S.t) { const q = S.sondas.shift(); q[1](vm.runInContext(q[2], ctx)); } let out = ''; while (S.guion.length && S.guion[0][0] <= S.t) out += S.guion.shift()[1]; return out; },
      writeString: (s) => { S.tx.push([S.t, s]); S.t += s.length * S.costoTx; }
    },
    bluetooth: {
      startUartService() {}, onUartDataReceived: (d, fn) => { S.btHandler = fn; },
      uartReadUntil: () => S.btRx.shift() || '', uartWriteString: (s) => { S.btTx.push([S.t, s]); S.t += s.length * S.costoTx * 4; }
    },
    basic: {
      showLeds: (s, ms) => { if (ms !== 0) throw new Error('showLeds sin intervalo 0'); S.leds.push(s.replace(/\s+/g, '')); },
      forever: (fn) => { S.foreverFn = fn; },
      pause: (ms) => { S.pausas++; S.t += 2000; S.bt(); }
    },
    input: { buttonIsPressed: () => !!S.boton }
  };
  S.bt = () => { while (S.btRx.length && S.btHandler) ctx.__run(S.btHandler()); };
  vm.createContext(ctx);
  vm.runInContext(js, ctx);
  S.ctx = ctx;
  S.leer = (expr) => vm.runInContext(expr, ctx);
  // Corre el programa hasta el instante dado (µs). Si queda dentro de un bucle largo (generar,
  // capturar), la próxima llamada sigue desde el mismo punto.
  S.correr = (hasta) => {
    let n = 0; S.limite = hasta;
    try {
      while (S.t < hasta) {
        if (!S.hilo) S.hilo = S.foreverFn();
        if (!S.hilo.next().done) break;
        S.hilo = null; S.t += 20000; S.bt();
        if (++n > 1e7) throw new Error('no avanza');
      }
    } finally { S.limite = null; }
  };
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
    ok(tx[0] === 'GEN,2,2,64,0,0,0', 'saludo', tx[0]);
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
    S.enviar(0, 'C,0,1,100000,1023,512,0,128\nR,1\n'); S.enviar(2e5, 'P,250,512,100,300\nM,1\n'); S.enviar(6e5, 'M,0\n'); S.enviar(9e5, 'R,0\n'); S.correr(1e6);
    const per = S.periodos.filter(x => x[2] === 250);
    ok(per.length === 3, 'PWM directo: período de 250 µs en los tres pines');
    const w = S.escrituras.filter(x => x[0] > 2e5 && x[0] < 2.6e5);
    ok([512, 100, 300].every((d, i) => w.some(x => x[1] === i && x[2] === d)), 'PWM directo: un ciclo de trabajo por pin');
    ok(S.escrituras.filter(x => x[0] > 3e5 && x[0] < 5.9e5).length === 0, 'PWM directo: lo hace el temporizador, el programa no escribe más');
    ok(S.periodos.some(x => x[0] > 6e5 && x[1] === 0 && x[2] === 64), 'al volver a formas de onda repone la portadora');
    ok(S.digitales.some(x => x[0] > 6e5 && x[0] < 8e5 && x[1] === 1) && S.digitales.some(x => x[0] > 6e5 && x[0] < 8e5 && x[1] === 2), 'al volver, los pines apagados quedan en 0 V');
    ok(Math.abs(frecuencia(S.escrituras, 0, 512, 6.5e5, 8.9e5) - 100) < 0.5, 'y P0 sigue con su seno de 100 Hz');
  }
  {
    const S = crear('usb'); S.guion.length = 0;
    S.enviar(0, 'P,1000,512,0,0\nM,1\nR,1\n'); S.correr(1e5);
    ok(S.escrituras.length > 0 && S.escrituras.every(x => x[1] === 0) && S.digitales.length === 0, 'PWM directo: un pin apagado que nunca se usó no se toca (queda como entrada)');
    S.enviar(S.t, 'P,1000,512,300,0\n'); S.correr(S.t + 1e5); S.escrituras.length = 0; S.enviar(S.t, 'P,1000,512,0,0\n'); S.correr(S.t + 1e5);
    ok(S.escrituras.some(x => x[1] === 1 && x[2] === 0) && !S.escrituras.some(x => x[1] === 2), '… y uno que estaba en uso, al apagarlo queda en 0 V');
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
    ok(tx[0] === 'GEN,2,1,512,0,0,1', 'V1: portadora de 512 µs', tx[0]);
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
  // ---------- Osciloscopio ----------
  // Arma las capturas a partir de las líneas que manda la placa (o,… d,… z,…)
  function capturas(lineas) {
    const out = []; let c = null;
    for (const l of lineas) {
      const p = l.trim().split(',');
      if (p[0] === 'o') { c = { id: +p[1], n: +p[2], mask: +p[3], bytes: +p[4], lapso: +p[5], pasos: +p[6], pre: +p[7], hubo: +p[8], entre: +p[9], hex: '', fin: false }; out.push(c); }
      else if (p[0] === 'd' && c) c.hex += p[1];
      else if (p[0] === 'z') { if (c && c.id === +p[1]) { c.fin = true; c.pines = [0, 1, 2].filter(k => c.mask & (1 << k)); c.v = {}; c.pines.forEach((pin, k) => { const a = []; for (let i = 0; i < c.n; i++) { const o = (k * c.n + i) * c.bytes * 2; a.push(c.bytes === 2 ? parseInt(c.hex.substr(o, 2), 16) + 256 * parseInt(c.hex.substr(o + 2, 2), 16) : parseInt(c.hex.substr(o, 2), 16)); } c.v[pin] = a; }); } else out.push({ id: +p[1], vacia: true }); c = null; }
    }
    return out;
  }
  const seno = (f, fase) => (pin, t) => 512 + 400 * Math.sin(2 * Math.PI * f * t / 1e6 + (fase || 0) + pin);
  const txs = (S) => S.tx.map(x => x[1].trim());
  // 12) Captura sin disparo, dos entradas, 8 bits
  {
    const S = crear('usb', { entrada: seno(50) }); S.guion.length = 0;
    S.enviar(S.t, 'E,6\nO,7,200,1,0,0,1,512,1,0,200\n'); S.correr(S.t + 0.4e6);
    const tx = txs(S), c = capturas(tx)[0];
    ok(tx[0] === 'K' && tx[1] === 'K', 'E y O se confirman con K antes de capturar');
    ok(c && c.fin && c.id === 7 && c.n === 200 && c.mask === 6 && c.bytes === 1 && c.pasos === 199 && c.hubo === 0 && c.hex.length === 800, 'captura sin disparo: encabezado y 2 × 200 muestras', c && JSON.stringify({ id: c.id, n: c.n, mask: c.mask, pasos: c.pasos, hex: c.hex.length }));
    const l1 = S.lecturas.filter(x => x[1] === 1).slice(-200), l2 = S.lecturas.filter(x => x[1] === 2).slice(-200);
    ok(c.v[1].every((b, i) => b === l1[i][2] >> 2) && c.v[2].every((b, i) => b === l2[i][2] >> 2), 'las muestras llegan en orden y son las que leyó la placa (8 bits)');
    const dtReal = (l1[199][0] - l1[0][0]) / 199, dt = c.lapso / c.pasos;
    ok(Math.abs(dt - dtReal) < 0.5, 'el tiempo entre muestras que informa es el real', dt.toFixed(2) + ' µs (real ' + dtReal.toFixed(2) + ')');
    ok(Math.abs(c.entre - 130) <= 20, 'informa cuánto tarda cada lectura (desfase entre canales)', c.entre + ' µs');
    ok(S.escrituras.length === 0 && S.digitales.length === 0, 'no escribe en ningún pin');
    ok(tx.filter(l => /^d,/.test(l)).every(l => l.length <= 98), 'líneas de datos cortas (48 bytes)');
  }
  // 13) Disparo por flanco que sube, 10 bits, con muestras anteriores
  {
    const S = crear('usb', { entrada: seno(50) }); S.guion.length = 0;
    S.enviar(S.t, 'E,2\nO,8,200,2,0,1,1,512,1,100,500\n'); S.correr(S.t + 0.5e6);
    const c = capturas(txs(S))[0], v = c.v[1], l1 = S.lecturas.filter(x => x[1] === 1).slice(-200);
    ok(c.fin && c.hubo === 1 && c.pre === 100 && c.bytes === 2, 'disparó', JSON.stringify({ hubo: c.hubo, pre: c.pre }));
    ok(v[99] < 512 && v[100] >= 512, 'la muestra del disparo es la primera que pasa el nivel subiendo', v[99] + ' → ' + v[100]);
    ok(v.every((x, i) => x === l1[i][2]), '10 bits: los valores llegan enteros');
    ok(Math.abs(c.lapso / c.pasos - (l1[199][0] - l1[100][0]) / 99) < 0.5 && c.pasos === 99, 'tiempo medido desde el disparo', (c.lapso / c.pasos).toFixed(2));
    // flanco que baja, por P2, nivel 300
    S.tx.length = 0; S.enviar(S.t, 'E,6\nO,9,120,1,0,1,2,300,0,30,500\n'); S.correr(S.t + 0.5e6);
    const d = capturas(txs(S))[0], w = d.v[2];
    ok(d.fin && d.hubo === 1 && w[29] * 4 > 300 - 4 && w[30] * 4 <= 300 + 3 && w[25] > w[35], 'flanco que baja por P2, nivel 300', w[29] * 4 + ' → ' + w[30] * 4);
  }
  // 14) Automático sin señal: se cansa de esperar; normal: espera, se cancela y se reemplaza
  {
    let senal = () => 300;
    const S = crear('usb', { entrada: (p, t) => senal(p, t) }); S.guion.length = 0;
    const t0 = S.t; S.enviar(S.t, 'E,2\nO,1,100,1,0,1,1,512,1,50,150\n'); S.correr(S.t + 0.5e6);
    let c = capturas(txs(S))[0];
    const tFin = S.tx.find(x => /^o,/.test(x[1]))[0] - t0;
    ok(c.fin && c.hubo === 2 && tFin > 150000 && tFin < 260000, 'automático sin señal: captura igual al vencer la espera', 'hubo=' + c.hubo + ' a los ' + (tFin / 1000).toFixed(0) + ' ms');
    S.tx.length = 0; S.enviar(S.t, 'O,2,100,1,0,2,1,512,1,50,150\n'); S.correr(S.t + 1.0e6);
    ok(capturas(txs(S)).length === 0 && txs(S).join() === 'K', 'normal sin señal: espera sin mandar nada');
    S.enviar(S.t, 'O,3,100,1,0,2,1,512,1,50,150\n'); S.correr(S.t + 0.3e6);
    ok(capturas(txs(S)).length === 0, 'una orden nueva reemplaza a la que esperaba');
    senal = seno(50); S.correr(S.t + 0.3e6);
    c = capturas(txs(S))[0];
    ok(c && c.fin && c.id === 3 && c.hubo === 1 && c.v[1][49] * 4 < 512 && c.v[1][50] * 4 + 3 >= 512, 'cuando aparece la señal, dispara (captura 3)', c && c.id);
    senal = () => 300; S.tx.length = 0; S.enviar(S.t, 'O,4,100,1,0,2,1,512,1,50,150\n'); S.correr(S.t + 0.3e6); S.enviar(S.t, 'X\n'); S.correr(S.t + 0.2e6); senal = seno(50); S.correr(S.t + 0.3e6);
    ok(capturas(txs(S)).length === 0 && txs(S).join() === 'K,K', 'X cancela la captura que esperaba');
    S.tx.length = 0; S.enviar(S.t, 'E,0\nO,5,100,1,0,0,1,512,1,0,150\n'); S.correr(S.t + 0.2e6);
    ok(txs(S).join() === 'K,K,z,5', 'sin entradas elegidas avisa que no hay nada', txs(S).join());
  }
  // 15) Muestreo con ritmo: 1 ms y 2,5 ms (con atención de órdenes en el medio)
  for (const dt of [1000, 2500]) {
    const S = crear('usb', { entrada: seno(20) }); S.guion.length = 0;
    S.enviar(S.t, `E,2\nO,1,100,2,${dt},1,1,512,1,20,400\n`); S.correr(S.t + 1.5e6);
    const c = capturas(txs(S))[0], l1 = S.lecturas.filter(x => x[1] === 1).slice(-100);
    let peor = 0; for (let i = 1; i < 100; i++) peor = Math.max(peor, Math.abs(l1[i][0] - l1[i - 1][0] - dt));
    ok(c.fin && c.hubo === 1 && Math.abs(c.lapso / c.pasos - dt) < 1 && peor <= 2 * 35 + 5, `muestreo cada ${dt} µs parejo`, (c.lapso / c.pasos).toFixed(2) + ' µs, peor desvío ' + peor + ' µs');
    ok(c.v[1].every((x, i) => x === l1[i][2]) && c.v[1][19] < 512 && c.v[1][20] >= 512, `… y disparo en su lugar`);
  }
  // 16) Generador en P0 mientras se captura P1: la onda sigue y conserva su fase
  {
    const S = crear('usb', { entrada: seno(50), costoTx: 87 }); S.guion.length = 0;
    S.enviar(S.t, 'C,0,2,50000,1023,512,0,128\nE,2\nR,1\n'); S.correr(S.t + 0.3e6);
    const n0 = S.escrituras.length;
    for (let k = 0; k < 4; k++) { S.enviar(S.t, `O,${k},200,1,0,1,1,512,1,100,200\n`); S.correr(S.t + 0.25e6); }
    const cs = capturas(txs(S));
    ok(cs.length === 4 && cs.every(c => c.fin && c.hubo === 1), 'cuatro capturas seguidas con el generador en marcha');
    ok(!S.escrituras.some(x => x[1] === 1) && !S.digitales.some(x => x[1] === 1), 'P1 (entrada) nunca se escribe');
    const sub = S.escrituras.slice(n0).filter(x => x[1] === 0 && x[2] === 1023).map(x => x[0]);
    const errs = sub.map(t => { const k = Math.round((t - sub[0]) / 20000); return Math.abs(t - sub[0] - k * 20000); }).sort((a, b) => a - b);
    ok(sub.length > 20 && errs[Math.floor(errs.length * 0.5)] < 500, 'la cuadrada de P0 sigue a 50 Hz y en fase a través de las capturas', sub.length + ' flancos, desvío mediano ' + errs[Math.floor(errs.length * 0.5)] + ' µs');
    const tK = S.tx.filter(x => x[1] === 'K\n').slice(-1)[0][0], tO = S.tx.filter(x => /^o,3,/.test(x[1]))[0][0];
    const durante = S.escrituras.filter(x => x[1] === 0 && x[0] > tK && x[0] < tO).length, per = cs[3].lapso / cs[3].pasos;
    ok(durante >= 2 && per > 150 && per < 420, 'mientras captura, el generador sigue actualizando P0', durante + ' escrituras durante la captura, muestra cada ' + per.toFixed(0) + ' µs');
    // PWM directo: los pines de entrada no se tocan
    S.escrituras.length = 0; S.periodos.length = 0; S.enviar(S.t, 'E,6\nP,1000,512,512,512\nM,1\n'); S.correr(S.t + 0.2e6);
    ok(S.escrituras.length > 0 && S.escrituras.every(x => x[1] === 0) && S.periodos.every(x => x[1] === 0), 'PWM directo: solo sale por P0, P1 y P2 quedan como entradas');
    S.enviar(S.t, 'O,9,100,1,0,0,1,512,1,0,200\n'); S.correr(S.t + 0.3e6);
    ok(capturas(txs(S)).some(c => c.id === 9 && c.fin && c.mask === 6), 'y captura con el PWM andando');
    S.escrituras.length = 0; S.enviar(S.t, 'E,0\n'); S.correr(S.t + 0.2e6);
    ok([0, 1, 2].every(p => S.escrituras.some(x => x[1] === p && x[2] === 512)), 'al liberar las entradas, los tres pines vuelven a ser salidas PWM');
  }
  // 17) Registro continuo (señales lentas)
  {
    const S = crear('usb', { entrada: seno(2), costoTx: 87 }); S.guion.length = 0;
    const t0 = S.t; S.enviar(S.t, 'E,6\nS,5000\n'); S.correr(S.t + 3.02e6);
    const ms = S.tx.filter(x => /^:/.test(x[1])), us = txs(S).filter(l => /^U,/.test(l)).map(l => l.split(',').map(Number));
    ok(Math.abs(ms.length - 600) <= 4 && ms.every(x => /^:[0-9a-f]{8}\n$/.test(x[1])), 'registro cada 5 ms: una línea por muestra, dos entradas', ms.length + ' muestras en 3,02 s');
    const l1 = S.lecturas.filter(x => x[1] === 1).slice(-ms.length);
    ok(ms.every((x, i) => parseInt(x[1].substr(1, 4), 16) === l1[i][2]), 'valores de 10 bits correctos');
    let peor = 0; for (let i = 1; i < l1.length; i++) peor = Math.max(peor, Math.abs(l1[i][0] - l1[i - 1][0] - 5000));
    ok(peor < 2500, 'ritmo parejo', 'peor desvío ' + peor + ' µs');
    const a = us[0], b = us[us.length - 1];
    ok(us.length >= 2 && Math.abs((b[2] - a[2]) / (b[1] - a[1]) - 5) < 0.06, 'informa cuántas muestras tomó y en cuánto tiempo', us.map(u => u.slice(1).join('/')).join(' '));
    S.tx.length = 0; S.enviar(S.t, 'S,0\n'); S.correr(S.t + 0.3e6);
    ok(S.tx.filter(x => /^:/.test(x[1])).length <= 1 && txs(S).includes('K'), 'S,0 detiene el registro');
    // registro con el generador en marcha
    S.tx.length = 0; S.enviar(S.t, 'E,2\nC,0,1,5000,1023,512,0,128\nR,1\nS,10000\n'); S.correr(S.t + 1.0e6);
    const m2 = S.tx.filter(x => /^:[0-9a-f]{4}\n$/.test(x[1]));
    ok(Math.abs(m2.length - 98) <= 4 && S.escrituras.filter(x => x[1] === 0).length > 200, 'registro y generador a la vez', m2.length + ' muestras, ' + S.escrituras.filter(x => x[1] === 0).length + ' escrituras en P0');
  }
  // 18) La variante Bluetooth no lleva el osciloscopio; límites de la V1
  {
    const S = crear('bt', { entrada: seno(50) });
    S.btRx.push('?'); S.btRx.push('E,2'); S.btRx.push('O,6,64,1,0,1,1,512,1,32,300'); S.btRx.push('S,5000'); S.correr(S.t + 0.6e6);
    const r = S.btTx.map(x => x[1].trim());
    ok(r[0] === 'GEN,2,2,64,0,0,0' && r[1] === 'E' && r[2] === 'E' && r[3] === 'E' && r.length === 4 && S.lecturas.length === 0, 'variante Bluetooth: avisa que no tiene osciloscopio y rechaza sus órdenes', r.join(' '));
    ok(!/capturar|registrar|seguido/.test(variante('bt')) && !/SIN-BT/.test(variante('bt')) && !/SIN-BT/.test(variante('usb')) && /function capturar/.test(variante('usb')), 'las variantes se arman bien (el osciloscopio solo en la USB)');
    const V = crear('usb', { v1: true, entrada: seno(50) }); V.guion.length = 0;
    V.enviar(V.t, 'E,1\nO,1,900,1,0,0,0,512,1,0,200\n'); V.correr(V.t + 0.5e6);
    const d = capturas(txs(V))[0];
    ok(d.fin && d.n === 256 && d.mask === 1, 'V1: no más de 256 muestras por captura', 'n=' + d.n);
  }
  console.log(fails ? `\n${fails} FALLARON` : '\nTodo bien');
  process.exit(fails ? 1 : 0);
}
