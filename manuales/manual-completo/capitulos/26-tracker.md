# 26 · TRACKER

**Tracker** es un programa clásico de análisis de video para la enseñanza de la Física, creado por Douglas Brown dentro del proyecto Open Source Physics. El sitio incluye una copia que **funciona dentro del navegador**, sin instalar nada, y le agrega una herramienta propia: comparar lo que mide Tracker con lo que midió la micro:bit.

Se abre con «EXTRAS ▾» → «TRACKER». La primera vez tarda en cargar. Los videos no salen de la computadora.

![](../img/p01-tracker.png)
*Tracker dentro del sitio. Arriba, la barra propia de fisicabit; debajo, Tracker con sus menús.*

## ¿Tracker o VIDEO + MOVIMIENTO?

Los dos hacen lo mismo en esencia. La elección depende de lo que se necesite:

| | VIDEO + MOVIMIENTO (capítulo 25) | TRACKER |
|---|---|---|
| Forma de uso | Guiado, en cuatro pasos. | Libre, con menús y muchas herramientas. |
| En celular o tablet | Sí, pensado para el dedo. | Es un programa de escritorio: mejor con mouse. |
| Para empezar | Más fácil. | Requiere conocer el programa. |
| Potencia | Lo esencial, bien resuelto. | Modelos, varios objetos, centro de masa, ángulos, filtros de video. |

Para una clase que recién empieza con el análisis de video, conviene VIDEO + MOVIMIENTO. Para quien ya usa Tracker o necesita sus herramientas avanzadas, está acá.

## La barra de fisicabit

| Botón | Qué hace |
|---|---|
| «VIDEO GRABADO → TRACKER» | Envía a Tracker el último video grabado con el botón «CÁMARA» del sitio. Se habilita cuando ese video existe. |
| «ABRIR VIDEO…» | Abre un video o un proyecto de Tracker desde el equipo. |
| «✦ SEGUIMIENTO AUTOMÁTICO» | Abre la herramienta de Tracker que sigue sola al objeto. |
| «COMPARAR CON MICRO:BIT ▸» | Abre el panel de comparación. |
| «AYUDA» | Instrucciones resumidas. |
| «PESTAÑA ↗» | Abre Tracker en una pestaña aparte, a pantalla completa. |
| «✕» | Vuelve al sitio. Tracker queda abierto y conserva el trabajo. |

## Analizar un video en Tracker

El recorrido básico, tal como lo resume la ayuda del sitio:

1. **Conseguí el video.** Con «ABRIR VIDEO…», arrastrando el archivo sobre Tracker, o con el menú «Archivo» ▸ «Abrir». Formatos: MP4, secuencias de imágenes JPG o PNG y proyectos de Tracker (`.trz`).
2. **Elegí el tramo.** Marcá el cuadro inicial y el final del movimiento.
3. **Calibrá.** Poné una **vara de calibración** sobre un objeto de longitud conocida y escribí cuánto mide.
4. **Ubicá los ejes** de coordenadas.
5. **Marcá el objeto.** Creá una **masa puntual** y marcá su posición en cada cuadro con **Mayús + clic**.
6. **Leé los resultados** en la vista de gráfica y en la vista de tabla.

> [!TIP]
> Si Tracker aparece en inglés, se cambia en el menú *Edit* ▸ *Language* ▸ *Español*.

### Seguimiento automático

«✦ SEGUIMIENTO AUTOMÁTICO» abre el *Autotracker*:

1. Creá una masa puntual.
2. Manteniendo **Ctrl + Mayús**, hacé clic sobre el objeto en el primer cuadro: eso define la «plantilla» que Tracker va a buscar.
3. Tocá «Search». Tracker sigue al objeto en todos los cuadros; si en alguno duda, lo muestra para que lo aceptes o lo corrijas.

Funciona mejor con un marcador de color que contraste con el fondo.

## Comparar con la micro:bit

Esta es la parte propia del sitio. Sirve cuando el mismo experimento se **filmó** y se **midió con la placa**: por ejemplo, un carrito cuya posición se obtiene del video y también de un sensor de ultrasonido.

![](../img/p02-tracker-comparar.png)
*El panel «Comparar con micro:bit» (derecha), con las dos series superpuestas.*

El panel tiene cuatro partes:

**1 · Datos de Tracker.** En la tabla de Tracker, seleccioná las celdas (Ctrl+A), copialas (Ctrl+C) y pegalas en el recuadro. También se puede «Importar archivo…» (un `.txt` o `.csv` exportado desde Tracker). Después elegí qué columna va en el eje X (normalmente el tiempo) y cuál en el eje Y.

**2 · Datos de la micro:bit.** Elegí la variable de la captura actual. «Actualizar» vuelve a leerla.

**3 · Alinear y escalar.**

| Campo | Para qué sirve |
|---|---|
| «Δt Tracker (s)» y «Δt micro:bit (s)» | Corren cada serie en el tiempo, para que el inicio del movimiento coincida. |
| «× Tracker» y «× micro:bit» | Multiplican los valores, para llevar las dos series a la misma unidad. |

**4 · Gráfica comparada.** Muestra las dos series en función del tiempo y, debajo, tres números: cuántos puntos se superponen, la diferencia típica entre ambas (RMSE) y su correlación (r). «Exportar CSV combinado» descarga las dos series juntas.

> **Ejemplo.** El video empezó 0,4 s antes que la captura, y el sensor mide en centímetros mientras Tracker da metros. Se pone «Δt Tracker» = −0,4 y «× micro:bit» = 0,01. Las dos curvas quedan una sobre otra: si la correlación es cercana a 1 y la diferencia es de pocos milímetros, las dos formas de medir coinciden.

Si no hay ningún intervalo de tiempo en común, el panel avisa que hay que ajustar los Δt.

## La ayuda

![](../img/p03-tracker-ayuda.png){w=10}
*«Cómo usar Tracker con la micro:bit».*

## Licencia

Tracker es **software libre**, con licencia GNU GPL v3: se puede usar, copiar, modificar y redistribuir libremente, también en clase, siempre que las copias conserven la misma licencia. El sitio incluye una copia sin modificar. El enlace «Licencia de uso (GPL v3)», al pie del módulo, muestra el texto completo.
