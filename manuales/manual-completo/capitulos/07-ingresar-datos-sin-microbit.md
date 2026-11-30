# 7 · Ingresar datos sin micro:bit, exportar y limpiar

No todos los datos vienen de la placa en ese momento. La página también trabaja con datos de un archivo o escritos a mano, y todo el análisis funciona igual. Las dos opciones están en «INGRESO DE DATOS ▾».

## Importar un archivo CSV

Un archivo CSV es una tabla guardada como texto: una fila por renglón y las columnas separadas por comas. Lo exportan las planillas de cálculo, la propia página y la mayoría de los sensores de laboratorio.

1. «INGRESO DE DATOS ▾» → «IMPORTAR CSV».
2. Elegí el **formato** (en caso de duda, dejá «Detectar automáticamente»).
3. Tocá «SELECCIONAR ARCHIVO CSV...» y elegí el archivo.
4. Revisá la **vista previa** y la línea azul que dice qué entendió la página.
5. Elegí **qué hacer con los datos** y tocá «IMPORTAR CSV».

![](../img/c01-importar-csv.png){w=8} ![](../img/c02-importar-csv-abajo.png){w=8}
*La ventana «IMPORTAR CSV»: arriba, los formatos; abajo, la vista previa del archivo elegido y las dos formas de cargarlo.*

### Los formatos

| Formato | De dónde sale | Primera fila típica |
|---|---|---|
| «Detectar automáticamente» | Cualquiera. Es el recomendado. | — |
| «Formato del sistema» | «EXPORTAR CSV» de esta misma página. | `Tiempo,Variable 1,Variable 2` |
| «Micro:bit Data Logger» | La extensión *data logger* de la micro:bit. | `Time (seconds),columna1,columna2` |
| «Vernier LabQuest / Logger Pro» | Sensores Vernier (LabQuest, Logger Pro, Graphical Analysis). | Nombre del experimento, nombres, unidades y datos. |

Los tres últimos tienen un botón «📥 Descargar ejemplo» que baja un archivo de muestra con ese formato.

### Qué acepta la página

- Columnas separadas por **coma, punto y coma o tabulación**; lo detecta sola.
- Una fila de **unidades** debajo de los nombres: la combina con el nombre («Tiempo» + «s» = «Tiempo (s)»).
- Como máximo **tres variables**. Si el archivo tiene más columnas, toma las tres primeras.
- Una columna de tiempo: la reconoce si se llama *time*, *tiempo*, *tempo* o *t (s)*. Si no hay ninguna, numera las filas 0, 1, 2…
- Las filas con celdas vacías o con texto se saltean.

> [!WARNING]
> Si los decimales están escritos con coma (`3,14`), el archivo tiene que estar separado por **punto y coma** o por tabulaciones. En un archivo separado por comas, `3,14` se leería como dos columnas.

La línea debajo de la vista previa confirma lo que se va a cargar, por ejemplo: «✓ 2 variable(s) · columna de tiempo: "Tiempo" · 61 fila(s) de datos». Si dice «⚠ No se pudo analizar el CSV», el botón «IMPORTAR CSV» queda deshabilitado.

### Reemplazar o comparar

- «Reemplazar datos actuales»: borra lo que hay y carga el archivo. Los nombres de las columnas pasan a ser los nombres de las variables.
- «Añadir como conjunto de comparación»: mantiene los datos actuales y dibuja el archivo como una **curva extra**, punteada y de otro color. Sirve para contrastar dos mediciones.

Si ya hay datos cargados, la página propone «comparar»; si no hay nada, propone «reemplazar».

![](../img/c04-importado.png)
*Un archivo con dos variables recién importado. Por defecto se grafica la primera; la segunda se agrega desde «CONFIGURACIÓN DE GRÁFICAS» (capítulo 12).*

### Conjuntos de comparación

Cada archivo agregado para comparar aparece en una sección nueva del panel lateral, «CONJUNTOS DE COMPARACIÓN», con estos controles:

- una **casilla** para mostrarlo u ocultarlo;
- un **cuadrado de color**: clic para cambiarlo;
- el **nombre**, que se puede editar (si no escribiste uno en «Nombre del conjunto», usa el nombre del archivo);
- la cantidad de puntos;
- «✕» para quitarlo.

«+ AÑADIR OTRO CSV» suma más conjuntos.

![](../img/c07-comparacion.png)
*Dos corridas del mismo carrito: los datos principales (negro) y un conjunto de comparación con más inclinación (violeta, punteado).*

> [!NOTE]
> Los conjuntos de comparación solo se **dibujan**. El ajuste de curva, las estadísticas y la tabla trabajan sobre los datos principales. Para analizar a fondo dos corridas, es mejor poner cada una en su espacio de trabajo (capítulo 16).

## Tabla de valores: escribir los datos a mano

Sirve para mediciones que no vienen de un sensor: masas y estiramientos, ángulos, lecturas de un instrumento. Se abre con «INGRESO DE DATOS ▾» → «TABLA DE VALORES», o con el botón «+» de la sección «DATOS».

![](../img/c05-tabla-valores.png){w=12}
*La «TABLA DE VALORES» con una práctica de ley de Hooke: masa en el eje X y estiramiento en el eje Y.*

1. Elegí cuántas **«Variables»** (1 a 3) y cuántas **«Filas»** (hasta 500) y tocá «GENERAR TABLA». Después se pueden sumar o quitar filas con «+ FILA» y «- FILA».
2. En **«Eje X de la tabla»** elegí qué es la primera columna:
   - «Tiempo (la primera columna son tiempos)», o
   - «Otra magnitud (masa, distancia, ángulo…)»: la primera variable va al eje X y las demás al eje Y. Hacen falta al menos dos variables.
3. Escribí los **nombres** en los encabezados, con su unidad («Masa (g)»). Van directo a la gráfica.
4. Cargá los valores. Con **Enter** o las flechas se pasa de celda; Enter en la última fila agrega una fila nueva.
5. Tocá «CARGAR DATOS».

Ayudas para cargar más rápido:

- **Pegar desde una planilla:** copiá las celdas en Excel o en Hojas de cálculo, hacé clic en la primera celda de la tabla y pegá con Ctrl+V. La tabla crece sola si hace falta.
- **«Auto-rellenar tiempo»:** escribe la columna de tiempo sola a partir de un valor inicial (t₀) y un paso (Δt). Útil si mediste cada 30 segundos, por ejemplo.
- **«×10^»:** debajo de cada encabezado hay una casilla para un exponente. Al cargar, todos los valores de esa columna se multiplican por 10 elevado a ese número. Si los datos están en microamperes, con −6 quedan en amperes.
- Se acepta **notación científica** (`6e-6`) y coma o punto decimal.
- «LIMPIAR» vacía las celdas, pero deja los nombres.

Las filas incompletas se ignoran. Al cargar, la página avisa cuántos puntos importó.

![](../img/c06-tabla-valores-grafica.png)
*Los datos de la tabla ya graficados: estiramiento en función de la masa.*

> [!NOTE]
> Si ya hay datos cargados, los valores nuevos **se agregan** a los que están, y el tipo de eje X no se puede cambiar. Para empezar una tabla distinta, usá primero «LIMPIAR» en la barra.

## Exportar los datos: «EXPORTAR CSV»

Descarga un archivo con todos los puntos, para abrir en una planilla o para volver a importar más adelante.

- **Nombre:** `microbit_data_` seguido de la fecha y la hora.
- **Formato:** columnas separadas por coma y decimales con punto.
- **Contenido:** la columna «Tiempo» (en la unidad elegida y con el t = 0 ya aplicado) y una columna por variable, con sus nombres. Si los datos vienen de tiradas, se agrega la columna «tirada».

```
Tiempo,Posición (cm)
0.000000,8.120000
0.050000,7.870000
0.100000,8.140000
```

> [!TIP]
> Al abrir el archivo en una planilla configurada en español, puede que los números se vean mal porque la planilla espera coma decimal. En ese caso usá «Datos → Texto en columnas» o importá el archivo indicando que el separador decimal es el punto.

## Borrar todo: «LIMPIAR»

Pregunta «¿Eliminar todos los datos y video?» y, si aceptás, borra los datos, la selección, el video, las fotos, el área calculada, los conjuntos de comparación, las anotaciones de las gráficas y las tiradas. No cambia los nombres de las variables ni la configuración de las gráficas.

Si fue un error, Ctrl+Z lo deshace (capítulo 16).

## Archivos de práctica

En la carpeta `manuales/manual-completo/datos` del repositorio del sitio hay archivos listos para importar y repetir los ejemplos de este manual:

| Archivo | Contenido |
|---|---|
| `carrito_plano_inclinado.csv` | Posición de un carrito que baja por un plano (movimiento acelerado). |
| `carrito_mayor_inclinacion.csv` | El mismo carrito con más pendiente, para comparar. |
| `pendulo_aceleracion.csv` | Una oscilación amortiguada. |
| `capacitor_carga_descarga.csv` | Carga y descarga de un capacitor (para ajuste por tramos). |
| `enfriamiento_agua.csv` | Temperatura del agua y del ambiente (dos variables). |
| `hooke_tabla.csv` | Masa y estiramiento de un resorte. No tiene columna de tiempo: después de importarlo, elegí la masa como «Eje X» (capítulo 12). |
