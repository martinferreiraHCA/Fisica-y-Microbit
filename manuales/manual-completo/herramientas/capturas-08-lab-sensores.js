// Capturas del modo LAB (escritorio) y del modo SENSORES EN TIEMPO REAL, con cámara y micro:bit simuladas.
// Un solo bloque: node capturas-08-lab-sensores.js lab | sensores
const { start, shot, mark, unmark, okDialog, sleep, openSection } = require('./harness');
const PEND = `(t) => [Math.round(920 * Math.exp(-(t - 4) / 9) * Math.cos(2 * Math.PI * 0.55 * (t - 4)) + (Math.random() - 0.5) * 16)]`;
const solo = process.argv[2];
const bloque = async (nombre, fn) => { if (!solo || solo === nombre) { console.log('== ' + nombre); await fn(); } };
(async () => {
  await bloque('lab', async () => {
    const { browser, page } = await start({ sim: true, camera: true });
    await page.evaluate(() => { document.getElementById('var1Name').value = 'Aceleración X (mg)'; document.getElementById('var1Name').dispatchEvent(new Event('input', { bubbles: true })); });
    await page.click('#cameraBtn'); await sleep(page, 2500);
    await page.evaluate((p) => { __sim.rate = 20; __sim.program = (0, eval)('(' + p + ')'); }, PEND);
    await page.click('#connectBtn'); await sleep(page, 4500);
    await page.click('#extrasBtn'); await page.click('#desktopLabBtn'); await sleep(page, 1500);
    await shot(page, 'k01-lab-inicio');
    await page.click('#dlabCaptureBtn'); await sleep(page, 4200);
    await shot(page, 'k02-lab-capturando');   // la gráfica y la tabla se van armando en vivo
    await sleep(page, 2800);
    await page.click('#dlabCaptureBtn'); await sleep(page, 2500);
    // recorrer: elegir un punto en la tabla
    await page.evaluate(() => { const r = document.querySelectorAll('#dlabTableBody tr')[45]; if (r) r.click(); }); await sleep(page, 1200);
    await mark(page, [{ sel: '#dlabBtBtn', n: 1, pos: 'b' }, { sel: '#dlabCaptureBtn', n: 2, pos: 'b' }, { sel: '#dlabDiffBtn', n: 3, pos: 'b' }, { sel: '#dlabResetZoomBtn', n: 4, pos: 'b' },
      { sel: '#dlabAnnotBtn', n: 5, pos: 'b' }, { sel: '#dlabVideoZone', n: 6, pos: 'tl' }, { sel: '#dlabMagSelector', n: 7, pos: 'r' }, { sel: '#dlabTimelineBar', n: 8, pos: 't' },
      { sel: '.dlab-speed-btns', n: 9, pos: 't' }, { sel: '.dlab-data-panel', n: 10, pos: 'tl' }]);
    await shot(page, 'k03-lab-numerado');
    await unmark(page);
    // diferencia entre dos puntos
    await page.click('#dlabDiffBtn'); await sleep(page, 400);
    await page.evaluate(() => { const rows = document.querySelectorAll('#dlabTableBody tr'); rows[20].click(); }); await sleep(page, 500);
    await page.evaluate(() => { const rows = document.querySelectorAll('#dlabTableBody tr'); rows[56].click(); }); await sleep(page, 700);
    await shot(page, 'k04-lab-diferencia');
    await browser.close();
  });

  await bloque('sensores', async () => {
    const { browser, page } = await start({ sim: true, camera: true });
    // práctica de ejemplo: temperatura del agua que se enfría y luz ambiente (dos variables)
    await openSection(page, 'VARIABLES');
    await page.selectOption('#numVariables', '2');
    await page.fill('#var1Name', 'Temperatura (°C)'); await page.fill('#var2Name', 'Luz (0-255)');
    await page.click('#applyVarConfigBtn'); await sleep(page, 600); await okDialog(page);
    await openSection(page, '');
    await page.evaluate(() => { __sim.rate = 5; window.__s0 = null;
      __sim.program = (t) => { if (window.__s0 === null) window.__s0 = t; const u = t - window.__s0; return [(21.5 + 46 * Math.exp(-u / 55) + (Math.random() - 0.5) * 0.15).toFixed(1), Math.round(142 + 6 * Math.sin(u / 4) + (Math.random() - 0.5) * 3)]; }; });
    await page.click('#extrasBtn'); await page.click('#sensorModeBtn'); await sleep(page, 3000);
    await shot(page, 'l01-sensores-inicio');
    await page.click('#smBtBtn'); await sleep(page, 5200); await okDialog(page);
    for (let k = 0; k < 6; k++) { await page.click('#smRegBtnBig'); await sleep(page, 2100); }
    await sleep(page, 500);
    await mark(page, [{ sel: '#smBtBtn', n: 1, pos: 'b' }, { sel: '#smRegBtn', n: 2, pos: 'b' }, { sel: '#smTimeBased', n: 3, pos: 'b' }, { sel: '#smPhotoOnReg', n: 4, pos: 'b' },
      { sel: '.sm-data-panel', n: 5, pos: 'tl' }, { sel: '#smVideoPanel', n: 6, pos: 'tl' }, { sel: '#smSensorCards', n: 7, pos: 'tl' }, { sel: '#smChrono', n: 8, pos: 't' },
      { sel: '#smRegBtnBig', n: 9, pos: 't' }, { sel: '.sm-config-bar', n: 10, pos: 't' }]);
    await shot(page, 'l02-sensores-numerado');
    await unmark(page);
    await shot(page, 'l03-sensores-registrando');
    // terminar: DETENER (corta la lectura en vivo) y volver con la gráfica armada
    await page.click('#smStopBtn'); await sleep(page, 1200);
    await shot(page, 'l03b-sensores-detenido');
    await page.evaluate(() => { document.querySelectorAll('#smGraphYChecks input').forEach((c, i) => { if (c.checked !== (i === 0)) c.click(); }); });
    await page.locator('.sm-config-bar button', { hasText: 'GENERAR GRÁFICA Y VOLVER' }).click(); await sleep(page, 1500); await okDialog(page);
    await shot(page, 'l04-sensores-grafica');
    // visor foto a foto
    const fotos = page.locator('#photoFrameBtn');
    if (await fotos.isVisible().catch(() => false)) { await fotos.click(); await sleep(page, 900); await page.evaluate(() => smFrameGoTo(3)); await sleep(page, 600); await shot(page, 'l05-foto-a-foto'); }
    else console.log('  (el botón FOTOS no apareció)');
    await browser.close();
  });
})().catch(e => { console.error(e); process.exit(1); });
