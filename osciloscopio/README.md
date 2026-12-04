# Osciloscopio

Un osciloscopio dentro del sitio, con la micro:bit como «punta de medición»:
la placa lee sus pines P0, P1 y P2 lo más rápido que puede y la página
dibuja, dispara y mide como un osciloscopio de laboratorio. Es el compañero
del [generador de señales](../generador/README.md): usan la misma placa y el
mismo programa.

Se entra por **EXTRAS → OSCILOSCOPIO**, por `fisicabit.com/osciloscopio/` o
por `fisicabit.com/#osciloscopio`.

| Fuente | Qué mide | Hasta dónde |
|---|---|---|
| **micro:bit** (cable USB) | tensiones de **0 a 3,3 V** en P0, P1 y P2 | unas miles de muestras por segundo: señales de hasta unos cientos de hertz |
| **Entrada de audio** | la entrada de micrófono o de línea de la computadora (1 o 2 canales) | hasta unos 20 kHz; solo alterna y en escala relativa, salvo que se calibre |
| **Demostración** | nada: un generador y un circuito RC simulados (10 kΩ y 1 µF), con el ruido y los escalones de la micro:bit | para aprender a usar los mandos sin conectar nada |

> **Cuidado.** La micro:bit solo mide entre 0 y 3,3 V. Nada de tensiones
> negativas, ni de más de 3,3 V, y **jamás la red eléctrica**. La ayuda de la
> página muestra cómo conectar: masa a GND, una resistencia de 1 a 10 kΩ en
> serie con el pin, un divisor para tensiones mayores (sonda ×10) y cómo subir
> una señal alterna a la mitad de la escala.

## Qué tiene

- **Tres canales** (P0 amarillo, P1 celeste, P2 magenta) con volts por
  división en pasos 1-2-5 (de 5 mV a 10 V), posición, acople **CC / CA / GND**,
  sonda ×1, ×2 y ×10, e inversión.
- **Base de tiempo** de 500 µs a 10 s por división (50 µs a 1 s con el audio).
  Desde 200 ms/div pasa a **rodillo**: la señal avanza mientras se mide.
- **Disparo** por flanco de subida o de bajada, en cualquier canal, con nivel
  ajustable, histéresis y muestras anteriores al disparo (la posición
  horizontal corre el instante del disparo). Modos **Auto** y **Normal**, y
  captura **única**.
- **Auto**: mira la señal y elige las escalas y el disparo (también para un
  rizado chico montado sobre una continua).
- **Medidas automáticas** por canal: pico a pico, máximo, mínimo, medio,
  eficaz, frecuencia, período y ciclo de trabajo, calculadas sobre ciclos
  enteros. Avisa cuando la señal es más rápida de lo que se llega a muestrear
  (aliasing).
- **Cursores** de tiempo (Δt y 1/Δt) y de tensión (ΔV), que se arrastran en la
  pantalla igual que el nivel de disparo y el cero de cada canal.
- Vistas **Y-T**, **X-Y** y **espectro** (FFT, lineal o en dB, con el pico
  rotulado); **matemática** A + B, A − B y A × B; **promedio** de 4 o 16
  capturas.
- **Generador incorporado** por P2 mientras P0 y P1 miden: cuadrada PWM (hecha
  por el temporizador de la placa, de 4 Hz a 5 kHz) u otras formas por
  síntesis (seno, triangular, rampa, continua). Alcanza para armar carga y
  descarga de un capacitor con una sola placa.
- **Guardar** la pantalla como imagen (PNG) y la captura como tabla (CSV, con
  coma decimal). Los mandos quedan en la memoria del navegador, por fuente.
- Perillas que se giran con la rueda del mouse, arrastrando, con sus botones
  o con las flechas del teclado. `Espacio` detiene y continúa.

## Cómo mide la micro:bit

El osciloscopio está en la variante **USB** del programa del generador
(`../generador/programa-microbit.ts`, ya compilado en
`../generador/generador-usb.hex`). Se graba una sola vez desde la página
(«Grabar programa…») o desde el generador. La variante Bluetooth no lo trae:
no entra en la memoria de la micro:bit V1, y por radio no se podrían mandar
las capturas a tiempo.

- **Captura por bloques.** La página pide `n` muestras; la placa lee los pines
  en un bucle cerrado y las guarda en una memoria que da la vuelta. El disparo
  se decide **en la placa**, muestra por muestra, así que la captura queda
  alineada con el cruce aunque el USB sea lento. Al terminar manda todo junto,
  con el tiempo que tardó: la escala de tiempo sale de lo que **midió la
  placa**, no de lo que se le pidió. Con dos o tres entradas se leen una
  detrás de otra, y la página corrige ese pequeño desfase al dibujar.
- **Resolución.** El conversor de la placa es de 10 bits (3,2 mV por escalón).
  Las capturas largas viajan en 8 bits para refrescar más rápido; con la
  escala agrandada (100 mV/div o menos) y en la captura única se piden los 10.
- **Memoria.** Hasta 500 muestras por captura en la micro:bit V2 y 250 en la
  V1. Para ventanas largas la placa espacia las muestras.
- **Rodillo.** Con ventanas de 2 s o más la placa manda cada muestra apenas la
  toma (registro continuo) y avisa cada segundo cuántas mandó, para que la
  página conozca el ritmo real.
- **Generador y osciloscopio a la vez.** La cuadrada PWM no se interrumpe
  mientras se captura. Las formas sintetizadas siguen saliendo durante la
  captura, pero se detienen el instante en que la placa transmite los datos.

Las órdenes (`E`, `O`, `S`, `X` y sus respuestas) están en el README del
generador.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | La página, sus estilos y la ayuda |
| `app.js` | Estado, mandos, autoajuste, lo que se le pide a cada fuente, pie de medidas |
| `fuentes.js` | Las tres fuentes con la misma interfaz: micro:bit (bloques y rodillo), entrada de audio (AudioWorklet) y demostración; el disparo por programa de las dos últimas |
| `medir.js` | Cuentas puras: escalas 1-2-5, decodificación de las capturas, cruces con histéresis, medidas, autoajuste, espectro, promedio, CSV |
| `dibujo.js` | La pantalla: retícula de 10 × 8, trazas, marcas, cursores, X-Y y espectro |
| `herramientas/probar-medidas.js` | Pruebas de `medir.js` en Node |
| `herramientas/probar-osciloscopio.js` | La página en Chromium (Playwright) |

Usa del generador: `microbit.js` (conexión y órdenes), `grabar.js` (grabado
por WebUSB), `dsp.js` (FFT) y `pantalla.js` (formato de números).

## Pruebas

- `node herramientas/probar-medidas.js` — escalas, capturas de 8 y 10 bits,
  disparo, medidas de senos y cuadradas, autoajuste, espectro, promedio y CSV.
- `node herramientas/probar-osciloscopio.js` — la página real manejando el
  **programa de la placa simulado** (`../generador/herramientas/simulador.js`
  corre el mismo `.ts` que se graba, con señales conocidas en P0, P1 y P2 y un
  puerto serie de mentira en el navegador): conexión, disparo en los dos
  flancos, base de tiempo, segundo canal, acople, sonda, modo normal, captura
  única, AUTO, rodillo, generador incorporado, cursores, matemática, promedio,
  espectro, guardar, micro:bit V1, placas sin el programa correcto; la
  demostración (los valores del circuito RC se comparan con la cuenta
  teórica); y la entrada de audio con el micrófono de mentira de Chromium.
- El programa de la placa tiene además sus propias pruebas del osciloscopio en
  `../generador/herramientas/simulador.js`.

## Bases de código abierto

No existe (que sepamos) un osciloscopio de código abierto para la micro:bit;
este toma el manejo y las técnicas de los osciloscopios abiertos de enseñanza
y de laboratorio:

| Proyecto | Licencia | Qué se tomó |
|---|---|---|
| [OpenHantek6022](https://github.com/OpenHantek/OpenHantek6022) | GPL-3.0 | El frente de un osciloscopio USB de bajo costo: retícula de 10 × 8, escalas 1-2-5, marcas de cero y de disparo arrastrables, rodillo para bases de tiempo lentas, espectro junto a la traza |
| [Scopy](https://github.com/analogdevicesinc/scopy) (Analog Devices) | GPL-3.0 | Osciloscopio y generador en un mismo instrumento; medidas automáticas, cursores y canal matemático |
| [ExpEYES-17 / SEELab3](https://expeyes.in) (IUAC y CSpark Research) | programa GPL, placa CERN OHL | El osciloscopio escolar con generador incorporado para hacer experimentos con una sola placa (carga de un capacitor, respuesta de un filtro) |
| [PSLab](https://github.com/fossasia/pslab-python) (FOSSASIA) | GPL-3.0 | El mismo modelo de laboratorio de bolsillo |
| [Girino](https://github.com/chaunceyyann/girino) y otros osciloscopios para Arduino | GPL-3.0 | La captura: memoria que da la vuelta, disparo decidido en la propia placa con muestras anteriores, y envío del bloque por el puerto serie |
| [Esp32_oscilloscope](https://github.com/BojanJurca/Esp32_oscilloscope) (Bojan Jurca) | MIT | El osciloscopio de un microcontrolador visto desde el navegador |
| [@microbit/microbit-connection](https://github.com/microbit-foundation/microbit-connection) | MIT | **Se usa tal cual** para grabar el programa por WebUSB |
| [MakeCode para micro:bit](https://github.com/microsoft/pxt-microbit) y CODAL | MIT | El programa de la placa está escrito para MakeCode y se compila con él |

**No se copió código de los proyectos con licencia GPL** (este repositorio no
declara una licencia y hacerlo obligaría a publicar todo el sitio bajo GPL):
se tomó la manera de usarlos y las técnicas, y el código se escribió para este
sitio.

## Lo que no está probado

El osciloscopio se probó contra el **programa de la placa simulado**, no con
una micro:bit física. Falta confirmar en el aula:

- **La velocidad real de muestreo.** Las cifras de arriba salen de lo que
  otros midieron para una lectura analógica en MakeCode (del orden de 130 µs en
  la V1 y 250 µs en la V2); la página muestra el número que mide la propia
  placa, pero ese número todavía no se vio en una placa de verdad.
- El ruido y la exactitud del conversor, y cuánto cambia la lectura con la
  impedancia de lo que se mide.
- El comportamiento del generador incorporado mientras se captura.
- El grabado por WebUSB con este `.hex`.
- La entrada de audio se probó con el micrófono de mentira de Chromium, no con
  una señal real.
- Se probó en Chromium (escritorio y pantalla angosta), no en otros
  navegadores. Web Serial solo existe en Chrome y Edge de escritorio.
