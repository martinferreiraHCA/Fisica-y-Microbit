// Capturas de VIDEO + MOVIMIENTO (EXTRAS) con un video sintético de un tiro oblicuo (.tmp/video/tiro.webm).
const path = require('path');
const { start, shot, sleep, VIDEO, clipOfText } = require('./harness');
(async () => {
  const { browser, page } = await start();
  await page.click('#extrasBtn'); await page.click('#btn-videomov'); await sleep(page, 1200);
  await shot(page, 'o01-video-inicio');

  await page.setInputFiles('#vm-file-input', path.join(VIDEO, 'tiro.webm')); await sleep(page, 4000);
  await shot(page, 'o02-video-cargado');

  // posición en pantalla de un punto del video (coordenadas en píxeles del archivo, 1280×720)
  const P = async (vx, vy) => page.evaluate(([vx, vy]) => {
    const v = document.getElementById('vm-video'), r = v.getBoundingClientRect();
    const s = Math.min(r.width / v.videoWidth, r.height / v.videoHeight);
    const ox = r.left + (r.width - v.videoWidth * s) / 2, oy = r.top + (r.height - v.videoHeight * s) / 2;
    return { x: ox + vx * s, y: oy + vy * s };
  }, [vx, vy]);
  const tocar = async (vx, vy) => { const p = await P(vx, vy); await page.mouse.click(p.x, p.y); await sleep(page, 350); };
  const guia = () => page.evaluate(() => { const g = document.querySelector('.vm-panel [class*=guide]'); return g ? g.innerText.replace(/\s+/g, ' ').slice(0, 170) : ''; });

  // ---------- paso 2: escala (la regla de 1 m: de (71, 640) a (71, 260)) ----------
  await page.click('#vm-step2'); await sleep(page, 600);
  if (!(await page.locator('#vm-tool-scale').isVisible())) console.log('  (ESCALA no visible)'); else await page.click('#vm-tool-scale').catch(() => {});
  await sleep(page, 400);
  await tocar(71, 640);
  await shot(page, 'o03-escala-extremo');
  await page.click('#vm-place'); await sleep(page, 400);
  await tocar(71, 260); await page.click('#vm-place'); await sleep(page, 700);
  await page.fill('#vm-scale-len', '1'); await sleep(page, 200);
  const c = await clipOfText(page, 'Calibrar la escala', { minW: 300, minH: 160 });
  await shot(page, 'o04-escala-dialogo', c ? { clip: c } : {});
  await page.click('#vm-scale-ok'); await sleep(page, 800);
  console.log('  guía:', await guia());
  // grilla sobre el video
  if (await page.locator('#vm-grid-btn').isVisible()) { await page.click('#vm-grid-btn'); await sleep(page, 500); }
  await shot(page, 'o05-escala-lista');
  if (await page.locator('#vm-grid-btn').isVisible()) { await page.click('#vm-grid-btn'); await sleep(page, 300); }

  // ---------- paso 3: marcar puntos ----------
  await page.click('#vm-step3'); await sleep(page, 600);
  // ir al cuadro 20 (cuando la pelota sale del lanzador)
  await page.click('#vm-fwd10'); await page.click('#vm-fwd10'); await sleep(page, 700);
  const bola = (i) => { const t = Math.max(0, (i - 20) / 30); const x = 0.25 + 1.75 * t, y = 0.30 + 3.55 * t - 4.9 * t * t; return [120 + x * 380, 640 - y * 380]; };
  if (await page.locator('#vm-tool-mark').isVisible()) await page.click('#vm-tool-mark').catch(() => {});
  await sleep(page, 300);
  // tres puntos a mano
  for (let i = 20; i < 23; i++) { const [bx, by] = bola(i); await tocar(bx, by); if (i === 22) await shot(page, 'o06-marcar-mira'); await page.click('#vm-place'); await sleep(page, 600); }
  await shot(page, 'o07-marcar-tres-puntos');
  // el resto con seguimiento automático por color
  if (await page.locator('#vm-tool-auto').isVisible()) {
    await page.click('#vm-tool-auto'); await sleep(page, 400);
    const [bx, by] = bola(23); await tocar(bx, by); await page.click('#vm-place'); await sleep(page, 900);
  }
  const hayDialogo = await page.locator('#vm-auto-go').isVisible().catch(() => false);
  if (hayDialogo) {
    const c2 = await clipOfText(page, 'Seguimiento automático', { minW: 300, minH: 200 });
    await shot(page, 'o08-auto-dialogo', c2 ? { clip: c2 } : {});
    await page.click('#vm-auto-go');
    await page.waitForFunction(() => /completo|detenido|registrados/i.test((document.querySelector('.vm-panel [class*=guide]') || {}).innerText || ''), null, { timeout: 60000 }).catch(() => console.log('  (el seguimiento no avisó que terminó)'));
    await sleep(page, 800);
  } else console.log('  (no se abrió el diálogo de seguimiento automático)');
  console.log('  guía:', await guia());
  await shot(page, 'o09-puntos-marcados');

  // ---------- paso 4: analizar ----------
  await page.click('#vm-step4'); await sleep(page, 900);
  const chip = (txt) => page.locator('.vm-panel button.vm-chip:visible').filter({ hasText: new RegExp('^' + txt + '$') }).first().click().catch(() => console.log('  (sin chip ' + txt + ')'));
  await chip('Parábola'); await sleep(page, 800);
  await shot(page, 'o10-analizar-y-t');
  const elegir = async (rx) => { const v = await page.evaluate((src) => { const o = [...document.querySelectorAll('#vm-chart-sel option')].find(o => new RegExp(src).test(o.textContent)); return o ? o.value : null; }, rx); if (v) { await page.selectOption('#vm-chart-sel', v); await sleep(page, 800); } return v; };
  await elegir('Trayectoria'); await shot(page, 'o11-trayectoria', { sel: '.vm-panel', pad: 0 });
  await elegir('v_y'); await chip('Alto'); await sleep(page, 600); await chip('Recta'); await sleep(page, 600);
  const lado = await page.evaluate(() => { const t = document.getElementById('vm-tab-graficas'); let c = t; while (c && c.getBoundingClientRect().height < 400) c = c.parentElement; const r = c.getBoundingClientRect(); return { x: r.x - 6, y: r.y - 6, width: Math.min(r.width + 12, innerWidth - r.x + 6), height: Math.min(r.height + 12, innerHeight - r.y + 6) }; });
  await shot(page, 'o12-velocidad', { clip: lado });
  await elegir('Energ'); await shot(page, 'o13-energias', { clip: lado });
  await page.click('#vm-tab-tabla'); await sleep(page, 700);
  await shot(page, 'o14-tabla', { clip: lado });
  await page.click('#vm-tab-microbit'); await sleep(page, 600);
  await shot(page, 'o15-microbit', { clip: lado });
  await page.click('#vm-tab-graficas'); await sleep(page, 400);
  // vectores de velocidad sobre el video
  const mas = page.locator('#vm-more-btn'); if (await mas.isVisible().catch(() => false)) { await mas.click(); await sleep(page, 400); }
  if (await page.locator('#vm-show-vectors').isVisible().catch(() => false)) { await page.click('#vm-show-vectors'); await sleep(page, 700); await elegir('y \\(t\\)'); await shot(page, 'o16-vectores'); }
  // ayuda
  await page.click('#vm-help-btn'); await sleep(page, 700);
  await shot(page, 'o17-ayuda');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
