# 16 · Espacios de trabajo, deshacer y rehacer

Dos herramientas para trabajar sin miedo a equivocarse: **deshacer**, que vuelve un paso atrás, y los **espacios de trabajo**, que permiten tener varios juegos de datos en el mismo proyecto.

## Deshacer y rehacer

| | Botón | Teclado |
|---|---|---|
| Deshacer | ↶ | Ctrl+Z (⌘+Z en Mac) |
| Rehacer | ↷ | Ctrl+Y o Ctrl+Mayús+Z |

Los botones están en la barra superior y se ven grises cuando no hay nada que deshacer o rehacer. Al usarlos aparece un aviso corto: «Deshecho ✓» o «Rehecho ✓».

### Qué se puede deshacer

Los cambios en **los datos y su procesamiento**:

- borrar puntos (uno, los seleccionados o un rango) y editar un valor de la tabla;
- «LIMPIAR» y «NUEVA CAPTURA»;
- importar un archivo o cargar una tabla; agregar o quitar conjuntos de comparación;
- aplicar la configuración de variables o de gráficas; cambiar nombres, colores, títulos y rótulos;
- hacer o limpiar un ajuste de curva, el ajuste por tramos y el cambio de modelo de un tramo;
- poner el tiempo cero, calcular un área, quitar la selección;
- anotar una gráfica;
- cambiar la unidad de tiempo o el formato numérico.

Se conservan hasta **40 pasos** por espacio de trabajo.

### Qué no

- **Durante una captura** no se puede deshacer: «No se puede deshacer durante la captura.».
- Lo escrito en el **informe** tiene su propio deshacer dentro del editor (capítulo 18).
- Los pasos se pierden al **recargar la página**, al abrir otro proyecto o al restaurar una versión.
- Mientras el cursor está escribiendo en un campo de texto, Ctrl+Z deshace lo escrito en ese campo, no los datos.

> [!NOTE]
> Deshacer es para el error del momento. Para volver a como estaba el trabajo hace una hora o ayer, están las **versiones** (capítulo 17).

## Espacios de trabajo

Arriba de las gráficas hay una barra con pestañas: «ESPACIOS DE TRABAJO». Cada espacio es un **gráfico independiente** dentro del mismo proyecto, con sus propios datos, variables, gráficas y ajustes. Todos se guardan juntos.

![](../img/h01-espacios.png)
*Un proyecto con tres espacios de trabajo. Está activo «Péndulo»; cada pestaña muestra cuántos puntos tiene.*

### Para qué sirven

| Situación | Cómo ayudan los espacios |
|---|---|
| Comparar dos condiciones (dos inclinaciones, dos masas) | Una captura en cada espacio, con su propio ajuste. |
| Una práctica con varias partes | Parte A en un espacio, parte B en otro, todo en un solo archivo. |
| Probar dos formas de analizar los mismos datos | Duplicar el espacio y cambiar el análisis en la copia. |
| Varios equipos en una misma computadora | Un espacio por equipo. |

### La barra de espacios

![](../img/h02-espacios-barra.png)
*La barra de espacios de trabajo.*

| N.º | Elemento | Qué hace |
|---|---|---|
| 1 | Pestaña activa | Es el espacio que se está viendo (en negro). Un clic en otra pestaña cambia de espacio. |
| 2 | ✎ «Renombrar» | Pide un nombre nuevo. También con doble clic sobre la pestaña activa. |
| 3 | ⧉ «Duplicar» | Crea una copia con los mismos datos, llamada «… (copia)», y pasa a ella. |
| 4 | ✕ «Cerrar» | Cierra el espacio activo. Solo aparece si hay más de uno. |
| 5 | «+» | Crea un espacio nuevo, en blanco. |

Las herramientas ✎, ⧉ y ✕ solo se ven en la pestaña activa.

![](../img/h00-espacio-renombrar.png){w=8}
*Al renombrar, la página pide el nombre del espacio.*

Detalles útiles:

- Un espacio **nuevo** empieza sin datos, pero conserva las preferencias generales: la unidad de tiempo, el formato numérico, la opción de timestamp y el filtro de picos.
- Un espacio **duplicado** copia los datos y todo su procesamiento. Es la forma segura de probar un análisis distinto sin tocar el original.
- Al **cerrar** un espacio con datos, la página pide confirmación y guarda antes una versión de seguridad («Antes de cerrar el espacio…»), que se puede recuperar desde el historial (capítulo 17).
- Durante una captura no se puede cambiar, crear ni cerrar espacios: «Detené la captura antes de cambiar de espacio de trabajo.».

> **Ejemplo.** Práctica: «¿Cómo depende la aceleración del ángulo del plano?». Se crea un espacio por ángulo («Plano a 4°», «Plano a 6°», «Plano a 8°»). En cada uno se captura, se pone el cero y se ajusta un modelo cuadrático. Al final, las tres aceleraciones se pasan a una «TABLA DE VALORES» en un cuarto espacio («Resultados») para graficar la aceleración en función del ángulo.

> [!TIP]
> Poneles nombres que digan qué tienen («Plano a 6°», «Masa de 200 g»), no «Espacio 2». En el informe y dentro de un mes, se agradece.

### Espacios, conjuntos de comparación o tiradas

Las tres cosas manejan «más de una captura», pero no son lo mismo:

| | Sirve para… | Los datos quedan… |
|---|---|---|
| **Espacios de trabajo** | Capturas distintas, cada una con su análisis completo. | Separados. |
| **Conjuntos de comparación** (capítulo 7) | Ver una curva de referencia dibujada encima de los datos. | Solo dibujados; no se analizan. |
| **Tiradas** (capítulo 9) | Repetir el **mismo** experimento y sumar los resultados. | Unidos en una sola nube de puntos. |
