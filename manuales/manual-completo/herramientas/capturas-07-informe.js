// Capturas del INFORME (estudiante) y del PROTOCOLO DE PRÁCTICO (docente).
// Se puede correr un solo bloque: node capturas-07-informe.js informe | protocolo
const { start, shot, mark, unmark, importCsv, openSection, okDialog, sleep, clipOfText } = require('./harness');
const solo = process.argv[2];
const bloque = async (nombre, fn) => { if (!solo || solo === nombre) { console.log('== ' + nombre); await fn(); } };
const cinta = (page, texto) => page.locator('#inf-wp-toolbar button').filter({ hasText: new RegExp(texto + '\\s*$') }).first();
// escribe en una parte de texto del documento (por su título)
const escribir = async (page, titulo, texto) => {
  const ok = await page.evaluate((titulo) => {
    const part = [...document.querySelectorAll('#inf-doc-canvas .inf-part-sec')].find(p => (p.querySelector('.inf-part-head, .inf-part-title, input') || p).textContent.trim().toUpperCase().startsWith(titulo.toUpperCase())
      || [...p.querySelectorAll('input')].some(i => i.value.trim().toUpperCase().startsWith(titulo.toUpperCase())));
    if (!part) return false; const ed = part.querySelector('.inf-rich'); ed.scrollIntoView({ block: 'center' }); ed.focus(); return true;
  }, titulo);
  if (!ok) { console.log('  (no encontré la parte ' + titulo + ')'); return false; }
  await page.keyboard.type(texto, { delay: 2 }); return true;
};
(async () => {
  await bloque('informe', async () => {
    const { browser, page } = await start();
    await importCsv(page, 'carrito_plano_inclinado.csv');
    await openSection(page, 'AJUSTE DE CURVA'); await page.selectOption('#fitType', 'quadratic'); await page.click('#performFitBtn'); await sleep(page, 900);
    await openSection(page, '');

    await page.click('#btn-informe'); await sleep(page, 300); await page.click('#btn-informe-inf'); await sleep(page, 1500);
    await shot(page, 'i01-informe-recien-abierto');

    // portada
    await page.click('#inf-cover-edit-btn'); await sleep(page, 800);
    await page.fill('#inf-title', 'Carrito en un plano inclinado');
    await page.fill('#inf-student', 'Ana Pérez · Bruno Díaz');
    await page.fill('#inf-course', '5.º Científico · Grupo 2');
    await page.fill('#inf-institution', 'Liceo N.º 1 · Prof. M. García');
    await sleep(page, 600);
    await shot(page, 'i02-portada');
    await page.click('#inf-cover-done'); await sleep(page, 600);

    // plantilla completa y algo de texto
    await page.click('#inf-template'); await sleep(page, 900);
    await escribir(page, 'Objetivo', 'Determinar la aceleración de un carrito que baja por un plano inclinado a partir de la gráfica posición-tiempo medida con un sensor de ultrasonido y la micro:bit.');
    await escribir(page, 'Materiales', 'micro:bit V2 con extensor\nSensor de ultrasonido HC-SR04\nPlano inclinado de cartón (1 m)\nCarrito con pantalla reflectora\nCable USB y computadora');
    await page.evaluate(() => document.getElementById('inf-doc-wrap').scrollTo(0, 0)); await sleep(page, 500);
    await shot(page, 'i03-informe-plantilla');

    // cinta de herramientas con sus grupos
    await mark(page, [
      { sel: '#inf-wp-toolbar button:nth-of-type(1)', n: 1, pos: 'b' },
    ]);
    await unmark(page);
    await shot(page, 'i04-cinta', { sel: '#inf-wp-toolbar', pad: 4 });
    await shot(page, 'i05-partes', { sel: '#inf-nav', pad: 4 });

    // Resultados: insertar la gráfica y el ajuste
    if (await escribir(page, 'Resultados', 'La gráfica de posición en función del tiempo es una parábola: el carrito se mueve con aceleración constante.\n')) {
      await cinta(page, 'Gráfica').click(); await sleep(page, 500);
      await shot(page, 'i06-menu-grafica', { sel: ['#inf-graph-menu'], pad: 60 });
      await page.locator('#inf-graph-menu button, #inf-graph-menu [role=menuitem], #inf-graph-menu .inf-dd-item').filter({ hasText: 'Gráfica 1' }).first().click(); await sleep(page, 1200);
      await cinta(page, 'Datos').click(); await sleep(page, 500);
      await shot(page, 'i07-menu-datos', { sel: ['#inf-data-menu'], pad: 60 });
      await page.locator('#inf-data-menu button, #inf-data-menu .inf-dd-item').filter({ hasText: 'Ajuste de curva' }).first().click(); await sleep(page, 900);
      await page.evaluate(() => { const p = [...document.querySelectorAll('#inf-doc-canvas .inf-part-sec')].find(p => /Resultados/i.test(p.textContent.slice(0, 60))); if (p) p.scrollIntoView({ block: 'start' }); });
      await sleep(page, 600);
      await shot(page, 'i08-resultados');
    }

    // ecuación
    if (await escribir(page, 'Fundamento', 'En un movimiento rectilíneo uniformemente acelerado la posición depende del tiempo según ')) {
      await cinta(page, 'Ecuación').click(); await sleep(page, 700);
      const ta = page.locator('textarea').filter({ hasNot: page.locator('xx') }).locator('visible=true').last();
      await ta.fill('x(t) = x_0 + v_0\\,t + \\frac{1}{2}\\,a\\,t^{2}'); await sleep(page, 1600);
      { const c = await clipOfText(page, 'editar ecuación', { minW: 420, minH: 300 }); await shot(page, 'i09-ecuacion', c ? { clip: c } : {}); }
      await page.locator('button').filter({ hasText: 'Insertar ✓' }).first().click().catch(() => {}); await sleep(page, 800);
    }

    // vista previa (ventana alta: se ve la portada y el comienzo del texto)
    await page.setViewportSize({ width: 1440, height: 2050 });
    await page.click('#inf-preview-open'); await sleep(page, 2800);
    await shot(page, 'i10-vista-previa');
    await page.evaluate(() => { const p = document.getElementById('inf-preview'); p.scrollTo(0, 1700); }); await sleep(page, 900);
    await shot(page, 'i11-vista-previa-2');
    await page.click('#inf-preview-close'); await sleep(page, 500);
    await page.setViewportSize({ width: 1440, height: 900 }); await sleep(page, 400);

    // menú descargar
    await page.click('#inf-export-btn'); await sleep(page, 400);
    await shot(page, 'i12-menu-descargar', { sel: ['#inf-export-btn', '#inf-export-menu'], pad: 12 });
    await page.keyboard.press('Escape'); await sleep(page, 300);

    // apuntes, dibujo y fotos
    await page.click('#inf-material-open'); await sleep(page, 700);
    await shot(page, 'i13-apuntes', { sel: '.inf-material-box', pad: 10 });
    await page.click('#inf-material-close'); await sleep(page, 300);

    // menú de opciones del documento y de agregar parte
    await page.click('#inf-add-part'); await sleep(page, 500);
    await shot(page, 'i14-agregar-parte', { sel: ['#inf-add-part', '#inf-add-menu'], pad: 12 });
    await page.keyboard.press('Escape');
    await browser.close();
  });

  await bloque('protocolo', async () => {
    const { browser, page } = await start({ logConsole: false });
    await page.click('#btn-informe'); await sleep(page, 300); await page.click('#btn-informe-prot'); await sleep(page, 1500);
    await page.click('#inf-cover-edit-btn'); await sleep(page, 700);
    await page.fill('#inf-title', 'Movimiento en un plano inclinado');
    await page.fill('#inf-student', 'Prof. M. García'); await page.fill('#inf-course', '5.º Científico');
    await page.click('#inf-cover-done'); await sleep(page, 500);
    await page.click('#inf-template'); await sleep(page, 900);
    await page.evaluate(() => document.getElementById('inf-doc-wrap').scrollTo(0, 0));
    await shot(page, 'j01-protocolo');
    await shot(page, 'j02-cinta-laboratorio', { sel: '#inf-wp-toolbar', pad: 4 });

    // caja de la ventana de una herramienta: sube desde un botón visible hasta el recuadro blanco que lo contiene
    const cajaDe = (texto) => page.evaluate((texto) => {
      const b = [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 0 && e.textContent.trim().toLowerCase().includes(texto.toLowerCase())).pop();
      if (!b) return null; let el = b.parentElement;
      while (el && el !== document.body) { const r = el.getBoundingClientRect(), st = getComputedStyle(el); if (r.width > 560 && r.height > 300 && st.backgroundColor !== 'rgba(0, 0, 0, 0)' && r.width < innerWidth - 40) break; el = el.parentElement; }
      if (!el || el === document.body) return null; el.id = el.id || '__caja'; return el.id;
    }, texto);
    const enfocar = () => page.evaluate(() => { const p = [...document.querySelectorAll('#inf-doc-canvas .inf-part-sec')][1]; if (p) { const ed = p.querySelector('.inf-rich'); ed.scrollIntoView({ block: 'center' }); ed.focus(); } });
    const cerrar = async () => { const b = page.locator('button:visible:not(#informe-close):not(#inf-preview-close)').filter({ hasText: /^\s*[✕×]\s*Cerrar\s*$/i }); if (await b.count()) await b.last().click().catch(() => {}); await sleep(page, 500); };

    // --- Teórica
    await enfocar(); await cinta(page, 'Teórica').click(); await sleep(page, 2500);
    const selM = page.locator('select:visible').filter({ has: page.locator('option', { hasText: 'MRUV' }) }).first();
    const opts = await selM.locator('option').allTextContents(); console.log('  modelos:', opts.join(' | '));
    await selM.selectOption({ label: opts.find(o => /MRUV.*posici/i.test(o)) }); await sleep(page, 1200);
    let id = await cajaDe('Insertar en el documento');
    await shot(page, 'j03-teorica', id ? { sel: '#' + id, pad: 14 } : {});
    await page.locator('button:visible').filter({ hasText: 'Insertar en el documento' }).first().click(); await sleep(page, 1500);

    // --- Bloques
    await enfocar(); await cinta(page, 'Bloques').click(); await sleep(page, 9000);
    id = await cajaDe('Insertar bloques');
    await shot(page, 'j04-bloques', id ? { sel: '#' + id, pad: 14 } : {});
    await page.locator('button:visible').filter({ hasText: 'Insertar bloques' }).first().click().catch(() => {}); await sleep(page, 2500);
    await cerrar();

    // --- IA
    await enfocar(); await cinta(page, 'IA').click(); await sleep(page, 4000);
    const campo = async (rx, valor) => { const el = page.locator('input:visible, textarea:visible').filter({ has: page.locator('xpath=self::*') }); const n = await el.count();
      for (let k = 0; k < n; k++) { const ph = (await el.nth(k).getAttribute('placeholder')) || ''; const lab = await el.nth(k).evaluate(e => (e.previousElementSibling ? e.previousElementSibling.textContent : '') + ' ' + (e.closest('label') ? e.closest('label').textContent : '')); if (rx.test(ph + ' ' + lab)) { await el.nth(k).fill(valor); return true; } } return false; };
    await campo(/Qué se mide/i, 'Posición del carrito en función del tiempo, con un sensor de ultrasonido HC-SR04');
    await campo(/Duraci/i, '2 horas de clase');
    await campo(/Indicaciones/i, 'Que calculen la aceleración con un ajuste cuadrático y la comparen con g·sen θ.');
    id = await cajaDe('Armar el prompt');
    await shot(page, 'j05-ia-1', id ? { sel: '#' + id, pad: 14 } : {});
    await page.locator('button:visible').filter({ hasText: /Armar el prompt|Generar|Prompt →|2 · Prompt/ }).first().click().catch(() => {}); await sleep(page, 5000);
    await shot(page, 'j06-ia-2', id ? { sel: '#' + id, pad: 14 } : {});
    await page.locator('button:visible').filter({ hasText: /Ya tengo la respuesta|3 · Pegar/ }).first().click().catch(() => {}); await sleep(page, 800);
    await shot(page, 'j07-ia-3', id ? { sel: '#' + id, pad: 14 } : {});
    await cerrar();
    await page.evaluate(() => { const p = [...document.querySelectorAll('#inf-doc-canvas .inf-part-sec')][1]; if (p) p.scrollIntoView({ block: 'start' }); }); await sleep(page, 600);
    await shot(page, 'j08-protocolo-con-insertos');
    await browser.close();
  });
})().catch(e => { console.error(e); process.exit(1); });
