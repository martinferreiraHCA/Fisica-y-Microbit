// Capturas de las herramientas que abren en pestaña aparte: GUÍAS DE ARMADO (guias/) y CIRCUITOS (circuitos/).
// Un solo bloque: node capturas-12-guias-circuitos.js guias | circuitos
const { start, shot, sleep, mark, unmark, clipOfText, BASE } = require('./harness');
const solo = process.argv[2];
const bloque = async (nombre, fn) => { if (!solo || solo === nombre) { console.log('== ' + nombre); await fn(); } };
const estado = (page) => page.evaluate(() => { const e = document.querySelector('#estado, .estado, [id*=estado]'); return e ? e.innerText.replace(/\s+/g, ' ').slice(0, 160) : ''; });
(async () => {
  // ================= GUÍAS DE ARMADO =================
  await bloque('guias', async () => {
    const { browser, page } = await start({ url: '/guias/', wait: 4500 });
    page.on('dialog', d => d.accept());
    await shot(page, 's01-guias-inicio');
    await page.click('#ini-listas'); await sleep(page, 900);
    let c = await clipOfText(page, 'Guías listas', { minW: 500, minH: 300 });
    await shot(page, 's02-guias-listas', c ? { clip: c } : {});
    // usar la guía «Carrito en plano inclinado»
    const ok = await page.evaluate(() => { const card = [...document.querySelectorAll('*')].filter(e => e.querySelector && e.querySelector('button') && /Carrito en plano inclinado/.test(e.textContent || '') && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().width < 520).pop(); if (!card) return false; card.querySelector('button').click(); return true; });
    console.log('  guía elegida:', ok); await sleep(page, 5000);
    console.log('  estado:', await estado(page));
    await shot(page, 's03-guias-editor');
    // elegir una pieza de la lista (aparecen sus flechas y sus datos a la derecha)
    await page.evaluate(() => { const fila = [...document.querySelectorAll('#l-piezas > *, .lista-piezas > *, [id*=piezas] li, [id*=piezas] .fila')].filter(e => e.getBoundingClientRect().width > 0)[1]; if (fila) fila.click(); });
    await sleep(page, 900);
    await mark(page, [{ sel: '#n-guia', n: 1, pos: 'b' }, { sel: '#tab-editor', n: 2, pos: 'b' }, { sel: '#b-inicio', n: 3, pos: 'b' }, { sel: '#b-ia', n: 4, pos: 'b' }, { sel: '#b-imprimir', n: 5, pos: 'b' }, { sel: '#b-mas', n: 6, pos: 'b' },
      { sel: '#b-agregar', n: 7, pos: 'r' }, { sel: '#b-paso', n: 8, pos: 'r' }, { sel: '#m-mover', n: 9, pos: 'b' }, { sel: '#b-previa', n: 10, pos: 'b' }, { sel: '#p-titulo', n: 11, pos: 'l' }]);
    await shot(page, 's04-guias-numerado');
    await unmark(page);
    await page.keyboard.press('Escape');
    // agregar pieza
    await page.click('#b-agregar'); await sleep(page, 1200);
    c = await clipOfText(page, 'Agregar pieza', { minW: 500, minH: 300 });
    await shot(page, 's05-guias-agregar', c ? { clip: c } : {});
    await page.evaluate(() => { const el = [...document.querySelectorAll('button, li, div')].filter(e => e.children.length <= 2 && /^Vidrio y recipientes/.test((e.textContent || '').trim()) && e.getBoundingClientRect().width > 0)[0]; if (el) el.click(); }); await sleep(page, 600);
    await page.evaluate(() => { const el = [...document.querySelectorAll('button, li, div')].filter(e => e.children.length <= 3 && /^Vaso de bohemia/.test((e.textContent || '').trim()) && e.getBoundingClientRect().width > 0)[0]; if (el) el.click(); }); await sleep(page, 800);
    c = await clipOfText(page, 'Agregar pieza', { minW: 500, minH: 300 });
    await shot(page, 's06-guias-agregar-vidrio', c ? { clip: c } : {});
    await page.click('#mod-cerrar').catch(() => {}); await sleep(page, 400);
    // vista previa de un paso
    await page.click('#b-previa'); await sleep(page, 2500);
    await shot(page, 's07-guias-previa-paso');
    await page.click('#previa-cerrar').catch(() => {}); await sleep(page, 500);
    // más opciones
    await page.click('#b-mas'); await sleep(page, 700);
    await shot(page, 's08-guias-mas-opciones');
    await page.click('#b-mas'); await sleep(page, 400);
    // ficha A4
    await page.click('#tab-ficha'); await sleep(page, 9000);
    await shot(page, 's09-guias-ficha');
    await page.evaluate(() => { const sc = [...document.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 400 && getComputedStyle(e).overflowY !== 'visible' && e.getBoundingClientRect().width > 600).pop(); if (sc) sc.scrollTo(0, sc.clientHeight * 1.35); else window.scrollTo(0, innerHeight * 1.35); });
    await sleep(page, 900);
    await shot(page, 's10-guias-ficha-pasos');
    // armar con IA
    await page.click('#tab-editor'); await sleep(page, 800);
    await page.click('#b-ia'); await sleep(page, 900);
    c = await clipOfText(page, 'Armar la guía con IA', { minW: 500, minH: 300 });
    await shot(page, 's11-guias-ia', c ? { clip: c } : {});
    await page.locator('button:visible').filter({ hasText: 'Armar el prompt' }).first().click().catch(() => {}); await sleep(page, 6000);
    c = await clipOfText(page, 'Armar la guía con IA', { minW: 500, minH: 300 });
    await shot(page, 's12-guias-ia-prompt', c ? { clip: c } : {});
    await browser.close();
  });

  // ================= CIRCUITOS =================
  await bloque('circuitos', async () => {
    const { browser, page } = await start({ url: '/circuitos/', wait: 3500 });
    page.on('dialog', d => d.accept());
    const ejemplo = async (rx) => { await page.click('#h-ejemplos'); await sleep(page, 400); await page.locator('button:visible').filter({ hasText: rx }).first().click(); await sleep(page, 1500); };
    await ejemplo(/LDR en divisor/);
    await page.click('#tab-esq'); await sleep(page, 800); await page.click('#h-encuadrar'); await sleep(page, 600);
    await mark(page, [{ sel: '#n-circ', n: 1, pos: 'b' }, { sel: '#tab-esq', n: 2, pos: 'b' }, { sel: '#b-generar', n: 3, pos: 'b' }, { sel: '#b-nuevo', n: 4, pos: 'b' }, { sel: '#b-svg', n: 5, pos: 'b' },
      { sel: '#q', n: 6, pos: 'r' }, { sel: '.cat-g', n: 7, pos: 'r' }, { sel: '#h-sel', n: 8, pos: 'b' }, { sel: '#h-cable', n: 9, pos: 'b' }, { sel: '#h-ejemplos', n: 10, pos: 'b' }, { sel: '#h-avisos', n: 11, pos: 'b' }]);
    await shot(page, 't01-circuitos-esquematico');
    await unmark(page);
    // generar la protoboard a partir del esquemático
    await page.click('#b-generar'); await sleep(page, 6000);
    await page.click('#h-encuadrar').catch(() => {}); await sleep(page, 1500);
    await shot(page, 't02-circuitos-protoboard');
    await page.click('#e-linea').catch(() => {}); await sleep(page, 1200);
    await shot(page, 't03-circuitos-protoboard-linea');
    await page.click('#e-real').catch(() => {}); await sleep(page, 800);
    // ficha de un componente (pasar el mouse por el catálogo)
    await page.fill('#q', 'ultrasonido'); await sleep(page, 700);
    await page.locator('button.comp:visible').first().hover(); await sleep(page, 900);
    await shot(page, 't04-circuitos-ficha', { keepMouse: true });
    await page.fill('#q', ''); await sleep(page, 300);
    // avisos: un LED directo a un pin, sin resistencia
    await ejemplo(/LED con resistencia/);
    await page.click('#tab-esq'); await sleep(page, 700);
    console.log('  avisos (ejemplo LED):', await page.textContent('#h-avisos').catch(() => 'sin botón'));
    await ejemplo(/Servo con pilas/);
    await page.click('#tab-proto').catch(() => {}); await sleep(page, 2500); await page.click('#h-encuadrar'); await sleep(page, 1200);
    console.log('  avisos (servo):', await page.textContent('#h-avisos').catch(() => 'sin botón'));
    await shot(page, 't05-circuitos-servo');
    await ejemplo(/^Ultrasonido HC-SR04P/);
    await sleep(page, 2500); await page.click('#h-encuadrar'); await sleep(page, 1200);
    console.log('  avisos (ultrasonido):', await page.textContent('#h-avisos').catch(() => 'sin botón'));
    if (await page.locator('#h-avisos').isVisible().catch(() => false)) { await page.click('#h-avisos'); await sleep(page, 700); }
    await shot(page, 't06-circuitos-ultrasonido');
    // avisos reales: un LED directo entre P0 y GND (sin resistencia) y un motor colgado de P1
    const motor = await page.evaluate(() => { const r = window.__circuitos.buscar('motor') || []; return r.find(id => /^motor/i.test(id)) || r[0] || null; });
    console.log('  id del motor:', motor);
    await page.evaluate((motor) => {
      const els = [
        { id: 'mb1', c: 'microbit', a: [-60, -160], ver: 'v2', t: 'microbit' },
        { id: 'c1', c: 'cable', t: 'cable', a: [-40, -60], b: [-40, 60], color: 'rojo' },
        { id: 'l1', c: 'led', a: [-40, 60], b: [60, 60], rotulo: 'LED1', t: 'led' },
        { id: 'c2', c: 'cable', t: 'cable', a: [60, 60], b: [60, -20], color: 'negro' },
        { id: 'c3', c: 'cable', t: 'cable', a: [60, -20], b: [40, -20], color: 'negro' },
        { id: 'c4', c: 'cable', t: 'cable', a: [40, -20], b: [40, -60], color: 'negro' },
      ];
      if (motor) els.push({ id: 'c5', c: 'cable', t: 'cable', a: [-20, -60], b: [-20, 140], color: 'azul' }, { id: 'm1', c: motor, a: [-20, 140], b: [60, 140], rotulo: 'M1', t: motor }, { id: 'c6', c: 'cable', t: 'cable', a: [60, 140], b: [60, 60], color: 'negro' });
      window.__circuitos.cargar({ titulo: 'Qué no hacer: LED sin resistencia y motor en un pin', resEstilo: 'iec', esq: { els }, proto: { els: [], cols: 30 } });
    }, motor);
    await sleep(page, 1200); await page.click('#tab-esq'); await sleep(page, 600); await page.click('#h-encuadrar'); await sleep(page, 800);
    console.log('  avisos:', await page.evaluate(() => JSON.stringify(window.__circuitos.avisos().map(a => (a.nivel || a.tipo || '') + ' · ' + (a.titulo || a.t || ''))).slice(0, 400)));
    // el panel de avisos se abre solo cuando aparecen avisos nuevos: tocar el botón solo si quedó cerrado
    const panelAbierto = () => page.evaluate(() => [...document.querySelectorAll('*')].some(e => e.children.length <= 2 && /^Avisos\s*·\s*micro:bit/i.test((e.textContent || '').trim()) && e.getBoundingClientRect().width > 0));
    if (!(await panelAbierto())) { await page.click('#h-avisos'); await sleep(page, 800); }
    console.log('  panel de avisos abierto:', await panelAbierto());
    await shot(page, 't07-circuitos-avisos');
    // código de colores de una resistencia (doble clic sobre la resistencia del ejemplo)
    await ejemplo(/LED con resistencia/);
    await page.click('#tab-esq'); await sleep(page, 700); await page.click('#h-encuadrar'); await sleep(page, 700);
    const r = await page.evaluate(() => { const e = window.__circuitos.estado.esq.els.find(e => e.c === 'resistencia'); const p = window.__circuitos.aPantalla([(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]); return { x: p[0], y: p[1] }; });
    console.log('  resistencia en pantalla:', JSON.stringify(r));
    if (r) { await page.mouse.dblclick(r.x, r.y); await sleep(page, 900); }
    if (await page.locator('#r-valor').isVisible().catch(() => false)) { const c = await clipOfText(page, 'código de colores', { minW: 320, minH: 240 }); await shot(page, 't08-circuitos-colores', c ? { clip: c } : {}); await page.click('#r-cancelar'); }
    else console.log('  (no se abrió el código de colores)');
    await browser.close();
  });
})().catch(e => { console.error(e); process.exit(1); });
