// micro:bit simulada para las capturas del manual.
// Reemplaza navigator.serial (USB) y navigator.bluetooth (BLE) por una placa de mentira que envía
// líneas "tiempo,valor1,valor2…" igual que lo haría la micro:bit. Así la página recorre su camino
// real de conexión y captura, y las capturas muestran los estados verdaderos de la interfaz.
// Se inyecta con page.addInitScript({ path: 'sim.js' }).
(() => {
  const enc = new TextEncoder();
  const sim = {
    rate: 20,            // líneas por segundo
    sendTime: true,      // la "placa" envía input.runningTime() como primer valor
    program: (t) => [0], // función (t en segundos desde que arrancó la placa, n) -> [valores]
    boot: null, n: 0, timer: null, ctrl: null,
    emit(text) { if (sim.ctrl) sim.ctrl.enqueue(enc.encode(text)); },   // enviar una línea a mano
  };
  function tick() {
    const ms = Math.round(performance.now() - sim.boot);
    let vals; try { vals = sim.program(ms / 1000, sim.n++); } catch (e) { vals = null; }
    if (!vals) return;
    sim.emit((sim.sendTime ? ms + ',' : '') + vals.join(',') + '\n');
  }
  let readable = null;
  const port = {
    async open() {
      if (sim.boot === null) sim.boot = performance.now() - 4000;   // la placa lleva unos segundos prendida
      readable = new ReadableStream({
        start(c) { sim.ctrl = c; sim.timer = setInterval(tick, 1000 / sim.rate); },
        cancel() { clearInterval(sim.timer); sim.ctrl = null; },
      });
    },
    get readable() { return readable; },
    get writable() { return new WritableStream(); },
    async close() { clearInterval(sim.timer); sim.ctrl = null; },
    async setSignals() {}, async getSignals() { return {}; },
    getInfo() { return { usbVendorId: 0x0d28, usbProductId: 0x0204 }; },
    addEventListener() {}, removeEventListener() {},
  };
  const serial = { requestPort: async () => port, getPorts: async () => [], addEventListener() {}, removeEventListener() {} };
  try { Object.defineProperty(Navigator.prototype, 'serial', { get: () => serial, configurable: true }); }
  catch (e) { Object.defineProperty(navigator, 'serial', { value: serial, configurable: true }); }

  // ---------- micro:bit simulada por Bluetooth (servicio UART de Nordic) ----------
  // Mismo "programa" que por USB: las líneas salen como notificaciones de la característica UART.
  const UART = '6e400001-b5a3-f393-e0a9-e50e24dcca9e', UART_W = '6e400002-b5a3-f393-e0a9-e50e24dcca9e', UART_N = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  function makeBle() {
    const notify = new EventTarget(); let bleTimer = null;
    Object.assign(notify, {
      uuid: UART_N, value: null,
      properties: { notify: false, indicate: true, write: false, writeWithoutResponse: false, read: false },
      async startNotifications() {
        clearInterval(bleTimer);
        if (sim.boot === null) sim.boot = performance.now() - 4000;
        bleTimer = setInterval(() => {
          const ms = Math.round(performance.now() - sim.boot);
          let vals; try { vals = sim.program(ms / 1000, sim.n++); } catch (e) { vals = null; }
          if (!vals || !device.gatt.connected) return;
          notify.value = new DataView(enc.encode((sim.sendTime ? ms + ',' : '') + vals.join(',') + '\n').buffer);
          notify.dispatchEvent(new Event('characteristicvaluechanged'));
        }, 1000 / sim.rate);
        return notify;
      },
      async stopNotifications() { clearInterval(bleTimer); return notify; },
    });
    sim.bleEmit = (text) => { notify.value = new DataView(enc.encode(text).buffer); notify.dispatchEvent(new Event('characteristicvaluechanged')); };
    const write = Object.assign(new EventTarget(), {
      uuid: UART_W, properties: { notify: false, indicate: false, write: true, writeWithoutResponse: true, read: false },
      async writeValue() {}, async writeValueWithoutResponse() {}, async writeValueWithResponse() {},
    });
    const uart = {
      uuid: UART, isPrimary: true,
      async getCharacteristics() { await wait(sim.bleDelay); return [write, notify]; },
      async getCharacteristic(u) { const c = [write, notify].find(x => x.uuid === u); if (!c) throw new DOMException('No encontrada', 'NotFoundError'); return c; },
    };
    notify.service = uart; write.service = uart;
    const device = Object.assign(new EventTarget(), { id: 'sim-microbit', name: sim.bleName });
    device.gatt = {
      device, connected: false,
      async connect() { await wait(sim.bleDelay); this.connected = true; return this; },
      disconnect() { if (!this.connected) return; this.connected = false; clearInterval(bleTimer); device.dispatchEvent(new Event('gattserverdisconnected')); },
      async getPrimaryServices() { await wait(sim.bleDelay); return [uart]; },
      async getPrimaryService(u) { await wait(120); if (u !== UART) throw new DOMException('Servicio no encontrado', 'NotFoundError'); return uart; },
    };
    device.forget = async () => {};
    device.watchAdvertisements = async () => {};
    return device;
  }
  sim.bleName = 'BBC micro:bit [zuvev]';
  sim.bleDelay = 700;             // demora de cada etapa, para que se vean los pasos de la conexión
  const bluetooth = {
    requestDevice: async () => { await wait(sim.bleDelay); sim.bleDevice = makeBle(); return sim.bleDevice; },
    getAvailability: async () => true, getDevices: async () => [],
    addEventListener() {}, removeEventListener() {},
  };
  try { Object.defineProperty(Navigator.prototype, 'bluetooth', { get: () => bluetooth, configurable: true }); }
  catch (e) { Object.defineProperty(navigator, 'bluetooth', { value: bluetooth, configurable: true }); }
  window.__sim = sim;
})();
