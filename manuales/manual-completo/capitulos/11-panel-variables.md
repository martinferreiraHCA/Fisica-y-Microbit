# 11 · Panel lateral: VARIABLES

La sección «VARIABLES» le dice a la página **qué está enviando la micro:bit**: cuántos valores, cómo se llaman y de qué color se dibujan. También reúne algunas opciones de la captura. Es la primera sección que conviene revisar antes de medir.

![](../img/g01-variables.png){w=7}
*La sección «VARIABLES» configurada para dos variables.*

## Los controles, de arriba abajo

### «Micro:bit envía timestamp»

Indica si cada renglón que envía la placa empieza con el tiempo.

- **Activada** (como viene): la página espera `tiempo,valor1,…` y usa el reloj de la placa. Es lo recomendado.
- **Desactivada:** la página espera solo `valor1,valor2,…`. Aparece un recuadro celeste, «Modo Solo Variables», que lo recuerda.

En «Modo Solo Variables» la página cambia de comportamiento: deja de ofrecer «Unidad tiempo» y las opciones de tiempo cero, y las gráficas pasan a usar la **Variable 1 como eje X**. Es el modo natural para gráficas de una magnitud en función de otra (por ejemplo, fuerza en función del estiramiento) cuando la placa envía los dos valores.

### «Número de Variables»

Cuántos valores envía la placa además del tiempo: 1, 2 o 3. Tiene que coincidir con el programa (capítulo 4). Al elegir 2 o 3 aparecen más renglones para sus nombres y colores.

### Nombre y color de cada variable

Cada variable tiene un cuadrado de **color** y un campo de **nombre**.

- El nombre se aplica **al instante**, sin tocar ningún botón: cambia en los ejes, en el título automático, en la tabla y en los menús.
- El color también. Por defecto, la variable 1 es negra, la 2 roja y la 3 azul.

> [!TIP]
> Escribí el nombre **con su unidad**: «Aceleración X (mg)», «Temperatura (°C)», «Posición (cm)». Ese texto es el que aparece en el eje, en la tabla, en el archivo exportado y en el informe. Para símbolos como ° o μ, usá la paleta de la sección «CONFIGURACIÓN DE GRÁFICAS» (capítulo 12).

### «Filtro de picos»

Descarta lecturas aisladas que se apartan mucho de las anteriores, típicas de un error de transmisión. Compara cada valor con los ocho anteriores; si una sola variable da un pico, se descarta el punto completo.

| Conviene prenderlo cuando… | Conviene dejarlo apagado cuando… |
|---|---|
| La gráfica muestra saltos sueltos que no corresponden al experimento. | El fenómeno tiene cambios bruscos reales: un choque, un golpe, un rebote. |
| Se trabaja por Bluetooth a mucha distancia. | Se quiere conservar todo lo que llega, sin filtrar. |

El filtro actúa **mientras se captura**. No limpia datos que ya están cargados; para eso está «DEPURACIÓN DE DATOS» (capítulo 15).

### «Sync video (30 FPS)»

Al detener una captura con cámara, conserva solo un dato por cada cuadro del video. Se explica en el capítulo 8. Al marcar la casilla se despliega un texto que resume la ventaja y el compromiso. El número entre paréntesis sigue a los «FPS de grabación» elegidos en la sección «VIDEO».

### «Overlay: opacidad» y «Overlay: tamaño»

Ajustan el recuadro de datos que queda grabado sobre el video: qué tan transparente es (85 % por defecto) y el tamaño de su letra (100 % por defecto). Solo importan si se usa la cámara (capítulo 8).

### «Código base micro:bit»

Un desplegable con dos programas mínimos para copiar en MakeCode: «Tiempo + Variables» y «Solo Variables». Recuerda el formato que tiene que tener cada renglón.

![](../img/g02-variables-codigo.png){w=8}
*«Código base micro:bit» desplegado.*

### «APLICAR CONFIGURACIÓN»

Fija el número de variables y vuelve a dibujar las gráficas. Aparece el aviso «Configuración aplicada: N variable(s)».

- **No borra los datos** que ya están cargados.
- Si una gráfica mostraba una variable que dejó de existir (pasaste de 3 a 2), la reemplaza por otra.

## Tres situaciones típicas

> **Ejemplo 1 · Un sensor.** El programa envía `tiempo,temperatura`. Configuración: timestamp activado, «1 Variable», nombre «Temperatura (°C)».

> **Ejemplo 2 · Acelerómetro en tres ejes.** El programa envía `tiempo,x,y,z`. Configuración: timestamp activado, «3 Variables», nombres «a X (mg)», «a Y (mg)» y «a Z (mg)». Después, en «CONFIGURACIÓN DE GRÁFICAS», se decide si van juntas o en tres gráficas.

> **Ejemplo 3 · Una magnitud en función de otra.** El programa envía `corriente,voltaje` sin tiempo. Configuración: timestamp **desactivado**, «2 Variables». La variable 1 queda en el eje X y la 2 en el eje Y.

## Errores frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| No se dibuja nada y aparece un aviso naranja en la barra | El número de variables o la casilla de timestamp no coinciden con el programa. | Tocar el aviso: la página lo corrige sola (capítulo 6). |
| El eje X muestra valores extraños y falta una variable | El programa envía dos valores **sin** tiempo, pero la casilla está activada con «1 Variable»: el primer valor se toma como tiempo. | Desactivar «Micro:bit envía timestamp» y elegir «2 Variables». |
| Cambié el nombre y no veo el botón para confirmarlo | No hace falta: el nombre se aplica mientras se escribe. | — |
