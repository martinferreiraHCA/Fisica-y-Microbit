# 14 · Panel lateral: ANÁLISIS DE DATOS

Esta sección reúne cuatro herramientas de cálculo que trabajan directamente sobre los puntos medidos: **estadísticas**, **diferencia entre dos puntos**, **área bajo la curva** y **derivadas** (velocidad y aceleración).

![](../img/g06-analisis-a.png){w=7} ![](../img/g06-analisis-b.png){w=7}
*La sección «ANÁLISIS DE DATOS».*

## Estadísticas

La tabla de arriba se calcula sola y se actualiza con cada cambio. Tiene una fila para el tiempo y una por cada variable:

| Columna | Qué es |
|---|---|
| «MEDIA» | El promedio de los valores. |
| «MÍNIMO» y «MÁXIMO» | El menor y el mayor valor. |
| «σ» | La desviación estándar: cuánto se dispersan los valores alrededor de la media. |

Debajo, «PUNTOS TOTALES» indica cuántos puntos entraron en el cálculo.

Hay dos opciones:

- **«Todos los datos».**
- **«Solo puntos seleccionados»:** calcula solo con los puntos marcados en rojo en la gráfica. Si no hay ninguno, avisa y usa todos.

> **Ejemplo.** Para saber el valor de reposo de un sensor y su ruido: seleccioná con ⬚ el tramo en que el objeto está quieto y elegí «Solo puntos seleccionados». La media es el valor de reposo; σ es el tamaño del ruido. Si después medís un cambio menor que σ, no es confiable.

> [!NOTE]
> La desviación estándar que se muestra es la poblacional (divide entre el número de datos). Con muchos puntos, la diferencia con la muestral es despreciable.

## Diferencia entre dos puntos (Δ)

Responde a la pregunta «¿cuánto cambió entre este momento y aquel?»: el tiempo transcurrido, el cambio de cada variable y la **tasa de cambio**.

1. Tocá «ACTIVAR MODO DELTA». El botón se pone verde y dice «DESACTIVAR MODO DELTA».
2. Hacé clic en un punto de la gráfica o de la tabla: es el **punto A**.
3. Hacé clic en otro: es el **punto B**.
4. Leé el resultado en el panel.

![](../img/g20-delta.png)
*Modo delta: diferencia entre el punto 21 y el punto 41.*

El resultado muestra:

- los datos de **A** y de **B** (número de punto, tiempo y valores);
- **Δt = t_B − t_A**;
- **Δ de cada variable** (valor en B menos valor en A);
- la **tasa de cambio**, Δy/Δt, que es la pendiente de la recta que une los dos puntos.

> **Ejemplo.** En la figura: entre t = 1 s y t = 2 s la posición pasó de 38,9 cm a 132,1 cm. Δt = 1 s, ΔPosición = 93,17 cm y la tasa de cambio es 93,17 cm/s: la **velocidad media** del carrito en ese intervalo.

Mientras el modo delta está activo, los clics **no seleccionan** puntos: eligen A y B. Un tercer clic empieza de nuevo con otro punto A. «LIMPIAR DELTA» borra A y B, y «DESACTIVAR MODO DELTA» vuelve al comportamiento normal.

> [!TIP]
> Cuanto más cerca estén A y B, más se parece la tasa de cambio a la pendiente «en ese instante» (la derivada). Con A y B alejados se obtiene el promedio del intervalo.

> [!NOTE]
> La diferencia se calcula siempre respecto del **tiempo**, aunque la gráfica muestre una variable en función de otra.

## Área bajo el gráfico

Calcula el área entre la curva y el eje X: la **integral** de la variable. En Física, esa área suele tener significado propio:

| Gráfica | El área bajo la curva es… |
|---|---|
| Velocidad en función del tiempo | El desplazamiento. |
| Aceleración en función del tiempo | El cambio de velocidad. |
| Fuerza en función del tiempo | El impulso. |
| Fuerza en función de la posición | El trabajo. |
| Potencia en función del tiempo | La energía. |
| Corriente en función del tiempo | La carga. |

Cómo se usa:

1. Elegí la «Variable» y la «Gráfica».
2. Opcional: seleccioná en la gráfica el tramo que te interesa (dos o más puntos). Si no hay selección, se usa toda la curva.
3. Tocá «CALCULAR ÁREA BAJO EL GRÁFICO».

![](../img/g21-area.png)
*Área bajo la curva entre los puntos seleccionados: la zona queda sombreada y el resultado aparece en el panel.*

La tarjeta «∫ ÁREA BAJO EL GRÁFICO» informa:

- la variable integrada y respecto de cuál se integra;
- el **rango** [x₁, x₂] y su ancho;
- cuántos **puntos** se usaron, y si fueron seleccionados a mano;
- el valor por la **regla del trapecio**, como referencia, y la diferencia con el método principal;
- el **resultado**, en grande.

El cálculo principal une los puntos con una curva suave (la misma que se ve en la gráfica) y calcula su área exacta. Con menos de cuatro puntos usa directamente trapecios. «▸ Ver estrategia de cálculo» despliega la explicación paso a paso, y «✕ Quitar área» borra el sombreado.

> [!WARNING]
> El área tiene **signo**: lo que queda por debajo del eje X resta. Y sus unidades son el producto de las unidades de los dos ejes: en la figura, cm·s.

> [!NOTE]
> Se calcula el área de los **datos medidos**, no la de la curva de ajuste.

## Derivadas del ajuste: v(t) y a(t)

A partir de una gráfica de **posición en función del tiempo**, esta herramienta dibuja la **velocidad** y la **aceleración**.

En lugar de derivar los puntos medidos (lo que amplifica el ruido y da gráficas llenas de saltos), deriva la **curva ajustada**. Si la posición se ajustó con x(t) = a·t² + b·t + c, entonces:

- v(t) = 2a·t + b
- a(t) = 2a

Por eso tiene un requisito: **tiene que haber un ajuste cuadrático** de la posición (capítulo 13), sea único o por tramos. Sirve cualquiera de las variantes cuadráticas, o el modo automático si eligió una.

Cómo se usa:

1. Hacé un ajuste cuadrático de la posición.
2. En «ANÁLISIS DE DATOS», marcá «Mostrar gráficas de derivadas». Mientras no haya un ajuste cuadrático, la casilla está deshabilitada y un texto recuerda el requisito.
3. Debajo de las gráficas aparece una tarjeta nueva con dos pestañas: **v(t)** y **a(t)**.

![](../img/g22-derivadas-v.png){w=13}
*Arriba, la posición con su ajuste cuadrático; abajo, la velocidad obtenida al derivarlo. Los puntos grises son la derivada calculada directamente de los datos.*

![](../img/g23-derivadas-a.png){w=13}
*La pestaña a(t): la aceleración del modelo es constante.*

Cada pestaña muestra la fórmula que se usó («Derivada del ajuste … → v(t) = 2a·t + b = …») y tiene sus propios botones de zoom y de guardar imagen (`velocidad.png` o `aceleracion.png`).

### Comparar con la derivada de los datos

![](../img/g24-derivadas-opciones.png){w=7}
*Las opciones de las derivadas.*

- **«Comparar con la derivada numérica de los datos»:** superpone, en gris, la velocidad y la aceleración calculadas punto a punto a partir de las mediciones. Permite ver si el modelo representa bien lo que pasó… y cuánto ruido tienen los datos.
- **«Suavizado (puntos)»:** cuántos puntos vecinos se usan para calcular cada valor de esa derivada numérica (de 3 a 21; 5 por defecto). Más puntos dan una curva más lisa, pero borran los cambios rápidos.
- **«EXPORTAR CSV (t, x, v, a)»:** descarga `derivadas.csv` con el tiempo, la posición del modelo, la velocidad y la aceleración.

> **Ejemplo.** Con el ajuste del carrito, x(t) = 31,06·t² − 0,089·t + 8,006 (en cm y s): v(t) = 62,12·t − 0,089 cm/s y a(t) = 62,12 cm/s². La gráfica de velocidad es una recta que sale casi del origen; la de aceleración, una línea horizontal.

> [!TIP]
> Si los puntos grises de la aceleración parecen una nube sin forma, no es un error: derivar dos veces datos con ruido da eso. Es justamente la razón para derivar el modelo y no los puntos.

## ¿Qué herramienta uso?

| Pregunta | Herramienta |
|---|---|
| ¿Cuál es el valor medio? ¿Cuánto ruido hay? | Estadísticas |
| ¿Cuánto cambió entre dos momentos? ¿Cuál fue la velocidad media? | Diferencia entre puntos (Δ) |
| ¿Cuánto se desplazó, a partir de la velocidad? ¿Cuánto vale el impulso? | Área bajo el gráfico |
| ¿Cómo son la velocidad y la aceleración en cada instante? | Derivadas del ajuste |
| ¿Cuál es la ecuación del movimiento? | Ajuste de curva (capítulo 13) |
