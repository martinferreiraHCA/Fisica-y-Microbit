# 25 · VIDEO + MOVIMIENTO

Este módulo estudia un movimiento **a partir de un video**, sin ningún sensor. Se marca dónde está el objeto en cada cuadro y la página calcula su posición, su velocidad y su aceleración, con gráficas y tabla. Es la misma idea que el programa Tracker (capítulo 26), pero con un recorrido guiado en cuatro pasos y pensado para usarse también con el dedo, en un celular o una tablet.

Se abre con «EXTRAS ▾» → «VIDEO + MOVIMIENTO». Todo se procesa en el propio equipo: el video no se sube a ningún lado.

![](../img/o01-video-inicio.png)
*El módulo recién abierto.*

## Los cuatro pasos

Arriba hay cuatro botones numerados, que se van habilitando: **1 VIDEO → 2 ESCALA → 3 MARCAR PUNTOS → 4 ANALIZAR**. Debajo, una franja gris explica qué hacer en el paso actual. La barra de herramientas muestra solo lo que sirve en ese paso; el resto queda en «⋯ MÁS».

## Antes: filmar bien

La calidad del análisis depende casi por completo del video.

- **Cámara quieta**, apoyada o con soporte.
- El movimiento visto **de costado**, perpendicular a la cámara.
- Algo de **longitud conocida** (una regla, una varilla de 1 m) en el **mismo plano** en que se mueve el objeto.
- **Buena luz.** Con poca luz la cámara repite cuadros y la imagen sale movida.
- Un objeto de **color vivo**, que contraste con el fondo.

## Paso 1 · Video

Hay tres formas de cargar el video:

| Botón | Qué hace |
|---|---|
| «ABRIR VIDEO» / «ELEGIR VIDEO» | Elige un archivo del equipo. |
| «GRABAR» / «GRABAR AHORA» | En el celular, abre la cámara para filmar en el momento. |
| «VIDEO DEL SITIO» | Usa el último video grabado con el botón «CÁMARA» de la página (capítulo 8). Es el que está sincronizado con los datos de la micro:bit. |

También se puede **arrastrar** el archivo sobre la pantalla. Si un video no se reproduce, el formato MP4 es el que funciona en todos lados.

![](../img/o02-video-cargado.png)
*Video cargado. La página detectó sola los cuadros por segundo.*

Al cargar, la página mide los cuadros por segundo y avisa: «Detectado automáticamente: archivo a 30 fps». Debajo del video están los controles:

| Control | Para qué sirve |
|---|---|
| « y » | Retroceder o avanzar 10 cuadros. |
| ⟨ y ⟩ | Un cuadro hacia atrás o hacia adelante. |
| ▶ | Reproducir o pausar. |
| Barra | Moverse por el video; muestra el tiempo y el número de cuadro. |
| «Cada N cuadros» | De a cuántos cuadros se avanza al marcar (1, 2, 3, 5 o 10). |
| «Filmado a» | Para videos en **cámara lenta**: a cuántos cuadros por segundo filmó la cámara. |
| «FPS» | Los cuadros por segundo del archivo. Casi siempre 30. |

> [!WARNING]
> Si filmaste en **cámara lenta** (120 o 240 cuadros por segundo), indicalo en «Filmado a». Si no, todos los tiempos quedan estirados y las velocidades y aceleraciones salen mucho más chicas de lo real.

### Recortar

«RECORTAR» abre una tira con miniaturas y dos manijas para quedarse solo con la parte útil del video. «AUTO» busca el tramo con movimiento; «APLICAR» hace que todo el análisis trabaje dentro de ese tramo; «QUITAR» vuelve al video completo.

## Paso 2 · Escala

La página necesita saber cuántos metros representa la imagen.

1. Con «ESCALA» activa, llevá la **mira** (la cruz roja) a un extremo del objeto de longitud conocida y tocá «PONER EXTREMO».
2. Llevá la mira al otro extremo y tocá «PONER EXTREMO» de nuevo.
3. Escribí cuánto mide esa distancia **en metros** y «ACEPTAR».

![](../img/o03-escala-extremo.png)
*La mira en el pie de la regla de 1 m.*

![](../img/o04-escala-dialogo.png){w=8}
*«Calibrar la escala».*

La mira se mueve **arrastrando desde cualquier parte de la pantalla**: así el dedo no tapa lo que se quiere señalar. Un toque corto la hace saltar a ese lugar, y un doble toque confirma.

Otras herramientas de este paso:

- **«ORIGEN»:** elige dónde está el punto (0, 0). Si no se fija, el origen es el primer punto marcado. El eje x apunta a la derecha y el eje y hacia arriba.
- **«GRILLA»:** dibuja una cuadrícula sobre el video; con la escala calibrada indica cuánto mide cada cuadro.
- **«MEDIR EN PÍXELES ▸»:** permite seguir sin calibrar. Las gráficas quedan en píxeles; se puede calibrar después y todo se recalcula.

![](../img/o05-escala-lista.png)
*Escala calibrada: el segmento medido queda dibujado sobre la regla.*

> [!WARNING]
> El objeto que sirve de escala tiene que estar **a la misma distancia de la cámara** que el objeto que se mueve. Si está más cerca, todas las distancias salen más chicas.

## Paso 3 · Marcar puntos

Hay que indicar dónde está el objeto en cada cuadro.

### A mano

1. Llevá el video al cuadro donde empieza el movimiento.
2. Poné la mira sobre el objeto y tocá «MARCAR PUNTO».
3. El video **avanza solo** al cuadro siguiente. Repetí.

![](../img/o06-marcar-mira.png)
*La mira sobre la pelota, lista para «MARCAR PUNTO».*

Al apoyar el dedo aparece una **lupa** para apuntar con precisión. Marcar dos veces el mismo cuadro reemplaza el punto. Hasta que no se confirma, no queda nada registrado.

### Automático: «AUTO»

Si el objeto tiene un color que lo distingue del fondo, la página puede seguirlo sola.

1. Tocá «AUTO», llevá la mira al **centro** del objeto y tocá «ELEGIR OBJETO».
2. Se abre «Seguimiento automático», con una muestra del color elegido y un control de **«Sensibilidad»**.
3. «INICIAR SEGUIMIENTO». La página recorre el video desde ese cuadro y marca un punto en cada uno.

![](../img/o08-auto-dialogo.png){w=8}
*El cuadro «Seguimiento automático».*

Si el objeto se pierde seguido, subí la sensibilidad; si la marca salta a otra cosa parecida, bajala. «DETENER» (o Esc) frena el seguimiento.

![](../img/o09-puntos-marcados.png)
*Seguimiento completo: 23 puntos marcados sobre la trayectoria.*

### Corregir

| Herramienta | Qué hace |
|---|---|
| «DESHACER» (Ctrl+Z) | Borra el último punto. |
| «BORRAR PUNTO» | Con la mira sobre un punto, lo borra. |
| «BORRAR TODO» | Borra todos los puntos y la calibración (pide confirmación). |

> [!TIP]
> No hace falta marcar todos los cuadros. Con «Cada 2 cuadros» o «Cada 3 cuadros» se obtiene el mismo resultado con la mitad o un tercio del trabajo.

## Paso 4 · Analizar

El panel de la derecha tiene tres pestañas: «GRÁFICAS», «TABLA» y «MICRO:BIT».

![](../img/o10-analizar-y-t.png)
*El análisis de un tiro oblicuo: arriba, el resultado; abajo, la altura en función del tiempo con su parábola.*

### El resultado del análisis

Arriba de la gráfica aparece una tarjeta, «RESULTADO DEL ANÁLISIS», que **reconoce el tipo de movimiento** y da sus valores con incertidumbre:

| Tipo de movimiento | Qué informa |
|---|---|
| Aceleración constante (caída o tiro) | La aceleración vertical (marca «≈ g ✓» cuando coincide con la gravedad), la horizontal, las velocidades iniciales y el ángulo de salida. |
| Movimiento uniforme | Las velocidades en x y en y. |
| Oscilación | El período, la frecuencia y la amplitud. |

> **Ejemplo.** En el tiro de la figura: a_y = −9,830 ± 0,009 m/s² ≈ g ✓, a_x ≈ 0, v₀y = 3,56 m/s, v₀x = 1,74 m/s y un ángulo de salida de 63,9°. La aceleración vertical es la de la gravedad y la horizontal es nula, como predice la teoría.

### Las gráficas

El desplegable «GRÁFICA» ofrece:

| Grupo | Gráficas |
|---|---|
| Posición | y(t) altura en función del tiempo · x(t) posición horizontal · Trayectoria y(x) |
| Velocidad | v_y(t) · v_x(t) · Rapidez(t) · Ángulo del vector velocidad |
| Aceleración | a_y(t) · a_x(t) · Módulo |
| Energía | Energías cinética, potencial y mecánica (se indica la masa) |

El botón «?» explica qué muestra cada una. Tocar un punto de la gráfica lleva el video a ese instante.

![](../img/o11-trayectoria.png)
*«Trayectoria y(x)»: la forma del camino recorrido, con su parábola.*

Dos controles mejoran la lectura:

- **«SUAVIZADO»** («Sin», «Medio», «Alto», «Máximo»): reduce el ruido de la velocidad y la aceleración. No cambia las posiciones medidas, solo cómo se calculan sus derivadas. Para caídas y tiros conviene «Alto» o «Máximo».
- **«CURVA IDEAL»** («No», «Auto», «Recta», «Parábola»): ajusta una recta o una parábola a los puntos y muestra su ecuación y su R².

![](../img/o12-velocidad.png){w=7.6} ![](../img/o13-energias.png){w=7.6}
*La velocidad vertical con su recta (izquierda) y las energías (derecha).*

> [!TIP]
> Para medir **g** en una caída, no mires la gráfica de aceleración sin suavizar: derivar dos veces amplifica mucho el ruido. Usá «CURVA IDEAL» → «Parábola» sobre y(t): el coeficiente de t² es g/2, y la tarjeta de resultado ya hace la cuenta.

«EXPORTAR IMAGEN» y «CSV DE ESTA GRÁFICA» descargan la gráfica y sus datos.

### La tabla

![](../img/o14-tabla.png){w=8}
*La pestaña «TABLA».*

Una fila por punto, con el tiempo, la posición, la velocidad (componentes, módulo y ángulo) y la aceleración. Tocar una fila lleva a ese instante; «✕» borra el punto. Abajo, un resumen: puntos, duración, recorrido y rapidez media. «EXPORTAR CSV» descarga todo y «COPIAR TABLA» la deja lista para pegar en una planilla.

### Comparar con la micro:bit

![](../img/o15-microbit.png){w=8}
*La pestaña «MICRO:BIT».*

Si hay una captura hecha con la placa, «Mostrar datos de la micro:bit en las gráficas» superpone una de sus variables, con su propio eje a la derecha. El campo «Δt (s)» corre esa curva en el tiempo para hacerla coincidir con el video. Si el video es el grabado con el botón «CÁMARA», «SINCRONIZAR AUTO» calcula ese corrimiento solo.

> **Ejemplo.** Un carrito lleva la micro:bit y se filma su recorrido. La posición sale del video; la aceleración, de la placa. Superponerlas permite ver que la aceleración es mayor justo donde la gráfica de posición se curva más.

### Más herramientas

En «⋯ MÁS»:

- **«VECTORES»:** dibuja sobre el video la flecha de la velocidad en cada punto.
- **«CRONO»:** arma una **cronofotografía**, una sola imagen con el objeto en todas sus posiciones, para descargar en PNG.

## La ayuda

«AYUDA» abre «CÓMO ANALIZAR UN MOVIMIENTO CON VIDEO», con los cuatro pasos y consejos de filmación.

![](../img/o17-ayuda.png)
*La ayuda del módulo.*

## Si no da g ≈ 9,8 m/s²

Las tres causas de siempre, según la propia ayuda del módulo:

1. **Cámara lenta sin declarar.** Elegí «Filmado a 120» o «240». Sin eso, g sale 16 o 64 veces menor.
2. **La escala no estaba en el plano de la caída.** Si la regla está más cerca de la cámara que el objeto, g sale menor.
3. **Se miró la aceleración sin suavizar.** Usá la curva ideal «Parábola» en y(t).

Además: filmá con buena luz, que la caída tenga al menos 1 m y analizá solo el tramo en que el objeto está en el aire.

## Teclado

| Tecla | Acción |
|---|---|
| ← y → | Un cuadro atrás o adelante (o N, según «Cada N cuadros»). |
| Mayús + ← / → | Diez cuadros. |
| Barra espaciadora | Reproducir o pausar. |
| Ctrl+Z | Borrar el último punto. |
| Esc | Cerrar un cuadro o detener el seguimiento. |
