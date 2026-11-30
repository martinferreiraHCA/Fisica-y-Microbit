// Capturas de "Ingresar datos sin micro:bit": importar CSV, tabla de valores, conjuntos de comparación.
const { start, shot, importCsv, openSection, okDialog, sleep, panelScrollTo } = require('./harness');
(async () => {
  // ---------- IMPORTAR CSV ----------
  {
    const { browser, page } = await start();
    await importCsv(page, 'enfriamiento_agua.csv', { keepDialog: true });
    await page.evaluate(() => document.querySelector('#importModal .modal-content').scrollTo(0, 0));
    await shot(page, 'c01-importar-csv', { sel: '#importModal .modal-content', pad: 14 });
    await page.evaluate(() => { const m = document.querySelector('#importModal .modal-content'); m.scrollTo(0, m.scrollHeight); });
    await sleep(page, 200);
    await shot(page, 'c02-importar-csv-abajo', { sel: '#importModal .modal-content', pad: 14 });
    await page.click('#importConfirmBtn'); await sleep(page, 900);
    await shot(page, 'c03-importado-aviso', { sel: '.inf-dialog-box', pad: 16 }).catch(() => shot(page, 'c03-importado-aviso'));
    await okDialog(page);
    await shot(page, 'c04-importado');
    await browser.close();
  }
  // ---------- TABLA DE VALORES (ley de Hooke: estiramiento en función de la masa) ----------
  {
    const { browser, page } = await start();
    await page.evaluate(() => openManualTableModal()); await sleep(page, 400);
    await page.selectOption('#mtNumVars', '2');
    await page.fill('#mtNumRows', '7');
    await page.selectOption('#mtXMode', 'var');
    await page.evaluate(() => buildManualTable()); await sleep(page, 300);
    const ids = await page.evaluate(() => [...document.querySelectorAll('#mtTableHeader input')].map(i => i.id));
    console.log('  encabezados:', ids.join(', '));
    await page.fill('#' + ids[0], 'Masa (g)'); await page.fill('#' + ids[1], 'Estiramiento (cm)');
    const rows = [[0, 0], [50, 1.9], [100, 4.1], [150, 6.0], [200, 8.2], [250, 10.1], [300, 12.3]];
    const cols = ids.map(i => i.replace('mtHead_', ''));
    for (let r = 0; r < rows.length; r++) for (let c = 0; c < 2; c++) await page.fill(`#mt_${cols[c]}_${r}`, String(rows[r][c]).replace('.', ','));
    await page.click('#mtModalHeader');
    await shot(page, 'c05-tabla-valores', { sel: '#manualTableModal .modal-content', pad: 14 });
    await page.evaluate(() => importManualTable()); await sleep(page, 900); await okDialog(page);
    await shot(page, 'c06-tabla-valores-grafica');
    // ajuste lineal: la constante del resorte sale de la pendiente
    await openSection(page, 'AJUSTE DE CURVA');
    await page.selectOption('#fitType', 'linear');
    await page.evaluate(() => { const c = document.getElementById('fitColorInput'); c.value = '#1565c0'; c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); });
    await page.click('#performFitBtn'); await sleep(page, 900);
    await panelScrollTo(page, '#fitResults', 'start');
    await shot(page, 'y01-hooke-ajuste');
    await browser.close();
  }
  // ---------- CONJUNTOS DE COMPARACIÓN ----------
  {
    const { browser, page } = await start();
    await importCsv(page, 'carrito_plano_inclinado.csv');
    await importCsv(page, 'carrito_mayor_inclinacion.csv', { mode: 'compare', name: 'Mayor inclinación' });
    await openSection(page, 'CONJUNTOS DE COMPARACIÓN');
    await shot(page, 'c07-comparacion');
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
