# PARTE III — Las gráficas y su panel lateral

Todo lo que se hace con los datos una vez capturados: mirar la gráfica, configurarla, ajustar una curva, calcular, limpiar puntos y ordenar el trabajo. Cada sección del panel lateral tiene su capítulo.

# 10 · Trabajar con las gráficas

La gráfica no es solo un dibujo: es el lugar donde se **eligen los puntos** con los que después trabajan el ajuste de curva, las estadísticas, el área o el borrado. Este capítulo explica cómo leerla, cómo moverse por ella y cómo seleccionar.

## La barra de cada gráfica

Arriba de cada gráfica hay una barra con su título, las variables que muestra y una fila de botones.

![](../img/f01-barra-grafica.png)
*La barra de una gráfica.*

| N.º | Elemento | Qué hace |
|---|---|---|
| 1 | Título | Clic para escribir otro; Enter guarda, Esc cancela. Si se borra todo, vuelve el título automático. |
| 2 | Pastilla de variable | Indica qué variable es («V1») y su color. Clic en el círculo de color para cambiarlo. |
| 3 | ⬚ «Seleccionar arrastrando» | Activa el modo para marcar muchos puntos de una vez con un rectángulo. |
| 4 | ✕ «Quitar selección» | Desmarca todos los puntos. Al lado muestra cuántos hay marcados. |
| 5 | + «Acercar» | Zoom para ver más detalle. |
| 6 | − «Alejar» | Zoom para ver más contexto. |
| 7 | ⊡ «Encuadrar datos» | Ajusta la vista para que entren justo todos los datos. |
| 8 | ↺ «Restablecer zoom» | Vuelve a la vista original. |
| 9 | Línea y puntos | Une los puntos con una línea, o los deja sueltos, **solo en esta gráfica**. |
| 10 | ✎ «Anotar» | Abre el editor para escribir y dibujar sobre la gráfica. |
| 11 | 💾 «Guardar como imagen» | Descarga la gráfica como imagen PNG de alta resolución. |

Al pasar el mouse por un botón aparece su nombre.

## Leer un valor

Al pasar el mouse por encima de un punto aparece una etiqueta con el nombre de la variable y sus coordenadas (x, y). Los números se muestran con las cifras significativas elegidas en «CONFIGURACIÓN DE GRÁFICAS» (capítulo 12).

Para leer con más comodidad se pueden activar las **«Líneas punteadas a los ejes»** en esa misma sección: de cada punto baja una línea hasta el eje X y otra hasta el eje Y.

## Seleccionar puntos

Seleccionar es decirle a la página **«trabajá con estos»**. Los puntos seleccionados se ven en rojo y un poco más grandes.

### Un punto: clic

Un clic sobre un punto lo selecciona; otro clic lo deselecciona. En la barra superior aparece «PUNTO #n SELECCIONADO» y la tabla salta a esa fila.

![](../img/f02-punto-seleccionado.png)
*Un punto seleccionado. El número indica su posición en la tabla.*

### Muchos puntos: arrastrar

1. Tocá ⬚. El botón queda marcado y el cursor pasa a ser una cruz.
2. Arrastrá un rectángulo sobre los puntos que querés.
3. Soltá: todos los puntos de adentro quedan seleccionados.
4. Tocá ⬚ otra vez para salir del modo.

Cada rectángulo nuevo **suma** puntos a los que ya estaban. Para empezar de cero, tocá ✕.

![](../img/f03-seleccion-arrastrando.png)
*Arrastrando el rectángulo de selección.*

![](../img/f04-seleccion-hecha.png)
*Resultado: 17 puntos seleccionados. La barra lo indica y el botón ✕ muestra la cantidad.*

### Para qué sirve la selección

| Con los puntos seleccionados se puede… | Dónde | Capítulo |
|---|---|---|
| Ajustar una curva solo a esos puntos | «AJUSTE DE CURVA» → «Puntos Seleccionados Manualmente» | 13 |
| Ver sus estadísticas | «ANÁLISIS DE DATOS» → «Solo puntos seleccionados» | 14 |
| Calcular el área bajo ese tramo | «ANÁLISIS DE DATOS» → «CALCULAR ÁREA BAJO EL GRÁFICO» | 14 |
| Borrarlos | «DEPURACIÓN DE DATOS» → «ELIMINAR SELECCIONADOS», o tecla Supr | 15 |
| Poner ahí el tiempo cero (con un solo punto) | «DEPURACIÓN DE DATOS» → «t = 0 EN EL PUNTO SELECCIONADO» | 15 |
| Verlos solos en la tabla | «DATOS» → filtro «Seleccionados» | 15 |

> [!WARNING]
> Con puntos seleccionados, la tecla **Supr** (o Retroceso) los **borra**. Si pasó sin querer, Ctrl+Z los recupera.

## Moverse por la gráfica

| Para… | Hacé… |
|---|---|
| Acercar o alejar | Botones + y −; o **Ctrl + rueda** del mouse; o pellizcar con dos dedos en pantallas táctiles. |
| Ampliar una zona exacta | **Mayús (Shift) + arrastrar** un recuadro sobre esa zona. |
| Desplazar la vista | Arrastrar con el mouse (con el modo ⬚ apagado). |
| Ver todos los datos | ⊡ «Encuadrar datos». |
| Volver al comienzo | ↺ «Restablecer zoom». |

![](../img/f05-zoom.png)
*La misma gráfica después de acercar dos veces.*

> [!NOTE]
> La rueda del mouse sola **no** hace zoom: desplaza la página. Para hacer zoom con la rueda hay que mantener apretada la tecla Ctrl.

## Línea o puntos sueltos

El botón 9 de la barra cambia entre unir los puntos con una línea y mostrarlos sueltos. Con pocos datos medidos a mano (una tabla de valores) suele ser más honesto mostrar **solo puntos**: la línea sugiere que se conoce lo que pasa entre una medición y otra.

![](../img/f06-solo-puntos.png){w=13}
*La misma captura mostrada solo con puntos.*

La casilla «Unir los puntos con una línea» de «CONFIGURACIÓN DE GRÁFICAS» hace lo mismo para **todas** las gráficas a la vez.

## Cambiar títulos y rótulos directamente

No hace falta ir al panel para corregir un texto:

- **Título de la gráfica:** clic sobre el título, escribir, Enter.
- **Rótulos de los ejes:** clic sobre el rótulo («Posición (cm)», «Tiempo (s)»), escribir, Enter. Si se deja vacío vuelve el rótulo anterior.
- **Color de una variable:** clic en el círculo de color de su pastilla.

Los cambios se copian solos a los campos del panel lateral.

> [!TIP]
> Escribí siempre la **unidad** en el rótulo, entre paréntesis: «Temperatura (°C)», «Posición (cm)». La paleta de símbolos del capítulo 12 trae °, ², Δ, μ, Ω y otros.

## Varias variables y varias gráficas

Si la placa envía más de una variable, se pueden ver juntas en una gráfica (con una leyenda que indica cuál es cuál) o repartidas en hasta tres gráficas, una debajo de la otra. Eso se configura en «CONFIGURACIÓN DE GRÁFICAS» (capítulo 12).

![](../img/f10-dos-variables.png)
*Dos variables en la misma gráfica: temperatura del agua (negro) y del ambiente (rojo).*

![](../img/f11-dos-graficas.png)
*Las mismas dos variables, cada una en su gráfica.*

> [!TIP]
> Poné dos variables en la misma gráfica solo si tienen la misma unidad y valores parecidos. Si una va de 0 a 1000 y la otra de 20 a 25, la segunda se ve como una línea plana: conviene una gráfica para cada una.

## Guardar la gráfica como imagen

El botón 💾 descarga la gráfica en PNG, con fondo blanco, alta resolución y los rótulos de los ejes incluidos. Queda lista para pegar en un documento o en una presentación.

![](../img/f07-png-descargado.png){w=11}
*La imagen que descarga el botón 💾.*

Para el informe no hace falta descargar nada: el informe toma las gráficas directamente (capítulo 18).

## Anotar: escribir y dibujar sobre la gráfica

El botón ✎ abre un editor a pantalla completa para marcar lo importante: señalar un máximo con una flecha, rodear una zona, escribir una observación.

![](../img/f08-anotar-editor.png)
*El editor «ANOTAR GRÁFICA» con una flecha, una elipse y dos textos.*

### Herramientas

| Botón | Herramienta | Cómo se usa |
|---|---|---|
| ✥ | Seleccionar y mover | Arrastrar una anotación; tirar de sus esquinas para cambiar el tamaño; doble clic en un texto para editarlo. |
| T | Texto | Clic donde va el texto, escribir y Enter. Mayús+Enter hace un renglón nuevo; Esc cancela. |
| ↗ | Flecha | Arrastrar desde el origen hasta la punta. |
| ╱ | Línea | Arrastrar. |
| ▭ | Rectángulo | Arrastrar de una esquina a la opuesta. |
| ◯ | Elipse | Arrastrar. |
| ✎ | Lápiz | Dibujo a mano alzada; el trazo se suaviza solo. |
| ▨ | Resaltador | Trazo ancho y semitransparente. |

Con **Mayús** apretada, las flechas y las líneas salen horizontales, verticales o a 45°.

### Opciones

- **Color:** siete colores fijos y un selector para cualquier otro.
- **«Grosor»** del trazo, y **«Relleno»** translúcido para rectángulos y elipses.
- **Para los textos:** tamaño, tipo de letra (SANS, SERIF o MONO), negrita (B), cursiva (I), subrayado (U), alineación y fondo («Sin fondo», «Fondo blanco», «Fondo color» o «Recuadro»).

Si hay una anotación seleccionada, los cambios se aplican a ella; si no, quedan para la próxima.

### Botones de arriba

| Botón | Qué hace |
|---|---|
| ↺ y ↻ | Deshacer y rehacer dentro del editor (también Ctrl+Z y Ctrl+Y). |
| «⬇ PNG» | Descarga la gráfica con las anotaciones. |
| «✕» | Sale sin guardar; si hubo cambios, pregunta antes. |
| «LISTO» | Guarda las anotaciones y vuelve a la gráfica. |

Abajo, 🗑 borra la anotación seleccionada (también la tecla Supr) y «LIMPIAR» las borra todas, previa confirmación.

![](../img/f09-grafica-anotada.png)
*De vuelta en la pantalla principal: las anotaciones quedan sobre la gráfica y el botón ✎ queda en negro.*

### Dónde quedan las anotaciones

- Se ven sobre la gráfica en la pantalla principal.
- Salen en la imagen de 💾 y en la gráfica del informe.
- Se guardan con el proyecto.
- Se borran al limpiar los datos o al hacer una captura nueva, porque describían esos datos.
