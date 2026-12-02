// Capturas de "Conectar la micro:bit" y "Capturar datos" (con la micro:bit simulada de sim.js).
const { start, shot, mark, unmark, clipOf, simConnect, sleep, chartBox } = require('./harness');
const PEND = `(t) => [Math.round(920 * Math.exp(-(t - 4) / 9) * Math.cos(2 * Math.PI * 0.55 * (t - 4)) + (Math.random() - 0.5) * 16)]`;
const modal = '.modal.active .modal-content';
(async () => {
  // ---------- guías de Bluetooth (ventanas previas a la conexión) ----------
  {
    const { browser, page } = await start({ sim: true });
    await page.evaluate(() => { renderBtPairingModal(); document.getElementById('btPairingModal').classList.add('active'); });
    await sleep(page, 500);
    await shot(page, 'b01-bt-guia', { sel: '#btPairingModal .modal-content', pad: 16 });
    await page.evaluate(() => document.getElementById('btPairingModal').classList.remove('active'));
    await page.evaluate(() => { renderBtWindowsModal(); document.getElementById('btWindowsModal').classList.add('active'); });
    await sleep(page, 500);
    await shot(page, 'b02-bt-windows', { sel: '#btWindowsModal .modal-content', pad: 16 });
    await page.evaluate(() => document.getElementById('btWindowsModal').classList.remove('active'));

    // ---------- conexión Bluetooth: hoja con los pasos ----------
    await page.evaluate((p) => { __sim.rate = 10; __sim.bleDelay = 900; __sim.program = (0, eval)('(' + p + ')'); }, PEND);
    await page.click('#connectBluetoothBtn');
    await sleep(page, 2900);
    await shot(page, 'b03-bt-conectando', { sel: '#btcSheet', pad: 18 });
    await page.waitForFunction(() => document.getElementById('btcSheet').classList.contains('is-connected'), null, { timeout: 20000 });
    await sleep(page, 400);
    await shot(page, 'b04-bt-conectado', { sel: '#btcSheet', pad: 18 });
    await sleep(page, 4000);
    await shot(page, 'b05-bt-barra', { sel: '.toolbar', pad: 0 });
    await browser.close();
  }

  // ---------- conexión USB y captura en vivo ----------
  {
    const { browser, page } = await start({ sim: true });
    await simConnect(page, { rate: 20, program: PEND });
    await sleep(page, 300);
    await shot(page, 'b06-usb-conectado', { sel: '.toolbar', pad: 0 });
    await page.click('#collectBtn');
    await sleep(page, 6500);
    await shot(page, 'b07-capturando');
    // el indicador de frecuencia (lo dibuja la propia gráfica, arriba a la derecha), ampliado
    { const cb = await chartBox(page, 0); await shot(page, 'b08-indicador-hz', { clip: { x: cb.x + cb.width - 190, y: cb.y - 4, width: 194, height: 96 } }); }
    await sleep(page, 5500);
    await page.click('#stopBtn'); await sleep(page, 1200);
    await shot(page, 'b09-detenido');
    // volver a capturar con datos ya cargados: ¿continuar o nueva captura?
    await page.click('#collectBtn'); await sleep(page, 700);
    await shot(page, 'b10-continuar-o-nueva', { sel: '#inf-dialog .inf-dialog-box, #inf-dialog > div', pad: 16 }).catch(async () => { await shot(page, 'b10-continuar-o-nueva'); });
    await browser.close();
  }

  // ---------- aviso de formato: llegan más columnas de las esperadas ----------
  {
    const { browser, page } = await start({ sim: true });
    await simConnect(page, { rate: 10, program: `(t) => [Math.round(500 * Math.sin(2 * t)), Math.round(300 * Math.cos(2 * t))]` });
    await page.click('#collectBtn');
    await page.waitForFunction(() => getComputedStyle(document.getElementById('formatWarning')).display !== 'none', null, { timeout: 15000 }).catch(() => console.log('  (el aviso de formato no apareció)'));
    await sleep(page, 400);
    await shot(page, 'b11-aviso-formato', { sel: '.toolbar', pad: 0 });
    await page.click('#formatWarning').catch(() => {});
    await sleep(page, 2500);
    await shot(page, 'b12-aviso-corregido');
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
