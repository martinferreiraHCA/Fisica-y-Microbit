/* Generador de señales · fisicabit
   Salida por la placa de sonido. El generador (dsp.js) corre dentro de un
   AudioWorklet: calcula cada muestra en el hilo de audio, así la frecuencia y
   la fase no dependen de lo ocupada que esté la página ni de que la pestaña
   esté a la vista. Canal 1 = izquierdo (punta del conector), canal 2 =
   derecho (anillo). */

/* global FGCore, fgCoreFactory */

const NOMBRE = 'fisicabit-generador';

function fuenteWorklet() {
  return 'const FG = (' + fgCoreFactory.toString() + ')();\n' +
    'class P extends AudioWorkletProcessor {\n' +
    '  constructor() {\n' +
    '    super();\n' +
    '    this.g = new FG.Generator(sampleRate);\n' +
    '    this.n = 0;\n' +
    '    this.port.onmessage = (e) => {\n' +
    '      const m = e.data;\n' +
    '      if (m.t === "p") this.g.setParams(m.p);\n' +
    '      else if (m.t === "tb") this.g.setTable(m.k, m.a);\n' +
    '      else if (m.t === "run") this.g.setRun(m.on);\n' +
    '      else if (m.t === "sync") this.g.sync();\n' +
    '    };\n' +
    '  }\n' +
    '  process(inputs, outputs) {\n' +
    '    const o = outputs[0];\n' +
    '    if (!o || !o[0]) return true;\n' +
    '    this.g.process(o[0], o[1] || null, o[0].length, 0);\n' +
    '    this.n += o[0].length;\n' +
    '    if (this.n >= sampleRate / 20) { this.n = 0; this.port.postMessage(this.g.takeStats()); }\n' +
    '    return true;\n' +
    '  }\n' +
    '}\n' +
    'registerProcessor("' + NOMBRE + '", P);\n';
}

export class SalidaAudio {
  // alMedir(stats): niveles de pico, recorte y frecuencia instantánea, 20 veces por segundo
  constructor(alMedir) {
    this.alMedir = alMedir || function () {};
    this.ctx = null; this.nodo = null; this.gen = null; this.modo = '';
    this.params = null; this.tablas = [null, null];
    this.marcha = false; this._dormir = null; this.srPedido = 0;
  }
  get lista() { return !!this.ctx; }
  get sr() { return this.ctx ? this.ctx.sampleRate : 0; }
  get latencia() { return this.ctx ? ((this.ctx.baseLatency || 0) + (this.ctx.outputLatency || 0)) : 0; }

  async preparar(sr) {
    if (this.ctx && (sr || 0) === this.srPedido) return;
    await this.cerrar();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('Este navegador no tiene salida de audio para páginas web.');
    const opc = { latencyHint: 'interactive' };
    if (sr) opc.sampleRate = sr;
    try { this.ctx = new AC(opc); }
    catch (e) { this.ctx = new AC({ latencyHint: 'interactive' }); sr = 0; }   // la placa no acepta esa frecuencia de muestreo
    this.srPedido = sr || 0;
    const ctx = this.ctx;
    if (ctx.audioWorklet && typeof AudioWorkletNode !== 'undefined') {
      const url = URL.createObjectURL(new Blob([fuenteWorklet()], { type: 'text/javascript' }));
      try {
        await ctx.audioWorklet.addModule(url);
        this.nodo = new AudioWorkletNode(ctx, NOMBRE, { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] });
        this.nodo.port.onmessage = (e) => this.alMedir(e.data);
        this.modo = 'worklet';
      } catch (e) { this.nodo = null; }
      URL.revokeObjectURL(url);
    }
    if (!this.nodo) {
      // Navegadores viejos: el mismo generador, en el hilo de la página
      const g = this.gen = new FGCore.Generator(ctx.sampleRate);
      const sp = this.nodo = ctx.createScriptProcessor(2048, 0, 2);
      let n = 0;
      sp.onaudioprocess = (ev) => {
        const b = ev.outputBuffer, L = b.getChannelData(0), R = b.numberOfChannels > 1 ? b.getChannelData(1) : null;
        g.process(L, R, L.length, 0);
        n += L.length;
        if (n >= ctx.sampleRate / 20) { n = 0; this.alMedir(g.takeStats()); }
      };
      this.modo = 'script';
    }
    this.nodo.connect(ctx.destination);
    if (this.params) this._enviar({ t: 'p', p: this.params });
    for (let k = 0; k < 2; k++) if (this.tablas[k]) this._enviar({ t: 'tb', k, a: this.tablas[k] });
  }
  _enviar(m) {
    if (!this.nodo) return;
    if (this.modo === 'worklet') this.nodo.port.postMessage(m);
    else if (this.gen) {
      if (m.t === 'p') this.gen.setParams(m.p);
      else if (m.t === 'tb') this.gen.setTable(m.k, m.a);
      else if (m.t === 'run') this.gen.setRun(m.on);
      else if (m.t === 'sync') this.gen.sync();
    }
  }
  poner(params) { this.params = params; this._enviar({ t: 'p', p: params }); }
  tabla(k, arr) { this.tablas[k] = arr; this._enviar({ t: 'tb', k, a: arr }); }
  sincronizar() { this._enviar({ t: 'sync' }); }

  async iniciar(sr) {
    await this.preparar(sr);
    clearTimeout(this._dormir);
    if (this.ctx.state !== 'running') await this.ctx.resume();
    this._enviar({ t: 'sync' });
    this._enviar({ t: 'run', on: true });
    this.marcha = true;
  }
  detener() {
    if (!this.ctx) return;
    this.marcha = false;
    this._enviar({ t: 'run', on: false });
    // Baja en rampa unos milisegundos y recién ahí suelta la placa de sonido
    clearTimeout(this._dormir);
    this._dormir = setTimeout(() => { if (this.ctx && !this.marcha) this.ctx.suspend().catch(() => {}); }, 200);
  }
  async cerrar() {
    clearTimeout(this._dormir);
    this.marcha = false;
    if (this.nodo) { try { this.nodo.disconnect(); } catch (_) {} }
    if (this.ctx) { try { await this.ctx.close(); } catch (_) {} }
    this.ctx = null; this.nodo = null; this.gen = null; this.modo = '';
  }
}

/* ---------- WAV de 16 bits, estéreo ---------- */
export function wav(params, tablas, segundos, sr) {
  sr = sr || 48000;
  const n = Math.max(1, Math.round(segundos * sr));
  const r = FGCore.render(params, tablas, sr, n, { ideal: false });
  const buf = new ArrayBuffer(44 + n * 4), v = new DataView(buf);
  const txt = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  txt(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); txt(8, 'WAVE'); txt(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
  txt(36, 'data'); v.setUint32(40, n * 4, true);
  // Entrada y salida en rampa de 5 ms para que el archivo no empiece ni termine con un clic
  const rampa = Math.min(Math.round(sr * 0.005), n >> 1);
  for (let i = 0; i < n; i++) {
    const g = i < rampa ? i / rampa : (i >= n - rampa ? (n - 1 - i) / rampa : 1);
    v.setInt16(44 + i * 4, Math.round(Math.max(-1, Math.min(1, r.L[i] * g)) * 32767), true);
    v.setInt16(46 + i * 4, Math.round(Math.max(-1, Math.min(1, r.R[i] * g)) * 32767), true);
  }
  return new Blob([buf], { type: 'audio/wav' });
}
