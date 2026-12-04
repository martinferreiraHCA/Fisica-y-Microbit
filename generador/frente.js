/* Generador de señales · fisicabit
   El frente del instrumento: los mismos mandos que las tarjetas, pero dispuestos y manejados como
   en un generador de funciones de banco.

     1. se elige el canal (CH1, CH2… o P0, P1, P2) y la forma de onda;
     2. se elige el parámetro con las teclas que están debajo de la pantalla;
     3. el valor se escribe con el teclado y se confirma con la tecla de la unidad (Hz, kHz, Vpp…),
        o se ajusta con la perilla, que cambia la cifra marcada por el cursor (◄ ► lo mueven);
     4. la tecla SALIDA de cada canal lo enciende o lo apaga.

   No guarda nada propio de la señal: lee y escribe la misma configuración que las tarjetas
   (api.leer / api.poner), así que las dos maneras de manejarlo muestran siempre lo mismo. */

const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const HZ = [['mHz', 0.001], ['Hz', 1], ['kHz', 1000]];
const NOMBRE = { sine: 'Seno', square: 'Cuadrada', triangle: 'Triangular', sawup: 'Rampa ↑', sawdown: 'Rampa ↓', white: 'Ruido blanco', pink: 'Ruido rosa', brown: 'Ruido marrón', dc: 'Continua', arb: 'Arbitraria' };
const MODULADORAS = [['sine', 'Seno'], ['square', 'Cuadrada'], ['triangle', 'Triangular'], ['sawup', 'Rampa ↑'], ['sawdown', 'Rampa ↓']];
const ICONO = {
  sine: 'M1 8 C5 -2 9 -2 12 8 S19 18 23 8', square: 'M1 13 V3 H12 V13 H23 V3', triangle: 'M1 8 L6.5 3 L17.5 13 L23 8',
  rampa: 'M1 13 L12 3 V13 L23 3 V13', ruido: 'M1 8 L3 4 L5 11 L7 6 L9 13 L11 3 L13 9 L15 5 L17 12 L19 7 L21 10 L23 4',
  dc: 'M1 5 H23', arb: 'M1 11 H5 L7 4 L10 13 L13 7 L16 9 L18 3 L23 10'
};
const N_SOFT = 6;

export function crearFrente(api) {
  const { leer, poner, FGCore: FG, MB, fmt, fmtHz } = api;
  // Lo que es del frente y no de la señal: canal elegido, menú, parámetro activo, cursor y lo que se está escribiendo
  const U = { sel: { audio: 0, mb: 0 }, menu: 'main', par: 'freq', cur: {}, txt: null, aviso: '', tAviso: 0, giro: 0, modAnt: {} };

  /* ---------- Dónde estamos ---------- */
  function ctx() {
    const E = api.E(), aud = E.salida === 'audio', pwm = !aud && E.mb.modo === 'pwm', n = aud ? 2 : 3;
    const i = lim(U.sel[E.salida] | 0, 0, n - 1);
    const r = aud ? 'audio.ch.' + i : 'mb.ch.' + i, c = aud ? E.audio.ch[i] : E.mb.ch[i];
    const ruido = !pwm && (FG.isNoise(c.wave)), per = !pwm && !ruido && c.wave !== 'dc';
    const eng = aud && i === 1 && E.audio.lock.on;                     // canal 2 enganchado al 1: no tiene frecuencia propia
    return { E, aud, pwm, n, i, r, c, ruido, per, eng, nombre: aud ? 'CH' + (i + 1) : 'P' + i, rOn: pwm ? 'mb.pwm.on.' + i : r + '.on' };
  }
  const menuVale = (x) => (U.menu === 'mod' && x.aud && x.c.mod.type !== 'off') || (U.menu === 'sw' && !x.pwm && x.per && !x.eng && x.c.sweep.on) || (U.menu === 'bu' && x.aud && x.per && !x.eng && x.c.burst.on);

  // Los parámetros del menú que se está viendo (cada uno es una tecla de debajo de la pantalla)
  function lista(x) {
    const { E, aud, pwm, i, r, c } = x, P = [];
    const N = (id, rot, ruta, o) => P.push(Object.assign({ id, rot, ruta, tipo: 'n', k: 1, dec: 2, u: '', un: null }, o));
    const C = (id, rot, ruta, ops) => P.push({ id, rot, ruta, tipo: 'c', ops });
    if (pwm) {
      N('pfreq', 'Frecuencia', 'mb.pwm.freq', { min: MB.LIM.pwmMin, max: MB.LIM.pwmMax, dec: 2, u: 'Hz', un: HZ });
      N('pduty', 'Ciclo', 'mb.pwm.duty.' + i, { min: 0, max: 100, dec: 1, u: '%' });
      return P;
    }
    const fMin = aud ? 0.01 : MB.LIM.fMin, fMax = aud ? api.topeAudio() : MB.LIM.fMax, fDec = aud ? 2 : 3;
    if (!menuVale(x)) U.menu = 'main';
    if (U.menu === 'mod') {
      const m = c.mod;
      C('mtype', 'Tipo', r + '.mod.type', [['am', 'AM'], ['fm', 'FM'], ['pm', 'PM']]);
      C('mwave', 'Moduladora', r + '.mod.wave', MODULADORAS);
      N('mfreq', 'Frec. mod.', r + '.mod.freq', { min: 0.01, max: 5000, dec: 2, u: 'Hz', un: HZ });
      if (m.type === 'am') N('mdepth', 'Profundidad', r + '.mod.depth', { k: 100, min: 0, max: 100, dec: 1, u: '%' });
      if (m.type === 'fm') N('mdev', 'Desviación', r + '.mod.dev', { min: 0, max: 10000, dec: 1, u: 'Hz', un: HZ });
      if (m.type === 'pm') N('midx', 'Desviación', r + '.mod.idx', { min: 0, max: 3600, dec: 1, u: '°' });
    } else if (U.menu === 'sw') {
      N('sf1', 'Desde', r + '.sweep.f1', { min: fMin, max: fMax, dec: fDec, u: 'Hz', un: HZ });
      N('sf2', 'Hasta', r + '.sweep.f2', { min: fMin, max: fMax, dec: fDec, u: 'Hz', un: HZ });
      N('stime', 'Duración', r + '.sweep.time', { min: 0.1, max: 3600, dec: 2, u: 's', un: [['ms', 0.001], ['s', 1]] });
      C('slog', 'Escala', r + '.sweep.log', [[true, 'Logarítmica'], [false, 'Lineal']]);
      C('smode', 'Al llegar', r + '.sweep.mode', [['saw', 'Vuelve a empezar'], ['updown', 'Va y vuelve'], ['once', 'Se queda ahí']]);
    } else if (U.menu === 'bu') {
      N('bcyc', 'Ciclos', r + '.burst.cycles', { min: 1, max: 100000, dec: 0, u: 'ciclos' });
      N('bper', 'Cada', r + '.burst.period', { k: 1000, min: 0.5, max: 3600000, dec: 2, u: 'ms', un: [['ms', 1], ['s', 1000]] });
    } else {
      if (x.per && !x.eng && !c.sweep.on) N('freq', 'Frecuencia', r + '.freq', { min: fMin, max: fMax, dec: fDec, u: 'Hz', un: HZ });
      if (aud) N('amp', 'Amplitud', r + '.amp', { k: 100, min: 0, max: 100, dec: 1, u: '%' });
      else {
        if (c.wave !== 'dc') N('vpp', 'Amplitud', r + '.vpp', { min: 0, max: E.mb.vcc, dec: 2, u: 'Vpp', un: [['mVpp', 0.001], ['Vpp', 1]] });
        N('voff', c.wave === 'dc' ? 'Tensión' : 'Nivel', r + '.voff', { min: 0, max: E.mb.vcc, dec: 2, u: 'V', un: [['mV', 0.001], ['V', 1]] });
      }
      if (x.per) {
        N('phase', 'Fase', r + '.phase', { min: -360, max: 360, dec: 1, u: '°' });
        if (c.wave === 'square') N('duty', 'Ciclo', r + '.duty', { k: 100, min: 1, max: 99, dec: 1, u: '%' });
        if (c.wave === 'triangle') N('sym', 'Simetría', r + '.sym', { k: 100, min: 0, max: 100, dec: 1, u: '%' });
      }
      if (aud) C('inv', 'Invertir', r + '.invert', [[false, 'No'], [true, 'Sí']]);
    }
    return P;
  }
  // El parámetro numérico activo (si el elegido no está en este menú, el primero)
  function activo(P) {
    const nums = P.filter(p => p.tipo === 'n');
    let p = nums.find(q => q.id === U.par);
    if (!p && nums.length) { p = nums[0]; U.par = p.id; U.txt = null; }
    return p || null;
  }
  const valor = (p) => +leer(p.ruta) * p.k;
  const tope = (p) => Math.max(0, Math.floor(Math.log10(Math.max(1, Math.abs(p.max), Math.abs(p.min))) + 1e-9));
  function cursor(p) {
    if (U.cur[p.id] === undefined) {
      // De entrada, la perilla mueve la segunda cifra del valor (un paso del 10 % o menos)
      const v = Math.abs(valor(p));
      U.cur[p.id] = v > 0 ? Math.floor(Math.log10(v) + 1e-9) - 1 : 0;
    }
    return (U.cur[p.id] = lim(U.cur[p.id], -p.dec, tope(p)));
  }
  function fijar(p, v) {
    v = lim(+(+v).toFixed(p.dec), p.min, p.max);
    poner(p.ruta, +(v / p.k).toPrecision(12));
  }
  function avisar(t) { U.aviso = t; clearTimeout(U.tAviso); U.tAviso = setTimeout(() => { U.aviso = ''; pintar(); }, 3500); }

  /* ---------- Pantalla ---------- */
  // El número con la cifra del cursor subrayada (se completa con ceros hasta el cursor)
  function cifras(v, dec, cur) {
    const s = Math.abs(v).toFixed(dec).split('.'), ent = s[0], fra = s[1] || '';
    let h = v < 0 ? '−' : '';
    for (let e = Math.max(ent.length - 1, cur == null ? 0 : cur); e >= -dec; e--) {
      const ch = e >= 0 ? (e < ent.length ? ent[ent.length - 1 - e] : '0') : fra[-e - 1];
      if (e === -1) h += ',';
      h += e === cur ? '<u>' + ch + '</u>' : (e >= ent.length ? '<i>' + ch + '</i>' : ch);
      if (e > 0 && e % 3 === 0) h += '<s></s>';
    }
    return h;
  }
  // Dos ciclos de la forma de onda, para el dibujito de la pantalla
  function dibujo(x) {
    const W = 132, H = 46, m = 5, c = x.c, pts = [];
    const y = (v) => (m + (1 - v) / 2 * (H - 2 * m)).toFixed(1);
    if (x.pwm) { const d = lim(x.E.mb.pwm.duty[x.i] / 100, 0, 1); for (let k = 0; k < 2; k++) { const x0 = k * W / 2, x1 = x0 + d * W / 2; pts.push(x0 + ',' + y(-1), x0 + ',' + y(d > 0 ? 1 : -1), x1 + ',' + y(d > 0 ? 1 : -1), x1 + ',' + y(d < 1 ? -1 : 1), (x0 + W / 2) + ',' + y(d < 1 ? -1 : 1)); } }
    else if (x.ruido) { let s = 7; for (let k = 0; k <= 44; k++) { s = (s * 16807) % 2147483647; pts.push((k * W / 44).toFixed(1) + ',' + y((s / 2147483647 * 2 - 1) * 0.9)); } }
    else if (c.wave === 'dc') pts.push('0,' + y(0.5), W + ',' + y(0.5));
    else {
      const tb = c.wave === 'arb' ? api.tabla(x.aud ? 'a' + x.i : 'm' + x.i) : null, inv = x.aud && c.invert ? -1 : 1;
      for (let k = 0; k <= 160; k++) { const p = (k / 80) % 1; pts.push((k * W / 160).toFixed(1) + ',' + y(inv * lim(FG.wave(c.wave, p === 0 && k ? 0 : p, 0, c.duty, c.sym, tb), -1, 1))); }
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><line x1="0" y1="' + H / 2 + '" x2="' + W + '" y2="' + H / 2 + '"/><polyline points="' + pts.join(' ') + '"/></svg>';
  }
  function resumen(E, aud, pwm, k) {
    if (pwm) return 'PWM · ' + fmtHz(E.mb.pwm.freq, 4) + ' · ' + fmt(E.mb.pwm.duty[k], 1) + ' %';
    const c = aud ? E.audio.ch[k] : E.mb.ch[k], per = !FG.isNoise(c.wave) && c.wave !== 'dc';
    return NOMBRE[c.wave] + (per ? ' · ' + (aud && k === 1 && E.audio.lock.on ? E.audio.lock.n + ':' + E.audio.lock.m + ' de CH1' : (c.sweep.on ? 'barrido' : fmtHz(c.freq, 4))) : '')
      + ' · ' + (aud ? fmt(c.amp * 100, 1) + ' %' : (c.wave === 'dc' ? fmt(c.voff, 2) + ' V' : fmt(c.vpp, 2) + ' Vpp'));
  }
  function teclasBlandas(x, P, p) {
    // Mientras se escribe, las teclas de abajo son las unidades; si no, los parámetros del menú
    const t = [];
    if (U.txt !== null && p) { (p.un || [[p.u || 'Aceptar', 1]]).forEach(([n, k]) => t.push({ rot: n, a: 'un:' + k, un: true })); while (t.length < N_SOFT - 1) t.push(null); t.push({ rot: 'Cancelar', a: 'cancelar' }); return t; }
    P.slice(0, N_SOFT - 1).forEach(q => t.push({ rot: q.rot, a: 'par:' + q.id, act: p && q.id === p.id, sub: q.tipo === 'c' ? (q.ops.find(o => o[0] === leer(q.ruta)) || ['', ''])[1] : '' }));
    while (t.length < N_SOFT - 1) t.push(null);
    t.push(U.menu !== 'main' ? { rot: '↩ Volver', a: 'volver' } : null);
    return t;
  }

  function pintar() {
    const lcd = document.getElementById('fp-lcd');
    if (!lcd) return;
    const x = ctx(), { E, aud, pwm, c } = x, P = lista(x), p = activo(P), anda = !!api.marcha[E.salida];
    const on = (k) => !!(pwm ? E.mb.pwm.on[k] : (aud ? E.audio.ch[k].on : E.mb.ch[k].on));
    // — pantalla —
    let h = '<div class="fp-tabs">';
    for (let k = 0; k < x.n; k++) h += '<div class="fp-tab t' + k + (k === x.i ? ' sel' : '') + (on(k) ? ' on' : '') + '"><b>' + (aud ? 'CH' + (k + 1) : 'P' + k) + '</b><em>' + (on(k) ? 'ON' : 'OFF') + '</em><span>' + resumen(E, aud, pwm, k) + '</span></div>';
    h += '<div class="fp-run' + (anda ? ' anda' : '') + '">' + (anda ? '▶ SALIENDO' : '■ DETENIDO') + '</div></div>';
    h += '<div class="fp-medio t' + x.i + '"><div class="fp-onda">' + dibujo(x) + '<span>' + (pwm ? 'PWM directo' : NOMBRE[c.wave]) + '</span><small>' + ({ main: aud ? 'jack de audio' : 'micro:bit', mod: 'modulación', sw: 'barrido', bu: 'ráfaga' })[U.menu] + '</small></div><div class="fp-pars">';
    for (const q of P) {
      if (q.tipo === 'c') { h += '<div class="fp-par"><span>' + q.rot + '</span><b>' + (q.ops.find(o => o[0] === leer(q.ruta)) || ['', '—'])[1] + '</b><em></em></div>'; continue; }
      const es = p && q.id === p.id;
      h += '<div class="fp-par' + (es ? ' act' : '') + '"><span>' + q.rot + '</span><b>' + (es && U.txt !== null ? U.txt.replace('-', '−') + '<span class="fp-cur"></span>' : cifras(valor(q), q.dec, es ? cursor(q) : null)) + '</b><em>' + (es && U.txt !== null ? '' : q.u) + '</em></div>';
    }
    if (!P.length) h += '<div class="fp-par"><span>Sin parámetros</span><b></b><em></em></div>';
    h += '</div></div>';
    // — renglón de estado —
    const e = [];
    if (U.aviso) e.push('<span class="av">' + U.aviso + '</span>');
    else if (U.txt !== null && p) e.push('<span class="av">' + p.rot + ': ' + (p.un ? 'elegí la unidad' : 'tocá ' + (p.u || 'Aceptar')) + ' · de ' + fmt(p.min, p.dec) + ' a ' + fmt(p.max, p.dec) + ' ' + p.u + '</span>');
    else if (!pwm) {
      if (x.eng) e.push('<span>ENGANCHADO ' + E.audio.lock.n + ':' + E.audio.lock.m + ' AL CH1</span>');
      if (aud && c.mod.type !== 'off') e.push('<span>MOD ' + c.mod.type.toUpperCase() + ' ' + fmtHz(c.mod.freq, 3) + '</span>');
      if (x.per && !x.eng && c.sweep.on) e.push('<span>BARRIDO ' + fmtHz(c.sweep.f1, 3) + ' → ' + fmtHz(c.sweep.f2, 3) + ' en ' + fmt(c.sweep.time, 1) + ' s</span>');
      if (aud && x.per && !x.eng && c.burst.on) e.push('<span>RÁFAGA ' + c.burst.cycles + ' ciclos cada ' + fmt(c.burst.period * 1000, 0) + ' ms</span>');
      if (aud && c.invert) e.push('<span>INVERTIDA</span>');
    } else e.push('<span>La frecuencia es la misma en P0, P1 y P2</span>');
    h += '<div class="fp-est">' + (e.join('') || '<span class="tenue">' + (p ? 'Escribí un valor con el teclado o girá la perilla' : '') + '</span>') + '</div>';
    const T = teclasBlandas(x, P, p);
    h += '<div class="fp-rot">' + T.map(t => '<span class="' + (t && t.act ? 'act' : (t && t.un ? 'un' : '')) + '">' + (t ? t.rot + (t.sub ? '<small>' + t.sub + '</small>' : '') : '') + '</span>').join('') + '</div>';
    lcd.innerHTML = h;
    lcd.className = 'fp-lcd t' + x.i;
    // — teclas —
    document.querySelectorAll('#fp-soft button').forEach((b, k) => { const t = T[k]; b.dataset.a = t ? 'fp:' + t.a : 'fp:nada'; b.disabled = !t; b.setAttribute('aria-label', t ? t.rot : 'sin función'); });
    const forma = pwm ? 'square' : (x.ruido ? 'ruido' : (c.wave === 'sawup' || c.wave === 'sawdown' ? 'rampa' : c.wave));
    document.querySelectorAll('#frente [data-fo]').forEach(b => { b.classList.toggle('act', b.dataset.fo === forma); b.disabled = pwm; });
    const led = (id, si, hay) => { const b = document.getElementById(id); if (b) { b.classList.toggle('luz', !!si); b.disabled = !hay; } };
    led('fp-mod', aud && c.mod.type !== 'off', aud);
    led('fp-sw', !pwm && x.per && !x.eng && c.sweep.on, !pwm);
    led('fp-bu', aud && x.per && !x.eng && c.burst.on, aud);
    for (let k = 0; k < 3; k++) {
      const s = document.getElementById('fp-ch' + k), o = document.getElementById('fp-on' + k);
      if (s) s.classList.toggle('act', k === x.i);
      if (o) { o.classList.toggle('luz', on(k)); o.classList.toggle('sale', on(k) && anda); o.setAttribute('aria-pressed', on(k) ? 'true' : 'false'); }
    }
    const mar = document.getElementById('fp-marcha');
    if (mar) { mar.classList.toggle('luz', anda); mar.lastChild.textContent = anda ? 'Detener' : 'Iniciar'; }
    const rueda = document.getElementById('fp-rueda');
    if (rueda) rueda.style.transform = 'rotate(' + U.giro + 'deg)';
  }

  /* ---------- Armado (las teclas son fijas; lo que cambia lo pone pintar) ---------- */
  const ico = (d) => '<svg viewBox="0 0 24 16" aria-hidden="true"><path d="' + d + '"/></svg>';
  function html() {
    const x = ctx(), aud = x.aud, nom = (k) => aud ? 'CH' + (k + 1) : 'P' + k;
    const formas = [['sine', 'Seno', ICONO.sine], ['square', 'Cuadrada', ICONO.square], ['triangle', 'Triang.', ICONO.triangle], ['rampa', 'Rampa', ICONO.rampa], ['ruido', 'Ruido', ICONO.ruido]]
      .concat(aud ? [] : [['dc', 'Continua', ICONO.dc]]).concat([['arb', 'Arb', ICONO.arb]]);
    let h = '<div id="frente" class="' + (aud ? 'fa' : 'fm') + '"><div class="fp-cab"><b>fisica<i>bit</i></b><span>Generador de funciones · ' + (aud ? '2 canales · salida por el jack de audio' : '3 salidas · micro:bit') + '</span></div><div class="fp-cuerpo">';
    h += '<div class="fp-izq"><div class="fp-lcd" id="fp-lcd" role="status" aria-live="off"></div><div class="fp-soft" id="fp-soft">' + '<button class="fp-t" data-a="fp:nada"></button>'.repeat(N_SOFT) + '</div>'
      + '<div class="fp-fila"><div class="fp-g"><div class="fp-gt">Forma de onda</div><div class="fp-formas">' + formas.map(f => '<button class="fp-t fo" data-fo="' + f[0] + '" data-a="fp:forma:' + f[0] + '" title="' + (f[0] === 'rampa' ? 'Otro toque la da vuelta' : (f[0] === 'ruido' && aud ? 'Otro toque cambia el tipo de ruido' : (f[0] === 'arb' ? 'Otro toque abre el editor de la onda' : ''))) + '">' + ico(f[2]) + f[1] + '</button>').join('') + '</div></div>'
      + '<div class="fp-g"><div class="fp-gt">Funciones</div><div class="fp-func"><button class="fp-t led" id="fp-mod" data-a="fp:fn:mod"><i></i>Mod</button><button class="fp-t led" id="fp-sw" data-a="fp:fn:sw"><i></i>Barrido</button><button class="fp-t led" id="fp-bu" data-a="fp:fn:bu"><i></i>Ráfaga</button></div></div></div></div>';
    h += '<div class="fp-der"><div class="fp-fila"><div class="fp-g"><div class="fp-gt">Teclado</div><div class="fp-num">'
      + ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', ',', '±'].map(t => '<button class="fp-t" data-a="fp:num:' + t + '">' + t + '</button>').join('')
      + '<button class="fp-t" data-a="fp:borrar" title="Borra la última cifra" aria-label="Borrar la última cifra">←</button><button class="fp-t" data-a="fp:cancelar" title="Cancela: deja el valor que había" aria-label="Cancelar">✕</button><button class="fp-t ok" data-a="fp:aceptar" title="Acepta el valor con la unidad que se ve en pantalla (tecla Intro)" aria-label="Aceptar">↵</button></div></div>'
      + '<div class="fp-g"><div class="fp-gt">Ajuste</div><div class="fp-per"><div class="fp-rueda" id="fp-rueda" tabindex="0" role="slider" aria-label="Perilla de ajuste" title="Rueda del mouse, arrastrar o flechas ↑ ↓"></div>'
      + '<div class="fp-fl"><button class="fp-t" data-a="fp:cur:1" title="Cursor a la izquierda (cifra más grande)">◄</button><button class="fp-t" data-a="fp:cur:-1" title="Cursor a la derecha (cifra más chica)">►</button></div>'
      + '<div class="fp-fl"><button class="fp-t" data-a="fp:paso:-1" title="Baja la cifra marcada">▼</button><button class="fp-t" data-a="fp:paso:1" title="Sube la cifra marcada">▲</button></div></div></div></div>';
    h += '<div class="fp-g"><div class="fp-gt">Canales y salida</div><div class="fp-canales">';
    for (let k = 0; k < x.n; k++) h += '<div class="fp-can t' + k + '"><button class="fp-t" id="fp-ch' + k + '" data-a="fp:ch:' + k + '" title="Elige ' + nom(k) + ' para cambiarle los valores">' + nom(k) + '</button><button class="fp-t led" id="fp-on' + k + '" data-a="fp:on:' + k + '" title="Enciende o apaga ' + nom(k) + '"><i></i>Salida</button></div>';
    h += '<button class="fp-t led marcha" id="fp-marcha" data-a="marcha" title="Barra espaciadora"><i></i><span>Iniciar</span></button></div></div></div>';
    return h + '</div></div>';
  }

  /* ---------- Teclas ---------- */
  function paso(d) {
    const p = activo(lista(ctx()));
    if (!p) { avisar('No hay un valor para ajustar'); pintar(); return; }
    U.txt = null; U.aviso = '';
    fijar(p, valor(p) + d * Math.pow(10, cursor(p)));
    U.giro += d * 24;
    api.despues(false);
  }
  function tecla(t) {
    const p = activo(lista(ctx()));
    if (!p) { avisar('Elegí primero un parámetro'); return; }
    let s = U.txt === null ? '' : U.txt;
    if (t === '±') { if (p.min >= 0) { avisar(p.rot + ' no puede ser negativo'); return; } s = s[0] === '-' ? s.slice(1) : '-' + s; }
    else if (t === ',') { if (s.indexOf(',') >= 0) return; s += (s === '' || s === '-' ? '0,' : ','); }
    else if (s.replace(/[-,]/g, '').length < 10) s += t;
    U.txt = s;
  }
  function confirmar(k) {
    const p = activo(lista(ctx()));
    if (!p || U.txt === null) return;
    const v = parseFloat(U.txt.replace(',', '.'));
    if (!Number.isFinite(v)) { U.txt = null; return; }
    const pedido = v * k, puesto = lim(pedido, p.min, p.max);
    fijar(p, pedido);
    if (puesto !== pedido) avisar(p.rot + ': el ' + (pedido > p.max ? 'máximo' : 'mínimo') + ' es ' + fmt(puesto, p.dec) + ' ' + p.u);
    U.txt = null; delete U.cur[p.id];
  }
  const ciclar = (ruta, ops) => poner(ruta, ops[(ops.findIndex(o => o[0] === leer(ruta)) + 1) % ops.length][0]);

  function accion(a) {
    const x = ctx(), { E, aud, pwm, r, c } = x, que = a[0], arg = a[1];
    U.aviso = '';                                // un aviso dura hasta la tecla siguiente
    let pinta = true;                            // true: alcanza con pintar · false: cambió la señal (api.despues)
    if (que === 'ch') { U.sel[E.salida] = +arg; U.txt = null; U.menu = 'main'; }
    else if (que === 'on') { const ruta = pwm ? 'mb.pwm.on.' + arg : (aud ? 'audio.ch.' : 'mb.ch.') + arg + '.on'; poner(ruta, !leer(ruta)); pinta = false; }
    else if (que === 'forma') {
      if (pwm) return;
      const ruta = r + '.wave';
      let v = arg;
      if (arg === 'rampa') v = c.wave === 'sawup' ? 'sawdown' : 'sawup';
      else if (arg === 'ruido') v = !aud ? 'white' : (c.wave === 'white' ? 'pink' : (c.wave === 'pink' ? 'brown' : 'white'));
      else if (arg === 'arb' && c.wave === 'arb') { api.abrirArb((aud ? 'a' : 'm') + x.i); return; }
      poner(ruta, v); U.txt = null; pinta = false;
    } else if (que === 'par') {
      const q = lista(x).find(z => z.id === arg);
      if (!q) return;
      if (q.tipo === 'c') { ciclar(q.ruta, q.ops); pinta = false; } else { U.par = q.id; U.txt = null; }
    } else if (que === 'fn') {
      if (pwm) return;
      if (arg === 'mod') {
        if (!aud) return;
        if (c.mod.type === 'off') { poner(r + '.mod.type', U.modAnt[x.i] || 'am'); U.menu = 'mod'; pinta = false; }
        else if (U.menu === 'mod') { U.modAnt[x.i] = c.mod.type; poner(r + '.mod.type', 'off'); U.menu = 'main'; pinta = false; }
        else U.menu = 'mod';
      } else {
        const sw = arg === 'sw', ruta = r + (sw ? '.sweep.on' : '.burst.on'), m = sw ? 'sw' : 'bu';
        if (!sw && !aud) return;
        if (!x.per) { avisar((sw ? 'El barrido' : 'La ráfaga') + ' es para ondas con frecuencia (no para ' + (x.ruido ? 'ruido' : 'continua') + ')'); pintar(); return; }
        if (x.eng) { avisar('El canal 2 está enganchado al 1: no tiene ' + (sw ? 'barrido' : 'ráfaga') + ' propio'); pintar(); return; }
        if (!leer(ruta)) { poner(ruta, true); U.menu = m; pinta = false; }
        else if (U.menu === m) { poner(ruta, false); U.menu = 'main'; pinta = false; }
        else U.menu = m;
      }
      U.txt = null;
    } else if (que === 'volver') { U.menu = 'main'; U.txt = null; }
    else if (que === 'num') tecla(arg);
    else if (que === 'borrar') { if (U.txt !== null) { U.txt = U.txt.slice(0, -1); if (U.txt === '' || U.txt === '-') U.txt = null; } }
    else if (que === 'cancelar') U.txt = null;
    else if (que === 'aceptar') { if (U.txt === null) return; confirmar(1); pinta = false; }
    else if (que === 'un') { confirmar(+arg); pinta = false; }
    else if (que === 'cur') { const p = activo(lista(x)); if (p) { U.txt = null; U.cur[p.id] = lim(cursor(p) + +arg, -p.dec, tope(p)); } }
    else if (que === 'paso') { paso(+arg); return; }
    else return;
    if (pinta) pintar(); else api.despues(false);
  }

  // Teclado de la computadora: números, coma, Intro, Retroceso y flechas
  function teclado(ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || !document.getElementById('fp-lcd')) return false;
    const k = ev.key, enBoton = /^(BUTTON|A|SUMMARY)$/.test(ev.target.tagName);
    if (/^[0-9]$/.test(k)) accion(['num', k]);
    else if (k === ',' || k === '.') accion(['num', ',']);
    else if (k === '-') accion(['num', '±']);
    else if (k === 'Backspace' && U.txt !== null) accion(['borrar']);
    else if (k === 'Enter' && U.txt !== null && !enBoton) accion(['aceptar']);
    else if (k === 'Escape' && U.txt !== null) accion(['cancelar']);
    else if (k === 'ArrowUp' || k === 'ArrowDown') paso(k === 'ArrowUp' ? 1 : -1);
    else if (k === 'ArrowLeft' || k === 'ArrowRight') accion(['cur', k === 'ArrowLeft' ? 1 : -1]);
    else return false;
    return true;
  }

  // Perilla: rueda del mouse y arrastre
  function iniciar(cont) {
    let arr = null;
    cont.addEventListener('wheel', (ev) => { if (!ev.target.closest('#fp-rueda')) return; ev.preventDefault(); paso(ev.deltaY < 0 ? 1 : -1); }, { passive: false });
    cont.addEventListener('pointerdown', (ev) => { const r = ev.target.closest('#fp-rueda'); if (!r) return; ev.preventDefault(); r.focus(); arr = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, resto: 0 }; });
    window.addEventListener('pointermove', (ev) => {
      if (!arr || ev.pointerId !== arr.id) return;
      // Hacia arriba o hacia la derecha suma; cada 14 px es un paso (lo que sobra queda para el próximo)
      arr.resto += (arr.y - ev.clientY) + (ev.clientX - arr.x); arr.x = ev.clientX; arr.y = ev.clientY;
      const n = Math.trunc(arr.resto / 14);
      arr.resto -= n * 14;
      for (let i = 0; i < Math.abs(n); i++) paso(Math.sign(n));
    });
    window.addEventListener('pointerup', () => { arr = null; });
  }

  return { html, pintar, accion, teclado, iniciar, estado: U };
}
