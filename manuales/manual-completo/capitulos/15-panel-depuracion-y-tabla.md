# 15 · Panel lateral: DEPURACIÓN DE DATOS y tabla DATOS

Casi ninguna captura sale limpia de punta a punta: al principio el objeto todavía estaba quieto, al final alguien lo atajó, en el medio hubo un golpe en la mesa. Las dos últimas secciones del panel sirven para **preparar los datos** antes de analizarlos: borrar lo que sobra, elegir dónde empieza el tiempo y revisar los valores uno por uno.

## DEPURACIÓN DE DATOS

![](../img/g07-depuracion.png){w=7}
*La sección «DEPURACIÓN DE DATOS».*

### Borrar un rango de puntos

Para quitar un tramo cuyos números de fila conocés (por ejemplo, los primeros 10 puntos):

1. Escribí el primer punto en «Eliminar Rango (desde)» y el último en «Eliminar Rango (hasta)». Los puntos se numeran como en la tabla, empezando en 1.
2. Tocá «ELIMINAR RANGO». El botón solo se habilita si el rango es válido.

### Borrar los puntos seleccionados

1. Seleccioná los puntos en la gráfica: con un clic cada uno, o arrastrando un rectángulo con ⬚ (capítulo 10).
2. Tocá «ELIMINAR SELECCIONADOS», o apretá la tecla **Supr**.

> [!WARNING]
> Ninguno de los dos botones pide confirmación. Si borraste de más, **Ctrl+Z** lo deshace (capítulo 16).

> [!TIP]
> Borrar no es la única opción. Si lo que querés es analizar solo un tramo, podés dejar los datos enteros y **seleccionar** ese tramo: el ajuste de curva, las estadísticas y el área saben trabajar «solo con los puntos seleccionados». Borrá cuando el dato es directamente un error; seleccioná cuando solo querés enfocarte en una parte.

### Tiempo cero (t = 0)

El bloque celeste «TIEMPO CERO (t = 0)» permite elegir **desde dónde se cuenta el tiempo**. No borra nada: solo corre el eje. Los puntos anteriores al nuevo cero quedan con tiempo negativo.

Es muy útil porque casi siempre se empieza a capturar **antes** de que arranque el fenómeno. Poner el cero donde empieza el movimiento hace que las ecuaciones del ajuste queden en su forma más simple.

| Botón | Qué hace |
|---|---|
| «t = 0 EN EL PRIMER PUNTO» | Vuelve al estado original: el tiempo se cuenta desde el primer dato. |
| «t = 0 EN EL PUNTO SELECCIONADO» | Pone el cero en el punto marcado. Necesita exactamente **un** punto seleccionado. |
| «t = 0 donde ahora t =» … «APLICAR» | Pone el cero en el instante que escribas, en la unidad de tiempo actual. |

Debajo, un renglón informa dónde está el cero: «t = 0 está en el punto #n» o «t = 0 corrido … respecto del primer punto».

![](../img/g25-t0-antes.png)
*Antes: el carrito estuvo quieto algo más de un segundo. Se seleccionó el punto donde empieza a moverse.*

![](../img/g26-t0-despues.png)
*Después de «t = 0 EN EL PUNTO SELECCIONADO»: el eje empieza en valores negativos y el movimiento arranca en cero.*

> **Ejemplo.** Con el cero bien puesto, la posición del carrito se ajusta con x = a·t² + c (modelo «Cuadrático sin b»), porque en t = 0 la velocidad es nula. Sin corregir el cero, el mismo movimiento necesita los tres términos y los parámetros son más difíciles de interpretar.

> [!NOTE]
> El botón «ESTABLECER T=0» de «CONFIGURACIÓN DE GRÁFICAS» hace lo mismo que «t = 0 EN EL PUNTO SELECCIONADO». Y si la placa no envía el tiempo («Modo Solo Variables»), este bloque no aparece.

## DATOS: la tabla

La última sección muestra todos los puntos en forma de tabla.

![](../img/g08-datos-tabla.png){w=7}
*La sección «DATOS». La fila 7 está seleccionada.*

### Las columnas

| Columna | Contenido |
|---|---|
| «#» | El número de punto. Es el que usan «ELIMINAR RANGO» y «Rango de Puntos». |
| Tiempo | El tiempo, en la unidad elegida y con el t = 0 aplicado. |
| Una por variable | El valor medido. |
| 📹 | «▶» para ver ese instante en el video, si se grabó (capítulo 8). Si el punto tiene foto, también 📷. |
| (última) | «×» para borrar ese punto. |

### Qué se puede hacer

- **Seleccionar un punto:** clic en su fila. Queda resaltada, y el mismo punto se marca en rojo en la gráfica. Otro clic la deselecciona.
- **Corregir un valor:** clic en el número, escribir el nuevo y salir de la celda. Sirve para arreglar un dato mal cargado a mano. El tiempo no se puede editar.
- **Borrar un punto:** la «×» de su fila. No pide confirmación; Ctrl+Z lo deshace.
- **Cambiar el nombre de una columna:** clic en el encabezado, escribir y Enter. El nombre cambia en toda la página.
- **Buscar:** el campo «Buscar...» deja solo las filas que contienen ese texto (un número de punto, un tiempo, un valor).
- **Ver solo los seleccionados:** el filtro «Todos» / «Seleccionados».
- **Agregar datos a mano:** el botón «+» abre la «TABLA DE VALORES» (capítulo 7).

La tabla muestra **200 filas por página**; abajo aparecen los botones «◀ Anteriores» y «Siguientes ▶». Durante una captura muestra las últimas filas.

> [!NOTE]
> Al corregir un valor se acepta cualquier número, también el 0. Si la celda queda vacía, vuelve el número anterior: para anular un punto, borralo con «×».

## Un orden de trabajo recomendado

1. **Mirá** la gráfica completa (⊡ «Encuadrar datos»).
2. **Guardá una versión** con los datos crudos: «Guardar / Retomar ▾» → «Guardar una versión con nombre…» (capítulo 17).
3. **Quitá** los puntos que son errores evidentes.
4. **Poné el cero** del tiempo donde empieza el fenómeno.
5. **Seleccioná** el tramo útil y ajustá la curva sobre él (capítulo 13).

Así siempre se puede volver a los datos originales, y queda registro de qué se quitó y por qué: un punto que en un informe conviene explicar.
