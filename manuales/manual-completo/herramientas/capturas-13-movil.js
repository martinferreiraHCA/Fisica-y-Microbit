// Capturas en celular (pantalla angosta): barra compacta, menú ☰, selector de vistas, franja de conexión y LAB móvil.
const { devices } = require('playwright');
const { start, shot, sleep, importCsv } = require('./harness');
(async () => {
  const tel = devices['Pixel 7'];
  const { browser, page } = await start({ sim: true, viewport: tel.viewport, scale: 2,
    context: { userAgent: tel.userAgent, isMobile: true, hasTouch: true } });
  await shot(page, 'u01-movil-inicio');
  await page.tap('#toolbarMenuBtn'); await sleep(page, 500);
  await shot(page, 'u02-movil-menu');
  await page.evaluate(() => closeToolbarMenu()); await sleep(page, 300);
  // en el celular la franja de conexión tapa el botón del diálogo: se confirma por su función
  await importCsv(page, 'pendulo_aceleracion.csv', { keepDialog: true });
  await page.evaluate(() => confirmImportCSV()); await sleep(page, 900);
  await page.evaluate(() => { const b = document.getElementById('inf-dialog-ok'); if (b) b.click(); }); await sleep(page, 400);
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(page, 500);
  await shot(page, 'u03-movil-grafica');
  await page.evaluate(() => setViewMode('timeline')); await sleep(page, 900);
  await shot(page, 'u04-movil-timeline');
  await page.evaluate(() => setViewMode('config')); await sleep(page, 900);
  await shot(page, 'u05-movil-config');
  await page.evaluate(() => setViewMode('default')); await sleep(page, 500);
  // guía de Bluetooth que aparece en el celular antes de conectar
  await page.tap('#connectBluetoothBtn'); await sleep(page, 900);
  await shot(page, 'u06-movil-bt-guia');
  await page.evaluate(() => closeBtPairingModal()); await sleep(page, 300);
  // LAB móvil de tres zonas
  await page.evaluate(() => enterExperimentMode()); await sleep(page, 1500);
  await shot(page, 'u07-movil-lab');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
