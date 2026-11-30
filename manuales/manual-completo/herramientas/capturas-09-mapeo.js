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
  // La pestaña «ANÁLISIS 1D» no se captura: en la versión documentada no se abre (los botones de las pestañas
  // no tienen el clic conectado y la gráfica del corte da error al dibujarse). Esta línea deja constancia en la salida.
  await page.click('.mapeo-pro-tab[data-tab="1d"]').catch(() => {}); await sleep(page, 800);
  console.log('  pestaña 1D responde al clic:', await page.evaluate(() => document.getElementById('mapeo-1d').classList.contains('active')));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
