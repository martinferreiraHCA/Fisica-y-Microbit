// Capturas para el capítulo de prácticas resueltas: enfriamiento (modelo «Crecimiento con saturación») y oscilación amortiguada
// (ecuación personalizada). Además sirve de comprobación: imprime los parámetros que obtiene la página.
const { start, shot, importCsv, openSection, panelScrollTo, okDialog, sleep } = require('./harness');
const resultado = (page) => page.evaluate(() => ({ eq: document.getElementById('fitEquation').textContent, r2: document.getElementById('fitR2').textContent, par: document.getElementById('fitParamErrors').innerText.replace(/\s+/g, ' ') }));
const color = (page, hex) => page.evaluate((hex) => { const c = document.getElementById('fitColorInput'); c.value = hex; c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); }, hex);
(async () => {
  { // ---------- enfriamiento de agua: tiempo en minutos, modelo «crecimiento con saturación» ----------
    const { browser, page } = await start();
    await importCsv(page, 'enfriamiento_agua.csv');
    await openSection(page, 'CONFIGURACIÓN DE GRÁFICAS');
    await page.selectOption('#timeUnit', '60000'); await sleep(page, 500);
    await openSection(page, 'AJUSTE DE CURVA');
    // modelo «Crecimiento con saturación»: también sirve cuando la curva baja hacia su valor final
    await page.selectOption('#fitType', 'saturating'); await sleep(page, 300);
    await color(page, '#d32f2f');
    await page.click('#performFitBtn'); await sleep(page, 2500);
    console.log('  enfriamiento (crecimiento con saturación, minutos):', JSON.stringify(await resultado(page)));
    await panelScrollTo(page, '#fitResults', 'start');
    await shot(page, 'y02-enfriamiento-ajuste');
    await browser.close();
  }
  { // ---------- oscilación amortiguada: ecuación personalizada ----------
    const { browser, page } = await start();
    await importCsv(page, 'pendulo_aceleracion.csv');
    await openSection(page, 'AJUSTE DE CURVA');
    await page.selectOption('#fitType', 'custom'); await sleep(page, 300);
    await page.fill('#customFitExpr', 'A*exp(-b*x)*sin(w*x + phi) + C'); await page.locator('#customFitExpr').dispatchEvent('input'); await sleep(page, 600);
    await color(page, '#d32f2f');
    // sin valores iniciales: la página estima sola la frecuencia de la oscilación
    await page.click('#performFitBtn'); await sleep(page, 2500);
    console.log('  oscilación (personalizada, sin valores iniciales):', JSON.stringify(await resultado(page)));
    await panelScrollTo(page, '#fitResults', 'start');
    await shot(page, 'y03-oscilacion-ajuste');
    // comparación: modelo sinusoidal simple sobre los primeros ciclos (selección por rango)
    await page.selectOption('#fitType', 'sinusoidal'); await page.check('#fitModeRange'); await page.fill('#fitRangeFrom', '1'); await page.fill('#fitRangeTo', '60');
    await page.evaluate(() => ['fitRangeFrom', 'fitRangeTo'].forEach(i => document.getElementById(i).dispatchEvent(new Event('input', { bubbles: true }))));
    await page.click('#performFitBtn'); await sleep(page, 1500);
    console.log('  oscilación (sinusoidal, puntos 1-60):', JSON.stringify(await resultado(page)));
    await browser.close();
  }
  { // ---------- carrito: cuadrático con t0 y comparación ----------
    const { browser, page } = await start();
    await importCsv(page, 'carrito_plano_inclinado.csv');
    await openSection(page, 'AJUSTE DE CURVA');
    await page.selectOption('#fitType', 'quadraticNoB'); await page.click('#performFitBtn'); await sleep(page, 1200);
    console.log('  carrito (cuadrático sin b):', JSON.stringify(await resultado(page)));
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
