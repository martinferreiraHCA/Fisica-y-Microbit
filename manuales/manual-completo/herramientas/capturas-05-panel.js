// Capturas del panel lateral de las gráficas: VARIABLES, CONFIGURACIÓN DE GRÁFICAS, AJUSTE DE CURVA,
// ANÁLISIS DE DATOS, DEPURACIÓN DE DATOS y DATOS.
const { start, shot, mark, unmark, importCsv, openSection, sectionShots, panelScrollTo, okDialog, sleep, pointXY } = require('./harness');
const ALTA = { width: 1440, height: 2700 };   // ventana alta: cada sección entra entera, sin desplazamiento
const setColor = (page, id, hex) => page.evaluate(([id, hex]) => { const c = document.getElementById(id); c.value = hex; c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); }, [id, hex]);
(async () => {
  // ================= secciones completas (recortes) =================
  {
    const { browser, page } = await start({ viewport: ALTA });
    await importCsv(page, 'enfriamiento_agua.csv');
    await openSection(page, 'VARIABLES');
    await sectionShots(page, 'VARIABLES', 'g01-variables', 900);
    await page.evaluate(() => { document.getElementById('microbitCodeHelp').open = true; });
    await shot(page, 'g02-variables-codigo', { sel: '#microbitCodeHelp', pad: 8 });
    await page.evaluate(() => { document.getElementById('microbitCodeHelp').open = false; });

    await openSection(page, 'CONFIGURACIÓN DE GRÁFICAS');
    await page.click('#graph1YLabel');                       // deja un campo activo: se habilita la paleta de símbolos
    await sectionShots(page, 'CONFIGURACIÓN DE GRÁFICAS', 'g03-config-graficas', 820);
    await shot(page, 'g04-simbolos', { sel: '.special-char-panel', pad: 8 });

    await importCsv(page, 'carrito_plano_inclinado.csv');
    await openSection(page, 'AJUSTE DE CURVA');
    await sectionShots(page, 'AJUSTE DE CURVA', 'g05-ajuste', 600);

    await openSection(page, 'ANÁLISIS DE DATOS');
    await sectionShots(page, 'ANÁLISIS DE DATOS', 'g06-analisis', 560);

    // un punto seleccionado: se habilitan los botones de depuración y t = 0
    const p = await pointXY(page, 0, 6); await page.mouse.click(p.x, p.y); await sleep(page, 400);
    await openSection(page, 'DEPURACIÓN DE DATOS');
    await page.fill('#deleteRangeFrom', '1'); await page.fill('#deleteRangeTo', '5');
    await page.evaluate(() => ['deleteRangeFrom', 'deleteRangeTo'].forEach(i => document.getElementById(i).dispatchEvent(new Event('input', { bubbles: true }))));
    await sleep(page, 300);
    await sectionShots(page, 'DEPURACIÓN DE DATOS', 'g07-depuracion', 900);

    await openSection(page, 'DATOS');
    const box = await page.evaluate(() => { const s = document.getElementById('dataTableBody').closest('.panel-section').getBoundingClientRect(); return { x: s.x, y: s.y, width: s.width, height: 560 }; });
    await shot(page, 'g08-datos-tabla', { clip: box });
    await browser.close();
  }

  // ================= AJUSTE DE CURVA paso a paso (pantalla normal) =================
  {
    const { browser, page } = await start();
    await importCsv(page, 'carrito_plano_inclinado.csv');
    await openSection(page, 'AJUSTE DE CURVA');
    // modo automático
    await page.click('#performFitBtn'); await sleep(page, 1500);
    await panelScrollTo(page, '#fitResults', 'start');
    await shot(page, 'g10-ajuste-automatico');
    await browser.close();
  }
  {
    // resultado completo del ajuste automático, en ventana alta (para leer todo el bloque)
    const { browser, page } = await start({ viewport: ALTA });
    await importCsv(page, 'carrito_plano_inclinado.csv');
    await openSection(page, 'AJUSTE DE CURVA');
    await page.click('#performFitBtn'); await sleep(page, 1500);
    const r = await page.locator('#fitResultsBlock').boundingBox();
    await shot(page, 'g11-ajuste-resultado', { clip: { x: r.x - 6, y: r.y - 6, width: r.width + 12, height: r.height + 12 } });

    // modelo elegido a mano + parámetros iniciales / fijar
    await page.selectOption('#fitType', 'quadratic'); await sleep(page, 400);
    const rows = await page.evaluate(() => [...document.querySelectorAll('#fitParamRows input')].map(i => i.type + ':' + (i.id || i.name || i.className)));
    console.log('  parámetros:', rows.join(' | '));
    await shot(page, 'g12-ajuste-parametros', { sel: ['#fitType', '#fitParamPanel'], pad: 10 });

    // comparación teórico vs experimental (a teórico = 31 cm/s²: mitad de la aceleración esperada)
    await page.click('#performFitBtn'); await sleep(page, 1200);
    const th = page.locator('#fitTheoryInputs input').first();
    await th.fill('31'); await th.press('Tab'); await sleep(page, 500);
    const tb = await page.evaluate(() => { const b = document.getElementById('fitTheoryTitle').closest('.didactic-block').getBoundingClientRect(); return { x: b.x - 6, y: b.y - 6, width: b.width + 12, height: b.height + 12 }; });
    await shot(page, 'g13-ajuste-teorico', { clip: tb });

    // modelo personalizado
    await page.selectOption('#fitType', 'custom'); await sleep(page, 300);
    await page.evaluate(() => _setCustomExpr('a*x^2 + b*x + c')); await sleep(page, 500);
    await shot(page, 'g14-ajuste-personalizada', { sel: ['#fitType', '#customFitInputs'], pad: 10 });
    await page.evaluate(() => openCustomHelp()); await sleep(page, 500);
    await shot(page, 'g15-ajuste-ayuda-ecuacion', { sel: '#customHelpModal .modal-content', pad: 12 });
    await page.evaluate(() => closeCustomHelp());
    await browser.close();
  }
  {
    // ajuste por tramos: carga y descarga de un capacitor
    const { browser, page } = await start();
    await importCsv(page, 'capacitor_carga_descarga.csv');
    await openSection(page, 'AJUSTE DE CURVA');
    await page.click('#detectSegmentsBtn'); await sleep(page, 2000);
    await panelScrollTo(page, '#segFitTitle', 'start');
    await shot(page, 'g16-tramos');
    await browser.close();
  }
  {
    const { browser, page } = await start({ viewport: ALTA });
    await importCsv(page, 'capacitor_carga_descarga.csv');
    await openSection(page, 'AJUSTE DE CURVA');
    await page.click('#detectSegmentsBtn'); await sleep(page, 2000);
    const r = await page.evaluate(() => { const b = document.getElementById('segFitTitle').parentElement.getBoundingClientRect(); return { x: b.x - 6, y: b.y - 6, width: b.width + 12, height: b.height + 12 }; });
    await shot(page, 'g17-tramos-resultado', { clip: r });
    await browser.close();
  }

  // ================= ANÁLISIS DE DATOS (pantalla normal) =================
  {
    const { browser, page } = await start();
    await importCsv(page, 'carrito_plano_inclinado.csv');
    await openSection(page, 'ANÁLISIS DE DATOS');
    // modo delta: A y B sobre la gráfica
    await page.click('#deltaToggleBtn'); await sleep(page, 300);
    let p = await pointXY(page, 0, 20); await page.mouse.click(p.x, p.y); await sleep(page, 300);
    p = await pointXY(page, 0, 40); await page.mouse.click(p.x, p.y); await sleep(page, 500);
    await panelScrollTo(page, '#deltaToggleBtn', 'start');
    await shot(page, 'g20-delta');
    await page.evaluate(() => { clearDeltaPoints(); toggleDeltaMode(); }); await sleep(page, 300);

    // área bajo la curva en una región seleccionada
    await page.click('#dragSelectBtn0'); await sleep(page, 200);
    const a = await pointXY(page, 0, 10), b = await pointXY(page, 0, 36);
    await page.mouse.move(a.x - 6, b.y - 20); await page.mouse.down(); await page.mouse.move(b.x + 6, a.y + 20, { steps: 10 }); await page.mouse.up(); await sleep(page, 400);
    await page.click('#dragSelectBtn0'); await sleep(page, 200);
    await page.click('#computeIntegralBtn'); await sleep(page, 900);
    await panelScrollTo(page, '#areaUnderTitle', 'start');
    await shot(page, 'g21-area');
    await browser.close();
  }
  {
    // derivadas del ajuste: v(t) y a(t)
    const { browser, page } = await start({ viewport: { width: 1440, height: 1500 } });
    await importCsv(page, 'carrito_plano_inclinado.csv');
    await openSection(page, 'AJUSTE DE CURVA');
    await page.selectOption('#fitType', 'quadratic'); await setColor(page, 'fitColorInput', '#d32f2f');
    await page.click('#performFitBtn'); await sleep(page, 1200);
    await openSection(page, 'ANÁLISIS DE DATOS');
    await page.check('#derivEnable'); await sleep(page, 900);
    await page.check('#derivCompare'); await sleep(page, 900);
    await shot(page, 'g22-derivadas-v', { sel: ['#graphsContainer', '#derivContainer'], pad: 8 });
    await page.click('#derivTabA'); await sleep(page, 700);
    await shot(page, 'g23-derivadas-a', { sel: '#derivContainer', pad: 8 });
    const r = await page.evaluate(() => { const b = document.getElementById('derivTitle').parentElement.getBoundingClientRect(); return { x: b.x - 6, y: b.y - 6, width: b.width + 12, height: b.height + 12 }; });
    await shot(page, 'g24-derivadas-opciones', { clip: r });
    await browser.close();
  }

})().catch(e => { console.error(e); process.exit(1); });
