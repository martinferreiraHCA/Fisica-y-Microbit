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
  la mejor onda.
- `generador-bluetooth.hex` — además acepta Bluetooth (servicio UART, sin
  emparejar). La radio le saca tiempo a la placa y la onda sale menos pareja.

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
| `?` | Responde `GEN,versión,placa (1 o 2),portadora µs,marcha,modo` |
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

La página solo manda lo que cambió, saltea los valores intermedios mientras se
mueve un control y espera la respuesta de cada orden (`microbit.js`).

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | La página y sus estilos |
| `app.js` | Estado, controles, experimentos, pantalla, editor de ondas, enlace con la placa |
| `dsp.js` | Núcleo de la señal: osciladores, modulaciones, barrido, ráfaga, tablas, FFT. El mismo código corre en el AudioWorklet, en la vista previa y en el WAV |
| `audio.js` | Salida por la placa de sonido y exportación a WAV |
| `pantalla.js` | Dibujo de la pantalla (tiempo, X-Y, espectro) y formato de números |
| `arb.js` | Ondas arbitrarias: formas hechas, series de armónicos e intérprete de fórmulas |
| `experimentos.js` | Las configuraciones listas |
| `microbit.js` | Órdenes, Web Serial, Web Bluetooth y la cola que pone la placa al día |
| `programa-microbit.ts` | Programa de la placa (MakeCode). Las líneas `//BT` se activan en la variante Bluetooth y `//INICIO` se reemplaza por las órdenes del programa autónomo |
| `generador-usb.hex`, `generador-bluetooth.hex` | El programa ya compilado (V1 y V2) |

## Pruebas

En `herramientas/` (Node; las de navegador usan Playwright):

| Programa | Qué comprueba |
|---|---|
| `probar-dsp.js` | Frecuencia, amplitud, fase, formas, modulaciones, barridos, ráfagas, enganche, tablas y espectro del núcleo |
| `simulador.js` | Corre `programa-microbit.ts` con reloj y pines simulados: frecuencias de 0,01 Hz a 2 kHz, fases, tablas, barridos, PWM directo, botón A, órdenes mal escritas, variante Bluetooth |
| `probar-enlace.js` | `microbit.js` hablando con el programa simulado, por USB y por Bluetooth |
| `probar-pagina.js` | La página en Chromium: audio real en el AudioWorklet, medidores, campos, experimentos, editor de ondas, WAV, guardar y abrir |
| `probar-placa.js` | La página en Chromium manejando el programa simulado (Web Serial y Web Bluetooth de mentira) |
| `probar-sitio.js` | El botón de EXTRAS, `#generador`, calibración, cambio de muestreo y vista en celular |
| `compilar-hex.js` | Compila el programa en makecode.microbit.org y deja los `.hex` en esta carpeta |

Si se cambia `programa-microbit.ts` hay que volver a compilar las dos
variantes (`node compilar-hex.js usb` y `node compilar-hex.js bt`) o
descargarlas a mano desde MakeCode.

### Lo que no está probado

El programa de la placa se verificó de tres maneras —tipos contra las
librerías de MakeCode, simulación y compilación real en MakeCode— pero **no se
probó en una micro:bit física**. Falta confirmar en el aula: cuántas
actualizaciones por segundo logra de verdad (de eso depende hasta qué
frecuencia la onda sale suave), los límites del PWM en la micro:bit V1 (el
período de fábrica de 512 µs es una estimación), el grabado por WebUSB con
estos `.hex` y la conexión Bluetooth real. La salida de audio se probó en
Chromium sin placa de sonido conectada: los niveles y las frecuencias se
verificaron con números, no con un osciloscopio.
