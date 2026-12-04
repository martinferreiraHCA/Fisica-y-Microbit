/* Generador de señales y osciloscopio · fisicabit
   Grabado del programa en la micro:bit por USB, en un clic (WebUSB), con la librería oficial
   de la Micro:bit Educational Foundation (@microbit/microbit-connection, licencia MIT).
   Lo usan las dos páginas: el generador y el osciloscopio. */

export const URL_GRABADOR = 'https://cdn.jsdelivr.net/npm/@microbit/microbit-connection@0.1.0/+esm';
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lim = (v, a, b) => Math.min(b, Math.max(a, v));

let grabador = null;
// Baja la librería por adelantado (al abrir el cuadro), así el clic de «Grabar» no espera
export function precargar() {
  if (!grabador && navigator.usb) grabador = import(URL_GRABADOR).catch(() => { grabador = null; return null; });
  return grabador;
}
export function errorGrabado(e) {
  const n = (e && e.name) || '', m = (e && e.message) || String(e);
  if (n === 'NotFoundError' || /no device selected|cancel/i.test(m)) return 'No elegiste ninguna micro:bit. Conectala por USB y probá de nuevo.';
  if (/secur|denied|permission|gesture/i.test(m)) return 'El navegador bloqueó el acceso al USB. Tocá de nuevo «Grabar por USB» y aceptá el permiso.';
  if (/claim interface|in use|busy|access/i.test(m)) return 'La micro:bit está ocupada por otro programa o por otra pestaña (¿MakeCode abierto?). Cerralos y probá de nuevo.';
  return 'No se pudo grabar por USB (' + esc(m) + '). Descargá el .hex y arrastralo al disco MICROBIT.';
}
// Graba el .hex de `url`. o = { estado(html, clase), barra (elemento .prog-b), antes() para soltar la placa }
export async function grabarHex(url, o) {
  const barra = o.barra, estado = o.estado || (() => {});
  if (!navigator.usb) { estado('Este navegador no puede grabar por USB. Usá Chrome o Edge en una computadora, o descargá el .hex y arrastralo al disco <b>MICROBIT</b>.', 'err'); return false; }
  barra.hidden = false; barra.classList.add('sin'); barra.firstElementChild.style.width = '';
  estado('Preparando el grabador…');
  const mc = await precargar();
  if (!mc) { barra.hidden = true; estado('No se pudo cargar el grabador (¿sin internet?). Descargá el .hex y arrastralo al disco <b>MICROBIT</b>.', 'err'); return false; }
  if (o.antes) await o.antes();
  let usb = null;
  try {
    estado('Elegí la micro:bit en la ventana del navegador…');
    usb = mc.createWebUSBConnection();
    await usb.connect();
    estado('Leyendo el programa…');
    const r = await fetch(url);
    if (!r.ok) throw new Error('no se encontró el archivo .hex');
    const hex = await r.text();
    if (hex.indexOf(':') < 0) throw new Error('el archivo .hex no es válido');
    estado('Grabando… <b>no desconectes la placa</b>.');
    await usb.flash(mc.createUniversalHexFlashDataSource(hex), {
      partial: true,
      progress: (p) => { if (p == null || isNaN(p)) return; barra.classList.remove('sin'); barra.firstElementChild.style.width = lim(p <= 1 ? p * 100 : p, 0, 100).toFixed(0) + '%'; }
    });
    barra.classList.remove('sin'); barra.firstElementChild.style.width = '100%';
    estado('<b>Listo.</b> El programa quedó grabado: la placa muestra una raya. Cerrá este cuadro y tocá «Conectar».');
    return true;
  } catch (e) {
    barra.hidden = true;
    estado(errorGrabado(e), 'err');
    return false;
  } finally {
    try { if (usb) await usb.disconnect(); } catch (_) { /* ya estaba suelta */ }
    barra.classList.remove('sin');
  }
}
