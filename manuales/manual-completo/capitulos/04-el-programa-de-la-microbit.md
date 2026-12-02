# PARTE II — Obtener los datos

Cómo llegan los datos a la página: el programa de la micro:bit, la conexión por USB o Bluetooth, la captura, los datos cargados a mano, la cámara y las tiradas repetidas.

# 4 · Preparar la micro:bit: el programa

La página no programa los sensores: **muestra lo que la micro:bit le envía**. Por eso el primer paso de cualquier práctica es grabar en la placa un programa que mida y envíe. Este capítulo explica qué tiene que enviar y las tres formas de conseguir ese programa.

## Qué tiene que enviar la placa

La micro:bit envía **renglones de texto**. Cada renglón es una medición y tiene números separados por comas:

```
tiempo,valor1
tiempo,valor1,valor2
tiempo,valor1,valor2,valor3
```

- El **tiempo** es el reloj interno de la placa en milisegundos (en MakeCode, `input.runningTime()`).
- Después van entre **una y tres variables**. Tres es el máximo que admite la página.
- Los decimales van con punto: `12.5`, no `12,5`.

> **Ejemplo.** El renglón `5230,418` significa: a los 5230 ms de encendida la placa, el sensor midió 418. La página resta el tiempo del primer dato, así que la gráfica siempre empieza en t = 0.

También se puede enviar **solo los valores**, sin el tiempo (`valor1,valor2`). En ese caso la página usa el reloj de la computadora. Es menos preciso: los datos viajan en paquetes y todos los de un mismo paquete quedan con el mismo tiempo. Para movimientos rápidos, enviá siempre el tiempo desde la placa.

> [!IMPORTANT]
> Lo que envía el programa y lo que espera la página tienen que coincidir: la cantidad de variables («Número de Variables») y si viene o no el tiempo («Micro:bit envía timestamp»). Las dos opciones están en la sección «VARIABLES» del panel lateral (capítulo 11). Si no coinciden, la página avisa y propone la corrección (capítulo 6).

## Forma 1 · Bloques de fisicabit en MakeCode (recomendada)

«EXTRAS ▾» → «MAKECODE + FISICABIT» abre el editor oficial de MakeCode con una extensión propia. Con ella, enviar datos es **un solo bloque**: no hay que armar el texto ni acordarse del formato. El capítulo 23 describe el editor; acá van los programas más usados.

![](../img/v1-bloques-1sensor.png){w=10}
*Una variable: la aceleración en X, diez veces por segundo. En la página: 1 variable.*

![](../img/v2-bloques-2variables.png){w=13}
*Dos variables en el mismo bloque. En la página: 2 variables.*

![](../img/v7-bloques-ultrasonido.png){w=13}
*Distancia con un sensor de ultrasonido HC-SR04. Los pines TRIG y ECHO se eligen en el bloque y tienen que coincidir con el cableado.*

![](../img/v8-bloques-botones-ab.png){w=15}
*Empezar a enviar con el botón A y parar con el B. Al apretar A el tiempo vuelve a cero.*

Programas listos que ofrece el sitio (los mismos que se pueden insertar en un protocolo de práctico, capítulo 19):

| Programa | Qué envía | Cada cuánto | Variables en la página |
|---|---|---|---|
| 1 sensor: aceleración X | Aceleración en X (mg) | 100 ms | 1 |
| 2 variables: aceleración X e Y | Aceleración en X y en Y | 100 ms | 2 |
| 3 variables: aceleración X, Y y Z | Los tres ejes | 100 ms | 3 |
| Temperatura | Sensor interno de la placa (°C) | 1000 ms | 1 |
| Nivel de luz | Luz sobre la matriz de LED (0 a 255) | 200 ms | 1 |
| Sensor analógico en P0 | Lectura de 0 a 1023 (potenciómetro, LDR, termistor) | 100 ms | 1 |
| Distancia con ultrasonido HC-SR04 | Distancia en cm | 50 ms | 1 |
| Empezar con A y parar con B | Aceleración en Y, solo mientras se mide | 50 ms | 1 |
| Muestreo rápido | Aceleración en Z, para choques y oscilaciones rápidas | 10 ms | 1 |

En todos ellos «Micro:bit envía timestamp» queda **activado**, que es como viene la página.

> [!NOTE]
> La temperatura que mide la micro:bit es la de su procesador, no la del ambiente: suele dar algunos grados de más. Para medir la temperatura de un líquido hace falta una sonda (por ejemplo una DS18B20, que tiene sus propios bloques).

## Forma 2 · Programas de ejemplo ya hechos

El botón «EJEMPLOS» de la barra abre la ventana «PROGRAMAS DE EJEMPLO». Sirve para tener la placa funcionando sin armar nada. Tiene tres partes.

![](../img/a09-ejemplos.png)
*La ventana «PROGRAMAS DE EJEMPLO».*

**① Cargar el programa de ejemplo a la micro:bit (USB).** Graba un programa que envía **por Bluetooth** el tiempo y la aceleración X. Hay tres maneras de grabarlo:

| Botón | Qué hace | Cuándo usarlo |
|---|---|---|
| «⚡ Programar por USB (1 clic)» | El navegador pide elegir la placa y la graba solo, con barra de progreso. | Chrome o Edge en una computadora. Es lo más cómodo. |
| «💾 Guardar en disco MICROBIT…» | Abre «Guardar como»: elegís el disco MICROBIT y la placa se programa sola. | Si el anterior no funciona. |
| «⬇ Descargar .hex» | Baja el archivo `microbit-ejemplo.hex`. Después hay que arrastrarlo al disco MICROBIT. | En cualquier navegador. |

Mientras graba, la ventana indica «Grabando en la micro:bit… no la desconectes». Al terminar: «¡Listo! El programa quedó grabado en la micro:bit. Ya podés conectarla por Bluetooth desde el panel principal».

**② Subí tu propio .hex.** Si ya tenés un archivo `.hex` (por ejemplo, uno que preparó el docente), lo elegís y lo grabás con los mismos tres caminos.

**③ Programas (copialos o editalos en MakeCode).** Cuatro programas para Bluetooth que se pueden modificar en el mismo recuadro: «Aceleración X», «Aceleración X, Y, Z», «Nivel de luz» y «Temperatura». Cada uno tiene tres botones:

- «Copiar»: copia el código para pegarlo en MakeCode (en la vista JavaScript).
- «Abrir en el editor ↗»: abre el editor de MakeCode del sitio en otra pestaña, con ese programa ya cargado y listo para «Descargar».
- «MakeCode oficial ↗»: abre makecode.microbit.org.

> [!WARNING]
> Los programas de «EJEMPLOS» usan **Bluetooth**. Para conectar por cable, usá los bloques de «MAKECODE + FISICABIT» (forma 1) o un programa con `serial.writeLine` (forma 3).

Si «Programar por USB» falla, la ventana explica el motivo en lenguaje simple y ofrece descargar el archivo. Los casos más comunes:

| Mensaje | Qué hacer |
|---|---|
| «Tu navegador no permite programar por USB directo (WebUSB)…» | Usar Chrome o Edge en una computadora, o «Descargar .hex» y arrastrarlo al disco MICROBIT. |
| «No se eligió ninguna micro:bit…» | Se cerró la ventana sin elegir. Volver a intentar. |
| «La micro:bit está ocupada por otro programa…» | Cerrar MakeCode u otras pestañas que estén usando la placa. |
| «No se pudo comunicar con la micro:bit. Puede que el firmware sea viejo…» | Actualizar el firmware de la placa o usar la descarga del `.hex`. |

## Forma 3 · Escribir el programa

Quien prefiera escribir el código puede hacerlo en MakeCode (JavaScript) o en Python. Lo único obligatorio es respetar el formato de los renglones.

Una variable con tiempo, por **USB**:

```
basic.forever(function () {
    let t = input.runningTime()
    let valor = input.acceleration(Dimension.X)
    serial.writeLine("" + t + "," + valor)
    basic.pause(100)
})
```

Lo mismo por **Bluetooth** (la primera línea prende el servicio que usa la página):

```
bluetooth.startUartService()
basic.forever(function () {
    let t = input.runningTime()
    let valor = input.acceleration(Dimension.X)
    bluetooth.uartWriteLine("" + t + "," + valor)
    basic.pause(100)
})
```

En **Python** (MicroPython), por USB:

```
from microbit import *
while True:
    print("{},{}".format(running_time(), temperature()))
    sleep(100)
```

Para dos o tres variables se agregan más valores separados por comas. La sección «VARIABLES» del panel lateral tiene un desplegable, «Código base micro:bit», con estos mismos ejemplos para copiar.

## Cada cuánto enviar

Más datos por segundo no siempre es mejor: lo razonable es elegir la frecuencia según qué tan rápido cambia lo que se mide.

| Experimento | Datos por segundo | Pausa en el programa |
|---|---|---|
| Temperatura | 1 a 2 | 500 a 1000 ms |
| Luz ambiente | 5 a 10 | 100 a 200 ms |
| Acelerómetro (movimientos, oscilaciones) | 20 a 50 | 20 a 50 ms |

Hay un límite que conviene conocer. El bloque «para siempre» (`basic.forever`) agrega por su cuenta unos 20 ms en cada vuelta, así que la frecuencia real es menor que la que sugiere la pausa:

| Programa | Frecuencia esperada | Frecuencia real aproximada |
|---|---|---|
| «para siempre» con pausa de 1000 ms | 1 por segundo | 1 por segundo |
| «para siempre» con pausa de 100 ms | 10 | 8 |
| «para siempre» con pausa de 50 ms | 20 | 14 |
| «para siempre» con pausa de 20 ms | 50 | 25 |
| «para siempre» sin pausa | la máxima | 50 |
| «cada 20 ms» (`loops.everyInterval(20)`) | 50 | 50 |
| «cada 10 ms» (`loops.everyInterval(10)`) | 100 | 100 (máximo recomendado) |

> [!TIP]
> Para más de 10 datos por segundo, usá el bloque «cada … ms» (`loops.everyInterval`) en lugar de «para siempre» con pausa. Y enviá siempre el tiempo de la placa: así cada dato lleva el instante exacto en que se midió, sin importar cuándo llegó a la computadora.

## USB o Bluetooth: qué cambia en el programa

- **Por USB** el programa usa `serial.writeLine` (o los bloques «FisicaBit USB»). No hay nada que configurar.
- **Por Bluetooth** el programa tiene que prender el servicio UART y la placa tiene que aceptar conexiones **sin emparejar**. En MakeCode: ⚙ → «Configuración del proyecto» → «No Pairing Required». Con los bloques «FisicaBit BT» (botón «Bluetooth» del editor del sitio, capítulo 23) eso ya viene resuelto.
- MakeCode no permite usar **Radio y Bluetooth** en el mismo programa. Al agregar Bluetooth, los bloques de Radio dejan de estar.

## Antes de pasar a conectar

1. La placa tiene grabado un programa que envía datos (la luz amarilla ya no parpadea).
2. Sabés **cuántas variables** envía y si envía el **tiempo**.
3. Sabés si el programa usa **USB** o **Bluetooth**.
4. Si usaste el editor de MakeCode del sitio, lo cerraste con «✕ Volver».
