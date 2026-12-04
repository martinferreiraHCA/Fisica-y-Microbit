// Prueba la página en un navegador de verdad (Chromium, con Playwright): salida de audio en el
// AudioWorklet, medidores, campos numéricos, los experimentos, el editor de ondas, WAV y archivos.
// Uso: node probar-pagina.js
const { chromium } = require('playwright');
const fs = require('fs');
const { serve, ORIGIN, SALIDA } = require('./servir.js');
const OUT = SALIDA + '/';
let fails = 0;
const ok = (c, m, x) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m + (x !== undefined ? '  → ' + x : '')); };
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true });
  await serve(ctx);
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  await page.goto(ORIGIN + '/generador/', { waitUntil: 'load' });
  await page.click('[data-s="mandos"][data-v="tarjetas"]');          // estas pruebas manejan las tarjetas; el frente del instrumento se prueba en probar-frente.js
  await page.waitForTimeout(500);
  const txt = (s) => page.locator(s).first().innerText();
  const estado = () => page.evaluate(() => JSON.parse(localStorage.getItem('fisicabit_generador_v1') || 'null'));

  // --- Audio: iniciar, medidores, frecuencia por teclado
  await page.click('#b-marcha');
  await page.waitForTimeout(900);
  ok(/DETENER/i.test(await txt('#b-marcha')), 'INICIAR abre el audio y el botón pasa a DETENER');
  const info = await txt('#placa-info');
  ok(/hilo de audio/.test(info), 'corre en el AudioWorklet', info.replace(/\n/g, ' '));
  const db0 = await txt('#db-0');
  ok(Math.abs(parseFloat(db0.replace('−', '-').replace(',', '.')) - 20 * Math.log10(0.5 * 0.8)) < 0.3, 'medidor izquierdo: seno 50 % × volumen 80 % = −8,0 dB', db0);
  ok(/−∞/.test(await txt('#db-1')), 'medidor derecho en silencio (canal 2 apagado)');
  const f = page.locator('[data-b="audio.ch.0.freq"][data-t="n"]');
  await f.fill('1k'); await f.press('Enter');
  await page.waitForTimeout(700);
  ok((await f.inputValue()) === '1000', '«1k» se entiende como 1000 Hz', await f.inputValue());
  ok(/1 kHz/.test(await txt('#lecturas')), 'la lectura de la pantalla sigue al cambio', (await txt('#lecturas')).replace(/\n/g, ' '));
  // flechas: cursor después del 1 → suma 1000
  await f.focus(); await page.evaluate(() => { const e = document.activeElement; e.setSelectionRange(1, 1); });
  await f.press('ArrowUp');
  ok((await f.inputValue()) === '2000', 'flecha ↑ con el cursor en los miles: 2000', await f.inputValue());
  await page.evaluate(() => { const e = document.activeElement; e.setSelectionRange(4, 4); });
  await f.press('ArrowDown');
  ok((await f.inputValue()) === '1999', 'flecha ↓ con el cursor al final: 1999', await f.inputValue());
  await page.click('[data-a^="mul:audio.ch.0.freq:0.5"]');
  ok((await f.inputValue()) === '999,5', 'botón ÷2', await f.inputValue());
  // mono + canal 2 → recorte
  await page.locator('[data-b="audio.ch.1.on"]').check({ force: true });
  await page.locator('[data-b="audio.ch.0.amp"][data-t="n"]').fill('100'); await page.keyboard.press('Enter');
  await page.locator('[data-b="audio.ch.1.amp"][data-t="n"]').fill('100'); await page.keyboard.press('Enter');
  await page.locator('[data-b="audio.master"][data-t="n"]').fill('100'); await page.keyboard.press('Enter');
  await page.click('[data-s="audio.route"][data-v="mono"]');
  await page.waitForTimeout(500);
  ok(await page.locator('#recorte.si').count() === 1, 'aviso de RECORTE cuando la suma pasa del máximo');
  await page.screenshot({ path: OUT + 'g2-recorte.png' });
  // barra espaciadora detiene
  await page.locator('.zona').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('Space');
  await page.waitForTimeout(500);
  ok(/INICIAR/i.test(await txt('#b-marcha')), 'la barra espaciadora detiene');

  // --- Experimentos: todos, sin errores, con captura de algunos
  const ids = await page.evaluate(() => Array.from(document.querySelectorAll('#menu-exp [data-a^="exp:"]')).map(b => b.dataset.a.slice(4)));
  for (const id of ids) {
    await page.click('[data-a="menu"]');
    await page.click('[data-a="exp:' + id + '"]');
    await page.waitForTimeout(350);
    if (/lissajous|fourier|batidos|am|rafaga|mb-trif|mb-rc|mb-brillo|ruido|mb-seno/.test(id)) await page.screenshot({ path: OUT + 'g2-exp-' + id + '.png' });
  }
  ok(ids.length === 17 && !errs.length, ids.length + ' experimentos aplicados sin errores', errs.join(' | '));
  let E = await page.evaluate(() => new Promise(r => setTimeout(() => r(JSON.parse(localStorage.getItem('fisicabit_generador_v1'))), 700)));
  ok(E.salida === 'mb' && E.mb.modo === 'pwm' && E.mb.pwm.duty.join() === '10,50,90', 'el último experimento quedó guardado en la memoria del navegador');

  // --- Editor de ondas
  await page.click('[data-a="menu"]'); await page.click('[data-a="exp:fourier"]');
  await page.click('[data-a="arb:a0"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: OUT + 'g2-arb-harm.png' });
  for (let i = 0; i < 3; i++) await page.click('[data-a="arb-n:1"]');
  E = await page.evaluate(() => new Promise(r => setTimeout(() => r(JSON.parse(localStorage.getItem('fisicabit_generador_v1'))), 700)));
  ok(E.audio.ch[0].arb.harm.a.slice(0, 8).join() === '1,0,0.3333,0,0.2,0,0.1429,0', 'armónicos: «+» agrega términos de la serie', E.audio.ch[0].arb.harm.a.slice(0, 8).join());
  // arrastrar una barra
  const bb = await page.locator('#arb-barras').boundingBox();
  await page.mouse.move(bb.x + bb.width * (1.5 / 16), bb.y + bb.height * 0.5); await page.mouse.down(); await page.mouse.move(bb.x + bb.width * (1.5 / 16), bb.y + 8); await page.mouse.up();
  E = await page.evaluate(() => new Promise(r => setTimeout(() => r(JSON.parse(localStorage.getItem('fisicabit_generador_v1'))), 700)));
  ok(E.audio.ch[0].arb.harm.a[1] > 0.95, 'arrastrar la barra del 2.º armónico la sube', E.audio.ch[0].arb.harm.a[1]);
  await page.click('[data-a="arb-tipo:formula"]');
  const fo = page.locator('#arb-formula');
  await fo.fill('sin(t) +');
  ok((await txt('#arb-error')).length > 3, 'fórmula incompleta: muestra el error', await txt('#arb-error'));
  await fo.fill('exp(-5*x) * sin(10*t)');
  ok((await txt('#arb-error')) === '', 'fórmula válida: sin error');
  await page.screenshot({ path: OUT + 'g2-arb-formula.png' });
  await page.click('[data-a="arb-tipo:pts"]');
  const db = await page.locator('#arb-dibujo').boundingBox();
  await page.mouse.move(db.x + 10, db.y + db.height / 2); await page.mouse.down();
  for (let i = 0; i <= 20; i++) await page.mouse.move(db.x + 10 + (db.width - 20) * i / 20, db.y + db.height / 2 - Math.sin(i / 20 * Math.PI * 2) * db.height * 0.4);
  await page.mouse.up();
  await page.screenshot({ path: OUT + 'g2-arb-dibujo.png' });
  E = await page.evaluate(() => new Promise(r => setTimeout(() => r(JSON.parse(localStorage.getItem('fisicabit_generador_v1'))), 700)));
  const pts = E.audio.ch[0].arb.pts;
  ok(pts && pts.length === 256 && Math.max(...pts) > 0.7 && Math.min(...pts) < -0.7, 'dibujo a mano: 256 puntos con la forma trazada', pts ? Math.max(...pts) + ' / ' + Math.min(...pts) : 'null');
  await page.click('[data-a="arb-tipo:pre"]');
  await page.click('[data-a="arb-pre:ecg"]');
  await page.screenshot({ path: OUT + 'g2-arb-pre.png' });
  await page.click('#m-arb .pie-caja [data-a="cerrar"]');
  ok(/Latido/.test(await txt('.arb-l')), 'al cerrar, la tarjeta muestra el nombre de la onda', await txt('.arb-l b'));

  // --- WAV y guardar / abrir
  await page.click('[data-a="wav"]');
  await page.locator('#wav-seg').fill('2');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-a="wav-bajar"]')]);
  const wavPath = OUT + 'prueba.wav'; await dl.saveAs(wavPath);
  const wb = fs.readFileSync(wavPath);
  ok(wb.length === 44 + 2 * 48000 * 4 && wb.toString('ascii', 0, 4) === 'RIFF' && wb.readUInt32LE(24) === 48000 && wb.readUInt16LE(22) === 2, 'WAV de 2 s: 48 kHz, estéreo, 16 bits', wb.length + ' bytes');
  let pk = 0; for (let i = 44; i < wb.length; i += 4) pk = Math.max(pk, Math.abs(wb.readInt16LE(i)));
  ok(pk > 3000, 'el WAV tiene señal', 'pico ' + pk);
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('[data-a="guardar"]')]);
  const jsonPath = OUT + 'prueba.json'; await dl2.saveAs(jsonPath);
  const guardado = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  ok(guardado.audio.ch[0].arb.pre === 'ecg' && guardado.v === 1, 'GUARDAR baja la configuración');
  await page.click('[data-a="menu"]'); await page.click('[data-a="restablecer"]');
  ok((await page.locator('[data-b="audio.ch.0.freq"][data-t="n"]').inputValue()) === '440', 'valores de fábrica');
  guardado.audio.ch[0].freq = 777; guardado.audio.ch[0].wave = 'square'; guardado.basura = { x: 1 }; guardado.audio.ch[1].freq = 'hola';
  fs.writeFileSync(jsonPath, JSON.stringify(guardado));
  await page.setInputFiles('#archivo', jsonPath);
  await page.waitForTimeout(300);
  ok((await page.locator('[data-b="audio.ch.0.freq"][data-t="n"]').inputValue()) === '777' && await page.locator('.t0 .fo.act').innerText() === 'CUADRADA', 'ABRIR carga el archivo (y descarta lo que no corresponde)');
  // vistas
  for (const m of ['xy', 'fft', 'yt']) { await page.click('[data-s="vista.modo"][data-v="' + m + '"]'); await page.waitForTimeout(250); }
  await page.click('[data-s="vista.modo"][data-v="fft"]'); await page.waitForTimeout(300);
  await page.screenshot({ path: OUT + 'g2-fft-cuadrada.png' });
  // ayuda
  await page.click('[data-a="ayuda"]'); await page.waitForTimeout(200);
  await page.screenshot({ path: OUT + 'g2-ayuda.png' });
  await page.keyboard.press('Escape');
  ok(await page.locator('.modal.abierto').count() === 0, 'Esc cierra la ayuda');
  console.log(errs.length ? '\nERRORES DE CONSOLA:\n' + errs.join('\n') : '\nconsola limpia');
  console.log(fails ? fails + ' FALLARON' : 'Todo bien');
  await browser.close();
  process.exit(fails || errs.length ? 1 : 0);
})().catch(e => { console.error('FALLO', e); process.exit(1); });
