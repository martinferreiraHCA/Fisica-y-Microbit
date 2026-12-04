// Prueba la entrada desde el sitio (menú EXTRAS y fisicabit.com/#generador), la calibración en
// volts, el cambio de muestreo y la vista en un celular.
// Uso: node probar-sitio.js
const { chromium, devices } = require('playwright');
const { serve, ORIGIN, SALIDA } = require('./servir.js');
const OUT = SALIDA + '/';
let fails = 0;
const ok = (c, m, x) => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + m + (x !== undefined ? '  → ' + x : '')); };
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); await serve(ctx);
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(ORIGIN + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2500);
    await page.click('#extrasBtn');
    await page.waitForTimeout(300);
    const b = page.locator('#btn-generador');
    ok(await b.isVisible() && (await b.innerText()).trim() === 'GENERADOR DE SEÑALES', 'EXTRAS muestra «GENERADOR DE SEÑALES»');
    const menu = await page.locator('#extrasMenu').boundingBox();
    await page.screenshot({ path: OUT + 'g4-extras.png', clip: { x: Math.max(0, menu.x - 220), y: 0, width: Math.min(1440, menu.width + 440), height: Math.min(900, menu.y + menu.height + 30) } });
    const [pop] = await Promise.all([page.waitForEvent('popup'), b.click()]);
    await pop.waitForLoadState('load');
    ok(pop.url() === ORIGIN + '/generador/' && /Generador de señales/.test(await pop.title()), 'el botón abre el generador en una pestaña nueva', pop.url());
    await pop.close();
    // El osciloscopio entra igual: botón en EXTRAS y fisicabit.com/#osciloscopio
    await page.click('#extrasBtn');
    await page.waitForTimeout(300);
    const bo = page.locator('#btn-osciloscopio');
    ok(await bo.isVisible() && (await bo.innerText()).trim() === 'OSCILOSCOPIO', 'EXTRAS muestra «OSCILOSCOPIO»');
    const [pop2] = await Promise.all([page.waitForEvent('popup'), bo.click()]);
    await pop2.waitForLoadState('load');
    ok(pop2.url() === ORIGIN + '/osciloscopio/' && /Osciloscopio/.test(await pop2.title()), 'el botón abre el osciloscopio en una pestaña nueva', pop2.url());
    ok((await pop2.locator('a[href="../generador/"]').count()) === 1 && (await pop2.locator('.btn.sitio').getAttribute('href')) === '../', 'desde el osciloscopio se puede ir al generador y volver al inicio');
    await pop2.close();
    const p3 = await ctx.newPage();
    await p3.goto(ORIGIN + '/#osciloscopio', { waitUntil: 'domcontentloaded' });
    await p3.waitForURL(ORIGIN + '/osciloscopio/', { timeout: 15000 }).catch(() => {});
    ok(p3.url() === ORIGIN + '/osciloscopio/', 'fisicabit.com/#osciloscopio lleva al osciloscopio', p3.url());
    await p3.close();
    const p2 = await ctx.newPage();
    await p2.goto(ORIGIN + '/#generador', { waitUntil: 'domcontentloaded' });
    await p2.waitForURL(ORIGIN + '/generador/', { timeout: 15000 }).catch(() => {});
    ok(p2.url() === ORIGIN + '/generador/', 'fisicabit.com/#generador lleva al generador', p2.url());
    // volver al sitio
    await p2.waitForLoadState('load');
    ok((await p2.locator('.btn.sitio').getAttribute('href')) === '../', 'el botón «← fisicabit» vuelve al inicio');
    ok((await p2.locator('.barra a[href="../osciloscopio/"]').count()) === 1, 'y desde el generador se puede abrir el osciloscopio');
    ok(!errs.length, 'el sitio principal carga sin errores nuevos', errs.join(' | '));
    await ctx.close();
  }
  {
    // Calibración en volts
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); await serve(ctx);
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await page.goto(ORIGIN + '/generador/', { waitUntil: 'load' });
    await page.click('[data-s="mandos"][data-v="tarjetas"]');
    await page.locator('[data-b="audio.ch.0.amp"][data-t="n"]').fill('100'); await page.keyboard.press('Enter');
    await page.locator('[data-b="audio.master"][data-t="n"]').fill('100'); await page.keyboard.press('Enter');
    await page.locator('#cal-v').fill('0,95'); await page.click('[data-a="cal"]');
    ok(/1,34 V de pico/.test(await page.locator('#estado').innerText()), 'calibrar con 0,95 V eficaces → 1,34 V de pico', await page.locator('#estado').innerText());
    await page.locator('[data-b="audio.ch.0.amp"][data-t="n"]').fill('50'); await page.keyboard.press('Enter');
    const inf = await page.locator('#a0-amp').innerText();
    ok(/1,34 V pico a pico/.test(inf) && /475 mV eficaces/.test(inf), 'al 50 %: 1,34 V pico a pico y 475 mV eficaces', inf);
    await page.waitForTimeout(300);
    await page.screenshot({ path: OUT + 'g4-cal.png' });
    await page.click('[data-s="audio.ch.0.wave"]', { timeout: 1000 }).catch(() => {});
    await page.click('.t0 [data-a="forma:audio.ch.0.wave:square"]');
    await page.locator('#cal-v').count();
    await page.click('[data-a="cal-quitar"]');
    await page.locator('#cal-v').fill('1'); await page.click('[data-a="cal"]');
    ok(/Para calibrar/.test(await page.locator('#estado').innerText()), 'no deja calibrar con una onda que no es seno');
    // 192 kHz que la placa quizá no acepte: no debe quedar reabriendo el audio
    await page.selectOption('[data-b="audio.sr"]', '96000');
    await page.click('#b-marcha'); await page.waitForTimeout(800);
    const info = (await page.locator('#placa-info').innerText()).replace(/\n/g, ' ');
    ok(/Muestreo/.test(info) && /DETENER/i.test(await page.locator('#b-marcha').innerText()), 'muestreo de 96 kHz: inicia', info);
    await page.selectOption('[data-b="audio.sr"]', '48000'); await page.waitForTimeout(900);
    ok(/48000 Hz/.test(await page.locator('#placa-info').innerText()) && /DETENER/i.test(await page.locator('#b-marcha').innerText()), 'cambiar el muestreo en marcha reabre la salida y sigue', (await page.locator('#placa-info').innerText()).replace(/\n/g, ' '));
    ok(!errs.length, 'sin errores', errs.join(' | '));
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ ...devices['Pixel 7'] }); await serve(ctx);
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(ORIGIN + '/generador/', { waitUntil: 'load' });
    await page.waitForTimeout(600);
    await page.screenshot({ path: OUT + 'g4-celular.png', fullPage: true });
    const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    ok(ancho[0] <= ancho[1] + 1, 'en el celular no hay desborde horizontal', ancho.join(' / '));
    ok(await page.locator('#b-marcha2').isVisible() && !(await page.locator('#b-marcha').isVisible()), 'en el celular el botón Iniciar está en la barra de arriba, siempre a la vista');
    await page.click('#b-marcha2'); await page.waitForTimeout(700);
    ok(/detener/i.test(await page.locator('#b-marcha2').innerText()), 'y funciona', await page.locator('#b-marcha2').innerText());
    ok(!errs.length, 'celular sin errores', errs.join(' | '));
    await ctx.close();
  }
  console.log(fails ? fails + ' FALLARON' : 'Todo bien');
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('FALLO', e); process.exit(1); });
