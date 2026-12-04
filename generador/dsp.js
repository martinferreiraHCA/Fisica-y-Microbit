/* Generador de señales · fisicabit
   Núcleo DSP: un solo código para la salida de audio en tiempo real (dentro
   del AudioWorklet), la vista previa de la pantalla, el espectro y la
   exportación a WAV. Por eso `fgCoreFactory` no usa nada de afuera: la
   página lo convierte a texto y lo carga tal cual en el hilo de audio.

   Fase 0 = cruce por cero subiendo (seno, triangular, rampas) o flanco de
   subida (cuadrada). Las ondas con saltos se generan con polyBLEP para que
   los armónicos que pasan de la mitad de la frecuencia de muestreo no se
   reflejen como tonos falsos (aliasing). */
function fgCoreFactory() {
  'use strict';

  var TABLE_N = 2048;

  function num(v, d, lo, hi) {
    v = +v;
    if (!isFinite(v)) v = d;
    return v < lo ? lo : (v > hi ? hi : v);
  }
  function frac(x) { return x - Math.floor(x); }

  // Corrección de un salto de -1 a +1 en t = 0 (t y dt en ciclos)
  function polyBlep(t, dt) {
    if (dt <= 0) return 0;
    if (t < dt) { t /= dt; return t + t - t * t - 1; }
    if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
    return 0;
  }

  function lookup(tb, p) {
    var x = p * TABLE_N, i = x | 0;
    if (i >= TABLE_N) { i = TABLE_N - 1; x = TABLE_N; }
    return tb[i] + (tb[i + 1] - tb[i]) * (x - i);
  }

  // Onda periódica en p ∈ [0, 1). Con dt > 0 se suavizan los saltos (polyBLEP).
  function wave(kind, p, dt, duty, sym, tb) {
    var v, q;
    switch (kind) {
      case 'sine':
        return Math.sin(6.283185307179586 * p);
      case 'square':
        v = p < duty ? 1 : -1;
        if (dt > 0) v += polyBlep(p, dt) - polyBlep(frac(p + 1 - duty), dt);
        return v;
      case 'sawup':
        sym = 1; break;
      case 'sawdown':
        sym = 0; break;
      case 'triangle':
        break;
      case 'arb':
        return tb ? lookup(tb, p) : 0;
      case 'dc':
        return 0;
      default:
        return 0;
    }
    // Triangular de simetría variable: sube durante `sym` del período.
    if (sym >= 0.999) { q = frac(p + 0.5); v = 2 * q - 1; if (dt > 0) v -= polyBlep(q, dt); return v; }
    if (sym <= 0.001) { q = frac(p + 0.5); v = 1 - 2 * q; if (dt > 0) v += polyBlep(q, dt); return v; }
    q = frac(p + sym / 2);
    return q < sym ? -1 + 2 * q / sym : 1 - 2 * (q - sym) / (1 - sym);
  }

  function isNoise(kind) { return kind === 'white' || kind === 'pink' || kind === 'brown'; }

  /* ---------- Parámetros ---------- */
  function defChan(freq) {
    return {
      on: true, wave: 'sine', freq: freq || 440, amp: 0.5, phase: 0, duty: 0.5, sym: 0.5, invert: false,
      mod: { type: 'off', wave: 'sine', freq: 5, depth: 0.5, dev: 50, idx: 90 },
      sweep: { on: false, f1: 100, f2: 1000, time: 10, log: true, mode: 'saw' },
      burst: { on: false, cycles: 5, period: 0.5 }
    };
  }
  function defParams() {
    return { master: 0.8, route: 'stereo', lock: { on: false, n: 1, m: 1 }, ch: [defChan(440), defChan(440)] };
  }
  var WAVES = { sine: 1, square: 1, triangle: 1, sawup: 1, sawdown: 1, white: 1, pink: 1, brown: 1, arb: 1 };
  var MODW = { sine: 1, square: 1, triangle: 1, sawup: 1, sawdown: 1 };

  function normChan(c, d, nyq) {
    c = c || {};
    var m = c.mod || {}, s = c.sweep || {}, b = c.burst || {};
    var o = {
      on: c.on !== false,
      wave: WAVES[c.wave] ? c.wave : d.wave,
      freq: num(c.freq, d.freq, 0, nyq),
      amp: num(c.amp, d.amp, 0, 1),
      phase: num(c.phase, 0, -36000, 36000),
      duty: num(c.duty, 0.5, 0.001, 0.999),
      sym: num(c.sym, 0.5, 0, 1),
      invert: !!c.invert,
      mod: {
        type: (m.type === 'am' || m.type === 'fm' || m.type === 'pm') ? m.type : 'off',
        wave: MODW[m.wave] ? m.wave : 'sine',
        freq: num(m.freq, 5, 0, nyq),
        depth: num(m.depth, 0.5, 0, 1),
        dev: num(m.dev, 50, 0, nyq),
        idx: num(m.idx, 90, 0, 36000)
      },
      sweep: {
        on: !!s.on,
        f1: num(s.f1, 100, 0.001, nyq),
        f2: num(s.f2, 1000, 0.001, nyq),
        time: num(s.time, 10, 0.01, 86400),
        log: s.log !== false,
        mode: (s.mode === 'updown' || s.mode === 'once') ? s.mode : 'saw'
      },
      burst: {
        on: !!b.on,
        cycles: Math.round(num(b.cycles, 5, 1, 1000000)),
        period: num(b.period, 0.5, 0.0005, 3600)
      }
    };
    return o;
  }
  function normParams(p, sr) {
    p = p || {};
    var d = defParams(), nyq = (sr || 48000) * 0.49, l = p.lock || {};
    var ch = p.ch || [];
    return {
      master: num(p.master, d.master, 0, 1),
      route: (p.route === 'mono' || p.route === 'swap') ? p.route : 'stereo',
      lock: { on: !!l.on, n: Math.round(num(l.n, 1, 1, 64)), m: Math.round(num(l.m, 1, 1, 64)) },
      ch: [normChan(ch[0], d.ch[0], nyq), normChan(ch[1], d.ch[1], nyq)]
    };
  }

  /* ---------- Tablas de onda arbitraria (TABLE_N + 1 muestras, la última repite la primera) ---------- */
  function finishTable(t, normalize) {
    var i, pk = 0;
    if (normalize !== false) {
      for (i = 0; i < TABLE_N; i++) { var a = Math.abs(t[i]); if (a > pk) pk = a; }
      if (pk > 1e-12) for (i = 0; i < TABLE_N; i++) t[i] /= pk;
    } else {
      for (i = 0; i < TABLE_N; i++) { if (t[i] > 1) t[i] = 1; else if (t[i] < -1) t[i] = -1; }
    }
    for (i = 0; i < TABLE_N; i++) if (!isFinite(t[i])) t[i] = 0;
    t[TABLE_N] = t[0];
    return t;
  }
  function tableFromFn(fn, normalize) {
    var t = new Float32Array(TABLE_N + 1);
    for (var i = 0; i < TABLE_N; i++) { var v = +fn(i / TABLE_N); t[i] = isFinite(v) ? v : 0; }
    return finishTable(t, normalize);
  }
  // amps[k] y fases[k] (grados) del armónico k + 1
  function tableFromHarmonics(amps, phases, normalize) {
    var t = new Float32Array(TABLE_N + 1), w = 6.283185307179586 / TABLE_N;
    for (var k = 0; k < amps.length; k++) {
      var a = +amps[k]; if (!a || !isFinite(a)) continue;
      var ph = ((phases && +phases[k]) || 0) * Math.PI / 180, h = k + 1;
      for (var i = 0; i < TABLE_N; i++) t[i] += a * Math.sin(w * h * i + ph);
    }
    return finishTable(t, normalize);
  }
  // Remuestrea una lista de puntos de cualquier largo (un período) a la tabla
  function tableFromPoints(pts, normalize) {
    var n = pts.length, t = new Float32Array(TABLE_N + 1);
    if (!n) return finishTable(t, false);
    for (var i = 0; i < TABLE_N; i++) {
      var x = i * n / TABLE_N, j = Math.floor(x), f = x - j;
      var a = +pts[j % n] || 0, b = +pts[(j + 1) % n] || 0;
      t[i] = a + (b - a) * f;
    }
    return finishTable(t, normalize);
  }
  function sineTable() { return tableFromFn(function (x) { return Math.sin(6.283185307179586 * x); }, false); }

  /* ---------- Generador de dos canales ---------- */
  function chanState(seed) {
    return {
      ph: 0, cyc: 0, ph0: 0, cyc0: 0, dt0: 0, mph: 0, swT: 0, swU: 0, fNow: 0,
      bPos: 0, bCyc: 0, bGate: true, a: 0,
      rnd: seed, b0: 0, b1: 0, b2: 0, b3: 0, b4: 0, b5: 0, b6: 0, br: 0
    };
  }

  // opts.ideal: sin polyBLEP ni suavizados (vista previa de la forma teórica)
  function Generator(sr, opts) {
    opts = opts || {};
    this.sr = sr;
    this.ideal = !!opts.ideal;
    this.kAmp = 1 - Math.exp(-1 / (0.004 * sr));
    this.kGate = 1 - Math.exp(-1 / (0.004 * sr));
    this.ch = [chanState(0x2F6E2B1), chanState(0x9E3779B9 | 0)];
    this.tables = [sineTable(), sineTable()];
    this.p = normParams(null, sr);
    this.run = !!opts.run;
    this.g = this.ideal ? 1 : 0;
    this.pkL = 0; this.pkR = 0; this.clip = false;
    if (this.ideal) { this.ch[0].a = -1; this.ch[1].a = -1; }
  }

  Generator.prototype.setParams = function (p) {
    var old = this.p;
    this.p = normParams(p, this.sr);
    // Al cambiar la relación del enganche, la cuenta de ciclos del canal 1 vuelve a empezar
    if (old.lock.m !== this.p.lock.m) { this.ch[0].cyc = 0; this.ch[0].cyc0 = 0; }
    for (var k = 0; k < 2; k++) {
      var a = old.ch[k], b = this.p.ch[k], st = this.ch[k];
      if (b.sweep.on && !a.sweep.on) st.swT = 0;
      if (b.burst.on && !a.burst.on) st.bPos = 0;
      if (!b.burst.on) st.bGate = true;
    }
  };
  Generator.prototype.setTable = function (k, arr) {
    if (!arr || arr.length !== TABLE_N + 1) return;
    this.tables[k] = arr instanceof Float32Array ? arr : new Float32Array(arr);
  };
  Generator.prototype.setRun = function (on) { this.run = !!on; };
  // Reinicia fases, barridos y ráfagas: los dos canales arrancan juntos en t = 0
  Generator.prototype.sync = function () {
    for (var k = 0; k < 2; k++) {
      var st = this.ch[k];
      st.ph = 0; st.cyc = 0; st.ph0 = 0; st.cyc0 = 0; st.mph = 0; st.swT = 0; st.swU = 0;
      st.bPos = 0; st.bCyc = 0; st.bGate = true;
    }
  };

  Generator.prototype._noise = function (st, kind) {
    var x = st.rnd | 0;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    st.rnd = x;
    var w = (x >>> 0) / 2147483648 - 1;
    if (kind === 'white') return w;
    if (kind === 'pink') {
      st.b0 = 0.99886 * st.b0 + w * 0.0555179;
      st.b1 = 0.99332 * st.b1 + w * 0.0750759;
      st.b2 = 0.96900 * st.b2 + w * 0.1538520;
      st.b3 = 0.86650 * st.b3 + w * 0.3104856;
      st.b4 = 0.55000 * st.b4 + w * 0.5329522;
      st.b5 = -0.7616 * st.b5 - w * 0.0168980;
      var pk = (st.b0 + st.b1 + st.b2 + st.b3 + st.b4 + st.b5 + st.b6 + w * 0.5362) * 0.11;
      st.b6 = w * 0.115926;
      return pk > 1 ? 1 : (pk < -1 ? -1 : pk);
    }
    st.br = (st.br + 0.02 * w) / 1.02;
    var b = st.br * 3.5;
    return b > 1 ? 1 : (b < -1 ? -1 : b);
  };

  Generator.prototype._chan = function (k, locked) {
    var st = this.ch[k], c = this.p.ch[k], sr = this.sr;
    var md = c.mod, am = 1, pm = 0, fm = 0;
    if (md.type !== 'off') {
      var m = wave(md.wave, st.mph, 0, 0.5, 0.5, null);
      st.mph += md.freq / sr; st.mph -= Math.floor(st.mph);
      if (md.type === 'am') am = (1 + md.depth * m) / (1 + md.depth);
      else if (md.type === 'fm') fm = md.dev * m;
      else pm = md.idx * m / 360;
    }

    var ph, dt, gate = true, bu = c.burst;
    if (locked) {
      // Canal 2 enganchado: su fase sale de la del canal 1 (n ciclos por cada m)
      var o = this.ch[0], ratio = this.p.lock.n / this.p.lock.m;
      ph = (o.cyc0 + o.ph0) * ratio; ph -= Math.floor(ph);
      dt = o.dt0 * ratio;
      st.fNow = o.fNow * ratio; st.swU = o.swU;
      st.ph = ph;
    } else {
      var f = c.freq, sw = c.sweep;
      if (sw.on) {
        var T = sw.time * sr, u = st.swT / T;
        if (sw.mode === 'once') { if (u >= 1) u = 1; else st.swT++; }
        else if (sw.mode === 'updown') { if (u > 1) u = 2 - u; st.swT++; if (st.swT >= 2 * T) st.swT -= 2 * T; }
        else { st.swT++; if (st.swT >= T) st.swT -= T; }
        f = sw.log ? sw.f1 * Math.pow(sw.f2 / sw.f1, u) : sw.f1 + (sw.f2 - sw.f1) * u;
        st.swU = u;
      }
      f += fm;
      var nyq = sr * 0.49;
      if (f > nyq) f = nyq; else if (f < -nyq) f = -nyq;
      st.fNow = f;
      dt = f / sr;
      if (bu.on) {
        if (st.bPos === 0) { st.ph = 0; st.cyc = 0; st.bCyc = 0; st.bGate = true; }
        gate = st.bGate;
      }
      ph = st.ph;
    }

    var s = 0;
    if (gate) {
      if (isNoise(c.wave)) s = this._noise(st, c.wave);
      else {
        var q = ph + c.phase / 360 + pm; q -= Math.floor(q);
        s = wave(c.wave, q, this.ideal ? 0 : (dt < 0 ? -dt : dt), c.duty, c.sym, this.tables[k]);
      }
    }

    if (!locked) {
      var lm = k === 0 ? this.p.lock.m : 1, wrapped = false;
      st.ph0 = ph; st.cyc0 = st.cyc; st.dt0 = dt;
      ph += dt;
      if (ph >= 1) { ph -= 1; wrapped = true; if (++st.cyc >= lm) st.cyc = 0; }
      else if (ph < 0) { ph += 1; if (--st.cyc < 0) st.cyc = lm - 1; }
      st.ph = ph;
      if (bu.on) {
        if (wrapped && ++st.bCyc >= bu.cycles) st.bGate = false;
        var per = Math.round(bu.period * sr); if (per < 1) per = 1;
        if (++st.bPos >= per) st.bPos = 0;
      }
    }

    var ta = c.on ? c.amp : 0;
    if (st.a < 0) st.a = ta;                 // primer uso en modo ideal
    else st.a += (ta - st.a) * this.kAmp;
    if (this.ideal) st.a = ta;
    s *= st.a * am;
    return c.invert ? -s : s;
  };

  // Escribe n muestras en L y R (R puede faltar) a partir de `off`
  Generator.prototype.process = function (L, R, n, off) {
    off = off | 0;
    var p = this.p, route = p.route, lock = p.lock.on;
    var tg = this.run || this.ideal ? p.master : 0, kg = this.kGate, g = this.g;
    var pkL = this.pkL, pkR = this.pkR, clip = this.clip;
    if (this.ideal) g = 1;
    for (var i = 0; i < n; i++) {
      var s1 = this._chan(0, false), s2 = this._chan(1, lock), l, r;
      if (!this.ideal) g += (tg - g) * kg;
      if (route === 'mono') { l = r = (s1 + s2) * g; }
      else if (route === 'swap') { l = s2 * g; r = s1 * g; }
      else { l = s1 * g; r = s2 * g; }
      if (!this.ideal) {
        if (l > 1) { l = 1; clip = true; } else if (l < -1) { l = -1; clip = true; }
        if (r > 1) { r = 1; clip = true; } else if (r < -1) { r = -1; clip = true; }
      }
      var al = l < 0 ? -l : l, ar = r < 0 ? -r : r;
      if (al > pkL) pkL = al;
      if (ar > pkR) pkR = ar;
      L[off + i] = l;
      if (R) R[off + i] = r;
    }
    if (g < 1e-7 && tg === 0) g = 0;
    this.g = g; this.pkL = pkL; this.pkR = pkR; this.clip = clip;
  };

  // Niveles de pico desde la última consulta, frecuencia instantánea y avance del barrido
  Generator.prototype.takeStats = function () {
    var s = {
      pkL: this.pkL, pkR: this.pkR, clip: this.clip, g: this.g,
      f: [this.ch[0].fNow, this.ch[1].fNow], u: [this.ch[0].swU, this.ch[1].swU]
    };
    this.pkL = 0; this.pkR = 0; this.clip = false;
    return s;
  };

  // Genera n muestras desde t = 0 con las fases sincronizadas
  function render(params, tables, sr, n, opts) {
    var g = new Generator(sr, opts || { ideal: true });
    g.setParams(params);
    if (tables) { if (tables[0]) g.setTable(0, tables[0]); if (tables[1]) g.setTable(1, tables[1]); }
    g.setRun(true);
    if (!g.ideal) g.g = g.p.master;
    g.ch[0].a = g.p.ch[0].on ? g.p.ch[0].amp : 0;
    g.ch[1].a = g.p.ch[1].on ? g.p.ch[1].amp : 0;
    var L = new Float32Array(n), R = new Float32Array(n);
    g.process(L, R, n, 0);
    return { L: L, R: R, stats: g.takeStats() };
  }

  /* ---------- FFT (radix 2, in situ) ---------- */
  function fft(re, im) {
    var n = re.length, i, j = 0, k, tr, ti;
    for (i = 1; i < n; i++) {
      var bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { tr = re[i]; re[i] = re[j]; re[j] = tr; ti = im[i]; im[i] = im[j]; im[j] = ti; }
    }
    for (var len = 2; len <= n; len <<= 1) {
      var ang = -6.283185307179586 / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (i = 0; i < n; i += len) {
        var cr = 1, ci = 0, half = len >> 1;
        for (k = 0; k < half; k++) {
          var a = i + k, b = a + half;
          tr = re[b] * cr - im[b] * ci; ti = re[b] * ci + im[b] * cr;
          re[b] = re[a] - tr; im[b] = im[a] - ti;
          re[a] += tr; im[a] += ti;
          var t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }
  // Amplitud de pico por componente (ventana de Hann, corregida)
  function spectrum(x) {
    var n = x.length, re = new Float64Array(n), im = new Float64Array(n), i;
    for (i = 0; i < n; i++) re[i] = x[i] * (0.5 - 0.5 * Math.cos(6.283185307179586 * i / n));
    fft(re, im);
    var out = new Float32Array(n >> 1);
    for (i = 0; i < out.length; i++) out[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]) * 4 / n;
    return out;
  }

  return {
    TABLE_N: TABLE_N,
    Generator: Generator,
    wave: wave, isNoise: isNoise, polyBlep: polyBlep,
    defChan: defChan, defParams: defParams, normParams: normParams,
    tableFromFn: tableFromFn, tableFromHarmonics: tableFromHarmonics, tableFromPoints: tableFromPoints, sineTable: sineTable,
    render: render, fft: fft, spectrum: spectrum
  };
}

var FGCore = fgCoreFactory();
if (typeof module !== 'undefined' && module.exports) module.exports = { fgCoreFactory: fgCoreFactory, FGCore: FGCore };
