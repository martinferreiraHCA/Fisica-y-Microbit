// Utilidades compartidas por los scripts de capturas del manual (Playwright + Chromium).
//
// Requisitos: el sitio servido en http://127.0.0.1:8765  (python3 -m http.server 8765 --bind 127.0.0.1
// desde la raíz del repositorio) y, para las capturas con cámara o video, haber corrido genvideo.py.
//
// Las capturas crudas (a 2×) quedan en .tmp/crudas; optimizar.py las pasa a ../img.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE = process.env.FBIT_URL || 'http://127.0.0.1:8765';
const TMP = path.join(__dirname, '.tmp');
const RAW = path.join(TMP, 'crudas');
const VIDEO = path.join(TMP, 'video');
const DATOS = path.join(__dirname, '..', 'datos');
fs.mkdirSync(RAW, { recursive: true });

/**
 * Abre el navegador y carga una página del sitio.
 *  opts.sim     -> micro:bit simulada por USB (ver sim.js)
 *  opts.camera  -> cámara de mentira que reproduce .tmp/video/pendulo.mjpeg
 *  opts.url     -> ruta a abrir (por defecto /index.html)
 *  opts.viewport, opts.scale (2 por defecto: capturas nítidas para imprimir)
 */
async function start(opts = {}) {
  const args = opts.camera ? ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
    '--use-file-for-fake-video-capture=' + path.join(VIDEO, opts.camera === true ? 'pendulo.mjpeg' : opts.camera)] : [];
  const browser = await chromium.launch({ args: ['--lang=es-ES', ...args] });
  const ctx = await browser.newContext({
    viewport: opts.viewport || { width: 1440, height: 900 },
    deviceScaleFactor: opts.scale || 2, locale: 'es-ES', acceptDownloads: true,
    permissions: opts.camera ? ['camera'] : [],
    ...(opts.context || {}),
  });
  const page = await ctx.newPage();
  if (opts.sim) await page.addInitScript({ path: path.join(__dirname, 'sim.js') });
  // No enviar visitas de prueba al contador de visitas de la página.
  await ctx.route(/googletagmanager|google-analytics/, r => r.abort());
  page.on('pageerror', e => console.log('PAGEERR:', String(e).slice(0, 220)));
  if (opts.logConsole) page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE:', m.text().slice(0, 220)); });
  await page.goto(BASE + (opts.url || '/index.html'), { waitUntil: 'load', timeout: 90000 });
  await page.waitForTimeout(opts.wait || 2500);
  return { browser, ctx, page };
}

const sleep = (page, ms) => page.waitForTimeout(ms);

/** Rectángulo (en px CSS) de un selector, con margen; recortado a la ventana. */
async function clipOf(page, selector, pad = 0) {
  const vp = page.viewportSize();
  const b = await page.locator(selector).first().boundingBox();
  if (!b) throw new Error('sin caja para ' + selector);
  const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad);
  return { x, y, width: Math.min(vp.width - x, b.width + 2 * pad), height: Math.min(vp.height - y, b.height + 2 * pad) };
}

/** Unión de las cajas de varios selectores (para recortar "desde este botón hasta aquel menú"). */
async function clipUnion(page, selectors, pad = 0) {
  const vp = page.viewportSize();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of selectors) {
    const b = await page.locator(s).first().boundingBox();
    if (!b) continue;
    x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
  }
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(vp.width, x1 + pad); y1 = Math.min(vp.height, y1 + pad);
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

/**
 * Guarda una captura en .tmp/crudas/<nombre>.png
 *  o.clip      -> rectángulo {x,y,width,height}
 *  o.sel       -> recorta al selector (o lista de selectores: su unión), con o.pad de margen
 *  o.fullPage  -> página entera
 *  o.keepMouse -> no mover el puntero antes de capturar
 */
async function shot(page, name, o = {}) {
  let clip = o.clip;
  if (o.sel) clip = Array.isArray(o.sel) ? await clipUnion(page, o.sel, o.pad || 0) : await clipOf(page, o.sel, o.pad || 0);
  // sacar el puntero de encima de los botones (si no, alguno sale "resaltado"); o.keepMouse lo deja donde está
  if (!o.keepMouse) { const vp = page.viewportSize(); await page.mouse.move(Math.round(vp.width * 0.42), vp.height - 2); await page.waitForTimeout(120); }
  await page.screenshot({ path: path.join(RAW, name + '.png'), clip, fullPage: !!o.fullPage });
  console.log('  captura', name);
}

/**
 * Pone llamadas numeradas sobre la pantalla (círculo negro con número) junto a cada elemento.
 *  items: [{ sel, n, pos }]   pos: 'tl' (por defecto) | 'tr' | 'bl' | 'br' | 'l' | 'r' | 't' | 'b' | 'c'
 *  o.box: true dibuja además un recuadro alrededor del elemento.
 */
async function mark(page, items, o = {}) {
  await page.evaluate(([items, o]) => {
    let layer = document.getElementById('__marcas');
    if (!layer) {
      layer = document.createElement('div'); layer.id = '__marcas';
      layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
      document.body.appendChild(layer);
    }
    for (const it of items) {
      const el = typeof it.sel === 'string' ? document.querySelector(it.sel) : null;
      const r = el ? el.getBoundingClientRect() : { left: it.x, top: it.y, right: it.x + (it.w || 0), bottom: it.y + (it.h || 0), width: it.w || 0, height: it.h || 0 };
      if (el && r.width === 0 && r.height === 0) continue;
      if (o.box || it.box) {
        const bx = document.createElement('div');
        bx.style.cssText = `position:fixed;left:${r.left - 3}px;top:${r.top - 3}px;width:${r.width + 6}px;height:${r.height + 6}px;border:2.5px solid #e53935;border-radius:4px;box-sizing:border-box;`;
        layer.appendChild(bx);
      }
      const pos = it.pos || 'tl', S = 22;
      const cx = { tl: r.left, bl: r.left, l: r.left - S / 2 - 2, tr: r.right, br: r.right, r: r.right + S / 2 + 2, t: (r.left + r.right) / 2, b: (r.left + r.right) / 2, c: (r.left + r.right) / 2 }[pos];
      const cy = { tl: r.top, tr: r.top, t: r.top - S / 2 - 2, bl: r.bottom, br: r.bottom, b: r.bottom + S / 2 + 2, l: (r.top + r.bottom) / 2, r: (r.top + r.bottom) / 2, c: (r.top + r.bottom) / 2 }[pos];
      const d = document.createElement('div');
      d.textContent = it.n;
      d.style.cssText = `position:fixed;left:${cx - S / 2}px;top:${cy - S / 2}px;width:${S}px;height:${S}px;border-radius:50%;background:#e53935;color:#fff;` +
        `font:700 12.5px/22px -apple-system,Segoe UI,Arial,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff, 0 1px 4px rgba(0,0,0,.45);`;
      layer.appendChild(d);
    }
  }, [items, o]);
}
const unmark = (page) => page.evaluate(() => { const l = document.getElementById('__marcas'); if (l) l.remove(); });

/** Cierra el cuadro de aviso propio del sitio («Aceptar») si está abierto. */
async function okDialog(page) {
  const ok = page.locator('#inf-dialog-ok');
  if (await ok.isVisible().catch(() => false)) { await ok.click(); await page.waitForTimeout(300); }
}

/** Importa un CSV de ../datos por el diálogo IMPORTAR CSV del sitio. mode: 'replace' | 'compare' */
async function importCsv(page, file, { mode = 'replace', name, keepDialog = false } = {}) {
  await page.evaluate(() => openImportDialog());
  await page.waitForTimeout(300);
  await page.setInputFiles('#importFile', path.join(DATOS, file));
  await page.waitForTimeout(500);
  await page.check(`input[name="importMode"][value="${mode}"]`);
  if (name) await page.fill('#importSetName', name);
  if (keepDialog) return;
  await page.click('#importConfirmBtn');
  await page.waitForTimeout(900);
  await okDialog(page);
}

/** Abre una sección del panel lateral (por el texto de su encabezado) y pliega las demás, salvo las de `keep`. */
async function openSection(page, title, { keep = [] } = {}) {
  await page.evaluate(([title, keep]) => {
    document.querySelectorAll('.side-panel .panel-section').forEach(sec => {
      const h = sec.querySelector('.section-header'), c = sec.querySelector('.section-content');
      if (!h || !c) return;
      const t = h.textContent.replace(/[▶▼]/g, '').trim();
      const want = t === title || keep.includes(t);
      const collapsed = c.classList.contains('collapsed');
      if (want && collapsed) h.click();
      if (!want && !collapsed) h.click();
    });
  }, [title, keep]);
  await page.waitForTimeout(400);
}

/** Caja de una sección del panel lateral (para recortarla). Usar con una ventana alta para que entre completa. */
async function sectionClip(page, title, maxH = 4000) {
  const b = await page.evaluate((t) => {
    const sec = [...document.querySelectorAll('.side-panel .panel-section')].find(s => s.querySelector('.section-header').textContent.replace(/[▶▼]/g, '').trim() === t);
    const r = sec.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height };
  }, title);
  return { x: b.x, y: b.y, width: b.width, height: Math.min(b.height, maxH) };
}

/** Conecta la micro:bit simulada y deja listo CAPTURAR. program: texto de una función (t, n) => [valores] */
async function simConnect(page, { rate = 20, program, sendTime = true } = {}) {
  await page.evaluate(([rate, program, sendTime]) => {
    __sim.rate = rate; __sim.sendTime = sendTime;
    if (program) __sim.program = (0, eval)('(' + program + ')');
  }, [rate, program, sendTime]);
  await page.click('#connectBtn');
  await page.waitForTimeout(900);
}

/** En las capturas con cámara, la lista muestra la ruta del video de prueba: se reemplaza por un nombre de cámara. */
const fixCameraLabel = (page) => page.evaluate(() => {
  document.querySelectorAll('#cameraSelect option').forEach((o, i) => { if (o.value) o.textContent = i <= 1 ? 'Cámara web integrada' : 'Cámara ' + i; });
});

/** Coordenadas (px de pantalla) del punto de datos k de la gráfica g (dataset 0). */
const pointXY = (page, g, k) => page.evaluate(([g, k]) => {
  const ch = state.charts[g], r = ch.canvas.getBoundingClientRect(), el = ch.getDatasetMeta(0).data[k];
  return { x: r.left + el.x, y: r.top + el.y };
}, [g, k]);

/** Caja (px de pantalla) del lienzo de la gráfica g. */
const chartBox = (page, g = 0) => page.evaluate((g) => { const r = state.charts[g].canvas.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }, g);

/** Lleva un elemento del panel lateral a la vista (el panel tiene su propio desplazamiento). */
async function panelScrollTo(page, sel, block = 'start') {
  await page.evaluate(([sel, block]) => { const el = document.querySelector(sel); if (el) el.scrollIntoView({ block }); window.scrollTo(0, 0); }, [sel, block]);
  await page.waitForTimeout(350);
}

/**
 * Captura una sección entera del panel lateral. Si es muy alta la parte en trozos (nombre-a, nombre-b…),
 * cortando entre controles, para poder ponerlos lado a lado en el manual. Devuelve cuántos trozos hizo.
 * Necesita una ventana alta (p. ej. 1440×2600) para que la sección entre sin desplazamiento.
 */
async function sectionShots(page, title, name, maxPiece = 800) {
  const info = await page.evaluate((t) => {
    const sec = [...document.querySelectorAll('.side-panel .panel-section')].find(s => s.querySelector('.section-header').textContent.replace(/[▶▼]/g, '').trim() === t);
    const r = sec.getBoundingClientRect();
    const cuts = new Set();
    const walk = (el, depth) => { for (const c of el.children) { const b = c.getBoundingClientRect(); if (b.height > 0) cuts.add(Math.round(b.bottom + 3)); if (depth < 2 && b.height > 160) walk(c, depth + 1); } };
    walk(sec.querySelector('.section-content'), 0);
    return { x: r.x, y: r.y, width: r.width, height: r.height, cuts: [...cuts].sort((a, b) => a - b) };
  }, title);
  const n = Math.max(1, Math.ceil(info.height / maxPiece));
  const edges = [info.y];
  for (let k = 1; k < n; k++) {
    const target = info.y + info.height * k / n;
    edges.push(info.cuts.reduce((best, c) => Math.abs(c - target) < Math.abs(best - target) ? c : best, info.cuts[0] || target));
  }
  edges.push(info.y + info.height);
  for (let k = 0; k < n; k++) {
    await shot(page, n === 1 ? name : name + '-' + 'abcdef'[k], { clip: { x: info.x, y: edges[k], width: info.width, height: edges[k + 1] - edges[k] } });
  }
  return n;
}

/**
 * Recorte de la ventana (cuadro de diálogo, panel flotante…) que contiene un texto dado: busca el elemento
 * visible con ese texto y sube hasta el primer contenedor con fondo propio y tamaño de ventana.
 * Sirve para ventanas sin id. Devuelve null si no la encuentra.
 */
async function clipOfText(page, text, { pad = 12, minW = 380, minH = 200, frame = null } = {}) {
  const ctx = frame || page;
  const b = await ctx.evaluate(([text, minW, minH]) => {
    const all = [...document.querySelectorAll('h1,h2,h3,h4,div,span,b,strong,button,p,summary,label,header')];
    const el = all.filter(e => e.getBoundingClientRect().width > 0 && e.children.length <= 3 && (e.textContent || '').trim().toLowerCase().includes(text.toLowerCase()))
      .sort((a, b) => a.textContent.length - b.textContent.length)[0];
    if (!el) return null;
    let c = el.parentElement;
    while (c && c !== document.body) {
      const r = c.getBoundingClientRect(), st = getComputedStyle(c);
      if (r.width >= minW && r.height >= minH && st.backgroundColor !== 'rgba(0, 0, 0, 0)' && r.width < innerWidth - 24) return { x: r.x, y: r.y, width: r.width, height: r.height };
      c = c.parentElement;
    }
    return null;
  }, [text, minW, minH]);
  if (!b) return null;
  const vp = page.viewportSize();
  const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad);
  return { x, y, width: Math.min(vp.width - x, b.width + 2 * pad), height: Math.min(vp.height - y, b.height + 2 * pad) };
}

module.exports = { clipOfText, panelScrollTo, sectionShots, pointXY, chartBox, start, shot, clipOf, clipUnion, mark, unmark, okDialog, importCsv, openSection, sectionClip, simConnect, fixCameraLabel, sleep, BASE, RAW, VIDEO, DATOS, TMP };
