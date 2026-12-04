// La página real, en el navegador, manejando el programa de la micro:bit simulado: se reemplazan
// Web Serial y Web Bluetooth por unos de mentira que llevan las órdenes al simulador. Prueba la
// conexión, iniciar y detener, frecuencias, experimentos, PWM directo, ondas arbitrarias,
// barridos, el programa autónomo y el cuadro de grabado.
// Uso: node probar-placa.js
const { chromium } = require('playwright');
const fs = require('fs');
const { serve, ORIGIN, SALIDA } = require('./servir.js');
const { crear } = require('./simulador.js');
const OUT = SALIDA + '/';
let fails = 0;
const ok = (c, m, x) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m + (x !== undefined ? '  → ' + x : '')); };
const espera = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 5000)) { if (await cond()) return true; await new Promise(r => setTimeout(r, 40)); } return false; };

async function prueba(browser, tipo) {
  console.log('\n— micro:bit simulada por ' + (tipo === 'usb' ? 'USB (Web Serial)' : 'Bluetooth (UART)'));
  const S = crear(tipo === 'usb' ? 'usb' : 'bt');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await serve(ctx);
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  let parcial = '', quieto = 0, escrito = [];
  await page.exposeFunction('__mbTx', (s) => {
    quieto = 0; escrito.push(s);
    if (tipo === 'usb') S.enviar(S.t, s);
    else { parcial += s; let i; while ((i = parcial.indexOf('\n')) >= 0) { S.btRx.push(parcial.slice(0, i)); parcial = parcial.slice(i + 1); } }
  });
  await page.addInitScript(() => {
    const enc = new TextEncoder(), dec = new TextDecoder();
    // Web Serial de mentira
    let ctl = null;
    const puerto = { open: async () => {}, close: async () => {},
      readable: new ReadableStream({ start(c) { ctl = c; } }),
      writable: new WritableStream({ write(chunk) { return window.__mbTx(dec.decode(chunk)); } }) };
    Object.defineProperty(navigator, 'serial', { value: { requestPort: async () => puerto }, configurable: true });
    // Bluetooth de mentira: servicio UART con una característica que avisa y otra que se escribe
    const avisa = new EventTarget();
    avisa.properties = { notify: true }; avisa.startNotifications = async () => {}; avisa.stopNotifications = async () => {};
    const escribe = { properties: { write: true, writeWithoutResponse: true }, writeValueWithoutResponse: async (b) => { if (b.byteLength > 20) throw new Error('más de 20 bytes'); return window.__mbTx(dec.decode(b)); } };
    const disp = new EventTarget();
    disp.name = 'BBC micro:bit [simulada]';
    disp.gatt = { connect: async () => ({ getPrimaryService: async () => ({ getCharacteristics: async () => [avisa, escribe] }) }), disconnect() {} };
    Object.defineProperty(navigator, 'bluetooth', { value: { requestDevice: async () => disp }, configurable: true });
    window.__mbRx = (s, ble) => {
      if (!ble) { ctl.enqueue(enc.encode(s)); return; }
      const ev = new Event('characteristicvaluechanged'); avisa.value = new DataView(enc.encode(s).buffer); Object.defineProperty(ev, 'target', { value: avisa }); avisa.dispatchEvent(ev);
    };
  });
  // La «placa» corre en paralelo
  let nTx = 0, nBt = 0, vivo = true;
  const bucle = (async () => {
    while (vivo) {
      S.correr(S.t + (++quieto === 60 ? 2.6e6 : 25000));
      const sal = [];
      while (nTx < S.tx.length) { const x = S.tx[nTx++][1]; if (tipo === 'usb') sal.push(x); }
      while (nBt < S.btTx.length) { const x = S.btTx[nBt++][1]; if (tipo !== 'usb') for (let i = 0; i < x.length; i += 20) sal.push(x.slice(i, i + 20)); }
      for (const x of sal) { try { await page.evaluate(([s, b]) => window.__mbRx(s, b), [x, tipo !== 'usb']); } catch (_) {} }
      await new Promise(r => setTimeout(r, 4));
    }
  })();
  const L = (e) => S.leer(e);
  const txt = (s) => page.locator(s).first().innerText();

  await page.goto(ORIGIN + '/generador/', { waitUntil: 'load' });
  await page.click('[data-s="mandos"][data-v="tarjetas"]');          // estas pruebas manejan las tarjetas; el frente del instrumento se prueba en probar-frente.js
  await page.click('#salidas [data-v="mb"]');
  await page.click('#b-marcha');
  ok(/conectá la micro:bit/i.test(await txt('#estado')), 'INICIAR sin placa: pide conectar', await txt('#estado'));
  await page.click('[data-a="mb-con:' + tipo + '"]');
  ok(await espera(async () => /conectada/.test(await txt('#estado'))), 'conecta y saluda', await txt('#estado'));
  ok(/micro:bit V2/.test(await txt('#mb-estado')) && new RegExp(tipo === 'usb' ? 'USB' : 'Bluetooth').test(await txt('#mb-estado')), 'el panel muestra la placa y la conexión', (await txt('#mb-estado')).replace(/\n/g, ' '));
  ok(await espera(() => L('forma[0]') === 1 && L('frec[0]') === 100000 && L('amp[0]') === 1023 && L('portadora') === 64 && L('marcha') === false), 'al conectar manda la configuración completa (detenida)');
  await page.click('#b-marcha');
  ok(await espera(() => L('marcha') === true), 'INICIAR pone la placa en marcha');
  // medir la frecuencia que sale por P0 (cruces por el medio, subiendo)
  const medir = async (seg) => {
    const n0 = S.escrituras.length, t0 = S.t;
    await espera(() => S.t - t0 > seg * 1e6, 20000);
    let c = 0, ant = null, t1 = null, t2 = null;
    for (let i = n0; i < S.escrituras.length; i++) { const [t, p, v] = S.escrituras[i]; if (p !== 0) continue; if (ant !== null && ant < 512 && v >= 512) { c++; if (t1 === null) t1 = t; t2 = t; } ant = v; }
    return c > 1 ? (c - 1) / ((t2 - t1) / 1e6) : 0;
  };
  let f = await medir(0.6);
  ok(Math.abs(f - 100) < 0.5, 'P0 entrega un seno de 100 Hz', f.toFixed(2) + ' Hz');
  const campo = page.locator('[data-b="mb.ch.0.freq"][data-t="n"]');
  const nAntes = escrito.join('').split('\n').length;
  await campo.fill('250'); await campo.press('Enter');
  ok(await espera(() => L('frec[0]') === 250000), 'cambiar la frecuencia en la página llega a la placa');
  const nuevas = escrito.join('').split('\n').slice(nAntes - 1).filter(Boolean);
  ok(nuevas.length === 1 && nuevas[0] === 'F,0,250000', 'viaja una sola orden corta', nuevas.join(' | '));
  f = await medir(0.4);
  ok(Math.abs(f - 250) < 1.5, 'P0 pasa a 250 Hz sin detenerse', f.toFixed(2) + ' Hz');
  // deslizador de amplitud: muchas órdenes seguidas
  const desl = page.locator('input[type=range][data-b="mb.ch.0.vpp"]');
  for (const v of [3, 2.5, 2, 1.65]) await desl.evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  ok(await espera(() => L('amp[0]') === 512), 'deslizador de amplitud: queda el último valor (1,65 Vpp = 512)', L('amp[0]'));
  // experimentos
  await page.click('[data-a="menu"]'); await page.click('[data-a="exp:mb-trif"]');
  ok(await espera(() => L('forma[1]') === 1 && L('forma[2]') === 1 && L('fase[1]') === 85 && L('fase[2]') === 171 && L('frec[2]') === 50000 && L('amp[0]') === 1023), 'experimento «Tres fases»: 50 Hz a 0°, 120° y 240°', [0, 1, 2].map(i => L('fase[' + i + ']')).join(','));
  ok(L('marcha') === true, 'sigue en marcha al cambiar de experimento');
  await page.click('[data-a="menu"]'); await page.click('[data-a="exp:mb-brillo"]');
  ok(await espera(() => L('modo') === 1 && L('pwmPeriodo') === 1000 && L('pwmAncho[0]') === 102 && L('pwmAncho[1]') === 512 && L('pwmAncho[2]') === 921), 'experimento PWM directo: 1 kHz con 10 %, 50 % y 90 %', [0, 1, 2].map(i => L('pwmAncho[' + i + ']')).join(','));
  await page.locator('[data-b="mb.pwm.freq"][data-t="n"]').fill('440'); await page.keyboard.press('Enter');
  ok(await espera(() => L('pwmPeriodo') === 2273), 'PWM a 440 Hz → período de 2273 µs');
  ok(/439,947/.test(await txt('#pwm-info')), 'la página avisa la frecuencia real', await txt('#pwm-info'));
  // onda arbitraria por P0
  await page.click('[data-s="mb.modo"][data-v="ondas"]');
  await page.click('.t0 [data-a="forma:mb.ch.0.wave:arb"]');
  await page.click('[data-a="arb:m0"]'); await page.click('[data-a="arb-pre:esc"]'); await page.click('#m-arb .pie-caja [data-a="cerrar"]');
  ok(await espera(() => L('modo') === 0 && L('forma[0]') === 6 && L('arbi[0][0]') === 0 && L('arbi[0][63]') === 255 && L('arbi[0][32]') === 146), 'onda arbitraria «Escalera»: la tabla de 64 puntos llega a la placa', [0, 8, 16, 32, 63].map(k => L('arbi[0][' + k + ']')).join(','));
  // barrido
  await page.click('.t0 [data-a="forma:mb.ch.0.wave:sine"]');
  await page.locator('.t0 details[data-d="m0.sw"] summary').click();
  await page.locator('[data-b="mb.ch.0.sweep.on"]').check();
  ok(await espera(() => L('barre[0]') === 1 && L('bF1[0]') === 10000 && L('bF2[0]') === 200000 && L('bMs[0]') === 10000), 'barrido de 10 a 200 Hz en 10 s');
  await page.locator('[data-b="mb.ch.0.sweep.on"]').uncheck();
  ok(await espera(() => L('barre[0]') === 0), 'barrido apagado');
  // velocidad medida (la placa la avisa tras un rato sin órdenes)
  ok(await espera(async () => /veces por segundo/.test(await txt('#mb-estado')), 15000), 'muestra cuántas veces por segundo actualiza la salida', (await txt('#mb-estado')).replace(/\n/g, ' '));
  await page.screenshot({ path: OUT + 'g3-' + tipo + '.png' });
  // sincronizar y detener
  await page.click('[data-a="sync"]');
  await page.click('#b-marcha');
  ok(await espera(() => L('marcha') === false), 'DETENER');
  // el botón A de la placa la inicia; la página igual puede detenerla
  S.leer('marcha = true');
  await page.click('#b-marcha');   // la página creía que estaba detenida → manda R,1
  await page.click('#b-marcha');
  ok(await espera(() => L('marcha') === false), 'iniciar/detener siempre se manda (aunque la placa haya cambiado con su botón)');
  if (tipo === 'usb') {
    // programa autónomo: abre el editor del sitio con el código y las órdenes de arranque
    const [pop] = await Promise.all([page.waitForEvent('popup'), page.click('[data-a="auto"]')]);
    await espera(() => /#makecode=/.test(pop.url()), 5000);
    const m = /#makecode=(.+)$/.exec(pop.url());
    let o = null; try { o = JSON.parse(decodeURIComponent(escape(Buffer.from(decodeURIComponent(m[1]), 'base64').toString('binary')))); } catch (e) { console.log(e.message); }
    ok(o && /orden\("C,0,1,100000,1023,512,0,128", false\)/.test(o.codigo) && /orden\("R,1", false\)\nbasic\.forever/.test(o.codigo) && o.codigo.length < 60000 && o.bt === false && pop.url().startsWith(ORIGIN + '/#makecode='), 'Programa autónomo: abre fisicabit.com/#makecode= con el código y las órdenes de arranque', o ? o.codigo.length + ' caracteres · «' + o.nombre + '»' : pop.url().slice(0, 80));
    await pop.close();
    // cuadro de grabado
    await page.click('[data-a="prog"]');
    const href = await page.locator('#b-prog-hex').getAttribute('href');
    const hex = await page.evaluate(async (h) => { const r = await fetch(h); const t = await r.text(); return [r.ok, t.length, t.slice(0, 1)]; }, href);
    ok(href === 'generador-usb.hex' && hex[0] && hex[1] > 1e6 && hex[2] === ':', 'el .hex USB está en el sitio', href + ' · ' + hex[1] + ' bytes');
    await page.click('[data-s="mb.variante"][data-v="bt"]');
    const href2 = await page.locator('#b-prog-hex').getAttribute('href');
    const hex2 = await page.evaluate(async (h) => { const r = await fetch(h); const t = await r.text(); return [r.ok, t.length, t.slice(0, 1)]; }, href2);
    ok(href2 === 'generador-bluetooth.hex' && hex2[0] && hex2[1] > 1e6, 'el .hex Bluetooth está en el sitio', href2 + ' · ' + hex2[1] + ' bytes');
    await page.screenshot({ path: OUT + 'g3-prog.png' });
    await page.keyboard.press('Escape');
  }
  // El frente del instrumento maneja la placa igual que las tarjetas
  await page.click('[data-s="mandos"][data-v="frente"]');
  const antesP1 = L('forma[1]');
  for (const c of '333') await page.click('[data-a="fp:num:' + c + '"]');
  await page.locator('#fp-soft button').nth(1).click();                    // tecla «Hz»
  ok(await espera(() => L('frec[0]') === 333000), 'frente del instrumento: 3 3 3 Hz en el teclado llega a la placa', L('frec[0]'));
  await page.click('[data-a="fp:on:1"]');
  ok(antesP1 === 0 && await espera(() => L('forma[1]') === 1), 'la tecla SALIDA de P1 enciende ese pin');
  await page.click('#fp-marcha');
  ok(await espera(() => L('marcha') === true) && /SALIENDO/.test(await txt('#fp-lcd')), 'la tecla INICIAR del frente pone la placa en marcha');
  await page.click('[data-a="fp:paso:1"]');
  ok(await espera(() => L('frec[0]') === 343000), 'la perilla cambia la frecuencia con la señal saliendo (333 → 343 Hz)', L('frec[0]'));
  await page.click('#fp-marcha');
  ok(await espera(() => L('marcha') === false), 'y DETENER la para');
  await page.click('[data-s="mandos"][data-v="tarjetas"]');
  await page.click('[data-a="mb-desc"]');
  ok(/Sin conectar/.test(await txt('#mb-estado')), 'desconectar');
  ok(!errs.length, 'sin errores en la consola', errs.join(' | '));
  vivo = false; await bucle; await ctx.close();
}
(async () => {
  const browser = await chromium.launch();
  await prueba(browser, 'usb');
  await prueba(browser, 'ble');
  // placa con otro programa: no contesta
  {
    console.log('\n— placa sin el programa');
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); await serve(ctx);
    const page = await ctx.newPage();
    await page.addInitScript(() => { const puerto = { open: async () => {}, close: async () => { window.__cerrado = true; }, readable: new ReadableStream({ start() {} }), writable: new WritableStream({ write() {} }) }; Object.defineProperty(navigator, 'serial', { value: { requestPort: async () => puerto }, configurable: true }); });
    await page.goto(ORIGIN + '/generador/', { waitUntil: 'load' });
    await page.click('#salidas [data-v="mb"]'); await page.click('[data-a="mb-con:usb"]');
    ok(await espera(async () => /no tiene el programa/.test(await page.locator('#estado').innerText()), 8000), 'avisa que hay que grabar el programa', await page.locator('#estado').innerText());
    ok(await page.evaluate(() => window.__cerrado === true), 'y suelta el puerto');
    await ctx.close();
  }
  console.log(fails ? '\n' + fails + ' FALLARON' : '\nTodo bien');
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('FALLO', e); process.exit(1); });
