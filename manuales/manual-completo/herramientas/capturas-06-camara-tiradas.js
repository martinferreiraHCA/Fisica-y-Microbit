// Capturas de "Cámara, video sincronizado y fotos", "Modo TIRADAS", "Espacios de trabajo / historial" y "Tiempo cero".
// Se puede correr un solo bloque: node capturas-06-camara-tiradas.js camara | camara-secciones | tiradas | espacios | t0
const { start, shot, mark, unmark, importCsv, openSection, sectionShots, panelScrollTo, okDialog, sleep, pointXY, fixCameraLabel, simConnect } = require('./harness');
const PEND = `(t) => [Math.round(920 * Math.exp(-(t - 4) / 9) * Math.cos(2 * Math.PI * 0.55 * (t - 4)) + (Math.random() - 0.5) * 16)]`;
const solo = process.argv[2];
const bloque = async (nombre, fn) => { if (!solo || solo === nombre) { console.log('== ' + nombre); await fn(); } };
(async () => {
  // ================= CÁMARA =================
  await bloque('camara', async () => {
    const { browser, page } = await start({ sim: true, camera: true });
    await page.evaluate(() => { document.getElementById('var1Name').value = 'Aceleración X (mg)'; document.getElementById('var1Name').dispatchEvent(new Event('input', { bubbles: true })); });
    await page.click('#cameraBtn'); await sleep(page, 2500);
    await fixCameraLabel(page);
    await openSection(page, 'VIDEO');
    await shot(page, 'd01-camara-activa');
    await simConnect(page, { rate: 20, program: PEND });
    await page.click('#collectBtn'); await sleep(page, 7000);
    await shot(page, 'd02-camara-grabando');
    await page.click('#stopBtn'); await sleep(page, 2500);
    await fixCameraLabel(page);
    await shot(page, 'd03-camara-detenida');
    // tabla con la columna de video
    await openSection(page, 'DATOS');
    await shot(page, 'd04-tabla-video');
    // reproducción desde un punto
    const id = await page.evaluate(() => state.rawData[60].id);
    await page.evaluate((id) => showVideoForPoint(id), id); await sleep(page, 2000);
    await shot(page, 'd05-reproduccion', { sel: '#videoModal .modal-content', pad: 14 });
    await page.evaluate(() => closeVideoModal());
    await browser.close();
  });
  await bloque('camara-secciones', async () => {
    const { browser, page } = await start({ sim: true, camera: true, viewport: { width: 1440, height: 1500 } });
    await page.click('#cameraBtn'); await sleep(page, 2500);
    await fixCameraLabel(page);
    await openSection(page, 'VIDEO');
    await page.selectOption('#photoCaptureMode', 'interval'); await sleep(page, 300);
    await sectionShots(page, 'VIDEO', 'd06-seccion-video', 1200);
    await browser.close();
  });

  // ================= TIRADAS =================
  await bloque('tiradas', async () => {
    const { browser, page } = await start({ sim: true });
    // carrito por un plano inclinado medido con ultrasonido: reposo, baja acelerando y sale del alcance del sensor.
    // Cada tirada arranca en un instante y una posición apenas distintos (como pasa al soltarlo a mano).
    await page.evaluate(() => {
      // el sensor de ultrasonido entrega la distancia con resolución de 1 mm (0,1 cm), unas 25 veces por segundo
      __sim.rate = 25; window.__run = { t0: null, d: 0.8, x0: 8, v0: 0 };
      __sim.program = (t) => { const r = window.__run; if (r.t0 === null) r.t0 = t; const u = t - r.t0 - r.d;
        let x = r.x0 + (u > 0 ? r.v0 * u + 0.5 * 62 * u * u : 0); if (u > 1.9) x = r.x0 + r.v0 * 1.9 + 0.5 * 62 * 1.9 * 1.9;
        return [(Math.round((x + (Math.random() - 0.5) * 0.08) * 10) / 10).toFixed(1)]; };
      document.getElementById('var1Name').value = 'Posición (cm)'; document.getElementById('var1Name').dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.click('#connectBtn'); await sleep(page, 700);
    await page.click('#tiradasBtn'); await sleep(page, 600);
    await shot(page, 'e01-tiradas-inicio');
    const tirada = async (d, x0, v0, ms = 3300) => {
      await page.evaluate(([d, x0, v0]) => { window.__run = { t0: null, d, x0, v0 }; }, [d, x0, v0]);
      await page.click('#collectBtn'); await sleep(page, ms); await page.click('#stopBtn'); await sleep(page, 1100);
    };
    await tirada(0.8, 8, 0);
    await shot(page, 'e02-tirada-marcar');
    const usar = async () => { const b = page.locator('#runsPending button', { hasText: 'USAR SELECCIÓN' }); if (await b.isVisible().catch(() => false)) { await b.click(); await sleep(page, 700); } await okDialog(page); };
    await usar();
    await tirada(1.0, 9.5, 2); await usar();
    await tirada(0.6, 7.2, 0); await usar();
    await shot(page, 'e03-tiradas-calibradas');
    for (const [d, x0, v0] of [[0.9, 8.4, 1], [0.7, 10.2, 0], [1.1, 7.8, 3], [0.85, 9.1, 0]]) { await tirada(d, x0, v0); await okDialog(page); }
    await sleep(page, 600);
    await shot(page, 'e04-tiradas-sumadas');
    await shot(page, 'e05-tiradas-franja', { sel: '#runsStrip', pad: 6 });
    await page.click('#runsViewAllBtn'); await sleep(page, 900);
    await shot(page, 'e06-tiradas-todas', { sel: '#runsAllModal .modal-content', pad: 12 });
    await page.evaluate(() => runsCloseAll());
    console.log('  resultado:', (await page.textContent('#runsResult')).slice(0, 220));
    await browser.close();
  });

  // ================= ESPACIOS DE TRABAJO + HISTORIAL =================
  await bloque('espacios', async () => {
    const { browser, page } = await start();
    // renombrar el espacio activo por el cuadro de diálogo del sitio (clic en ✎)
    const renombrar = async (nombre, captura) => {
      await page.click('.ws-tab.active [data-ws-tool="rename"]'); await sleep(page, 500);
      const inp = page.locator('#inf-dialog input').first();
      await inp.fill(nombre);
      if (captura) await shot(page, captura, { sel: '.inf-dialog-box', pad: 14 }).catch(() => {});
      await page.click('#inf-dialog-ok'); await sleep(page, 500);
    };
    await importCsv(page, 'carrito_plano_inclinado.csv');
    await renombrar('Plano a 4°');
    await page.click('.ws-add'); await sleep(page, 700);
    await importCsv(page, 'carrito_mayor_inclinacion.csv');
    await renombrar('Plano a 6°');
    await page.click('.ws-add'); await sleep(page, 700);
    await importCsv(page, 'pendulo_aceleracion.csv');
    await renombrar('Péndulo', 'h00-espacio-renombrar');
    await shot(page, 'h01-espacios');
    await mark(page, [{ sel: '.ws-tab.active', n: 1, pos: 'b' }, { sel: '.ws-tab.active [data-ws-tool="rename"]', n: 2, pos: 't' }, { sel: '.ws-tab.active [data-ws-tool="dup"]', n: 3, pos: 'b' },
      { sel: '.ws-tab.active [data-ws-tool="close"], .ws-tab.active [data-ws-tool="remove"]', n: 4, pos: 't' }, { sel: '.ws-add', n: 5, pos: 'b' }]);
    await shot(page, 'h02-espacios-barra', { sel: '.ws-bar', pad: 26 });
    await unmark(page);
    // versiones con nombre + historial
    await page.evaluate(() => Informe.autosaveNow && Informe.autosaveNow()); await sleep(page, 800);
    for (const n of ['Datos crudos', 'Sin los primeros puntos', 'Ajuste final']) {
      const pr = page.evaluate(() => FbitHistorial.saveNamed());
      await sleep(page, 500);
      const inp = page.locator('#inf-dialog input').first();
      if (await inp.isVisible().catch(() => false)) { if (n === 'Ajuste final') await shot(page, 'h03-version-nombre', { sel: '.inf-dialog-box', pad: 14 }).catch(() => {}); await inp.fill(n); await page.click('#inf-dialog-ok'); }
      await pr.catch(() => {}); await sleep(page, 700);
    }
    await page.evaluate(() => FbitHistorial.openModal()); await sleep(page, 1200);
    await shot(page, 'h04-historial');
    await browser.close();
  });
  // ================= DEPURACIÓN: tiempo cero =================
  await bloque('t0', async () => {
    const { browser, page } = await start({ sim: true });
    // captura con un rato de reposo antes del movimiento: el tiempo cero conviene ponerlo donde arranca
    await page.evaluate(() => { __sim.rate = 20; __sim.sendTime = true; window.__t0 = null;
      __sim.program = (t) => { if (window.__t0 === null) window.__t0 = t; const u = t - window.__t0 - 1.2; return [(8 + (u > 0 ? 0.5 * 62 * u * u : 0) + (Math.random() - 0.5) * 0.5).toFixed(2)]; }; });
    await page.click('#connectBtn'); await sleep(page, 4400);   // CAPTURAR parpadea ~4 s al conectar: esperar a que quede quieto
    await page.evaluate(() => { window.__t0 = null; });
    await page.click('#collectBtn'); await sleep(page, 3300);
    await page.click('#stopBtn'); await sleep(page, 1000);
    const k = await page.evaluate(() => state.rawData.findIndex(d => d.values[0] > 9.2) - 1);
    const p = await pointXY(page, 0, Math.max(1, k)); await page.mouse.click(p.x, p.y); await sleep(page, 400);
    await openSection(page, 'DEPURACIÓN DE DATOS'); await panelScrollTo(page, '#tzeroBlock', 'center');
    await shot(page, 'g25-t0-antes');
    await page.click('#tzeroSelectedBtn'); await sleep(page, 900);
    await page.evaluate(() => clearAllSelection()); await sleep(page, 300);
    await shot(page, 'g26-t0-despues');
    await browser.close();
  });
})().catch(e => { console.error(e); process.exit(1); });
