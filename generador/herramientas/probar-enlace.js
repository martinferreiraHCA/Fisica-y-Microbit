// Prueba de punta a punta sin navegador: el módulo de la página (microbit.js) hablando con el
// programa de la micro:bit simulado, por USB y por Bluetooth.
// Uso: node probar-enlace.js
const path = require('path'), { pathToFileURL } = require('url');
const { crear } = require('./simulador.js');
const { FGCore: C } = require('../dsp.js');
let fails = 0;
const ok = (c, m, x) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m + (x !== undefined ? '  → ' + x : '')); };
const tick = () => new Promise(r => setImmediate(r));

(async () => {
  const M = await import(pathToFileURL(path.join(__dirname, '..', 'microbit.js')).href);
  function enlazar(S, tipo) {
    const escrito = [];
    const t = { tipo, lote: tipo === 'usb' ? 110 : 0, nombre: tipo, onDatos: null, onCierre: null, escrito, cerrar: async () => {} };
    let nTx = 0, nBt = 0, vivo = true, parcial = '', quieto = 0;
    t.escribir = async (s) => {
      escrito.push(s); quieto = 0;
      if (tipo === 'usb') S.enviar(S.t, s);
      else { parcial += s; let i; while ((i = parcial.indexOf('\n')) >= 0) { S.btRx.push(parcial.slice(0, i)); parcial = parcial.slice(i + 1); } }
    };
    (async () => { // la «placa» corre en paralelo y devuelve lo que escribe
      while (vivo) {
        // con la página callada un rato, la placa corre 2,6 s seguidos (sin cortar su bucle)
        S.correr(S.t + (++quieto === 40 ? 2.6e6 : 25000));
        while (nTx < S.tx.length) { const x = S.tx[nTx++][1]; if (tipo === 'usb' && t.onDatos) t.onDatos(x); }
        while (nBt < S.btTx.length) { const x = S.btTx[nBt++][1]; if (tipo === 'ble' && t.onDatos) for (let i = 0; i < x.length; i += 20) t.onDatos(x.slice(i, i + 20)); }
        await tick();
      }
    })();
    t.parar = () => { vivo = false; };
    return t;
  }
  const espera = async (cond, ms) => { const t0 = Date.now(); while (!cond() && Date.now() - t0 < (ms || 4000)) await new Promise(r => setTimeout(r, 5)); return cond(); };
  const mbDef = () => ({ modo: 'ondas', vcc: 3.3, portadora: 0, ch: [0, 1, 2].map(i => ({ on: i === 0, wave: 'sine', freq: 100, vpp: 3.3, voff: 1.65, phase: 0, duty: 0.5, sym: 0.5, sweep: { on: false, f1: 10, f2: 100, time: 5, log: true, mode: 'saw' } })), pwm: { freq: 1000, duty: [50, 25, 10], on: [true, true, false] } });

  for (const tipo of ['usb', 'ble']) {
    console.log('— por ' + tipo.toUpperCase());
    const S = crear(tipo === 'ble' ? 'bt' : 'usb'), t = enlazar(S, tipo);
    const vel = [];
    const placa = new M.Placa({ velocidad: v => vel.push(v) });
    const info = await placa.conectar(t);
    ok(info.placa === 2 && info.portadora === 64 && info.version === M.VERSION_PROGRAMA && info.marcha === false, 'saludo', JSON.stringify(info));

    const mb = mbDef();
    mb.ch[1] = Object.assign(mb.ch[1], { on: true, wave: 'square', freq: 0.5, vpp: 1.65, voff: 0.825, duty: 0.3, phase: 90 });
    mb.ch[2] = Object.assign(mb.ch[2], { on: true, wave: 'sawup', freq: 1234.567 });
    await placa.aplicar(M.ordenesConfig(mb, [null, null, null], true, info.placa));
    const L = (e) => S.leer(e);
    ok(L('marcha') === true && L('modo') === 0 && L('portadora') === 64, 'configuración completa: en marcha, formas de onda');
    ok(L('forma[0]') === 1 && L('frec[0]') === 100000 && L('amp[0]') === 1023 && L('nivel[0]') === 512, 'P0: seno 100 Hz, 3,3 Vpp centrado');
    ok(L('forma[1]') === 2 && L('frec[1]') === 500 && L('amp[1]') === 512 && L('nivel[1]') === 256 && L('fase[1]') === 64 && L('ancho[1]') === 77, 'P1: cuadrada 0,5 Hz, 1,65 Vpp, 30 %, 90°', [L('amp[1]'), L('nivel[1]'), L('fase[1]'), L('ancho[1]')].join(','));
    ok(L('forma[2]') === 3 && L('ancho[2]') === 256 && L('frec[2]') === 1234567, 'P2: rampa ↑ 1234,567 Hz');
    const nAntes = t.escrito.join('').split('\n').length;

    // Girar la perilla de frecuencia: muchas llamadas seguidas, solo importa la última
    for (let f = 101; f <= 140; f++) { mb.ch[0].freq = f; placa.aplicar(M.ordenesConfig(mb, [null, null, null], true, info.placa)); }
    await placa.aplicar(M.ordenesConfig(mb, [null, null, null], true, info.placa));
    const nuevas = t.escrito.join('').split('\n').slice(nAntes - 1).filter(Boolean);
    ok(L('frec[0]') === 140000, 'tras girar la perilla queda la última frecuencia', L('frec[0]'));
    ok(nuevas.every(l => /^F,0,\d+$/.test(l)) && nuevas.length <= 3, 'solo viajan órdenes F (la onda no se rearma) y se saltean las intermedias', nuevas.length + ' órdenes');

    // Onda arbitraria
    const tb = C.tableFromFn(x => Math.sin(2 * Math.PI * x) + 0.5 * Math.sin(6 * Math.PI * x));
    mb.ch[0].wave = 'arb';
    await placa.aplicar(M.ordenesConfig(mb, [tb, null, null], true, info.placa));
    let e = 0; for (let k = 0; k < 64; k++) e = Math.max(e, Math.abs(L(`arbi[0][${k}]`) - Math.round((tb[k * 32] + 1) * 127.5)));
    ok(L('forma[0]') === 6 && e === 0, 'onda arbitraria: 64 puntos exactos');

    // Barrido y PWM directo
    mb.ch[0].wave = 'sine'; mb.ch[0].sweep = { on: true, f1: 10, f2: 1000, time: 4, log: false, mode: 'updown' };
    await placa.aplicar(M.ordenesConfig(mb, [tb, null, null], true, info.placa));
    ok(L('barre[0]') === 2 && L('bF1[0]') === 10000 && L('bF2[0]') === 1000000 && L('bMs[0]') === 4000 && L('bLog[0]') === 0, 'barrido lineal ida y vuelta');
    mb.modo = 'pwm';
    await placa.aplicar(M.ordenesConfig(mb, [tb, null, null], true, info.placa));
    ok(L('modo') === 1 && L('pwmPeriodo') === 1000 && L('pwmAncho[0]') === 512 && L('pwmAncho[1]') === 256 && L('pwmAncho[2]') === 0, 'PWM directo: 1 kHz, 50 % / 25 % / apagado', [L('pwmAncho[0]'), L('pwmAncho[1]'), L('pwmAncho[2]')].join(','));
    await placa.aplicar(M.ordenesConfig(mb, [tb, null, null], false, info.placa));
    ok(L('marcha') === false, 'detener');
    await placa.fases();
    mb.modo = 'ondas'; mb.ch[0].sweep.on = false;
    await placa.aplicar(M.ordenesConfig(mb, [tb, null, null], true, info.placa));
    // Órdenes al mismo tiempo desde dos lados (configuración + sincronizar): no se mezclan
    for (let i = 0; i < 3; i++) Object.assign(mb.ch[i], { on: true, wave: 'triangle', freq: 50 + i, phase: 120 * i, vpp: 3.3, voff: 1.65, sym: 0.25 });
    const p1 = placa.aplicar(M.ordenesConfig(mb, [tb, null, null], true, info.placa));
    const p2 = placa._orden('Y'), p3 = placa.fases(), p4 = placa._orden('Y');
    await Promise.all([p1, p2, p3, p4]);
    const resp = (tipo === 'usb' ? S.tx : S.btTx).map(x => x[1]).join('');
    ok(L('fase[1]') === 85 && L('fase[2]') === 171 && L('frec[2]') === 52000 && L('ancho[0]') === 64 && !resp.split('\n').some(l => l.trim() === 'E'), 'órdenes simultáneas (configuración + sincronizar): llegan enteras y la placa no rechaza ninguna', [L('fase[1]'), L('fase[2]'), L('frec[2]')].join(','));
    ok(await espera(() => vel.length > 0), 'llega la velocidad medida', vel.join(','));
    t.parar(); await placa.desconectar();
    ok(!placa.conectada, 'desconectar');
  }
  // Placa con otro programa (no contesta)
  {
    const t = { tipo: 'usb', lote: 110, escribir: async () => {}, cerrar: async () => { t.cerrado = true; } };
    const placa = new M.Placa({});
    let err = null; try { await placa.conectar(t); } catch (e) { err = e; }
    ok(err && err.code === 'SIN_PROGRAMA' && t.cerrado, 'si la placa no tiene el programa: error claro y se cierra el puerto');
  }
  // Funciones del protocolo
  ok(Math.abs(M.frecReal(0.1) - 0.1) < 1e-5 && Math.abs(M.frecReal(1000) - 1000) < 0.002 && M.frecReal(1e9) <= 2000.01, 'frecuencia real que entrega el programa', [M.frecReal(0.1), M.frecReal(1000), M.frecReal(1e9)].map(v => v.toFixed(6)).join(' '));
  ok(M.periodoPwm(440).us === 2273 && Math.abs(M.periodoPwm(440).real - 439.947) < 0.001, 'PWM: 440 Hz → 2273 µs → 439,947 Hz');
  const src = require('fs').readFileSync(path.join(__dirname, '..', 'programa-microbit.ts'), 'utf8');
  const a = M.variantePrograma(src, { bt: false }), b = M.variantePrograma(src, { bt: true, inicio: ['C,0,1,1000,1023,512,0,128', 'R,1'] });
  ok(!/bluetooth\./.test(a) && !/\/\/BT|\/\/INICIO/.test(a) && /bluetooth\.startUartService\(\)/.test(b) && /orden\("R,1", false\)\nbasic\.forever/.test(b) && a.length < 60000 && b.length < 60000, 'variantes del programa (USB / Bluetooth / autónomo) y menos de 60 000 caracteres', a.length + ' / ' + b.length);
  console.log(fails ? `\n${fails} FALLARON` : '\nTodo bien');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ERROR', e); process.exit(1); });
