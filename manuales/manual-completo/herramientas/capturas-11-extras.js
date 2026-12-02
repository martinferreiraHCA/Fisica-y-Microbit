// Capturas de los demás módulos de EXTRAS: TRACKER, PIEZAS 3D, CARTÓN ENCASTRABLE y MAKECODE + FISICABIT.
// Un solo bloque: node capturas-11-extras.js tracker | piezas3d | carton | makecode
const path = require('path');
const { start, shot, sleep, importCsv, VIDEO, clipOfText, mark, unmark } = require('./harness');
const solo = process.argv[2];
const bloque = async (nombre, fn) => { if (!solo || solo === nombre) { console.log('== ' + nombre); await fn(); } };
const estado = (page, sel) => page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.innerText.replace(/\s+/g, ' ').slice(0, 140) : ''; }, sel);
(async () => {
  // ================= TRACKER =================
  await bloque('tracker', async () => {
    const { browser, page } = await start();
    await importCsv(page, 'carrito_plano_inclinado.csv');
    await page.click('#extrasBtn'); await page.click('#btn-tracker'); await sleep(page, 12000);
    await shot(page, 'p01-tracker');
    // comparar con la micro:bit: tabla (t, x) copiada de Tracker — el mismo carrito, filmado; el video empezó 0,4 s antes
    await page.click('#trk-compare'); await sleep(page, 700);
    let tabla = 't\tx\n';
    for (let i = 0; i <= 80; i++) { const t = i / 30, u = t - 0.4; tabla += t.toFixed(3) + '\t' + ((8.0 + (u > 0 ? 31 * u * u : 0)) / 100 + (Math.sin(i * 12.9898) * 0.002)).toFixed(4) + '\n'; }
    await page.fill('#trk-paste', tabla); await page.locator('#trk-paste').dispatchEvent('input'); await sleep(page, 700);
    await page.fill('#trk-k-mb', '0.01'); await page.locator('#trk-k-mb').dispatchEvent('input'); await page.locator('#trk-k-mb').dispatchEvent('change');
    await page.fill('#trk-dt-trk', '-0.4'); await page.locator('#trk-dt-trk').dispatchEvent('input'); await page.locator('#trk-dt-trk').dispatchEvent('change');
    await sleep(page, 900);
    await shot(page, 'p02-tracker-comparar');
    await page.click('#trk-help-btn'); await sleep(page, 700);
    const c = await clipOfText(page, 'Cómo usar Tracker con la micro:bit', { minW: 400, minH: 300 });
    await shot(page, 'p03-tracker-ayuda', c ? { clip: c } : {});
    await browser.close();
  });

  // ================= PIEZAS 3D =================
  await bloque('piezas3d', async () => {
    const { browser, page } = await start({ url: '/index.html#piezas3d=polea' });
    await page.waitForFunction(() => /Render listo/i.test(document.querySelector('.s3d-panel').innerText), null, { timeout: 180000 }).catch(() => console.log('  (no llegó «Render listo»)'));
    await sleep(page, 1500);
    console.log('  estado:', (await estado(page, '.s3d-panel')).slice(0, 60));
    await mark(page, [{ sel: '.s3d-mode-btn', n: 1, pos: 'b' }, { sel: '#s3d-piece-btn', n: 2, pos: 'r' }, { sel: '#s3d-wiz-open', n: 3, pos: 'r' }, { sel: '#s3d-open-file', n: 4, pos: 'r' }, { sel: '#s3d-to-carton', n: 5, pos: 'r' },
      { sel: '#s3d-cotas', n: 6, pos: 'b' }, { sel: '#s3d-corte', n: 7, pos: 'b' }, { sel: '#s3d-fit', n: 8, pos: 'b' }, { sel: '#s3d-code-toggle', n: 9, pos: 'b' }, { sel: '#s3d-log-toggle', n: 10, pos: 't' }]);
    await shot(page, 'q01-piezas3d');
    await unmark(page);
    await page.click('#s3d-cotas'); await sleep(page, 1200);
    await shot(page, 'q02-piezas3d-cotas');
    await page.click('#s3d-cotas'); await page.click('#s3d-corte'); await sleep(page, 1200);
    await shot(page, 'q03-piezas3d-corte');
    await page.click('#s3d-corte'); await page.click('#s3d-corte'); await sleep(page, 500);
    // acciones (parte baja de la barra lateral)
    await page.evaluate(() => { const b = document.getElementById('s3d-dl-stl'); b.scrollIntoView({ block: 'center' }); }); await sleep(page, 500);
    await shot(page, 'q04-piezas3d-acciones');
    // menú de piezas con miniaturas
    await page.evaluate(() => { document.getElementById('s3d-piece-btn').scrollIntoView({ block: 'start' }); });
    await page.click('#s3d-piece-btn'); await sleep(page, 45000);
    await shot(page, 'q05-piezas3d-catalogo');
    await page.click('#s3d-piece-btn').catch(() => {}); await sleep(page, 500);   // cierra el menú (Esc cerraría todo el panel)
    // código
    await page.click('#s3d-code-toggle'); await sleep(page, 800);
    await shot(page, 'q06-piezas3d-codigo');
    await page.click('#s3d-code-toggle'); await sleep(page, 400);
    // asistente con IA
    await page.click('#s3d-wiz-open'); await sleep(page, 700);
    await page.fill('#s3d-wiz-nombre', 'Soporte para sensor de ultrasonido');
    await page.fill('#s3d-wiz-desc', 'Soporte en L para sostener un sensor HC-SR04 mirando a lo largo de un riel, con dos agujeros para los "ojos" del sensor.');
    await page.fill('#s3d-wiz-dims', '60 mm de ancho, 50 mm de alto, base de 40 mm');
    await page.click('#s3d-wiz-gen'); await sleep(page, 900);
    let c = await clipOfText(page, 'Generá tu propia pieza', { minW: 420, minH: 320 });
    await shot(page, 'q07-piezas3d-ia', c ? { clip: c } : {});
    await page.click('#s3d-wiz-close'); await sleep(page, 400);
    // convertir a cartón
    await page.click('#s3d-to-carton'); await sleep(page, 900);
    c = await clipOfText(page, 'Crear el diseño de cartón', { minW: 380, minH: 300 });
    await shot(page, 'q08-piezas3d-a-carton', c ? { clip: c } : {});
    await browser.close();
  });

  // ================= CARTÓN ENCASTRABLE =================
  await bloque('carton', async () => {
    const { browser, page } = await start({ url: '/index.html#carton' });
    await page.waitForFunction(() => /Cartón listo/i.test(document.querySelector('.s3d-panel').innerText), null, { timeout: 200000 }).catch(() => console.log('  (no llegó «Cartón listo»)'));
    await sleep(page, 1200);
    // elegir el plano inclinado en el catálogo
    await page.click('#s3d-piece-btn'); await sleep(page, 2500);
    const ok = await page.evaluate(() => { const el = [...document.querySelectorAll('.s3d-panel *')].filter(e => e.children.length <= 4 && /^\s*plano inclinado/i.test(e.textContent || '') && e.getBoundingClientRect().width > 0).pop(); if (!el) return false; el.click(); return true; });
    console.log('  plano inclinado elegido:', ok);
    await sleep(page, 3000);
    await page.waitForFunction(() => /Cartón listo/i.test(document.querySelector('.s3d-panel').innerText), null, { timeout: 200000 }).catch(() => console.log('  (no llegó «Cartón listo» 2)'));
    await sleep(page, 1500);
    console.log('  estado:', (await page.evaluate(() => { const t = document.querySelector('.s3d-panel').innerText; const m = t.match(/Cartón listo[^\n]*/); return m ? m[0] : ''; })));
    await shot(page, 'r01-carton-armado');
    await page.click('#s3d-vista-plano'); await sleep(page, 1500);
    await shot(page, 'r02-carton-hojas');
    await page.click('#s3d-sheets-svg-piezas'); await sleep(page, 1200);
    const c = await clipOfText(page, 'SVG para corte láser', { minW: 420, minH: 300 });
    await shot(page, 'r03-carton-laser', c ? { clip: c } : {});
    await page.click('#s3d-lz-close'); await sleep(page, 300);
    await page.click('#s3d-vista-plano'); await sleep(page, 800);
    await page.evaluate(() => { const b = document.getElementById('s3d-print'); b.scrollIntoView({ block: 'center' }); }); await sleep(page, 500);
    await shot(page, 'r04-carton-acciones');
    await browser.close();
  });

  // ================= MAKECODE + FISICABIT =================
  await bloque('makecode', async () => {
    const { browser, page } = await start();
    await page.click('#extrasBtn'); await page.click('#btn-makecode'); await sleep(page, 22000);
    await shot(page, 'm01-makecode');
    await mark(page, [{ sel: '#mk-drive-save', n: 1, pos: 'b' }, { sel: '#mk-drive-list', n: 2, pos: 'b' }, { sel: '#mk-sens-btn', n: 3, pos: 'b' }, { sel: '#mk-bt', n: 4, pos: 'b' }, { sel: '#mk-help-btn', n: 5, pos: 'b' },
      { sel: 'a.mk-top-btn', n: 6, pos: 'b' }, { sel: '#mk-hidebar', n: 7, pos: 'b' }, { sel: '#mk-close', n: 8, pos: 'b' }]);
    await shot(page, 'm02-makecode-tira', { sel: '.mk-bar', pad: 30 });
    await unmark(page);
    await page.click('#mk-sens-btn'); await sleep(page, 3000);
    await shot(page, 'm03-makecode-sensores');
    await page.click('#mk-sens-btn'); await sleep(page, 400);   // cierra la lista (Esc cerraría todo el panel)
    await page.click('#mk-bt'); await sleep(page, 900);
    await shot(page, 'm04-makecode-bluetooth');
    await page.click('#mk-btbox-close').catch(() => {}); await sleep(page, 400);
    await page.click('#mk-help-btn'); await sleep(page, 800);
    await shot(page, 'm05-makecode-ayuda');
    await page.click('#mk-help-close').catch(() => {}); await sleep(page, 400);
    await page.click('#mk-drive-list'); await sleep(page, 1200);
    await shot(page, 'm06-makecode-practicas');
    await browser.close();
  });
})().catch(e => { console.error(e); process.exit(1); });
