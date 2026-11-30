// Capturas para el capítulo de prácticas resueltas: enfriamiento (ajuste con saturación) y oscilación amortiguada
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
    // (el modelo «crecimiento con saturación» está pensado para curvas que suben hacia un límite; para un
    //  enfriamiento, que baja hacia la temperatura ambiente, va mejor la ecuación personalizada)
    await page.selectOption('#fitType', 'custom'); await sleep(page, 300);
    await page.evaluate(() => _setCustomExpr('a*exp(-b*x) + c')); await sleep(page, 600);
    await color(page, '#d32f2f');
    await page.click('#performFitBtn'); await sleep(page, 2500);
    console.log('  enfriamiento (a*exp(-b*x) + c, minutos):', JSON.stringify(await resultado(page)));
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
    // valor inicial de w: de la gráfica, una oscilación dura unos 1,8 s → w ≈ 2π/1,8 ≈ 3,5 rad/s
    const filas = await page.evaluate(() => [...document.querySelectorAll('#customFitParams > *')].map(f => f.innerText.replace(/\s+/g, ' ').slice(0, 30)));
    console.log('  filas de parámetros:', JSON.stringify(filas));
    await page.evaluate(() => { const f = [...document.querySelectorAll('#customFitParams > *')].find(f => /^\s*w\b/.test(f.innerText)); const i = f && f.querySelector('input[type=number], input[type=text]'); if (i) { i.value = '3.5'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); } });
    await page.click('#performFitBtn'); await sleep(page, 2500);
    console.log('  oscilación (personalizada, w inicial 3,5):', JSON.stringify(await resultado(page)));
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
