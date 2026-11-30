// Capturas del capítulo "La pantalla principal": vista general, barra, menús, ventanas de ayuda.
const { start, shot, mark, unmark, importCsv, clipUnion, sleep } = require('./harness');
(async () => {
  const { browser, page } = await start();

  // --- pantalla inicial, tal como abre el sitio
  await shot(page, 'a01-pantalla-inicial');

  // --- la misma pantalla con datos y llamadas numeradas
  await importCsv(page, 'carrito_plano_inclinado.csv');
  await page.evaluate(() => window.scrollTo(0, 0));
  await mark(page, [
    { sel: '.toolbar-primary .tb-group', n: 1, pos: 'bl' },
    { sel: '#extrasBtn', n: 2, pos: 'bl' },
    { sel: '#tbExperiment', n: 3, pos: 'bl' },
    { sel: '#dataEntryBtn', n: 4, pos: 'bl' },
    { sel: '#examplesBtn', n: 5, pos: 'bl' },
    { sel: '#statusText', n: 6, pos: 'bl' },
    { sel: '.ws-bar', n: 7, pos: 'l' },
    { sel: '.graph-title-bar', n: 8, pos: 'l' },
    { sel: '.graph-controls', n: 9, pos: 'b' },
    { sel: '.side-panel', n: 10, pos: 'l' },
  ]);
  await shot(page, 'a02-pantalla-numerada');
  await unmark(page);

  // --- la barra superior sola, con sus grupos numerados (se deja un margen arriba para que entren las llamadas)
  await page.evaluate(() => { document.body.style.paddingTop = '18px'; });
  await mark(page, [
    { sel: '#connectBtn', n: 1 }, { sel: '#connectBluetoothBtn', n: 2 }, { sel: '#tiradasBtn', n: 3 }, { sel: '#cameraBtn', n: 4 },
    { sel: '#extrasBtn', n: 5 }, { sel: '#btn-informe', n: 6 }, { sel: '#sessionTopBtn', n: 7 }, { sel: '#tbExperiment', n: 8 },
    { sel: '#dataEntryBtn', n: 9 }, { sel: '#exportBtn', n: 10 }, { sel: '#clearBtn', n: 11 }, { sel: '#undoBtn', n: 12 },
    { sel: '#examplesBtn', n: 13 }, { sel: 'a.toolbar-btn[href*="makecode"]', n: 14 }, { sel: '#helpBtn', n: 15 }, { sel: '#languageSelector', n: 16 },
    { sel: '#statusText', n: 17 },
  ]);
  { const b = await page.locator('.toolbar').boundingBox(); await shot(page, 'a03-barra-superior', { clip: { x: 0, y: 0, width: 1440, height: b.y + b.height + 2 } }); }
  await unmark(page);
  await page.evaluate(() => { document.body.style.paddingTop = ''; });

  // --- menús desplegables
  await page.click('#extrasBtn'); await sleep(page, 350);
  await shot(page, 'a04-menu-extras', { sel: ['#extrasBtn', '#extrasMenu'], pad: 14 });
  await page.keyboard.press('Escape'); await page.mouse.click(600, 620); await sleep(page, 250);

  await page.click('#btn-informe'); await sleep(page, 350);
  await shot(page, 'a05-menu-informe', { sel: ['#btn-informe', '#informeMenu'], pad: 14 });
  await page.mouse.click(600, 620); await sleep(page, 250);

  await page.click('#sessionTopBtn'); await sleep(page, 500);
  const sm = await page.evaluate(() => {
    const el = [...document.querySelectorAll('body *')].find(e => /GUARDAR \/ DESCARGAR/i.test(e.textContent || '') && getComputedStyle(e).position !== 'static' && e.getBoundingClientRect().width < 420 && e.getBoundingClientRect().width > 200);
    if (!el) return null; el.id = el.id || '__sessmenu'; return el.id;
  });
  console.log('menú de sesión:', sm);
  await shot(page, 'a06-menu-guardar', { sel: ['#sessionTopBtn', '#' + sm], pad: 14 });
  await page.mouse.click(600, 760); await sleep(page, 250);

  await page.click('#dataEntryBtn'); await sleep(page, 350);
  await shot(page, 'a07-menu-ingreso', { sel: ['#dataEntryBtn', '#dataEntryMenu'], pad: 14 });
  await page.mouse.click(600, 620); await sleep(page, 250);

  // --- ventana de AYUDA y de EJEMPLOS
  await page.click('#helpBtn'); await sleep(page, 600);
  await shot(page, 'a08-ayuda', { sel: '#helpModal .modal-content', pad: 14 });
  await page.evaluate(() => closeHelpModal());
  await page.click('#examplesBtn'); await sleep(page, 600);
  await shot(page, 'a09-ejemplos', { sel: '#examplesModal .modal-content', pad: 14 });
  await page.evaluate(() => closeExamplesModal());

  // --- formulario de sugerencias y errores
  await page.evaluate(() => fbkOpen()); await sleep(page, 500);
  await shot(page, 'a10-sugerencias', { sel: '#fbkModal .modal-content', pad: 14 });
  await page.evaluate(() => fbkClose());

  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
