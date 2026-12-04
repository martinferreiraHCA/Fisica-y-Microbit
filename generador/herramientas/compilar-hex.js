// Compila una variante del programa en el editor oficial de MakeCode (makecode.microbit.org),
// igual que lo haría una persona: abre el proyecto, toca «Descargar» y guarda el .hex en la
// carpeta del generador (generador-usb.hex o generador-bluetooth.hex).
// Uso: node compilar-hex.js usb      node compilar-hex.js bt      (necesita Playwright e internet)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { variante } = require('./simulador.js');
const { SALIDA: OUT } = require('./servir.js');
const variant = process.argv[2] === 'bt' ? 'bt' : 'usb';
const code = variante(variant);

const cfg = {
  name: variant === 'bt' ? 'Generador de señales (Bluetooth)' : 'Generador de señales',
  description: 'Programa de la micro:bit para el generador de señales de fisicabit.com',
  dependencies: variant === 'bt' ? { core: '*', bluetooth: '*' } : { core: '*' },
  files: ['main.ts', 'README.md'],
  preferredEditor: 'tsprj'
};
if (variant === 'bt') cfg.yotta = { config: { 'microbit-dal': { bluetooth: { open: 1, whitelist: 0, security_level: null } } } };
const now = Math.floor(Date.now() / 1000);
const proj = {
  header: { id: 'fb-gen-' + variant + '-0001', name: cfg.name, meta: {}, editor: 'tsprj', pubId: '', pubCurrent: false, target: 'microbit', targetVersion: '9.1.2', recentUse: now, modificationTime: now, path: 'generador-' + variant, cloudCurrent: false, saveId: null, githubCurrent: false },
  text: { 'main.ts': code, 'pxt.json': JSON.stringify(cfg, null, 4), 'README.md': '' }
};
const HOST = `<!doctype html><html><body style="margin:0"><iframe id="f" style="width:1380px;height:860px;border:0"></iframe><script>
const ORIGIN = 'https://makecode.microbit.org', proj = ${JSON.stringify(proj)};
const f = document.getElementById('f'); window.__log = []; window.__saves = 0;
function post(m) { f.contentWindow.postMessage(m, ORIGIN); }
function abrir() { if (window.__opened) return; window.__opened = true; post({ type: 'pxteditor', action: 'openheader', response: false, headerId: proj.header.id }); }
window.addEventListener('message', function (ev) {
  if (ev.origin !== ORIGIN) return; var m = ev.data; if (!m) return; window.__log.push((m.type || '') + ':' + (m.action || ''));
  if (m.type !== 'pxthost' || !m.action) return;
  if (m.action === 'workspacesync') { post({ type: 'pxthost', action: m.action, id: m.id, response: true, success: true, projects: [proj], controllerId: 'fisicabit-prueba' }); return; }
  if (m.action === 'workspacesave') { window.__saves++; window.__saved = m.project; }
  if (m.action === 'workspaceloaded') setTimeout(abrir, 5000);
  if (m.action === 'editorcontentloaded') abrir();
  if (m.response) post({ type: 'pxthost', action: m.action, id: m.id, response: true, success: true });
});
f.src = ORIGIN + '/?controller=1&lang=en';
</script></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1380, height: 860 }, acceptDownloads: true });
  await ctx.route('https://fisicabit.test/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HOST }));
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') console.log('[consola]', m.text().slice(0, 200)); });
  await page.goto('https://fisicabit.test/_mk.html');
  const shot = (n) => page.screenshot({ path: path.join(OUT, variant + '-' + n + '.png') });
  let frame = null;
  for (let i = 0; i < 60 && !frame; i++) { await page.waitForTimeout(1000); frame = page.frames().find(fr => /makecode\.microbit\.org/.test(fr.url())); }
  if (!frame) { console.log('no cargó el editor'); await shot('sin-editor'); await browser.close(); process.exit(2); }
  // esperar a que el proyecto esté abierto (aparece el botón de descarga)
  let listo = false;
  for (let i = 0; i < 90; i++) {
    await page.waitForTimeout(1000);
    const log = await page.evaluate(() => window.__log.join(' '));
    const hay = await frame.locator('#downloadArea button, .download-button').count().catch(() => 0);
    if (i % 10 === 0) console.log('t=' + i + 's', 'botones:', hay, '| mensajes:', log.slice(-160));
    if (hay > 0 && /editorcontentloaded/.test(log) && await page.evaluate(() => !!window.__opened)) { listo = true; break; }
  }
  await page.waitForTimeout(6000);
  await shot('editor');
  if (!listo) { console.log('el proyecto no abrió'); await browser.close(); process.exit(3); }
  const titulo = await frame.locator('#fileNameInput2, input#fileNameInput2').inputValue().catch(() => '?');
  console.log('proyecto abierto:', titulo);
  const dl = page.waitForEvent('download', { timeout: 120000 }).catch(e => null);
  await frame.locator('#downloadArea .download-button, #downloadArea button').first().click();
  const d = await dl;
  await page.waitForTimeout(1500);
  await shot('descarga');
  if (!d) { console.log('NO hubo descarga (¿errores de compilación?)'); const txt = await frame.locator('body').innerText().catch(() => ''); console.log(txt.slice(0, 600)); await browser.close(); process.exit(4); }
  const dest = path.join(__dirname, '..', variant === 'bt' ? 'generador-bluetooth.hex' : 'generador-usb.hex');
  await d.saveAs(dest);
  const st = fs.statSync(dest), head = fs.readFileSync(dest, 'utf8').slice(0, 60).replace(/\r?\n/g, ' ');
  console.log('descargado:', d.suggestedFilename(), '→', dest, st.size, 'bytes | inicio:', head);
  await browser.close();
})().catch(e => { console.log('ERROR', e.message); process.exit(1); });
