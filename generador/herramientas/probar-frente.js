// El frente del instrumento (frente.js) en el navegador: se maneja el generador como uno de
// banco —canal, forma de onda, parámetro, teclado con unidades, perilla con cursor, teclas de
// función y de salida— y se comprueba que cambia la misma configuración que las tarjetas.
// Uso: node probar-frente.js
const { chromium, devices } = require('playwright');
const { serve, ORIGIN, SALIDA } = require('./servir.js');
const OUT = SALIDA + '/';
let fails = 0;
const ok = (c, m, x) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m + (x !== undefined ? '  → ' + x : '')); };
const espera = async (cond, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 4000)) { try { if (await cond()) return true; } catch (_) {} await new Promise(r => setTimeout(r, 40)); } return false; };

(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await serve(ctx);
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
  await page.goto(ORIGIN + '/generador/', { waitUntil: 'load' });
  await page.waitForTimeout(300);

  const lcd = async () => (await page.locator('#fp-lcd').innerText()).replace(/\s+/g, ' ');
  const act = async () => (await page.locator('#fp-lcd .fp-par.act').innerText()).replace(/\s+/g, ' ').trim();      // el renglón del parámetro activo
  const rot = async () => (await page.locator('#fp-lcd .fp-rot span').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim());
  const k = (a) => page.click('[data-a="fp:' + a + '"]');
  const blanda = async (nombre) => { const r = await rot(), i = r.findIndex(t => t.toLowerCase().startsWith(nombre.toLowerCase())); if (i < 0) throw new Error('no hay tecla «' + nombre + '»: ' + r.join(' | ')); await page.locator('#fp-soft button').nth(i).click(); };
  const teclear = async (s) => { for (const c of s) await k('num:' + c); };
  // La configuración guardada (lo mismo que leen las tarjetas)
  const E = async () => { await page.evaluate(() => window.dispatchEvent(new Event('pagehide'))); return page.evaluate(() => JSON.parse(localStorage.getItem('fisicabit_generador_v1'))); };
  const luz = (id) => page.locator('#' + id).evaluate(e => e.classList.contains('luz'));

  console.log('— jack de audio');
  ok(await page.locator('#frente').isVisible() && !(await page.locator('.canal').count()), 'la página abre con el frente del instrumento');
  ok(/CH1 ON Seno · 440 Hz · 50 %/.test(await lcd()) && /DETENIDO/.test(await lcd()), 'la pantalla muestra los dos canales y el estado', (await lcd()).slice(0, 90));
  ok((await act()) === 'FRECUENCIA 440,00 Hz' && (await rot()).slice(0, 4).join('|') === 'FRECUENCIA|AMPLITUD|FASE|INVERTIR No', 'parámetro activo: frecuencia; debajo, las teclas de los parámetros', (await act()) + ' · ' + (await rot()).join('|'));
  ok(await page.locator('#fp-lcd .fp-par.act u').innerText() === '4' && (await page.locator('#fp-lcd .fp-par.act b').innerText()).replace(/\s/g, '') === '440,00', 'el cursor marca una cifra (las decenas)');

  // Teclado + unidad
  await teclear('1,25');
  ok(/FRECUENCIA 1,25$/.test(await act()) && (await rot()).join('|') === 'mHz|Hz|kHz|||CANCELAR' && /elegí la unidad/.test(await lcd()), 'al escribir, las teclas de abajo pasan a ser las unidades (mHz no es MHz)', (await act()) + ' · ' + (await rot()).join('|'));
  await blanda('kHz');
  ok((await act()).replace(/\s/g, '') === 'FRECUENCIA1250,00Hz' && (await E()).audio.ch[0].freq === 1250, '1,25 + kHz → 1250 Hz', await act());
  ok(/1,25 kHz/.test(await page.locator('#lecturas').innerText()), 'la vista previa de arriba sigue al cambio');
  await teclear('99'); await k('borrar'); await teclear('0'); await blanda('kHz');
  ok(/el máximo es/.test(await lcd()) && (await E()).audio.ch[0].freq >= 20000, 'fuera de rango: queda en el máximo y lo avisa (← borra una cifra)', (await lcd()).match(/Frecuencia: [^·]*/)?.[0]);
  await teclear('5'); await k('cancelar');
  ok(!/FRECUENCIA 5$/.test(await act()) && (await rot())[0] === 'FRECUENCIA', '✕ cancela lo escrito');
  await teclear('440'); await k('aceptar');
  ok((await E()).audio.ch[0].freq === 440, '↵ acepta en la unidad de la pantalla (440 Hz)');
  await k('num:±');
  ok(/no puede ser negativo/.test(await lcd()), 'la frecuencia no acepta el signo menos');

  // Perilla y cursor
  await k('paso:1');
  ok((await E()).audio.ch[0].freq === 450, '▲ sube la cifra del cursor: 440 → 450');
  await k('cur:1'); await k('paso:1');
  ok((await E()).audio.ch[0].freq === 550 && await page.locator('#fp-lcd .fp-par.act u').innerText() === '5', '◄ corre el cursor a las centenas: 450 → 550');
  await k('cur:-1'); await k('cur:-1'); await k('cur:-1'); await k('paso:-1');
  ok(Math.abs((await E()).audio.ch[0].freq - 549.9) < 1e-9, '► lo lleva a los décimos: 550 → 549,9', (await E()).audio.ch[0].freq);
  await k('cur:1'); await k('cur:1'); await k('cur:1'); await k('cur:1'); await k('cur:1'); await k('cur:1'); await k('cur:1');
  ok((await page.locator('#fp-lcd .fp-par.act b').innerHTML()).startsWith('<u>0</u><i>0</i>') && (await page.locator('#fp-lcd .fp-par.act b').innerText()).replace(/\s/g, '') === '00549,90', 'el cursor llega hasta las decenas de mil (con ceros de relleno) y ahí se detiene', (await page.locator('#fp-lcd .fp-par.act b').innerText()));
  await teclear('440'); await k('aceptar');
  const rueda = page.locator('#fp-rueda');
  await rueda.hover(); await page.mouse.wheel(0, -100); await page.mouse.wheel(0, -100);
  ok((await E()).audio.ch[0].freq === 460, 'la rueda del mouse gira la perilla: 440 → 460');
  const caja = await rueda.boundingBox();
  await page.mouse.move(caja.x + 44, caja.y + 44); await page.mouse.down(); await page.mouse.move(caja.x + 44, caja.y + 44 - 45, { steps: 5 }); await page.mouse.up();
  ok((await E()).audio.ch[0].freq === 490, 'arrastrarla hacia arriba también: 460 → 490', (await E()).audio.ch[0].freq);
  // Teclado de la computadora
  await page.locator('#fp-lcd').click();
  await page.keyboard.type('880'); await page.keyboard.press('Enter');
  ok((await E()).audio.ch[0].freq === 880, 'con el teclado de la computadora: 880 + Intro');
  await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowDown');
  ok((await E()).audio.ch[0].freq === 790, 'flechas: ↑ ↓ giran la perilla y ← → mueven el cursor (880 → 890 → 790)', (await E()).audio.ch[0].freq);
  await page.keyboard.type('12'); await page.keyboard.press('Escape');
  ok((await E()).audio.ch[0].freq === 790 && !(await page.locator('#fp-lcd .fp-cur').count()), 'Escape cancela lo que se estaba escribiendo');

  // Otros parámetros
  await blanda('Amplitud'); await teclear('75'); await blanda('%');
  ok((await E()).audio.ch[0].amp === 0.75 && (await act()) === 'AMPLITUD 75,0 %', 'amplitud 75 %', await act());
  await blanda('Fase'); await teclear('90'); await k('num:±'); await blanda('°');
  ok((await E()).audio.ch[0].phase === -90 && (await act()) === 'FASE −90,0 °', 'fase −90° (acá sí vale el signo)', await act());
  await blanda('Invertir');
  ok((await E()).audio.ch[0].invert === true && /INVERTIDA/.test(await lcd()) && (await rot())[3] === 'INVERTIR Sí', 'la tecla «Invertir» cambia entre No y Sí');
  await blanda('Invertir');

  // Formas de onda
  await k('forma:square');
  ok((await E()).audio.ch[0].wave === 'square' && (await rot()).includes('CICLO') && await page.locator('[data-fo="square"]').evaluate(e => e.classList.contains('act')), 'tecla Cuadrada: aparece el parámetro Ciclo');
  await blanda('Ciclo'); await teclear('25'); await blanda('%');
  ok((await E()).audio.ch[0].duty === 0.25, 'ciclo de trabajo 25 %');
  ok((await page.locator('#fp-lcd .fp-onda polyline').getAttribute('points')).split(' ').length > 100, 'la pantalla dibuja la forma de onda');
  await k('forma:triangle');
  ok((await rot()).includes('SIMETRÍA') && !(await rot()).includes('CICLO'), 'tecla Triangular: en lugar del ciclo, la simetría');
  await k('forma:rampa'); const r1 = (await E()).audio.ch[0].wave; await k('forma:rampa'); const r2 = (await E()).audio.ch[0].wave;
  ok(r1 === 'sawup' && r2 === 'sawdown', 'tecla Rampa: un toque sube, otro baja', r1 + ' → ' + r2);
  await k('forma:ruido'); const n1 = (await E()).audio.ch[0].wave; await k('forma:ruido'); const n2 = (await E()).audio.ch[0].wave;
  ok(n1 === 'white' && n2 === 'pink' && (await rot()).slice(0, 2).join('|') === 'AMPLITUD|INVERTIR No' && (await act()).startsWith('AMPLITUD'), 'tecla Ruido: blanco, rosa…; solo queda la amplitud', n1 + ' → ' + n2 + ' · ' + (await rot()).join('|'));
  await k('fn:sw');
  ok(/es para ondas con frecuencia/.test(await lcd()) && !(await luz('fp-sw')), 'el barrido no se enciende con ruido, y dice por qué');
  await k('forma:arb'); await k('forma:arb');
  ok(await page.locator('#m-arb.abierto').isVisible(), 'tecla Arb: el segundo toque abre el editor de la onda');
  await page.click('[data-a="arb-pre:esc"]'); await page.click('#m-arb .pie-caja [data-a="cerrar"]');
  ok(/Arbitraria/.test(await lcd()) && (await E()).audio.ch[0].arb.pre === 'esc', 'al cerrar el editor, el frente sigue ahí con la onda elegida');
  await k('forma:sine');

  // Funciones
  await k('fn:mod');
  ok((await E()).audio.ch[0].mod.type === 'am' && await luz('fp-mod') && (await rot()).join('|') === 'TIPO AM|MODULADORA Seno|FREC. MOD.|PROFUNDIDAD||↩ VOLVER', 'tecla Mod: enciende AM y muestra su menú', (await rot()).join('|'));
  await blanda('Tipo');
  ok((await E()).audio.ch[0].mod.type === 'fm' && (await rot())[3] === 'DESVIACIÓN', 'la tecla «Tipo» pasa a FM y cambia el parámetro');
  await blanda('Frec. mod.'); await teclear('2'); await blanda('Hz');
  await blanda('Desviación'); await teclear('100'); await blanda('Hz');
  let e = await E();
  ok(e.audio.ch[0].mod.freq === 2 && e.audio.ch[0].mod.dev === 100 && /MOD FM 2 Hz/.test(await lcd()), 'FM de 2 Hz con ±100 Hz');
  await blanda('↩ Volver');
  ok((await rot())[0] === 'FRECUENCIA' && await luz('fp-mod'), '«Volver» regresa a los parámetros principales (la modulación sigue encendida)');
  await k('fn:mod'); await k('fn:mod');
  ok((await E()).audio.ch[0].mod.type === 'off' && !(await luz('fp-mod')), 'Mod otra vez abre el menú, y otra vez la apaga');
  await k('fn:mod');
  ok((await E()).audio.ch[0].mod.type === 'fm', 'al volver a encenderla recuerda que era FM');
  await k('fn:mod');
  await k('fn:sw');
  ok((await E()).audio.ch[0].sweep.on === true && await luz('fp-sw') && (await rot()).slice(0, 3).join('|') === 'DESDE|HASTA|DURACIÓN', 'tecla Barrido: lo enciende y muestra Desde / Hasta / Duración', (await rot()).join('|'));
  await blanda('Desde'); await teclear('200'); await blanda('Hz'); await blanda('Hasta'); await teclear('2'); await blanda('kHz'); await blanda('Duración'); await teclear('500'); await blanda('ms');
  e = await E();
  ok(e.audio.ch[0].sweep.f1 === 200 && e.audio.ch[0].sweep.f2 === 2000 && e.audio.ch[0].sweep.time === 0.5 && /BARRIDO 200 Hz → 2 kHz en 0,5 s/.test(await lcd()), 'barrido de 200 Hz a 2 kHz en 500 ms', (await lcd()).match(/BARRIDO[^A-Z]*/)?.[0]);
  await blanda('Escala');
  ok((await E()).audio.ch[0].sweep.log === false, 'escala lineal');
  await blanda('↩ Volver');
  ok(!(await rot()).includes('FRECUENCIA') && /barrido/.test(await lcd()), 'con el barrido encendido la frecuencia fija no se ofrece');
  await k('fn:sw'); await k('fn:sw');
  ok((await E()).audio.ch[0].sweep.on === false && (await rot())[0] === 'FRECUENCIA', 'barrido apagado: vuelve la frecuencia');
  await k('fn:bu'); await blanda('Ciclos'); await teclear('3'); await k('aceptar'); await blanda('Cada'); await teclear('1'); await blanda('s');
  e = await E();
  ok(e.audio.ch[0].burst.on && e.audio.ch[0].burst.cycles === 3 && e.audio.ch[0].burst.period === 1 && /RÁFAGA 3 ciclos cada 1000 ms/.test(await lcd()), 'ráfaga de 3 ciclos cada 1 s');
  await k('fn:bu');

  // Canales y salida
  await k('ch:1');
  ok(/CH2/.test(await page.locator('#fp-lcd .fp-tab.sel').innerText()) && await page.locator('#fp-lcd').evaluate(e => e.classList.contains('t1')), 'tecla CH2: la pantalla pasa al canal 2 (y a su color)');
  ok(!(await luz('fp-on1')) && await luz('fp-on0'), 'las luces de SALIDA muestran qué canal está encendido');
  await k('on:1');
  ok((await E()).audio.ch[1].on === true && await luz('fp-on1') && /CH2 ON/.test(await lcd()), 'SALIDA enciende el canal 2');
  await teclear('660'); await blanda('Hz');
  e = await E();
  ok(e.audio.ch[1].freq === 660 && e.audio.ch[0].freq === 790, 'los valores van al canal elegido, sin tocar el otro');
  // Iniciar desde el frente
  await page.click('#fp-marcha');
  ok(await espera(async () => /SALIENDO/.test(await lcd()) && await luz('fp-marcha') && /Detener/i.test(await page.locator('#fp-marcha').innerText())), 'la tecla INICIAR del frente abre la salida de audio', (await lcd()).match(/(SALIENDO|DETENIDO)/)?.[0]);
  ok(await espera(async () => /DETENER/i.test(await page.locator('#b-marcha').innerText())) && await page.locator('#fp-on0').evaluate(e => e.classList.contains('sale')), 'y el botón grande del panel dice lo mismo');
  await page.waitForTimeout(700);
  ok(!/−∞/.test(await page.locator('#db-1').innerText()), 'el canal 2 está saliendo (medidor derecho)', await page.locator('#db-1').innerText());
  await k('on:1');
  ok(await espera(async () => /−∞/.test(await page.locator('#db-1').innerText()), 3000), 'SALIDA lo apaga con la señal en marcha');
  await page.screenshot({ path: OUT + 'frente-audio.png' });
  await page.click('#fp-marcha');
  ok(await espera(async () => /DETENIDO/.test(await lcd())), 'DETENER');

  // Las dos maneras muestran lo mismo
  await page.click('[data-s="mandos"][data-v="tarjetas"]');
  ok(await page.locator('.canal').count() === 2 && !(await page.locator('#frente').count()) && await page.locator('[data-b="audio.ch.0.freq"][data-t="n"]').inputValue() === '790' && await page.locator('[data-b="audio.ch.1.freq"][data-t="n"]').inputValue() === '660', '«Tarjetas» muestra los mismos valores puestos desde el frente');
  await page.locator('[data-b="audio.ch.0.freq"][data-t="n"]').fill('123'); await page.keyboard.press('Enter');
  await page.locator('details[data-d="a1.eng"] summary').click();
  await page.locator('[data-b="audio.lock.on"]').check();
  await page.click('[data-s="mandos"][data-v="frente"]');
  ok(/CH1 ON Seno · 123 Hz/.test(await lcd()), 'y de vuelta en el frente está lo cambiado en las tarjetas', (await lcd()).slice(0, 60));
  await k('ch:1');
  ok(/ENGANCHADO 1:1 AL CH1/.test(await lcd()) && !(await rot()).includes('FRECUENCIA'), 'canal 2 enganchado al 1: sin frecuencia propia');
  await k('fn:sw');
  ok(/enganchado al 1/.test(await lcd()) && !(await luz('fp-sw')), 'y sin barrido propio (lo avisa)');
  await page.reload({ waitUntil: 'load' });
  ok(await page.locator('#frente').isVisible() && /CH1 ON Seno · 123 Hz/.test(await lcd()), 'al recargar siguen el frente y los valores');

  console.log('— micro:bit');
  await page.click('#salidas [data-v="mb"]');
  ok(/P0 ON/.test(await lcd()) && (await page.locator('.fp-can').count()) === 3 && (await rot()).slice(0, 4).join('|') === 'FRECUENCIA|AMPLITUD|NIVEL|FASE', 'tres salidas (P0, P1, P2) con frecuencia, amplitud, nivel y fase', (await rot()).join('|'));
  ok(await page.locator('#fp-mod').isDisabled() && await page.locator('#fp-bu').isDisabled() && !(await page.locator('#fp-sw').isDisabled()) && await page.locator('[data-fo="dc"]').isVisible(), 'en la micro:bit hay barrido y tensión continua, pero no modulación ni ráfaga');
  await teclear('2,5'); await blanda('Hz');
  await blanda('Amplitud'); await teclear('1500'); await blanda('mVpp');
  await blanda('Nivel'); await teclear('1'); await blanda('V');
  e = await E();
  ok(e.mb.ch[0].freq === 2.5 && e.mb.ch[0].vpp === 1.5 && e.mb.ch[0].voff === 1, '2,5 Hz · 1500 mVpp · nivel 1 V', (await lcd()).slice(0, 40));
  await blanda('Amplitud'); await teclear('9'); await blanda('Vpp');
  ok((await E()).mb.ch[0].vpp === 3.3 && /el máximo es 3,3 Vpp/.test(await lcd()), 'no deja pasar de la tensión de la placa');
  await k('ch:2'); await k('on:2'); await k('forma:dc');
  ok((await rot()).filter(Boolean).join('|') === 'TENSIÓN' && (await E()).mb.ch[2].wave === 'dc' && (await E()).mb.ch[2].on, 'P2 en continua: solo queda la tensión', (await rot()).join('|'));
  await teclear('2,2'); await blanda('V');
  ok((await E()).mb.ch[2].voff === 2.2 && /P2 ON Continua · 2,2 V/.test(await lcd()), 'P2 a 2,2 V');
  await page.screenshot({ path: OUT + 'frente-mb.png' });
  // PWM directo
  await page.click('[data-s="mb.modo"][data-v="pwm"]');
  ok((await rot()).filter(Boolean).join('|') === 'FRECUENCIA|CICLO' && await page.locator('[data-fo="sine"]').isDisabled() && await page.locator('#fp-sw').isDisabled() && /PWM directo/.test(await lcd()), 'modo PWM directo: frecuencia y ciclo; las formas de onda no corresponden', (await rot()).join('|'));
  await k('ch:1'); await k('on:1'); await teclear('2'); await blanda('kHz'); await blanda('Ciclo'); await teclear('25'); await blanda('%');
  e = await E();
  ok(e.mb.pwm.freq === 2000 && e.mb.pwm.duty[1] === 25 && e.mb.pwm.on[1] === true && /P1 ON PWM · 2 kHz · 25 %/.test(await lcd()), 'PWM de 2 kHz con 25 % en P1', (await lcd()).slice(0, 80));
  await page.click('[data-s="mb.modo"][data-v="ondas"]');
  // Un experimento cargado se ve en el frente
  await page.click('[data-a="menu"]'); await page.click('[data-a="exp:mb-trif"]');
  ok(await page.locator('#frente').isVisible() && /P0 ON Seno · 50 Hz/.test(await lcd()) && /P2 ON Seno · 50 Hz/.test(await lcd()), 'los experimentos se cargan sin salir del frente', (await lcd()).slice(0, 100));
  await k('ch:1'); await blanda('Fase');
  ok((await act()) === 'FASE 120,0 °', 'y se leen sus valores (P1 a 120°)', await act());
  ok(errs.length === 0, 'sin errores ni avisos en la consola', errs.join(' | '));
  await ctx.close();

  console.log('— en un teléfono');
  const c2 = await browser.newContext({ ...devices['Pixel 7'] }); await serve(c2);
  const p2 = await c2.newPage(); const e2 = []; p2.on('pageerror', x => e2.push(x.message));
  await p2.goto(ORIGIN + '/generador/', { waitUntil: 'load' });
  await p2.waitForTimeout(400);
  const ancho = await p2.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  ok(ancho[0] <= ancho[1] + 1, 'el frente entra a lo ancho', ancho.join(' / '));
  await p2.locator('[data-a="fp:num:5"]').tap(); await p2.locator('[data-a="fp:num:0"]').tap(); await p2.locator('#fp-soft button').nth(1).tap();
  ok(/CH1 ON Seno · 50 Hz/.test((await p2.locator('#fp-lcd').innerText()).replace(/\s+/g, ' ')), 'y se maneja con el dedo (5 0 Hz)');
  await p2.screenshot({ path: OUT + 'frente-telefono.png', fullPage: true });
  ok(!e2.length, 'sin errores', e2.join(' | '));
  await c2.close();

  console.log(fails ? '\n' + fails + ' FALLARON' : '\nTodo bien');
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('FALLO', e); process.exit(1); });
