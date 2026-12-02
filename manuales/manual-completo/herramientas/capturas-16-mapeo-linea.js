// Capturas de MAPEO en una línea (1D): resistencia de un trazo de grafito e iluminación pasada a lux.
// La micro:bit simulada envía una lectura por punto (como al presionar el botón A).
const { start, shot, clipOfText, sleep } = require('./harness');
(async () => {
  const ventana = async (page, nombre, texto, opts = {}) => { const c = await clipOfText(page, texto, { minW: 420, minH: 260, ...opts }); await shot(page, nombre, c ? { clip: c } : {}); };
  const linea = async (practica, largo, paso, extra) => {
    const { browser, page } = await start({ sim: true });
    page.on('dialog', d => d.accept());
    await page.evaluate(() => { __sim.program = () => null; });
    await page.click('#extrasBtn'); await page.click('#btn-mapeo'); await sleep(page, 1500);
    await page.click('#mp-dim button[data-dim="1d"]'); await sleep(page, 300);
    await page.selectOption('#mp-practice-1d', practica); await sleep(page, 300);
    await page.fill('#mp-line-len', String(largo)); await page.fill('#mp-line-step', String(paso));
    if (extra && extra.d0 != null) await page.fill('#mp-line-d0', String(extra.d0));
    await page.locator('#mp-line-step').press('Tab'); await sleep(page, 300);
    return { browser, page };
  };
  const conectar = async (page) => {
    await page.locator('#mapeo-panel button:visible').filter({ hasText: /^3$/ }).first().click().catch(() => {}); await sleep(page, 600);
    await page.evaluate(() => document.getElementById('mp-conn-usb').click()); await sleep(page, 2800);
  };
  // envía una lectura por punto, como al presionar A; devuelve cuántas envió
  const medirLinea = async (page, lectura, hasta, alLlegar) => {
    let t = 9000, n = 0;
    for (let k = 0; k < 200; k++) {
      const a = await page.evaluate(() => { const a = __mapeoCtrl.activePoint; return a && a.value === null ? { x: a.x } : null; });
      if (!a || (hasta != null && n >= hasta)) break;
      t += 900 + Math.round(Math.random() * 300);
      await page.evaluate(([t, v]) => __sim.emit(t + ',' + v + '\n'), [t, lectura(a.x)]);
      n++; await sleep(page, 430);
    }
    if (alLlegar) await alLlegar();
    return n;
  };

  { // resistencia de un trazo de grafito: R(x) = 2 + 9,5·x kΩ, medida con un divisor (R ref = 100 kΩ)
    const { browser, page } = await linea('grafito', 20, 1);
    await page.click('#mp-line-help'); await sleep(page, 700);
    await ventana(page, 'n16-mapeo-grafito-montaje', 'Cómo se obtiene la resistencia', { minW: 500, minH: 380 });
    await page.click('#mapeo-info-close'); await sleep(page, 300);
    await page.click('#mp-practice-apply'); await sleep(page, 800);
    await page.evaluate(() => { __mapeoCtrl._openStep(1); }); await sleep(page, 2800);   // paso 1 a la vista, con la línea ya preparada
    await shot(page, 'n15-mapeo-tipo-linea');
    await conectar(page);
    const V = (x) => { const R = 2 + 9.5 * x + (Math.random() - 0.5) * 2.4; return (3.3 * R / (100 + R)).toFixed(3); };
    await medirLinea(page, V, 9);
    await sleep(page, 2600);                                     // que se vaya el aviso de «guardado»
    await shot(page, 'n17-mapeo-grafito-midiendo');
    await medirLinea(page, V);
    await sleep(page, 2800);
    console.log('  grafito:', await page.evaluate(() => document.getElementById('mp-line-result').innerText.replace(/\s+/g, ' ')));
    await shot(page, 'n18-mapeo-grafito-resultado');
    await browser.close();
  }
  { // iluminación al alejarse de una lámpara, con el nivel de luz pasado a lux
    const { browser, page } = await linea('luz', 60, 5, { d0: 10 });
    await page.click('#mp-practice-apply'); await sleep(page, 800);
    await conectar(page);
    // sensor simulado, no lineal: lux = 2,5·L^1,3; iluminación real 30000/d² + 4 lux
    const luxReal = (x) => 30000 / Math.pow(x + 10, 2) + 4;
    const nivel = (lux) => Math.pow(lux / 2.5, 1 / 1.3);
    await medirLinea(page, (x) => (nivel(luxReal(x)) + (Math.random() - 0.5) * 0.5).toFixed(1));
    await sleep(page, 2800);
    console.log('  luz sin calibrar:', await page.evaluate(() => document.getElementById('mp-line-result').innerText.replace(/\s+/g, ' ')));
    await shot(page, 'n19-mapeo-luz-nivel');
    // calibración contra un luxómetro: tres puntos
    await page.evaluate(() => { document.querySelector('details.mp-step[data-step="1"]').open = true; });
    await page.click('#mp-lux-cal'); await sleep(page, 600);
    for (const d of [12, 30, 70]) {
      const lx = luxReal(d - 10);
      await page.fill('#mp-luxc-l', nivel(lx).toFixed(1)); await page.fill('#mp-luxc-x', lx.toFixed(0)); await page.click('#mp-luxc-add'); await sleep(page, 250);
    }
    await ventana(page, 'n20-mapeo-lux-calibrar', 'Calibrar: nivel de luz', { minW: 500, minH: 380 });
    await page.click('#mp-luxc-apply'); await sleep(page, 700);
    await page.evaluate(() => { __mapeoCtrl._openStep(5); }); await sleep(page, 2800);
    console.log('  luz en lux:', await page.evaluate(() => document.getElementById('mp-line-result').innerText.replace(/\s+/g, ' ')), '·', await page.evaluate(() => document.getElementById('mp-lux-info').textContent));
    await shot(page, 'n21-mapeo-luz-lux');
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
