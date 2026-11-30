# 3 · Primer experimento, de principio a fin

Este capítulo recorre un experimento completo en unos diez minutos: medir la inclinación de la micro:bit con su acelerómetro y verla en la gráfica. No hace falta ningún sensor extra. Los capítulos siguientes explican cada paso con todo detalle.

**Hace falta:** una computadora con Chrome o Edge, una micro:bit y un cable USB de datos.

## Paso 1 · Programar la micro:bit

La micro:bit tiene que enviar lo que mide. Lo más simple es armar el programa en el editor de MakeCode que trae el sitio, que ya viene con los bloques de fisicabit.

1. Conectá la micro:bit a la computadora con el cable USB.
2. En la barra, tocá «EXTRAS ▾» → «MAKECODE + FISICABIT». Se abre el editor de MakeCode a pantalla completa; la primera vez puede demorar unos segundos.
3. El programa que hace falta tiene **un solo bloque** dentro de «para siempre». Si el editor ya lo muestra armado, seguí con el punto 5.
4. Si el área de trabajo está vacía, abrí la categoría «FisicaBit USB», arrastrá el bloque «enviar a fisicabit.com tiempo y … cada 100 ms» adentro de «para siempre» y elegí «aceleración (mg) x».
5. Tocá el botón violeta «Descargar». La primera vez, MakeCode pide vincular la placa: seguí sus indicaciones y elegí tu micro:bit. Si no se puede vincular, se descarga un archivo `.hex`: arrastralo al disco **MICROBIT** que aparece en la computadora.
6. Cuando la luz amarilla de la placa deja de parpadear, tocá «✕ Volver» en la tira negra de arriba.

![](../img/v1-bloques-1sensor.png){w=11}
*El programa completo: cada 100 ms envía el tiempo y la aceleración en el eje X.*

![](../img/m01-makecode.png)
*El editor de MakeCode dentro del sitio. Arriba, la tira negra de fisicabit con «✕ Volver»; a la izquierda, las categorías «FisicaBit USB», «Ultrasonido» y «DS18B20».*

> [!WARNING]
> Cerrá el editor con «✕ Volver» antes de conectar. Mientras MakeCode está abierto usa el cable USB, y la página principal no puede leer los datos.

## Paso 2 · Conectar

1. Tocá «CONECTAR». El navegador abre una ventana con los dispositivos disponibles.
2. Elegí la entrada que nombra a la micro:bit (suele decir «BBC micro:bit» o «mbed») y tocá «Conectar».
3. El estado cambia a «CONECTADO — Presiona CAPTURAR» y el botón «CAPTURAR» parpadea unos segundos.

![](../img/b06-usb-conectado.png)
*Con la placa conectada, «CONECTAR» y «BLUETOOTH» dejan su lugar a «CAPTURAR».*

## Paso 3 · Capturar

1. Tocá «CAPTURAR». El tiempo empieza en cero.
2. Incliná la micro:bit lentamente hacia la izquierda y hacia la derecha, como un sube y baja. La curva se dibuja mientras la movés.
3. Mirá el recuadro verde de la esquina de la gráfica: indica cuántos datos por segundo llegan y cuántos puntos hay.
4. Después de unos 10 segundos, tocá «DETENER». El estado pasa a «PAUSADO».

![](../img/b07-capturando.png)
*Captura en marcha: el botón es ahora «DETENER» y el estado dice «CAPTURANDO».*

> **Ejemplo.** Con la placa apoyada en la mesa, la aceleración X vale cerca de 0 mg. Parada sobre un costado vale cerca de 1000 mg (o −1000 mg sobre el otro), porque en esa posición el eje X apunta en la dirección de la gravedad: 1000 mg equivalen a 1 g.

## Paso 4 · Mirar los datos

- Pasá el mouse por la curva: aparece el valor de cada punto.
- Hacé clic en un punto: queda marcado en rojo y la barra muestra «PUNTO #n SELECCIONADO». Otro clic lo desmarca.
- Abrí la sección «DATOS» del panel lateral para ver la tabla con todos los valores.
- Abrí «ANÁLISIS DE DATOS» para ver la media, el mínimo y el máximo.

![](../img/b09-detenido.png)
*Captura terminada. Ahora se puede seleccionar, hacer zoom, ajustar una curva o exportar.*

## Paso 5 · Ponerle nombre y guardar

1. Hacé clic en «Experimento sin nombre» y escribí un nombre, por ejemplo «Inclinación de la micro:bit».
2. Tocá «Guardar / Retomar ▾» → «Guardar mi trabajo en un archivo». Se descarga un archivo `.fisicabit.json` con los datos, las gráficas y todo lo que hayas configurado.
3. Para seguir otro día, abrí la página y elegí «Guardar / Retomar ▾» → «Abrir un trabajo guardado…».

Si solo querés los números para una planilla, usá «EXPORTAR CSV».

## Qué probar después

| Si querés… | Andá a… |
|---|---|
| Cambiar el nombre «Variable 1» por «Aceleración X (mg)» | Capítulo 11 |
| Medir dos o tres cosas a la vez | Capítulos 4 y 11 |
| Usar la placa sin cable | Capítulo 5 |
| Encontrar la ecuación de la curva | Capítulo 13 |
| Armar el informe | Capítulo 18 |

## Si algo no salió

| Lo que pasa | Qué revisar |
|---|---|
| No aparece la micro:bit en la ventana de «CONECTAR» | El cable (tiene que ser de datos), otro puerto USB, y que el editor de MakeCode esté cerrado. |
| Dice «CONECTADO» pero al capturar no se dibuja nada | Que la placa tenga grabado el programa. Si aparece un aviso naranja en la barra, tocalo: la página corrige sola la configuración. |
| La gráfica muestra saltos raros | Activá «Filtro de picos» en la sección «VARIABLES» (capítulo 11). |
| El botón «CONECTAR» no hace nada | El navegador: tiene que ser Chrome o Edge en una computadora. |

El capítulo 32 tiene la lista completa de problemas y soluciones.
