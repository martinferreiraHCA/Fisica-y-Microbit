# Generador de señales

Un generador de funciones dentro del sitio, con la estética de fisicabit.
Entrega una tensión que cambia en el tiempo con la forma, la frecuencia y la
amplitud que se elijan, por dos salidas distintas:

| | Jack de audio | micro:bit |
|---|---|---|
| Canales | 2 (izquierdo y derecho) | 3 (P0, P1 y P2) |
| Frecuencia | 0,01 Hz a 20 kHz (útil desde unos 10 Hz) | 0,001 Hz a 2 kHz en «formas de onda» · 4 Hz a 50 kHz en «PWM directo» |
| Tensión | alterna; la amplitud depende del equipo | de 0 a 3,3 V |
| Continua | no pasa | sí |
| Cómo se hace | la placa de sonido (AudioWorklet) | PWM de la placa más un filtro RC |

Se entra por **EXTRAS → GENERADOR DE SEÑALES** (abre en una pestaña nueva,
así la señal sigue saliendo mientras se mide en FisicaBit), por
`fisicabit.com/generador/` o por `fisicabit.com/#generador`.

Se maneja de dos maneras, que muestran siempre lo mismo: el **frente de
instrumento**, que simula un generador de funciones de banco, y las
**tarjetas**, con todos los controles a la vista. Su compañero es el
[osciloscopio](../osciloscopio/README.md), que usa la misma placa y el mismo
programa.

## El frente del instrumento

Es lo que aparece al abrir la página (`frente.js`). Se usa como un generador
de funciones de laboratorio:

1. **Canal**: tecla `CH1` / `CH2` (o `P0`, `P1`, `P2` en la micro:bit). La
   pantalla toma el color del canal.
2. **Forma de onda**: Seno, Cuadrada, Triangular, Rampa (otro toque la da
   vuelta), Ruido (otro toque cambia el tipo), Continua (micro:bit) y Arb (el
   segundo toque abre el editor de la onda).
3. **Parámetro**: las seis teclas de debajo de la pantalla toman el nombre que
   la pantalla muestra encima: Frecuencia, Amplitud, Nivel, Fase, Ciclo…
4. **Valor**: se escribe con el teclado numérico y se confirma con la tecla de
   la **unidad** (mHz · Hz · kHz, mVpp · Vpp, ms · s, %, °), que aparece en
   las teclas de debajo de la pantalla; `←` borra una cifra, `✕` cancela y `↵`
   acepta en la unidad que se ve. O se ajusta con la **perilla**, que cambia la
   cifra marcada por el cursor (`◄` `►` lo mueven; rueda del mouse, arrastre
   o `▼` `▲`).
5. **Funciones**: `Mod` (AM, FM, PM), `Barrido` y `Ráfaga` tienen una luz;
   al encenderlas las teclas de abajo pasan a ser sus parámetros, y «Volver»
   regresa a los principales.
6. **Salida**: la tecla `SALIDA` de cada canal lo enciende o lo apaga (con
   luz), e `INICIAR` pone en marcha el generador.

Con el frente a la vista también vale el teclado de la computadora: números,
coma, `Intro`, `Retroceso`, `Esc`, `↑` `↓` (perilla) y `←` `→` (cursor). Lo que
no entra en un frente —el editor de ondas, el enganche de fase, la
calibración, el filtro RC— sigue en las tarjetas y en el panel de la derecha.

## Qué tiene

- **Formas de onda**: seno, cuadrada (ciclo de trabajo de 1 a 99 %),
  triangular (simetría variable), rampas, ruido blanco, rosa y marrón,
  tensión continua (micro:bit) y **onda arbitraria**.
- **Onda arbitraria**, con cuatro maneras de armarla: formas hechas (seno
  rectificado, carga y descarga, escalera, latido, sinc…), suma de **16
  armónicos** con amplitud y fase, **dibujo a mano** y **fórmula** (`sin(t) +
  sin(3*t)/3`, con un intérprete propio: no se ejecuta código).
- **Modulación** AM, FM y PM; **barrido** de frecuencia lineal o logarítmico
  (repetir, ida y vuelta o una sola vez, con «Fijar» para quedarse en la
  frecuencia del momento); **ráfagas** de N ciclos.
- **Enganche de fase** del canal 2 al canal 1 con relación N:M exacta (figuras
  de Lissajous que no se mueven) y «Sincronizar fases».
- **Pantalla**: la señal en el tiempo (como un osciloscopio), X-Y y espectro
  (lineal o en dB, con los picos rotulados). Es una vista **calculada**: lo
  que el generador produce, no una medición. Para la micro:bit puede mostrar
  la señal **después del filtro RC**.
- **Medidores** de nivel con aviso de recorte, **calibración en volts** con
  un multímetro, exportación a **WAV**, guardar y abrir la configuración
  (`.json`) y memoria en el navegador.
- **17 experimentos** listos: batidos, Lissajous, barrido de resonancia,
  Fourier, ráfagas para la velocidad del sonido, interferencia, límites de la
  audición, AM, ruido; y por la micro:bit: seno filtrado, tensión continua
  regulable, rampa lenta para la curva de un LED, carga y descarga de un
  capacitor, tres fases, estroboscopio y brillo por PWM.
- Números con coma decimal; los campos aceptan `1k`, `2,5k`, `100m`; con el
  cursor dentro de un número, ↑ y ↓ cambian la cifra que está a la izquierda
  del cursor. La barra espaciadora inicia y detiene.

## Jack de audio

La punta de la ficha de 3,5 mm lleva el canal 1 (izquierdo), el anillo el
canal 2 (derecho) y el cuerpo es la masa. La señal la calcula `dsp.js` muestra
por muestra dentro de un **AudioWorklet** (en el hilo de audio), así la
frecuencia y la fase no dependen de lo ocupada que esté la página. Las ondas
con saltos (cuadrada, rampas) se generan con polyBLEP para que los armónicos
que pasan de la mitad de la frecuencia de muestreo no aparezcan como tonos
falsos.

El navegador no sabe cuántos volts entrega la placa de sonido: por eso la
amplitud se da en porcentaje, salvo que se **calibre** (seno en el canal 1,
multímetro en alterna entre punta y masa, escribir lo medido). La calibración
vale mientras no cambie el volumen del sistema ni el equipo.

Límites que conviene tener presentes: la salida es para auriculares (poca
corriente), es alterna (no sirve directo para una entrada de la micro:bit) y
por debajo de unos 10 Hz la placa de sonido atenúa.

## micro:bit

La placa necesita el programa `programa-microbit.ts`, que se graba una sola
vez desde el panel (**Grabar programa…**): por USB en un clic (WebUSB, con la
librería oficial `@microbit/microbit-connection`), descargando el `.hex`, o
abriéndolo en el editor MakeCode del sitio. Hay dos variantes ya compiladas:

- `generador-usb.hex` — se maneja por el cable USB (Web Serial). Es la que da
  la mejor onda, y trae además el **osciloscopio**: es el mismo programa que
  usa `osciloscopio/`.
- `generador-bluetooth.hex` — además acepta Bluetooth (servicio UART, sin
  emparejar). La radio le saca tiempo a la placa y la onda sale menos pareja.
  Es solo generador: con Bluetooth y osciloscopio juntos el programa no entra
  en la memoria de la micro:bit V1.

Dos modos:

- **Formas de onda**: un bucle que mira el reloj de la placa (`control.micros`),
  avanza la fase de cada pin y escribe el valor de una tabla de 256 puntos con
  `analogWritePin`. La «salida analógica» de la micro:bit es PWM: hace falta
  un **filtro RC** para verla suave, y el panel lo calcula (frecuencia de
  corte, portadora que queda, cuánto achica y atrasa la señal). La placa mide
  cuántas veces por segundo actualiza la salida y la página lo muestra.
- **PWM directo**: una cuadrada hecha por el temporizador de la placa, con la
  misma frecuencia en los tres pines y un ciclo de trabajo para cada uno. El
  período se cuenta en microsegundos enteros, así que la página informa la
  frecuencia que de verdad sale (440 Hz → 2273 µs → 439,947 Hz).

El botón **A** de la placa inicia y detiene. **Programa autónomo** abre en
MakeCode el mismo programa con la configuración actual como órdenes de
arranque: la placa genera sola al encenderse, sin computadora.

### Órdenes

La página manda líneas de texto y la placa contesta `K` (hecho) o `E` (no la
entendió). Las mismas órdenes viajan por USB (115200 baudios) y por Bluetooth.

| Orden | Qué hace |
|---|---|
| `?` | Responde `GEN,versión,placa (1 o 2),portadora µs,marcha,modo,osciloscopio (0 o 1)` |
| `C,pin,forma,mHz,amplitud,nivel,fase,ancho` | Una salida completa. Forma: 0 apagada · 1 seno · 2 cuadrada · 3 triangular · 4 ruido · 5 continua · 6 arbitraria. Amplitud y nivel de 0 a 1023, fase de 0 a 255, ancho de 0 a 256 |
| `F,pin,mHz` | Solo la frecuencia (la onda no se interrumpe) |
| `A,pin,posición,hex` | 16 puntos de la onda arbitraria (64 en total) |
| `B,pin,modo,f1,f2,ms,log` | Barrido (modo 0 = sin barrido · 1 repetir · 2 ida y vuelta · 3 una vez) |
| `P,período µs,a0,a1,a2` | PWM directo: período y anchos de 0 a 1023 |
| `M,0` / `M,1` | Formas de onda / PWM directo |
| `W,µs` | Período de la portadora PWM |
| `R,0` / `R,1` | Detener / iniciar |
| `Y` | Poner en fase las tres salidas |
| → `T,n` | La placa avisa cuántas veces por segundo actualiza la salida |

La variante USB (versión 2 del programa) suma las órdenes del osciloscopio:

| Orden | Qué hace |
|---|---|
| `E,máscara` | Qué pines son entradas (bit 0 = P0, bit 1 = P1, bit 2 = P2). El generador manda `E,0`; un pin de entrada no se escribe nunca |
| `O,id,n,bytes,µs,modo,pin,nivel,flanco,pre,espera` | Pide una captura de `n` muestras por entrada (8 o 10 bits), una cada `µs` (0 = lo más rápido que pueda). Modo 0 sin disparo · 1 automático (si no dispara en `espera` ms captura igual) · 2 normal (espera el disparo). El disparo es por flanco en `pin` al cruzar `nivel` (0 a 1023), con `pre` muestras anteriores |
| → `o,id,n,máscara,bytes,lapso µs,intervalos,pre,disparó,µs por lectura` | Encabezado de la captura: el tiempo entre muestras es `lapso / intervalos`, medido por la placa |
| → `d,hex` … `z,id` | Las muestras en hexadecimal (hasta 48 bytes por línea) y el fin |
| `S,µs` | Registro continuo: una línea `:hhhh…` por muestra (4 cifras por entrada) y cada segundo `U,cuenta,ms`. `S,0` lo corta |
| `X` | Cancela la captura o el registro |

La página solo manda lo que cambió, saltea los valores intermedios mientras se
mueve un control y espera la respuesta de cada orden (`microbit.js`).

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | La página y sus estilos |
| `app.js` | Estado, controles, experimentos, pantalla, editor de ondas, enlace con la placa |
| `frente.js` | El frente del instrumento: pantalla, teclas, teclado con unidades y perilla |
| `dsp.js` | Núcleo de la señal: osciladores, modulaciones, barrido, ráfaga, tablas, FFT. El mismo código corre en el AudioWorklet, en la vista previa y en el WAV |
| `audio.js` | Salida por la placa de sonido y exportación a WAV |
| `pantalla.js` | Dibujo de la pantalla (tiempo, X-Y, espectro) y formato de números |
| `arb.js` | Ondas arbitrarias: formas hechas, series de armónicos e intérprete de fórmulas |
| `experimentos.js` | Las configuraciones listas |
| `microbit.js` | Órdenes, Web Serial, Web Bluetooth y la cola que pone la placa al día |
| `grabar.js` | Grabado del `.hex` por WebUSB (lo comparte el osciloscopio) |
| `programa-microbit.ts` | Programa de la placa (MakeCode): generador y osciloscopio. Las líneas `//BT` se activan en la variante Bluetooth, los tramos entre `//SIN-BT (` y `//SIN-BT )` (el osciloscopio) se quitan en ella, y `//INICIO` se reemplaza por las órdenes del programa autónomo |
| `generador-usb.hex`, `generador-bluetooth.hex` | El programa ya compilado (V1 y V2) |

## Pruebas

En `herramientas/` (Node; las de navegador usan Playwright):

| Programa | Qué comprueba |
|---|---|
| `probar-dsp.js` | Frecuencia, amplitud, fase, formas, modulaciones, barridos, ráfagas, enganche, tablas y espectro del núcleo |
| `simulador.js` | Corre `programa-microbit.ts` con reloj, pines y entradas analógicas simulados: frecuencias de 0,01 Hz a 2 kHz, fases, tablas, barridos, PWM directo, botón A, órdenes mal escritas, variante Bluetooth, y el osciloscopio (capturas con y sin disparo, 8 y 10 bits, ritmo pedido, registro continuo, generar y medir a la vez, límite de la V1) |
| `probar-enlace.js` | `microbit.js` hablando con el programa simulado, por USB y por Bluetooth |
| `probar-pagina.js` | La página en Chromium: audio real en el AudioWorklet, medidores, campos, experimentos, editor de ondas, WAV, guardar y abrir |
| `probar-frente.js` | El frente del instrumento en Chromium: teclado con unidades, perilla y cursor, formas, funciones, canales y salida, teclado de la computadora, teléfono |
| `probar-placa.js` | La página en Chromium manejando el programa simulado (Web Serial y Web Bluetooth de mentira), con las tarjetas y con el frente |
| `probar-sitio.js` | Los botones de EXTRAS, `#generador` y `#osciloscopio`, calibración, cambio de muestreo y vista en celular |
| `compilar-hex.js` | Compila el programa en makecode.microbit.org y deja los `.hex` en esta carpeta |

Si se cambia `programa-microbit.ts` hay que volver a compilar las dos
variantes (`node compilar-hex.js usb` y `node compilar-hex.js bt`) o
descargarlas a mano desde MakeCode.

## Bases de código abierto

El pedido fue apoyarse en generadores de señales de código abierto, para la
programación y para la manera de usarlo. Esto es lo que se tomó de cada uno:

| Proyecto | Licencia | Qué se tomó |
|---|---|---|
| [WebAudio-Signal-Generator](https://github.com/cho45/WebAudio-Signal-Generator) (cho45) | MIT | La idea de un generador completo dentro del navegador sobre Web Audio, con la señal calculada en un AudioWorklet y una vista de espectro |
| [ExpEYES-17 / SEELab3](https://expeyes.in) (IUAC y CSpark Research) | programa GPL, placa CERN OHL | El modelo de instrumento escolar: generador de onda, cuadrada por temporizador y tensiones programables junto a un osciloscopio, pensado para experimentos de física. De ahí salen los dos modos de la micro:bit (formas de onda y PWM directo) y el generador incorporado del osciloscopio |
| [Scopy](https://github.com/analogdevicesinc/scopy) (Analog Devices) | GPL-3.0 | El manejo del generador por canal: forma, frecuencia, amplitud, nivel y fase, con la forma de onda siempre a la vista |
| [PSLab](https://github.com/fossasia/pslab-python) (FOSSASIA) | GPL-3.0 | El mismo modelo de «laboratorio de bolsillo»: generador y osciloscopio manejados desde una pantalla |
| Generadores DDS abiertos para Arduino y similares | varias | La técnica: acumulador de fase + tabla de onda (síntesis digital directa) y salida PWM con filtro RC, que es lo que hace `programa-microbit.ts` |
| [@microbit/microbit-connection](https://github.com/microbit-foundation/microbit-connection) (Micro:bit Educational Foundation) | MIT | **Se usa tal cual** (cargada desde jsDelivr) para grabar el `.hex` por WebUSB |
| [MakeCode para micro:bit](https://github.com/microsoft/pxt-microbit) y CODAL | MIT | El programa de la placa está escrito para MakeCode y se compila con él |

El frente del instrumento sigue la manera de operar común a los generadores
de funciones de banco (canal → forma → parámetro → teclado con tecla de unidad
o perilla con cursor → tecla de salida), que es también la de esos programas.

**No se copió código de los proyectos con licencia GPL.** Este repositorio no
declara una licencia, y pegar código GPL obligaría a publicar todo el sitio
bajo GPL: de esos proyectos se tomó el modelo de uso y las técnicas, y el
código se escribió para este sitio. Si se quisiera incorporar código suyo, el
primer paso es decidir la licencia del repositorio.

### Lo que no está probado

El programa de la placa se verificó de tres maneras —tipos contra las
librerías de MakeCode, simulación y compilación real en MakeCode— pero **no se
probó en una micro:bit física**. Falta confirmar en el aula: cuántas
actualizaciones por segundo logra de verdad (de eso depende hasta qué
frecuencia la onda sale suave), los límites del PWM en la micro:bit V1 (el
período de fábrica de 512 µs es una estimación), el grabado por WebUSB con
estos `.hex` y la conexión Bluetooth real. La salida de audio se probó en
Chromium sin placa de sonido conectada: los niveles y las frecuencias se
verificaron con números, no con un osciloscopio. El frente del instrumento se
probó en Chromium (escritorio y teléfono emulado), no en otros navegadores.
