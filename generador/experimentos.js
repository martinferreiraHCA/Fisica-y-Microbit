/* Generador de señales · fisicabit
   Experimentos: configuraciones listas para usar. Cada una parte de los
   valores de fábrica de su salida (audio o micro:bit) y cambia lo que hace
   falta en `f(e)`, donde `e` es el estado de la página. */

import { serie } from './arb.js';

export const EXPERIMENTOS = [
  /* ---------- Por el jack de audio ---------- */
  {
    id: 'la440', g: 'audio', nombre: 'Tono de 440 Hz', nota: 'El La de afinación: un seno puro',
    texto: 'El La de afinación en los dos canales. Sirve para probar los parlantes y para ver un seno puro: en «Espectro» aparece una sola línea, en 440 Hz.',
    f(e) { e.audio.ch[1].on = true; }
  },
  {
    id: 'batidos', g: 'audio', nombre: 'Batidos', nota: '440 Hz + 444 Hz sumados',
    texto: 'Dos tonos de 440 y 444 Hz sumados en la misma salida. Se escucha un solo tono cuyo volumen sube y baja 4 veces por segundo: la diferencia entre las dos frecuencias. Cambiá la frecuencia del canal 2 y contá los batidos.',
    f(e) { const a = e.audio; a.route = 'mono'; a.ch[1].on = true; a.ch[1].freq = 444; a.ch[0].amp = a.ch[1].amp = 0.4; e.vista.base = 0.05; }
  },
  {
    id: 'lissajous', g: 'audio', nombre: 'Figuras de Lissajous', nota: 'Canal 2 enganchado 3:2 · vista X-Y',
    texto: 'El canal 2 hace exactamente 3 ciclos por cada 2 del canal 1. En la vista X-Y aparece la figura de Lissajous. Para verla de verdad, conectá el canal 1 a la entrada X y el canal 2 a la Y de un osciloscopio. Probá otras relaciones (1:1, 2:1, 5:4) y cambiá la fase del canal 2.',
    f(e) { const a = e.audio; a.ch[0].freq = 200; a.ch[1].on = true; a.ch[1].phase = 90; a.lock = { on: true, n: 3, m: 2 }; e.vista.modo = 'xy'; }
  },
  {
    id: 'resonancia', g: 'audio', nombre: 'Barrido para buscar resonancias', nota: 'De 50 Hz a 2 kHz en 20 s',
    texto: 'La frecuencia sube sola de 50 a 2000 Hz en 20 segundos. Poné el parlante cerca de un tubo, una copa o una cuerda: cuando pasa por la frecuencia de resonancia, el sonido se refuerza. Tocá «Fijar» para quedarte en la frecuencia de ese momento.',
    f(e) { const c = e.audio.ch[0]; c.sweep = { on: true, f1: 50, f2: 2000, time: 20, log: true, mode: 'saw' }; }
  },
  {
    id: 'fourier', g: 'audio', nombre: 'Fourier: armar una cuadrada', nota: 'Suma de armónicos impares · vista Espectro',
    texto: 'Una onda cuadrada armada con sus primeros armónicos impares (1, 3, 5…), cada uno con amplitud 1/n. Tocá «Editar onda» y agregá armónicos de a uno: la forma se parece cada vez más a una cuadrada. En «Espectro» cada armónico es una línea.',
    f(e) { const c = e.audio.ch[0]; c.wave = 'arb'; c.freq = 220; c.arb.tipo = 'harm'; c.arb.harm = serie('cuad', 5); e.vista.modo = 'fft'; }
  },
  {
    id: 'rafaga', g: 'audio', nombre: 'Ráfagas: velocidad del sonido', nota: '10 ciclos de 2 kHz cada medio segundo',
    texto: 'Diez ciclos de 2 kHz cada medio segundo, iguales en los dos canales. Mandá un canal a un parlante y grabá con un micrófono a cierta distancia (el otro canal sirve de referencia): la distancia dividida por el retraso de la ráfaga es la velocidad del sonido.',
    f(e) { for (const c of e.audio.ch) { c.on = true; c.freq = 2000; c.burst = { on: true, cycles: 10, period: 0.5 }; } e.vista.base = 0.001; }
  },
  {
    id: 'interferencia', g: 'audio', nombre: 'Interferencia con dos parlantes', nota: '1 kHz en fase en los dos canales',
    texto: 'El mismo tono de 1 kHz en los dos canales (longitud de onda: unos 34 cm). Con dos parlantes separados medio metro, movete frente a ellos: hay lugares donde el sonido se refuerza y otros donde casi se anula. Poné la fase del canal 2 en 180° y los máximos y mínimos se intercambian.',
    f(e) { for (const c of e.audio.ch) { c.on = true; c.freq = 1000; c.amp = 0.4; } }
  },
  {
    id: 'umbral', g: 'audio', nombre: 'Límites de la audición', nota: 'De 20 Hz a 20 kHz en 30 s',
    texto: 'Un barrido de 20 Hz a 20 kHz en 30 segundos, igual en los dos oídos. Anotá desde qué frecuencia empezás a escuchar y hasta cuál: un oído joven llega cerca de los 20 kHz y con la edad el límite baja. Usá un volumen moderado.',
    f(e) { const a = e.audio; a.route = 'mono'; a.ch[0].amp = 0.3; a.ch[0].sweep = { on: true, f1: 20, f2: 20000, time: 30, log: true, mode: 'once' }; }
  },
  {
    id: 'am', g: 'audio', nombre: 'Modulación de amplitud (AM)', nota: 'Portadora de 2 kHz, moduladora de 100 Hz',
    texto: 'Una portadora de 2 kHz cuya amplitud cambia 100 veces por segundo: así lleva el sonido una radio de AM. En «Espectro» se ven la portadora y dos bandas laterales, en 1900 y 2100 Hz. Probá también FM y PM.',
    f(e) { const c = e.audio.ch[0]; c.freq = 2000; c.mod = { type: 'am', wave: 'sine', freq: 100, depth: 0.8, dev: 500, idx: 90 }; e.vista.span = 5000; }
  },
  {
    id: 'ruido', g: 'audio', nombre: 'Ruido blanco y ruido rosa', nota: 'Canal 1 blanco · canal 2 rosa',
    texto: 'Ruido blanco en el canal 1 (la misma energía en todas las frecuencias) y ruido rosa en el canal 2 (más energía en los graves, como muchos sonidos naturales). Comparalos en «Espectro» y escuchalos de a uno.',
    f(e) { const a = e.audio; a.ch[0].wave = 'white'; a.ch[1].wave = 'pink'; a.ch[1].on = true; a.ch[0].amp = a.ch[1].amp = 0.3; e.vista.modo = 'fft'; e.vista.db = true; }
  },

  /* ---------- Por la micro:bit ---------- */
  {
    id: 'mb-seno', g: 'mb', nombre: 'Seno de 50 Hz con filtro RC', nota: 'P0 · 1 kΩ y 1 µF',
    texto: 'Un seno de 50 Hz por P0, con un filtro de 1 kΩ y 1 µF. Marcá «Ver después del filtro RC» para comparar: el filtro borra la portadora, pero también achica y atrasa un poco la señal. Cambiá R y C y mirá qué pasa.',
    f(e) { const c = e.mb.ch[0]; c.freq = 50; e.mb.rc = { r: 1000, c: 1 }; e.vista.rc = true; }
  },
  {
    id: 'mb-dc', g: 'mb', nombre: 'Tensión continua regulable', nota: 'P0 de 0 a 3,3 V',
    texto: 'P0 entrega una tensión fija que elegís entre 0 y 3,3 V (con el filtro RC). Es una fuente variable para circuitos de muy poca corriente: la base de un transistor, un divisor de resistencias altas o la entrada de otro circuito.',
    f(e) { const c = e.mb.ch[0]; c.wave = 'dc'; c.voff = 1.65; e.mb.rc = { r: 1000, c: 10 }; }
  },
  {
    id: 'mb-rampa', g: 'mb', nombre: 'Rampa lenta: curva de un LED', nota: 'De 0 a 3,3 V en 20 s',
    texto: 'La tensión de P0 sube de 0 a 3,3 V en 20 segundos y vuelve a empezar. Conectá P0 (con su filtro RC) a una resistencia en serie con un LED y medí con FisicaBit la tensión sobre cada uno: sale la curva característica del LED.',
    f(e) { const c = e.mb.ch[0]; c.wave = 'sawup'; c.freq = 0.05; e.mb.rc = { r: 1000, c: 10 }; }
  },
  {
    id: 'mb-rc', g: 'mb', nombre: 'Carga y descarga de un capacitor', nota: 'Cuadrada de 0,5 Hz entre 0 y 3,3 V',
    texto: 'P0 pasa de 0 a 3,3 V y vuelve cada segundo. Conectá P0 a una resistencia de 10 kΩ en serie con un capacitor de 10 µF y medí con FisicaBit la tensión del capacitor: se ve la carga y la descarga exponencial (τ = R·C = 0,1 s). En los dos extremos la salida casi no tiene portadora, así que no hace falta otro filtro.',
    f(e) { const c = e.mb.ch[0]; c.wave = 'square'; c.freq = 0.5; e.mb.rc = { r: 10000, c: 10 }; e.vista.rc = true; }
  },
  {
    id: 'mb-trif', g: 'mb', nombre: 'Tres fases', nota: 'P0, P1 y P2 a 50 Hz, desfasadas 120°',
    texto: 'Tres senos de 50 Hz desfasados 120° entre sí, como en la corriente trifásica. Con tres filtros RC iguales se pueden ver en un osciloscopio o medir de a pares.',
    f(e) { e.mb.ch.forEach((c, i) => { c.on = true; c.freq = 50; c.phase = 120 * i; }); e.mb.rc = { r: 1000, c: 1 }; }
  },
  {
    id: 'mb-estrobo', g: 'mb', nombre: 'Estroboscopio', nota: 'PWM directo · destellos cortos',
    texto: 'Un LED (con una resistencia de 220 Ω) en P0 da destellos cortos 20 veces por segundo. Iluminá con él un ventilador o una cuerda que vibra y cambiá la frecuencia hasta que parezca quieto: en ese momento las dos frecuencias coinciden.',
    f(e) { e.mb.modo = 'pwm'; e.mb.pwm = { freq: 20, duty: [5, 50, 50], on: [true, false, false] }; }
  },
  {
    id: 'mb-brillo', g: 'mb', nombre: 'Brillo de un LED con PWM', nota: 'PWM directo · 10 %, 50 % y 90 %',
    texto: 'Tres LED (cada uno con su resistencia) con el mismo PWM de 1 kHz y distinto ciclo de trabajo. Se ven con distinto brillo aunque la tensión siempre es 0 o 3,3 V: el ojo promedia, igual que el filtro RC.',
    f(e) { e.mb.modo = 'pwm'; e.mb.pwm = { freq: 1000, duty: [10, 50, 90], on: [true, true, true] }; }
  }
];
