// Sirve el sitio desde el disco dentro de Playwright, sin levantar un servidor: las páginas se
// piden a https://fisicabit.test/… y cada pedido se contesta con el archivo del repositorio.
// Así el navegador las trata como un sitio seguro (AudioWorklet, Web Serial y Bluetooth andan).
const path = require('path');
const fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..');
const ORIGIN = 'https://fisicabit.test';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.hex': 'application/octet-stream', '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/plain; charset=utf-8', '.ts': 'text/plain; charset=utf-8' };
async function serve(context) {
  await context.route(ORIGIN + '/**', async (route) => {
    const u = new URL(route.request().url());
    let rel = decodeURIComponent(u.pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      return route.fulfill({ status: 404, body: 'not found' });
    }
    const ext = path.extname(file).toLowerCase();
    return route.fulfill({ status: 200, contentType: TYPES[ext] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
}
// Carpeta para capturas y descargas de las pruebas (fuera del repositorio)
const SALIDA = path.join(require('os').tmpdir(), 'fisicabit-generador-pruebas');
fs.mkdirSync(SALIDA, { recursive: true });
module.exports = { serve, ORIGIN, ROOT, SALIDA };
