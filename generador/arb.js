/* Generador de señales · fisicabit
   Ondas arbitrarias: se describen de cuatro maneras (una forma ya hecha, una
   suma de armónicos, un dibujo a mano o una fórmula) y de esa descripción sale
   la tabla de un período que usa el generador. */

/* global FGCore */

const DOS_PI = 2 * Math.PI;
export const N_ARM = 16;       // armónicos del editor
export const N_PTS = 256;      // puntos del dibujo a mano

const gauss = (x, c, w) => Math.exp(-((x - c) / w) * ((x - c) / w));

export const PREAJUSTES = [
  { id: 'rect1', nombre: 'Media onda', nota: 'Seno rectificado por un diodo', f: x => Math.max(0, Math.sin(DOS_PI * x)) },
  { id: 'rect2', nombre: 'Onda completa', nota: 'Seno rectificado por un puente', f: x => Math.abs(Math.sin(DOS_PI * x)) },
  { id: 'rc', nombre: 'Carga y descarga', nota: 'Capacitor con una cuadrada (τ = T/10)', f: x => x < 0.5 ? 1 - 2 * Math.exp(-x / 0.1) : -1 + 2 * Math.exp(-(x - 0.5) / 0.1) },
  { id: 'desc', nombre: 'Descarga', nota: 'Exponencial que se repite', f: x => 2 * Math.exp(-x / 0.18) - 1 },
  { id: 'esc', nombre: 'Escalera', nota: 'Ocho escalones iguales', f: x => Math.floor(x * 8) / 3.5 - 1 },
  { id: 'trap', nombre: 'Trapecio', nota: 'Sube, se mantiene, baja, se mantiene', f: x => x < 0.15 ? -1 + 2 * x / 0.15 : x < 0.5 ? 1 : x < 0.65 ? 1 - 2 * (x - 0.5) / 0.15 : -1 },
  { id: 'gauss', nombre: 'Pulso gaussiano', nota: 'Un pulso suave por período', f: x => gauss(x, 0.5, 0.07) },
  { id: 'sinc', nombre: 'Sinc', nota: 'sen(u)/u: el pulso de espectro plano', f: x => { const u = (x - 0.5) * 16 * Math.PI; return Math.abs(u) < 1e-9 ? 1 : Math.sin(u) / u; } },
  { id: 'ecg', nombre: 'Latido', nota: 'Parecido a un electrocardiograma', f: x => 0.12 * gauss(x, 0.2, 0.035) - 0.14 * gauss(x, 0.335, 0.012) + gauss(x, 0.36, 0.014) - 0.22 * gauss(x, 0.39, 0.014) + 0.28 * gauss(x, 0.6, 0.06) },
  { id: 'chirp', nombre: 'Chirrido', nota: 'La frecuencia sube dentro del período', f: x => Math.sin(DOS_PI * (2 * x + 7 * x * x)) * Math.sin(Math.PI * x) },
  { id: 'batido', nombre: 'Batido', nota: 'Suma de los armónicos 9 y 10', f: x => Math.sin(DOS_PI * 9 * x) + Math.sin(DOS_PI * 10 * x) },
  { id: 'tren', nombre: 'Tren de pulsos', nota: 'Cuatro ciclos y silencio', f: x => x < 0.4 ? Math.sin(DOS_PI * 10 * x) : 0 }
];

export const SERIES = [
  { id: 'fund', nombre: 'Solo el 1.º', a: n => n === 1 ? 1 : 0, p: () => 0 },
  { id: 'cuad', nombre: 'Cuadrada', a: n => n % 2 ? 1 / n : 0, p: () => 0 },
  { id: 'tri', nombre: 'Triangular', a: n => n % 2 ? 1 / (n * n) : 0, p: n => (n % 4 === 3 ? 180 : 0) },
  { id: 'sierra', nombre: 'Diente de sierra', a: n => 1 / n, p: n => (n % 2 ? 0 : 180) },
  { id: 'pulsos', nombre: 'Pulsos', a: () => 1, p: () => 90 }
];
export function serie(id, cuantos) {
  const s = SERIES.find(z => z.id === id) || SERIES[0], a = [], p = [];
  for (let n = 1; n <= N_ARM; n++) { a.push(n <= (cuantos || N_ARM) ? +s.a(n).toFixed(4) : 0); p.push(s.p(n)); }
  return { a, p };
}

export function arbDef() {
  return { tipo: 'pre', pre: 'rect1', harm: serie('cuad', 5), formula: 'sin(t) + sin(3*t)/3', pts: null };
}

/* ---------- Fórmulas: y = f(x), con x de 0 a 1 en un período y t = 2πx ---------- */
const FUNC = {
  sin: Math.sin, sen: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, abs: Math.abs, sqrt: Math.sqrt, raiz: Math.sqrt, exp: Math.exp,
  ln: Math.log, log: Math.log10, sign: Math.sign, signo: Math.sign, floor: Math.floor, ceil: Math.ceil, round: Math.round,
  min: Math.min, max: Math.max, pow: Math.pow, mod: (a, b) => a - b * Math.floor(a / b),
  cuad: u => (u - Math.floor(u)) < 0.5 ? 1 : -1,
  tri: u => { const q = u - Math.floor(u); return q < 0.25 ? 4 * q : q < 0.75 ? 2 - 4 * q : 4 * q - 4; },
  sierra: u => 2 * (u - Math.floor(u)) - 1,
  azar: () => Math.random() * 2 - 1
};
const ARGS = { min: 2, max: 2, pow: 2, mod: 2, azar: 0 };

// Devuelve una función x → y. Si la fórmula está mal, lanza un Error con el motivo.
export function compilar(texto) {
  const src = String(texto || '').toLowerCase().replace(/π/g, 'pi').replace(/×/g, '*').replace(/÷/g, '/');
  const tk = [];
  const re = /\s*(?:(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+(?:e[+-]?\d+)?)|([a-zñ_][a-zñ_0-9]*)|(<=|>=|[-+*/^%(),<>]))/y;
  let pos = 0;
  while (pos < src.length) {
    if (/^\s*$/.test(src.slice(pos))) break;
    re.lastIndex = pos;
    const m = re.exec(src);
    if (!m) throw new Error('No entiendo «' + src.slice(pos).trim().slice(0, 8) + '»');
    if (m[1] !== undefined) tk.push({ k: 'n', v: parseFloat(m[1]) });
    else if (m[2] !== undefined) tk.push({ k: 'id', v: m[2] });
    else tk.push({ k: 'op', v: m[3] });
    pos = re.lastIndex;
  }
  if (!tk.length) throw new Error('Escribí una fórmula');
  let i = 0;
  const ver = () => tk[i], es = (v) => tk[i] && tk[i].k === 'op' && tk[i].v === v;
  function comp() {
    let a = suma();
    while (tk[i] && tk[i].k === 'op' && /^(<|>|<=|>=)$/.test(tk[i].v)) {
      const op = tk[i++].v, l = a, r = suma();
      a = op === '<' ? (x => l(x) < r(x) ? 1 : 0) : op === '>' ? (x => l(x) > r(x) ? 1 : 0) : op === '<=' ? (x => l(x) <= r(x) ? 1 : 0) : (x => l(x) >= r(x) ? 1 : 0);
    }
    return a;
  }
  function suma() {
    let a = prod();
    while (es('+') || es('-')) { const op = tk[i++].v, l = a, r = prod(); a = op === '+' ? (x => l(x) + r(x)) : (x => l(x) - r(x)); }
    return a;
  }
  function prod() {
    let a = unario();
    while (es('*') || es('/') || es('%')) {
      const op = tk[i++].v, l = a, r = unario();
      a = op === '*' ? (x => l(x) * r(x)) : op === '/' ? (x => l(x) / r(x)) : (x => FUNC.mod(l(x), r(x)));
    }
    return a;
  }
  function unario() {
    if (es('-')) { i++; const a = unario(); return x => -a(x); }
    if (es('+')) { i++; return unario(); }
    return pot();
  }
  function pot() {
    const b = prim();
    if (es('^')) { i++; const e = unario(); return x => Math.pow(b(x), e(x)); }
    return b;
  }
  function prim() {
    const t = ver();
    if (!t) throw new Error('La fórmula quedó incompleta');
    if (t.k === 'n') { i++; const v = t.v; return () => v; }
    if (t.k === 'id') {
      i++;
      if (es('(')) {
        i++;
        const fn = FUNC[t.v];
        if (!fn) throw new Error('No conozco la función «' + t.v + '»');
        const args = [];
        if (!es(')')) { args.push(comp()); while (es(',')) { i++; args.push(comp()); } }
        if (!es(')')) throw new Error('Falta cerrar un paréntesis');
        i++;
        const need = ARGS[t.v] !== undefined ? ARGS[t.v] : 1;
        if (args.length !== need) throw new Error('«' + t.v + '» lleva ' + need + (need === 1 ? ' valor' : ' valores'));
        if (need === 0) return () => fn();
        if (need === 1) { const a = args[0]; return x => fn(a(x)); }
        const a = args[0], b = args[1]; return x => fn(a(x), b(x));
      }
      if (t.v === 'x') return x => x;
      if (t.v === 't') return x => DOS_PI * x;
      if (t.v === 'pi') return () => Math.PI;
      if (t.v === 'e') return () => Math.E;
      throw new Error('No conozco «' + t.v + '» (las variables son x y t)');
    }
    if (es('(')) { i++; const a = comp(); if (!es(')')) throw new Error('Falta cerrar un paréntesis'); i++; return a; }
    throw new Error('No esperaba «' + t.v + '»');
  }
  const f = comp();
  if (i < tk.length) throw new Error('No esperaba «' + tk[i].v + '»');
  const y = f(0.123);
  if (typeof y !== 'number' || isNaN(y)) throw new Error('La fórmula no da un número');
  return f;
}

// Tabla de un período (-1..1, normalizada al pico) a partir de la descripción
export function tablaDe(arb) {
  arb = arb || arbDef();
  try {
    if (arb.tipo === 'harm' && arb.harm) return FGCore.tableFromHarmonics(arb.harm.a || [], arb.harm.p || []);
    if (arb.tipo === 'pts' && arb.pts && arb.pts.length) return FGCore.tableFromPoints(arb.pts, false);
    if (arb.tipo === 'formula') return FGCore.tableFromFn(compilar(arb.formula));
  } catch (_) { /* fórmula inválida: cae al preajuste */ }
  const p = PREAJUSTES.find(z => z.id === arb.pre) || PREAJUSTES[0];
  return FGCore.tableFromFn(p.f);
}
export function nombreDe(arb) {
  if (!arb) return 'Arbitraria';
  if (arb.tipo === 'harm') return 'Armónicos';
  if (arb.tipo === 'pts') return 'Dibujada';
  if (arb.tipo === 'formula') return 'Fórmula';
  const p = PREAJUSTES.find(z => z.id === arb.pre);
  return p ? p.nombre : 'Arbitraria';
}
