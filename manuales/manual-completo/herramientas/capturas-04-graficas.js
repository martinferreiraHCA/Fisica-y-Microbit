// Capturas de "Trabajar con las gráficas": barra de controles, selección, zoom, varias gráficas, anotar, PNG.
const path = require('path');
const { start, shot, mark, unmark, importCsv, openSection, sleep, pointXY, chartBox, RAW, okDialog } = require('./harness');
(async () => {
  {
    const { browser, page } = await start();
    await importCsv(page, 'carrito_plano_inclinado.csv');

    // --- barra de la gráfica con llamadas
    const ctr = '#graphsContainer .graph-controls';
    await mark(page, [
      { sel: '#graphTitle0', n: 1, pos: 'b' }, { sel: '#graphLegend0', n: 2, pos: 'b' },
      { sel: '#dragSelectBtn0', n: 3, pos: 'b' }, { sel: '#clearSelBtn0', n: 4, pos: 'b' },
      { sel: `${ctr} button[data-tip="Acercar"]`, n: 5, pos: 'b' }, { sel: `${ctr} button[data-tip="Alejar"]`, n: 6, pos: 'b' },
      { sel: `${ctr} button[data-tip="Encuadrar datos"]`, n: 7, pos: 'b' }, { sel: `${ctr} button[data-tip="Restablecer zoom"]`, n: 8, pos: 'b' },
      { sel: '#lineToggleBtn0', n: 9, pos: 'b' }, { sel: `${ctr} button[data-tip^="Anotar"]`, n: 10, pos: 'b' }, { sel: `${ctr} button[data-tip="Guardar como imagen"]`, n: 11, pos: 'b' },
    ]);
    const tb = await page.locator('.graph-title-bar').first().boundingBox();
    await shot(page, 'f01-barra-grafica', { clip: { x: tb.x - 10, y: tb.y - 6, width: tb.width + 20, height: tb.height + 40 } });
    await unmark(page);

    // --- un punto seleccionado con un clic
    const p30 = await pointXY(page, 0, 30);
    await page.mouse.click(p30.x, p30.y); await sleep(page, 500);
    await shot(page, 'f02-punto-seleccionado');
    await page.evaluate(() => clearAllSelection()); await sleep(page, 300);

    // --- selección por arrastre: rectángulo a medio dibujar y resultado
    await page.click('#dragSelectBtn0'); await sleep(page, 300);
    const a = await pointXY(page, 0, 12), b = await pointXY(page, 0, 28);
    await page.mouse.move(a.x - 14, b.y - 30); await page.mouse.down();
    await page.mouse.move(a.x + 80, a.y - 40, { steps: 6 }); await page.mouse.move(b.x + 14, a.y + 34, { steps: 8 });
    await sleep(page, 250);
    await shot(page, 'f03-seleccion-arrastrando', { keepMouse: true });
    await page.mouse.up(); await sleep(page, 500);
    await shot(page, 'f04-seleccion-hecha');
    await page.click('#dragSelectBtn0'); await sleep(page, 200);
    await page.evaluate(() => clearAllSelection());

    // --- zoom: acercar dos veces
    await page.evaluate(() => { zoomChart(0, 'in'); zoomChart(0, 'in'); }); await sleep(page, 600);
    await shot(page, 'f05-zoom');
    await page.evaluate(() => resetChartZoom(0)); await sleep(page, 400);

    // --- solo puntos (sin unir con línea)
    await page.click('#lineToggleBtn0'); await sleep(page, 500);
    const cb = await chartBox(page, 0);
    await shot(page, 'f06-solo-puntos', { clip: { x: 0, y: tb.y - 10, width: cb.x + cb.width + 20, height: 900 - tb.y + 10 } });
    await page.click('#lineToggleBtn0'); await sleep(page, 300);

    // --- guardar como imagen: el PNG que descarga el sitio
    const dl = page.waitForEvent('download', { timeout: 15000 }).catch(() => null);
    await page.click(`${ctr} button[data-tip="Guardar como imagen"]`);
    const d = await dl;
    if (d) { await d.saveAs(path.join(RAW, 'f07-png-descargado.png')); console.log('  PNG descargado:', d.suggestedFilename()); }

    // --- ANOTAR: flecha + texto + resaltado
    await page.click(`${ctr} button[data-tip^="Anotar"]`); await sleep(page, 900);
    const cv = await page.locator('#ganCanvas').boundingBox();
    const P = (fx, fy) => ({ x: cv.x + cv.width * fx, y: cv.y + cv.height * fy });
    await page.click('.gan-tool[data-tool="arrow"]');
    let s = P(0.40, 0.30), e = P(0.565, 0.62);
    await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(e.x, e.y, { steps: 10 }); await page.mouse.up(); await sleep(page, 200);
    await page.click('.gan-tool[data-tool="text"]');
    const t = P(0.22, 0.22); await page.mouse.click(t.x, t.y); await sleep(page, 300);
    await page.keyboard.type('El carrito acelera:', { delay: 10 }); await page.keyboard.down('Shift'); await page.keyboard.press('Enter'); await page.keyboard.up('Shift');
    await page.keyboard.type('la curva es una parábola', { delay: 10 }); await page.keyboard.press('Enter'); await sleep(page, 300);
    await page.click('.gan-tool[data-tool="ellipse"]');
    s = P(0.86, 0.10); e = P(0.97, 0.30);
    await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(e.x, e.y, { steps: 8 }); await page.mouse.up(); await sleep(page, 200);
    await page.click('.gan-tool[data-tool="text"]');
    const t2 = P(0.74, 0.36); await page.mouse.click(t2.x, t2.y); await sleep(page, 300);
    await page.keyboard.type('fin de la rampa', { delay: 10 }); await page.keyboard.press('Enter'); await sleep(page, 400);
    await shot(page, 'f08-anotar-editor');
    await page.click('#ganDoneBtn'); await sleep(page, 800);
    await shot(page, 'f09-grafica-anotada');
    await browser.close();
  }
  // ---------- dos variables, dos gráficas ----------
  {
    const { browser, page } = await start();
    await importCsv(page, 'enfriamiento_agua.csv');
    await openSection(page, 'CONFIGURACIÓN DE GRÁFICAS');
    // gráfica 1: las dos temperaturas en función del tiempo
    await page.evaluate(() => { document.querySelectorAll('#graph1YVars input[type=checkbox]').forEach(c => { if (!c.checked) c.click(); }); });
    await page.click('#applyGraphConfigBtn'); await sleep(page, 800); await okDialog(page);
    await openSection(page, '');
    await shot(page, 'f10-dos-variables');
    await openSection(page, 'CONFIGURACIÓN DE GRÁFICAS');
    await page.selectOption('#numGraphs', '2'); await sleep(page, 300);
    await page.evaluate(() => {
      const set = (id, want) => document.querySelectorAll(`#${id} input[type=checkbox]`).forEach((c, i) => { if (c.checked !== want[i]) c.click(); });
      set('graph1YVars', [true, false]); set('graph2YVars', [false, true]);
    });
    await page.click('#applyGraphConfigBtn'); await sleep(page, 900); await okDialog(page);
    await openSection(page, '');
    await shot(page, 'f11-dos-graficas');
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
