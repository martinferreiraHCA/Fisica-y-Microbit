// Capturas del módulo MAPEO (EXTRAS → MAPEO): práctica de campo eléctrico en cubeta con agua.
// La micro:bit simulada envía una lectura por punto (como al presionar el botón A).
const { start, shot, clipOfText, sleep, TMP } = require('./harness');
const path = require('path');
(async () => {
  const { browser, page } = await start({ sim: true });
  await page.evaluate(() => { __sim.program = () => null; });
  await page.click('#extrasBtn'); await page.click('#btn-mapeo'); await sleep(page, 1500);
  await shot(page, 'n01-mapeo-inicio');

  const ventana = async (nombre, texto, opts = {}) => { const c = await clipOfText(page, texto, { minW: 420, minH: 260, ...opts }); await shot(page, nombre, c ? { clip: c } : {}); };

  // ayuda «?»
  await page.click('#mp-howto'); await sleep(page, 600);
  await ventana('n02-mapeo-ayuda', 'Cómo se usa MAPEO');
  await page.keyboard.press('Escape'); await sleep(page, 300);

  // montaje y conexiones
  await page.click('#mp-setup-help'); await sleep(page, 800);
  await ventana('n03-mapeo-montaje', 'Montaje de la cubeta');
  await page.keyboard.press('Escape'); await sleep(page, 300);

  // editor de electrodos
  await page.click('#mp-el-edit'); await sleep(page, 700);
  await shot(page, 'n04-mapeo-electrodos');
  await page.locator('#mapeo-panel button:visible').filter({ hasText: /^Listo$/ }).first().click().catch(() => {}); await sleep(page, 400);

  // paso 1: grilla de 1 cm
  await page.fill('#mp-cubeta-step', '1'); await page.locator('#mp-cubeta-step').press('Tab'); await sleep(page, 400);
  await page.click('#mp-practice-apply'); await sleep(page, 900);
  await shot(page, 'n05-mapeo-grilla-lista');

  // paso 2: programa para la micro:bit
  await page.click('#mp-mc'); await sleep(page, 900);
  await ventana('n06-mapeo-programa', 'PROGRAMA PARA TU MICRO:BIT', { minW: 500, minH: 380 });
  await page.locator('button:visible').filter({ hasText: /^Listo$/ }).first().click().catch(() => {}); await sleep(page, 500);

  // paso 3: conexión
  await page.keyboard.press('Escape'); await sleep(page, 300);
  await page.locator('#mapeo-panel button:visible').filter({ hasText: /^3$/ }).first().click().catch(() => {}); await sleep(page, 600);
  await shot(page, 'n07-mapeo-conexion');
  await page.evaluate(() => document.getElementById('mp-conn-usb').click()); await sleep(page, 2800);

  // paso 4: medición punto por punto (dos placas paralelas: potencial casi lineal entre 0,4 V y 2,9 V)
  const V = (x, y) => 0.42 + 2.46 * (x / 14) + 0.035 * Math.sin(Math.PI * y / 10) * Math.sin(2 * Math.PI * x / 14) + (Math.random() - 0.5) * 0.016;
  let t = 9000, n = 0, total = null;
  for (let k = 0; k < 400; k++) {
    const st = await page.evaluate(() => { const a = __mapeoCtrl.activePoint; const g = document.querySelector('#mapeo-panel [class*=guide], #mapeo-panel [class*=banner]'); return { a: a ? { x: a.x, y: a.y, v: a.value, b: a.blocked } : null, txt: g ? g.innerText.replace(/\s+/g, ' ') : '' }; });
    if (!st.a || /Mapa completo/i.test(st.txt)) break;
    if (/Medir los electrodos|electrodo −|electrodo \+|pegada al electrodo/i.test(st.txt) && !/Punto \d+ de/.test(st.txt)) { console.log('  guía de electrodos:', st.txt.slice(0, 110)); break; }
    if (total === null) { const m = st.txt.match(/Punto \d+ de (\d+)/); total = m ? +m[1] : 0; console.log('  puntos a medir:', total); }
    t += 900 + Math.round(Math.random() * 300);
    await page.evaluate(([t, v]) => __sim.emit(t + ',' + v + '\n'), [t, V(st.a.x, st.a.y).toFixed(3)]);
    n++; await sleep(page, 420);
    if (total && n === Math.round(total * 0.38)) await shot(page, 'n08-mapeo-midiendo');
  }
  console.log('  lecturas enviadas:', n);
  await sleep(page, 1500);
  await shot(page, 'n09-mapeo-completo');
  console.log('  guía final:', await page.evaluate(() => { const g = document.querySelector('#mapeo-panel [class*=guide], #mapeo-panel [class*=banner]'); return g ? g.innerText.replace(/\s+/g, ' ').slice(0, 200) : ''; }));

  // paso 5: otros modos de visualización
  for (const [modo, nombre] of [['Isolíneas + Gradiente', 'n10-mapeo-isolineas'], ['Mapa de calor', 'n11-mapeo-calor']]) {
    const val = await page.evaluate((modo) => { const o = [...document.querySelectorAll('#mp-viz-mode option')].find(o => o.textContent.trim().startsWith(modo)); return o ? o.value : null; }, modo);
    if (val) { await page.selectOption('#mp-viz-mode', val); await sleep(page, 900); await shot(page, nombre); }
  }
  // calcular el campo
  await page.click('#mp-field'); await sleep(page, 1200);
  await ventana('n12-mapeo-campo', 'Campo a partir del potencial', { minW: 500, minH: 380 });
  await page.keyboard.press('Escape'); await sleep(page, 400);

  // análisis profesional
  await page.click('#mp-open-pro'); await sleep(page, 5000);
  await shot(page, 'n13-mapeo-pro-2d');
  // pestaña «ANÁLISIS 1D»: corte entre las dos placas (y = 5 cm) y ajuste de una recta
  await page.click('.mapeo-pro-tab[data-tab="1d"]'); await sleep(page, 1500);
  await page.selectOption('#mp-1d-mode', 'custom'); await sleep(page, 300);
  for (const [id, v] of [['mp-1d-x1', '2'], ['mp-1d-y1', '5'], ['mp-1d-x2', '12'], ['mp-1d-y2', '5']]) { await page.fill('#' + id, v); await page.locator('#' + id).press('Tab'); }
  await sleep(page, 800);
  const plantilla = async (pg, patron) => { const tpl = pg.locator('#mp-1d-template'); const ops = await tpl.locator('option').allTextContents(); await tpl.selectOption({ label: ops.find(o => patron.test(o)) }); await sleep(pg, 400); };
  await plantilla(page, /Lineal/);
  await page.click('#mp-1d-fit'); await sleep(page, 2200);
  console.log('  corte 1D:', await page.evaluate(() => document.getElementById('mapeo-1d-results').innerText.replace(/\s+/g, ' ').slice(0, 220)));
  await shot(page, 'n14-mapeo-pro-1d');
  await browser.close();

  // ---------- medir a lo largo de una línea: una sola fila de puntos (trazo de grafito de 20 cm) ----------
  {
    const { browser, page } = await start({ sim: true });
    page.on('dialog', d => d.accept());
    await page.evaluate(() => { __sim.program = () => null; });
    await page.click('#extrasBtn'); await page.click('#btn-mapeo'); await sleep(page, 1500);
    await page.selectOption('#mp-practice', 'custom'); await sleep(page, 400);
    await page.locator('#mapeo-sidebar summary', { hasText: 'Ajustar grilla y magnitud' }).click(); await sleep(page, 400);
    for (const [id, v] of [['mp-w', '20'], ['mp-h', '1'], ['mp-sx', '1'], ['mp-sy', '2']]) { await page.fill('#' + id, v); await page.locator('#' + id).press('Tab'); }
    await page.click('#mp-gen'); await sleep(page, 900);
    console.log('  grilla en línea:', JSON.stringify(await page.evaluate(() => ({ nx: __mapeoCtrl.grid.nx, ny: __mapeoCtrl.grid.ny }))));
    await shot(page, 'n15-mapeo-linea-grilla');
    // conexión y medición: la tensión crece en proporción a la distancia recorrida sobre el trazo
    await page.locator('#mapeo-panel button:visible').filter({ hasText: /^3$/ }).first().click().catch(() => {}); await sleep(page, 600);
    await page.evaluate(() => document.getElementById('mp-conn-usb').click()); await sleep(page, 2800);
    let t = 9000, n = 0;
    for (let k = 0; k < 60; k++) {
      const a = await page.evaluate(() => { const a = __mapeoCtrl.activePoint; return a && a.value === null ? { x: a.x } : null; });
      if (!a) break;
      t += 900 + Math.round(Math.random() * 300);
      await page.evaluate(([t, v]) => __sim.emit(t + ',' + v + '\n'), [t, (0.28 + 0.128 * a.x + (Math.random() - 0.5) * 0.03).toFixed(3)]);
      n++; await sleep(page, 420);
    }
    console.log('  lecturas en la línea:', n);
    await sleep(page, 1200);
    await shot(page, 'n16-mapeo-linea-medida');
    await page.evaluate(() => document.getElementById('mp-open-pro').click()); await sleep(page, 4000);
    await plantilla(page, /Lineal/);
    await page.click('#mp-1d-fit'); await sleep(page, 2200);
    console.log('  línea 1D:', await page.evaluate(() => document.getElementById('mapeo-1d-results').innerText.replace(/\s+/g, ' ').slice(0, 220)));
    await shot(page, 'n17-mapeo-linea-1d');
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
