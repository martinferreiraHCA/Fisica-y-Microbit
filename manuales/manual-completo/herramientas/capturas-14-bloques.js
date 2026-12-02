// Imágenes de los programas en bloques (los dibuja el render oficial de MakeCode desde la herramienta
// «Bloques» del protocolo de práctico) y captura del editor MakeCode + FisicaBit con el programa de ejemplo.
// Un solo bloque: node capturas-14-bloques.js bloques | editor
const { start, shot, sleep } = require('./harness');
const solo = process.argv[2];
const bloque = async (nombre, fn) => { if (!solo || solo === nombre) { console.log('== ' + nombre); await fn(); } };
const NOMBRES = ['1sensor', '2variables', '3variables', 'temperatura', 'luz', 'analogico', 'ultrasonido', 'botones-ab', 'rapido'];
(async () => {
  await bloque('bloques', async () => {
    const { browser, page } = await start({ viewport: { width: 1440, height: 1000 } });
    await page.click('#btn-informe'); await sleep(page, 300); await page.click('#btn-informe-prot'); await sleep(page, 1500);
    await page.click('#inf-template'); await sleep(page, 900);
    await page.evaluate(() => { const p = [...document.querySelectorAll('#inf-doc-canvas .inf-part-sec')][1]; const ed = p.querySelector('.inf-rich'); ed.scrollIntoView({ block: 'center' }); ed.focus(); });
    await page.locator('#inf-wp-toolbar button').filter({ hasText: /Bloques\s*$/ }).first().click(); await sleep(page, 9000);
    // cada programa de la lista «Listos para fisicabit.com»
    const items = await page.evaluate(() => {
      const cab = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /Listos para fisicabit\.com/i.test(e.textContent || ''));
      let caja = cab.parentElement; while (caja && caja.querySelectorAll('button, [role=option], li, .item, div[tabindex]').length < 5) caja = caja.parentElement;
      const els = [...caja.querySelectorAll('*')].filter(e => e.children.length >= 1 && e.children.length <= 3 && /^(1 sensor|2 variables|3 variables|Temperatura|Nivel de luz|Sensor analógico|Distancia con ultrasonido|Empezar con A|Muestreo rápido)/.test((e.textContent || '').trim()) && e.getBoundingClientRect().height < 80 && (e.textContent || '').trim().length < 170);
      const vistos = new Set(); const out = [];
      els.forEach((e) => { const k = e.textContent.trim().slice(0, 14); if (vistos.has(k)) return; vistos.add(k); e.setAttribute('data-prog', out.length); out.push(e.textContent.trim().slice(0, 40)); });
      return out;
    });
    console.log('  programas:', items.length, items.map(x => x.slice(0, 18)).join(' | '));
    for (let k = 0; k < items.length; k++) {
      await page.evaluate((k) => { const e = document.querySelector(`[data-prog="${k}"]`); e.scrollIntoView({ block: 'nearest' }); e.click(); }, k); await sleep(page, 5500);
      const box = await page.evaluate(() => {
        const t = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /Así se ve en bloques/i.test(e.textContent || ''));
        let c = t.parentElement; const img = c.querySelector('img, svg, canvas') || c.parentElement.querySelector('img, svg, canvas');
        const el = img ? img : c; const r = el.getBoundingClientRect(); return { x: r.x - 8, y: r.y - 8, width: r.width + 16, height: r.height + 16 };
      });
      await shot(page, 'v' + (k + 1) + '-bloques-' + NOMBRES[k], { clip: box });
    }
    await browser.close();
  });
  await bloque('editor', async () => {
    const { browser, page } = await start();
    await page.click('#extrasBtn'); await page.click('#btn-makecode'); await sleep(page, 45000);
    await shot(page, 'm01-makecode');
    await browser.close();
  });
})().catch(e => { console.error(e); process.exit(1); });
