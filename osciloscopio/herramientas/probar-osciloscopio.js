// El osciloscopio en el navegador (Chromium sin ventana):
//   · con la micro:bit simulada: Web Serial de mentira que lleva las órdenes al programa de la
//     placa corriendo en el simulador (el mismo .ts que se graba), con señales en P0, P1 y P2;
//   · con la fuente de demostración (circuito RC simulado);
//   · con la entrada de audio de mentira de Chromium.
// Uso: node probar-osciloscopio.js
const { chromium } = require('playwright');
const fs = require('fs');
const { serve, ORIGIN, SALIDA } = require('../../generador/herramientas/servir.js');
const { crear } = require('../../generador/herramientas/simulador.js');
const OUT = SALIDA + '/';
let fails = 0;
const ok = (c, m, x) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m + (x !== undefined ? '  → ' + x : '')); };
const espera = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 6000)) { try { if (await cond()) return true; } catch (_) {} await new Promise(r => setTimeout(r, 40)); } return false; };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;

// Señales conectadas a la placa simulada (cuentas de 0 a 1023 en función del tiempo en µs)
const V = (v) => v / 3.3 * 1023;
const SENAL = (pin, t) => {
  const s = t / 1e6;
  if (pin === 0) return V(1.65 + Math.sin(2 * Math.PI * 50 * s));              // seno de 50 Hz, 2 V pico a pico
  if (pin === 1) return V(((s * 120) % 1) < 0.5 ? 2.5 : 0.5);                   // cuadrada de 120 Hz entre 0,5 y 2,5 V
  return V(1.0 + 0.5 * Math.sin(2 * Math.PI * 0.5 * s));                        // P2: lenta, 0,5 Hz
};

// Página con un puerto serie de mentira unido al simulador S (o a nada, si S es null)
async function montar(browser, S, opc) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true }, opc || {}));
  await serve(ctx);
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  const escrito = [];
  let quieto = 0;
  await page.exposeFunction('__mbTx', (s) => { quieto = 0; escrito.push(s); if (S) S.enviar(S.t, s); });
  await page.addInitScript(() => {
    const enc = new TextEncoder(), dec = new TextDecoder();
    const nuevo = () => { let ctl = null; const p = { open: async () => {}, close: async () => {}, readable: new ReadableStream({ start(c) { ctl = c; } }), writable: new WritableStream({ write(chunk) { return window.__mbTx(dec.decode(chunk)); } }) }; window.__mbRx = (s) => { try { ctl.enqueue(enc.encode(s)); } catch (_) {} }; return p; };
    Object.defineProperty(navigator, 'serial', { value: { requestPort: async () => nuevo() }, configurable: true });
  });
  let nTx = 0, vivo = true;
  const bucle = (async () => {
    while (vivo) {
      if (S) {
        S.correr(S.t + (++quieto === 60 ? 2.6e6 : 25000));
        let sal = '';
        while (nTx < S.tx.length) sal += S.tx[nTx++][1];
        if (sal) { try { await page.evaluate((s) => window.__mbRx && window.__mbRx(s), sal); } catch (_) {} }
      }
      await new Promise(r => setTimeout(r, 4));
    }
  })();
  return { ctx, page, errs, escrito, cerrar: async () => { vivo = false; await bucle; await ctx.close(); }, ordenes: () => escrito.join('').split('\n').filter(Boolean) };
}
const O = (page, f) => page.evaluate(f);
const txt = (page, s) => page.locator(s).first().innerText();
const tramas = (page) => O(page, () => __osc.tramas());
const nuevas = async (page, n, ms) => { const a = await tramas(page); return espera(async () => (await tramas(page)) >= a + (n || 2), ms || 8000); };
const estado = (page) => O(page, () => __osc.modelo().estado.texto);
const girar = async (page, k, pasos) => { const b = page.locator('.perilla[data-k="' + k + '"] [data-p="' + (pasos > 0 ? 1 : -1) + '"]'); for (let i = 0; i < Math.abs(pasos); i++) await b.click(); };

async function conPlaca(browser) {
  console.log('\n— micro:bit V2 simulada por USB');
  const S = crear('usb', { entrada: SENAL, costoTx: 87 });
  const L = (e) => S.leer(e);
  const m = await montar(browser, S), page = m.page;
  await page.goto(ORIGIN + '/osciloscopio/', { waitUntil: 'load' });
  ok(await espera(async () => (await estado(page)) === 'SIN CONEXIÓN'), 'abre sin conexión', await estado(page));
  ok(await page.locator('#b-con').isVisible() && (await page.locator('#panel .sec').nth(0).innerText()).includes('CONEXIÓN'), 'sin placa, la conexión es lo primero del panel');
  await page.click('#b-con');
  ok(await espera(async () => /micro:bit V2 conectada/.test(await txt(page, '#estado'))), 'conecta y reconoce la placa', await txt(page, '#estado'));
  ok(await espera(async () => (await tramas(page)) >= 3, 10000), 'empiezan a llegar capturas solas');
  ok(L('entra[0]') === true && L('entra[1]') === false && L('entra[2]') === false, 'la placa deja P0 como entrada y no toca los otros pines');
  ok((await page.locator('#panel .sec').last().innerText()).includes('CONEXIÓN'), 'ya conectada, la conexión pasa al final del panel');

  // Lo que se ve
  let r = await O(page, () => { const t = __osc.ultima(), m = __osc.med()[0], d = t.canales[0]; return { n: t.n, dt: t.dt, pre: t.pre, hubo: t.hubo, bits: t.bits, frec: m.frec, pp: m.pp, media: m.media, a: d[t.pre - 1], b: d[t.pre], vent: t.n * t.dt }; });
  ok(cerca(r.frec, 50, 0.6) && cerca(r.pp, 2, 0.06) && cerca(r.media, 1.65, 0.05), 'mide el seno de P0: 50 Hz, 2 V pico a pico, 1,65 V de media', r.frec.toFixed(2) + ' Hz · ' + r.pp.toFixed(3) + ' V · ' + r.media.toFixed(3) + ' V');
  ok(r.hubo === 1 && r.a < 1.66 && r.b >= 1.64 && r.b > r.a, 'la captura está disparada: en el instante del disparo la señal cruza 1,65 V subiendo', r.a.toFixed(3) + ' → ' + r.b.toFixed(3) + ' V');
  ok(r.vent >= 0.05 && r.bits === 8, 'la captura cubre la pantalla entera (50 ms); con tantas muestras viaja en 8 bits para refrescar rápido', r.n + ' muestras cada ' + (r.dt * 1e6).toFixed(0) + ' µs');
  ok(await espera(async () => (await estado(page)) === 'DISPARADO'), 'la pantalla dice DISPARADO');
  ok(await espera(async () => /50/.test(await txt(page, '#medidas')) && /Hz/.test(await txt(page, '#medidas')) && /S\/s/.test(await txt(page, '#lect')), 3000), 'la tabla de medidas y el muestreo están en el pie', (await txt(page, '#medidas')).replace(/\s+/g, ' ').slice(0, 140));
  ok(await espera(async () => /muestras\/s/.test(await txt(page, '#mb-estado'))), 'el panel muestra la velocidad real de muestreo', await txt(page, '#mb-estado'));
  await page.screenshot({ path: OUT + 'osc-placa-1.png' });

  // Base de tiempo
  await girar(page, 'sdiv', -2);
  ok(await O(page, () => __osc.E().por.mb.h.sdiv) === 0.02 && /200 ms en pantalla/.test(await txt(page, '#h-nota')), 'la perilla de tiempo pasa de 5 a 20 ms/div', await txt(page, '#h-nota'));
  ok(await espera(async () => { const t = await O(page, () => ({ dt: __osc.ultima().dt, v: __osc.ultima().n * __osc.ultima().dt, f: __osc.med()[0] && __osc.med()[0].frec })); return t.v >= 0.2 && cerca(t.f, 50, 0.6); }, 10000), 'a 20 ms/div la placa muestrea más espaciado y la captura cubre 200 ms', await O(page, () => (__osc.ultima().dt * 1e6).toFixed(0) + ' µs entre muestras · ' + __osc.ultima().n + ' muestras'));
  ok(L('oDt') > 300, 'la placa recibió el ritmo pedido', L('oDt') + ' µs');
  await girar(page, 'sdiv', 2);

  // Segundo canal
  await page.click('[data-a="canal:1"]');
  ok(await espera(() => L('entra[1]') === true), 'encender el canal 2 pide P1 como entrada');
  ok(await espera(async () => { const f = await O(page, () => __osc.med()[1] && __osc.med()[1].frec); return f && cerca(f, 120, 2); }, 10000), 'mide la cuadrada de P1: 120 Hz', await O(page, () => __osc.med()[1] && (__osc.med()[1].frec.toFixed(2) + ' Hz · ' + __osc.med()[1].pp.toFixed(3) + ' V')));
  r = await O(page, () => __osc.med()[1]);
  ok(cerca(r.pp, 2, 0.05) && cerca(r.max, 2.5, 0.03) && cerca(r.ciclo, 50, 6), 'pico a pico de 2 V entre 0,5 y 2,5 V, ciclo cerca del 50 %', r.pp.toFixed(3) + ' V · ' + r.ciclo.toFixed(1) + ' %');
  // Disparo por el canal 2, flanco de bajada
  await page.click('[data-s="a.trig.canal"][data-v="1"]');
  await page.click('[data-s="a.trig.sube"][data-v="false"]');
  await page.click('[data-a="nivel50"]');
  ok(cerca(await O(page, () => __osc.E().por.mb.trig.nivel), 1.5, 0.05), '«Nivel al 50 %» pone el disparo en la mitad de la señal', await O(page, () => __osc.E().por.mb.trig.nivel));
  ok(await espera(() => L('oPin') === 1 && L('oSube') === false, 8000) || L('oSube') === 0, 'la placa dispara con P1 bajando', L('oPin') + ' · ' + L('oSube'));
  await nuevas(page, 3);
  r = await O(page, () => { const t = __osc.ultima(), d = t.canales[1]; return { hubo: t.hubo, a: d[t.pre - 1], b: d[t.pre] }; });
  ok(r.hubo === 1 && r.a > 1.5 && r.b <= 1.5, 'en el disparo P1 pasa de arriba a abajo', r.a.toFixed(2) + ' → ' + r.b.toFixed(2) + ' V');
  await page.screenshot({ path: OUT + 'osc-placa-2.png' });

  // Vistas
  await page.click('[data-s="vista.modo"][data-v=\'"xy"\']');
  ok(await espera(async () => !!(await O(page, () => __osc.modelo().xy && __osc.modelo().xy.x.canal === 0 && __osc.modelo().xy.y.canal === 1))), 'vista X-Y con los dos canales');
  await page.click('[data-s="vista.modo"][data-v=\'"fft"\']');
  ok(await espera(async () => { const p = await O(page, () => __osc.modelo().fft && __osc.modelo().fft.trazas.length === 2); return p; }), 'espectro de los dos canales');
  await page.click('[data-a="canal:1"]');                  // apaga el canal 2: queda el seno solo
  ok(await O(page, () => __osc.E().sel) === 0 && /canal 1/i.test(await txt(page, '#panel .sec-t >> nth=0')), 'al apagar el canal elegido, los mandos pasan al que queda encendido');
  await page.click('[data-s="a.trig.canal"][data-v="0"]'); await page.click('[data-s="a.trig.sube"][data-v="true"]');
  await girar(page, 'sdiv', -2);                           // más ciclos: mejor resolución en frecuencia
  ok(await espera(async () => { const p = await O(page, () => __osc.modelo().fft && __osc.modelo().fft.pico); return p && cerca(p.f, 50, 1.5) && cerca(p.a, 1, 0.12); }, 12000), 'el pico del espectro del seno: 50 Hz y 1 V de amplitud', await O(page, () => { const p = __osc.modelo().fft && __osc.modelo().fft.pico; return p ? p.f.toFixed(2) + ' Hz · ' + p.a.toFixed(3) + ' V' : 'sin pico'; }));
  await page.screenshot({ path: OUT + 'osc-placa-fft.png' });
  await page.click('[data-s="vista.modo"][data-v=\'"yt"\']');
  await girar(page, 'sdiv', 2);
  ok(L('entra[1]') === false || await espera(() => L('entra[1]') === false), 'al apagar el canal 2, P1 se libera');

  // Mandos verticales
  await girar(page, 'vdiv', 1);
  ok(await O(page, () => __osc.E().por.mb.ch[0].vdiv) === 0.2, 'la perilla Volts/div hacia la derecha agranda (500 → 200 mV/div)');
  await girar(page, 'vdiv', -1);
  const per = page.locator('.perilla[data-k="vpos"]');
  await per.focus(); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp');
  ok(cerca(await O(page, () => __osc.E().por.mb.ch[0].pos), -2.6, 1e-9), 'las flechas del teclado mueven la perilla que tiene el foco', await O(page, () => __osc.E().por.mb.ch[0].pos));
  ok(await page.evaluate(() => document.activeElement && document.activeElement.dataset.k) === 'vpos', 'la perilla no pierde el foco al girarla');
  await page.click('[data-a="vpos0"]'); await girar(page, 'vpos', -15);
  await page.locator('.perilla[data-k="vdiv"] .rueda').hover(); await page.mouse.wheel(0, -100);
  ok(await O(page, () => __osc.E().por.mb.ch[0].vdiv) === 0.2, 'la rueda del mouse también la gira');
  await page.mouse.wheel(0, 100);
  await girar(page, 'vdiv', 3);
  ok(await espera(async () => (await O(page, () => __osc.ultima().bits)) === 10 && L('oBytes') === 2, 8000), 'con la escala agrandada (50 mV/div) pide los 10 bits de la placa');
  await girar(page, 'vdiv', -3);
  await page.click('[data-s="c.acop"][data-v=\'"ac"\']');
  await nuevas(page, 2);
  r = await O(page, () => __osc.med()[0]);
  ok(cerca(r.media, 0, 0.03) && cerca(r.pp, 2, 0.06), 'acople CA: le saca el valor medio', r.media.toFixed(3) + ' V de media');
  ok(await O(page, () => { const t = __osc.ultima(); return t.hubo; }) === 1, 'y el disparo sigue enganchado (el nivel se compensa)');
  await page.click('[data-s="c.acop"][data-v=\'"dc"\']');
  await page.click('[data-s="c.sonda"][data-v="10"]');
  await O(page, () => { __osc.E().por.mb.trig.nivel = 16.5; });
  await nuevas(page, 2);
  r = await O(page, () => __osc.med()[0]);
  ok(cerca(r.pp, 20, 0.6), 'sonda ×10: las lecturas se multiplican por diez', r.pp.toFixed(2) + ' V');
  await page.click('[data-s="c.sonda"][data-v="1"]');
  await O(page, () => { __osc.E().por.mb.trig.nivel = 1.65; });

  // Arrastrar el nivel de disparo en la pantalla
  let pt = await O(page, () => { const v = __osc.vista, m = __osc.modelo(), r = document.querySelector('#pantalla').getBoundingClientRect(); return { x: r.left + v.a.x + v.a.w - 5, y: r.top + v.pxY(m.disparo.y), y2: r.top + v.pxY(m.disparo.y + 1) }; });
  await page.mouse.move(pt.x, pt.y); await page.mouse.down(); await page.mouse.move(pt.x, pt.y2, { steps: 4 }); await page.mouse.up();
  ok(cerca(await O(page, () => __osc.E().por.mb.trig.nivel), 2.15, 0.03), 'arrastrar la marca T una división sube el nivel 0,5 V', await O(page, () => __osc.E().por.mb.trig.nivel));
  await nuevas(page, 3);
  r = await O(page, () => { const t = __osc.ultima(), d = t.canales[0]; return { hubo: t.hubo, a: d[t.pre - 1], b: d[t.pre] }; });
  ok(r.hubo === 1 && r.a < 2.16 && r.b >= 2.13, 'la placa dispara en el nivel nuevo', r.a.toFixed(3) + ' → ' + r.b.toFixed(3));

  // Modo normal sin disparo, y ÚNICO
  await page.click('[data-s="a.trig.modo"][data-v=\'"normal"\']');
  await O(page, () => { __osc.E().por.mb.trig.nivel = 3.2; });
  ok(await espera(async () => (await estado(page)) === 'ESPERANDO', 8000), 'modo normal con un nivel que la señal no alcanza: ESPERANDO', await estado(page));
  const quietas = await tramas(page); await page.waitForTimeout(700);
  ok((await tramas(page)) === quietas && L('oModo') === 2, 'mientras espera no dibuja nada nuevo');
  await O(page, () => { __osc.E().por.mb.trig.nivel = 1.65; });
  ok(await nuevas(page, 2), 'al bajar el nivel vuelve a disparar');
  await page.click('[data-s="a.trig.modo"][data-v=\'"auto"\']');
  await O(page, () => { __osc.E().por.mb.trig.nivel = 3.2; });
  ok(await espera(async () => (await estado(page)) === 'AUTO' && (await O(page, () => __osc.ultima().hubo)) === 2, 8000), 'modo automático: sin disparo igual dibuja y lo avisa (AUTO)', await estado(page));
  await O(page, () => { __osc.E().por.mb.trig.nivel = 1.65; });
  await page.click('[data-a="unico"]');
  ok(await espera(async () => !(await O(page, () => __osc.corriendo())), 8000) && /única/.test(await txt(page, '#estado')), 'ÚNICO: toma una captura disparada y se detiene', await txt(page, '#estado'));
  ok((await estado(page)) === 'DETENIDO' && (await O(page, () => __osc.ultima().hubo)) === 1 && /Correr/i.test(await txt(page, '#b-marcha')), 'queda DETENIDO con la captura en pantalla');
  ok(await O(page, () => __osc.ultima().bits) === 10, 'la captura única se pide con toda la resolución (10 bits)');
  const nO = m.ordenes().filter(x => x[0] === 'O').length; await page.waitForTimeout(500);
  ok(m.ordenes().filter(x => x[0] === 'O').length === nO, 'detenido, no le pide nada más a la placa');
  await page.keyboard.press('Space');
  ok(await espera(async () => await O(page, () => __osc.corriendo())) && await nuevas(page, 2), 'la barra espaciadora vuelve a correr');

  // AUTO
  await girar(page, 'sdiv', -3); await girar(page, 'vdiv', -2); await O(page, () => { __osc.E().por.mb.trig.nivel = 0.2; });
  await page.click('[data-a="auto"]');
  ok(await espera(async () => /Escalas ajustadas/.test(await txt(page, '#estado')), 15000), 'AUTO encuentra la señal', await txt(page, '#estado'));
  r = await O(page, () => { const a = __osc.E().por.mb; return { sdiv: a.h.sdiv, vdiv: a.ch[0].vdiv, nivel: a.trig.nivel, pos: a.ch[0].pos }; });
  ok(r.sdiv === 0.005 && r.vdiv === 0.5 && cerca(r.nivel, 1.65, 0.05), 'elige 5 ms/div, 500 mV/div y el nivel al medio', JSON.stringify(r));

  // Rodillo
  await girar(page, 'sdiv', -5);
  ok(await O(page, () => __osc.E().por.mb.h.sdiv) === 0.2 && /rodillo/.test(await txt(page, '#panel')), 'a 200 ms/div pasa a modo rodillo');
  ok(await espera(() => L('sDt') > 0, 8000), 'la placa pasa a registro continuo', L('sDt') + ' µs');
  ok(await espera(async () => (await estado(page)) === 'RODILLO' && await O(page, () => __osc.ultima() && __osc.ultima().rodillo && __osc.ultima().n > 100), 12000), 'la pantalla muestra el registro pasando', await O(page, () => __osc.ultima().n + ' muestras cada ' + (__osc.ultima().dt * 1000).toFixed(2) + ' ms'));
  await page.click('[data-a="canal:2"]'); await page.click('[data-a="canal:0"]'); await page.click('[data-a="canal:0"]');   // solo P2 (la señal lenta)
  await girar(page, 'sdiv', -1);
  ok(await espera(async () => { const x = await O(page, () => { const t = __osc.ultima(), m = __osc.med()[2]; return t && t.rodillo && m && { n: t.n, dt: t.dt, pp: m.pp, frec: m.frec }; }); return x && x.n * x.dt > 3.5 && cerca(x.pp, 1, 0.05) && cerca(x.frec, 0.5, 0.03); }, 30000), 'rodillo a 500 ms/div: la señal lenta de P2 mide 0,5 Hz y 1 V pico a pico', await O(page, () => { const m = __osc.med()[2]; return m ? m.frec.toFixed(3) + ' Hz · ' + m.pp.toFixed(3) + ' V' : '—'; }));
  ok(cerca(await O(page, () => __osc.ultima().dt), 0.01, 0.0005), 'el ritmo del registro es el que mide la placa (10 ms)', await O(page, () => (__osc.ultima().dt * 1000).toFixed(3) + ' ms'));
  await page.screenshot({ path: OUT + 'osc-placa-rodillo.png' });
  await page.click('[data-a="unico"]');
  ok(/rodillo/.test(await txt(page, '#estado')), 'ÚNICO no corresponde en rodillo y lo dice', await txt(page, '#estado'));
  await page.click('[data-a="canal:0"]'); await page.click('[data-a="canal:2"]'); await page.click('[data-a="canal:2"]');   // de nuevo solo P0
  await girar(page, 'sdiv', 6);
  ok(await espera(() => L('sDt') === 0, 8000) && await nuevas(page, 2), 'al volver a 5 ms/div corta el registro y vuelven las capturas');

  // Generador incorporado
  await page.locator('[data-c="gen.on"]').check();
  ok(await espera(() => L('modo') === 1 && L('marcha') === true && L('pwmPeriodo') === 20000 && L('pwmAncho[2]') === 512 && L('pwmAncho[0]') === 0, 8000), 'generador incorporado: PWM de 50 Hz al 50 % por P2', L('pwmPeriodo') + ' µs · ' + L('pwmAncho[2]'));
  ok(await page.locator('[data-a="canal:2"]').isDisabled() && /GEN/.test(await txt(page, '[data-a="canal:2"]')), 'con el generador encendido, el canal 3 queda como salida');
  ok(S.periodos.some(x => x[1] === 2) && !S.escrituras.some(x => x[1] === 0 && x[0] > S.t - 1e6), 'el PWM sale solo por P2: P0 sigue siendo entrada');
  const fq = page.locator('[data-n="gen.freq"]'); await fq.fill('200'); await fq.press('Enter');
  ok(await espera(() => L('pwmPeriodo') === 5000, 8000), 'cambiar la frecuencia a 200 Hz llega a la placa');
  ok(await nuevas(page, 2), 'y las capturas siguen llegando');
  await page.click('[data-s="gen.modo"][data-v=\'"ondas"\']');
  ok(await espera(() => L('modo') === 0 && L('forma[2]') === 1 && L('frec[2]') === 200000 && L('marcha') === true, 8000), '«Otras formas»: seno de 200 Hz por síntesis en P2');
  const e0 = S.escrituras.length;
  ok(await nuevas(page, 3, 12000) && S.escrituras.slice(e0).some(x => x[1] === 2) && !S.escrituras.slice(e0).some(x => x[1] === 0), 'captura P0 mientras sintetiza por P2');
  r = await O(page, () => __osc.med()[0]);
  ok(cerca(r.frec, 50, 0.8) && cerca(r.pp, 2, 0.08), 'la medida de P0 no cambia con el generador en marcha', r.frec.toFixed(2) + ' Hz');
  await page.locator('[data-c="gen.on"]').uncheck();
  ok(await espera(() => L('marcha') === false, 8000) && !(await page.locator('[data-a="canal:2"]').isDisabled()), 'al apagarlo, la placa se detiene y P2 vuelve a estar disponible');

  // Cursores, matemática y promedio
  await page.click('[data-s="vista.cursores"][data-v=\'"t"\']');
  ok(/Δt\s*20 ms/.test((await txt(page, '#lect')).replace(/\n/g, ' ')) && /50 Hz/.test(await txt(page, '#lect')), 'cursores de tiempo: Δt y 1/Δt', (await txt(page, '#lect')).replace(/\s+/g, ' '));
  pt = await O(page, () => { const v = __osc.vista, r = document.querySelector('#pantalla').getBoundingClientRect(); return { x: r.left + v.pxX(3), x2: r.left + v.pxX(5), y: r.top + v.a.y + v.a.h * 0.3 }; });
  await page.mouse.move(pt.x, pt.y); await page.mouse.down(); await page.mouse.move(pt.x2, pt.y, { steps: 4 }); await page.mouse.up();
  ok(cerca(await O(page, () => __osc.E().vista.ta), 5, 0.05) && /Δt\s*10 ms/.test((await txt(page, '#lect')).replace(/\n/g, ' ')), 'el cursor A se arrastra en la pantalla', (await txt(page, '#lect')).replace(/\s+/g, ' '));
  await page.click('[data-s="vista.cursores"][data-v=\'"v"\']');
  ok(/ΔV\s*1 V/.test((await txt(page, '#lect')).replace(/\n/g, ' ')), 'cursores de tensión: ΔV', (await txt(page, '#lect')).replace(/\s+/g, ' '));
  await page.click('[data-s="vista.cursores"][data-v=\'"no"\']');
  await page.click('[data-a="canal:1"]');
  await page.click('[data-s="vista.mate"][data-v=\'"resta"\']');
  ok(await espera(async () => await O(page, () => { const m = __osc.modelo(); return m.trazas.length === 3 && m.trazas[2].marca === 'M'; }), 8000), 'matemática A − B: aparece la traza M');
  await page.click('[data-s="vista.mate"][data-v=\'"no"\']'); await page.click('[data-a="canal:1"]');
  await page.click('[data-s="vista.promedio"][data-v="4"]');
  ok(await espera(async () => /promedio de 4/.test((await txt(page, '#lect')).replace(/\s+/g, ' ')), 10000), 'promedio de 4 capturas', (await txt(page, '#lect')).replace(/\s+/g, ' '));
  await page.click('[data-s="vista.promedio"][data-v="1"]');

  // Guardar
  await page.click('#b-guardar');
  let [bajada] = await Promise.all([page.waitForEvent('download'), page.click('[data-a="csv"]')]);
  let ruta = OUT + 'osciloscopio.csv'; await bajada.saveAs(ruta);
  let csv = fs.readFileSync(ruta, 'utf8').replace(/^﻿/, '').split('\r\n');
  ok(csv[0] === 't (s);P0 (V)' && csv.length > 100 && /^-0,0\d+;\d,\d+$/.test(csv[1]), 'guarda la captura en CSV', csv[0] + ' | ' + csv[1] + ' | ' + (csv.length - 2) + ' filas');
  await page.click('#b-guardar');
  [bajada] = await Promise.all([page.waitForEvent('download'), page.click('[data-a="png"]')]);
  ruta = OUT + 'osciloscopio.png'; await bajada.saveAs(ruta);
  ok(fs.statSync(ruta).size > 5000 && fs.readFileSync(ruta).slice(1, 4).toString() === 'PNG', 'guarda la pantalla como imagen', fs.statSync(ruta).size + ' bytes');

  // Grabar el programa y ayuda
  await page.click('[data-a="prog"]');
  ok(await page.locator('#m-prog.abierto').isVisible(), 'abre el cuadro para grabar el programa');
  const href = await page.locator('#b-prog-hex').getAttribute('href');
  const pedido = await page.evaluate(async (h) => { const r = await fetch(h); const t = await r.text(); return { ok: r.ok, n: t.length, ini: t.slice(0, 15) }; }, href);
  ok(pedido.ok && pedido.n > 500000 && pedido.ini.startsWith(':02000004'), 'el .hex que ofrece existe (variante USB, con osciloscopio)', href + ' · ' + pedido.n + ' bytes');
  await page.keyboard.press('Escape');
  ok(!(await page.locator('#m-prog.abierto').count()), 'Escape lo cierra');
  await page.click('[data-a="ayuda"]');
  ok(await page.locator('#m-ayuda.abierto').isVisible() && /3,3 V/.test(await txt(page, '#m-ayuda')) && /OpenHantek|Scopy|ExpEYES/.test(await txt(page, '#m-ayuda')), 'la ayuda explica los límites y en qué se basa');
  await page.keyboard.press('Escape');

  // Detener y desconectar
  await page.click('#b-marcha');
  ok(await espera(async () => (await estado(page)) === 'DETENIDO'), 'DETENER');
  await page.locator('[data-a="descon"]').click();
  ok(await espera(async () => (await estado(page)) === 'SIN CONEXIÓN') && await page.locator('#b-con').isVisible(), 'desconectar');
  ok(await espera(() => L('oPide') === false && L('sDt') === 0), 'la placa queda sin capturas pendientes');
  ok(m.errs.length === 0, 'sin errores en la consola', m.errs.join(' | '));
  const orden = m.ordenes();
  ok(orden[0] === '?' && orden.every(x => x.length <= 60), 'todas las órdenes son líneas cortas', orden.length + ' órdenes, la más larga de ' + Math.max(...orden.map(x => x.length)));
  await m.cerrar();
}

async function otrasPlacas(browser) {
  console.log('\n— micro:bit V1 simulada');
  let S = crear('usb', { v1: true, entrada: SENAL, costoTx: 87 });
  let m = await montar(browser, S), page = m.page;
  await page.goto(ORIGIN + '/osciloscopio/', { waitUntil: 'load' });
  await page.click('#b-marcha');                                  // CORRER sin conexión abre la conexión
  ok(await espera(async () => /micro:bit V1 conectada/.test(await txt(page, '#estado'))), 'CORRER sin placa conecta; reconoce la V1', await txt(page, '#estado'));
  ok(await espera(async () => (await tramas(page)) >= 3, 10000), 'llegan capturas');
  let r = await O(page, () => { const t = __osc.ultima(), q = __osc.med()[0]; return { n: t.n, frec: q.frec, pp: q.pp, hubo: t.hubo }; });
  ok(r.n <= 256 && cerca(r.frec, 50, 0.8) && cerca(r.pp, 2, 0.08) && r.hubo === 1, 'con la memoria chica de la V1 (hasta 256 muestras) mide lo mismo', r.n + ' muestras · ' + r.frec.toFixed(2) + ' Hz');
  await girar(page, 'sdiv', -3);
  ok(await espera(async () => { const t = await O(page, () => __osc.ultima()); return t.n <= 256 && t.n * t.dt >= 0.5; }, 12000), 'a 50 ms/div sigue entrando en 256 muestras', await O(page, () => __osc.ultima().n + ' muestras cada ' + (__osc.ultima().dt * 1000).toFixed(2) + ' ms'));
  ok(m.errs.length === 0, 'sin errores en la consola', m.errs.join(' | '));
  await m.cerrar();

  console.log('\n— placas que no sirven');
  S = crear('bt', { entrada: SENAL });
  m = await montar(browser, S); page = m.page;
  await page.goto(ORIGIN + '/osciloscopio/', { waitUntil: 'load' });
  await page.click('#b-con');
  ok(await espera(async () => /sin osciloscopio/.test(await txt(page, '#estado')), 8000), 'con la variante Bluetooth del programa avisa que no trae osciloscopio', await txt(page, '#estado'));
  ok((await estado(page)) === 'SIN CONEXIÓN' && (await tramas(page)) === 0 && S.lecturas.length === 0, 'y no queda conectada');
  await m.cerrar();
  m = await montar(browser, null); page = m.page;
  await page.goto(ORIGIN + '/osciloscopio/', { waitUntil: 'load' });
  await page.click('#b-con');
  ok(await espera(async () => /no tiene el programa/.test(await txt(page, '#estado')), 15000), 'con una placa que no contesta pide grabar el programa', await txt(page, '#estado'));
  await m.cerrar();
}

async function demostracion(browser) {
  console.log('\n— demostración (sin nada conectado)');
  const m = await montar(browser, null), page = m.page;
  await page.goto(ORIGIN + '/osciloscopio/', { waitUntil: 'load' });
  await page.click('[data-a="fuente:demo"]');
  ok(await espera(async () => (await tramas(page)) >= 3), 'la demostración arranca sola');
  let r = await O(page, () => __osc.med());
  ok(cerca(r[0].frec, 50, 0.2) && cerca(r[0].pp, 3.3, 0.04), 'P0: el generador simulado, cuadrada de 50 Hz entre 0 y 3,3 V', r[0].frec.toFixed(2) + ' Hz · ' + r[0].pp.toFixed(3) + ' V');
  // Cuadrada sobre un RC con τ = 10 ms y semiperíodo de 10 ms: Vpp = 3,3·tanh(T/4τ) = 1,525 V
  ok(await espera(async () => cerca((await O(page, () => __osc.med()))[1].pp, 3.3 * Math.tanh(0.5), 0.04), 4000), 'P1: pasado el arranque, el capacitor se carga y descarga como dice la cuenta (1,525 V pico a pico)', (await O(page, () => __osc.med()))[1].pp.toFixed(3) + ' V');
  await page.click('[data-s="gen.modo"][data-v=\'"ondas"\']');
  const fq = page.locator('[data-n="gen.freq"]'); await fq.fill('100'); await fq.press('Enter');
  // Seno de 100 Hz: el RC atenúa 1/√(1+(2πfRC)²) = 0,157 → 0,519 V pico a pico
  ok(await espera(async () => { const q = await O(page, () => __osc.med()); return q[0] && q[1] && cerca(q[0].frec, 100, 0.5) && cerca(q[1].pp, 3.3 / Math.hypot(1, 2 * Math.PI * 100 * 0.01), 0.04); }, 8000), 'con un seno de 100 Hz el filtro RC atenúa lo esperado (0,52 V pico a pico)', await O(page, () => __osc.med()[1] && __osc.med()[1].pp.toFixed(3) + ' V'));
  await page.click('[data-a="auto"]');
  ok(await espera(async () => /Escalas ajustadas/.test(await txt(page, '#estado')), 10000), 'AUTO', await txt(page, '#estado'));
  ok(await O(page, () => __osc.E().por.demo.h.sdiv) === 0.002 && await O(page, () => __osc.E().por.demo.ch[1].vdiv) === 0.1, 'elige 2 ms/div (dos ciclos) y agranda el canal del capacitor a 100 mV/div', await O(page, () => JSON.stringify(__osc.E().por.demo.ch.map(c => c.vdiv))));
  r = await O(page, () => __osc.modelo().trazas.map(z => { let a = Infinity, b = -Infinity; for (const v of z.datos) { const y = v / z.vdiv + z.pos; if (y < a) a = y; if (y > b) b = y; } return [a, b]; }));
  ok(r.length === 2 && r.every(x => x[0] > -4 && x[1] < 4 && x[1] - x[0] > 2.5), 'después de AUTO las dos trazas quedan enteras y grandes en la pantalla (aunque una sea un rizado chico sobre 1,65 V)', r.map(x => x.map(v => v.toFixed(2)).join(' a ')).join(' · '));
  ok(await O(page, () => __osc.E().por.demo.trig.canal) === 0, 'y dispara con el primer canal que tiene señal');
  await page.click('[data-s="vista.modo"][data-v=\'"xy"\']');
  ok(await espera(async () => !!(await O(page, () => __osc.modelo().xy))), 'X-Y: generador contra capacitor (elipse)');
  await page.screenshot({ path: OUT + 'osc-demo-xy.png' });
  await page.click('[data-s="vista.modo"][data-v=\'"yt"\']');
  await girar(page, 'sdiv', -7);
  ok(await espera(async () => (await estado(page)) === 'RODILLO' && await O(page, () => __osc.ultima().rodillo), 6000), 'rodillo en la demostración');
  await girar(page, 'sdiv', 7);
  await page.waitForTimeout(600);
  // Memoria: al volver a abrir quedan la fuente y los mandos
  await page.reload({ waitUntil: 'load' });
  ok(await espera(async () => (await O(page, () => __osc.E().fuente)) === 'demo' && (await tramas(page)) >= 2), 'al recargar recuerda la fuente y sigue andando');
  ok(await O(page, () => __osc.E().gen.modo === 'ondas' && __osc.E().gen.freq === 100 && __osc.E().por.demo.ch[1].vdiv === 0.1 && __osc.E().por.demo.ch[1].pos === -16.5), 'y recuerda los mandos');
  // Pantalla chica
  await page.setViewportSize({ width: 390, height: 800 });
  await page.waitForTimeout(400);
  ok(await O(page, () => document.documentElement.scrollWidth <= window.innerWidth + 1), 'en un teléfono no se desborda a lo ancho', await O(page, () => document.documentElement.scrollWidth + ' de ' + window.innerWidth));
  ok(await espera(async () => await O(page, () => { const c = document.querySelector('#pantalla'); return c.getBoundingClientRect().width > 300 && c.getBoundingClientRect().height > 180; })), 'y la pantalla sigue visible');
  await page.screenshot({ path: OUT + 'osc-telefono.png' });
  ok(m.errs.length === 0, 'sin errores en la consola', m.errs.join(' | '));
  await m.cerrar();
}

async function audio() {
  console.log('\n— entrada de audio (el micrófono de mentira de Chromium)');
  const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const m = await montar(browser, null, { permissions: ['microphone'] }), page = m.page;
  await page.goto(ORIGIN + '/osciloscopio/', { waitUntil: 'load' });
  await page.click('[data-a="fuente:audio"]');
  await page.click('[data-a="audio-con"]');
  const anda = await espera(async () => /Entrada de audio a/.test(await txt(page, '#estado')), 8000);
  ok(anda, 'pide el micrófono y lo activa', await txt(page, '#estado'));
  if (anda) {
    ok(await espera(async () => (await tramas(page)) >= 3, 8000), 'llegan capturas de la entrada de audio');
    const r = await O(page, () => { const t = __osc.ultima(); return { sr: t.sr, n: t.n, bits: t.bits }; });
    ok(r.sr >= 44100 && r.n > 500, 'al ritmo de la placa de sonido', r.sr + ' muestras/s · ' + r.n + ' muestras');
    await page.click('[data-a="audio-des"]');
    ok(await espera(async () => (await estado(page)) === 'SIN CONEXIÓN'), 'soltar la entrada');
  }
  ok(m.errs.length === 0, 'sin errores en la consola', m.errs.join(' | '));
  await m.cerrar();
  await browser.close();
}

(async () => {
  const browser = await chromium.launch();
  const cual = process.argv[2] || 'todo';
  if (cual === 'todo' || cual === 'placa') await conPlaca(browser);
  if (cual === 'todo' || cual === 'otras') await otrasPlacas(browser);
  if (cual === 'todo' || cual === 'demo') await demostracion(browser);
  await browser.close();
  if (cual === 'todo' || cual === 'audio') await audio();
  console.log(fails ? '\n' + fails + ' FALLARON' : '\nTodo bien');
  process.exit(fails ? 1 : 0);
})();
