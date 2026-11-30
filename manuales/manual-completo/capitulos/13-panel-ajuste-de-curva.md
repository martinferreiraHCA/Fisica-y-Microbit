# 13 · Panel lateral: AJUSTE DE CURVA

Ajustar una curva es buscar **la función matemática que mejor describe los datos**. El resultado es una ecuación con números concretos: la pendiente de una recta, la aceleración de un movimiento, la constante de tiempo de una descarga. Es el paso que convierte una nube de puntos en una conclusión física.

La página lo hace por **mínimos cuadrados**: prueba valores para los parámetros de la función hasta que la suma de las distancias (al cuadrado) entre la curva y los puntos es la menor posible.

## Los tres pasos

La sección está ordenada en tres pasos numerados.

![](../img/g05-ajuste-a.png){w=7} ![](../img/g05-ajuste-b.png){w=7}
*La sección «AJUSTE DE CURVA» antes de ajustar.*

1. **«PASO 1 · Elegí el modelo»**: qué tipo de función.
2. **«PASO 2 · Elegí los datos»**: qué variable y qué puntos.
3. **«PASO 3 · Realizá el ajuste»**: el botón «REALIZAR AJUSTE».

Debajo del paso 2, un renglón verde confirma que todo está listo: «✓ Listo para ajustar: se usarán los N puntos.». Si falta algo, ese mismo renglón dice qué.

## Paso 1 · Elegir el modelo

El desplegable «Tipo de Ajuste» ofrece estas funciones:

| Modelo | Ecuación | Ejemplos de uso |
|---|---|---|
| «✨ Automático» | La que mejor resulte | Cuando no sabés qué forma esperar. |
| «Lineal» | y = mx + b | Movimiento uniforme, ley de Hooke, ley de Ohm. |
| «Cuadrático» | y = ax² + bx + c | Posición en un movimiento con aceleración constante. |
| «Cuadrático sin c» | y = ax² + bx | Lo mismo, cuando la curva pasa por el origen. |
| «Cuadrático sin b» | y = ax² + c | Caída desde el reposo con posición inicial. |
| «Cuadrático solo a» | y = ax² | Caída desde el reposo y desde el origen: x = ½·g·t². |
| «Cúbico» | y = ax³ + bx² + cx + d | Curvas con un cambio de concavidad. |
| «Exponencial» | y = a·e^(bx) | Descarga de un capacitor, decaimientos. |
| «Potencia» | y = a·x^b | Relaciones del tipo período–longitud. |
| «Logarítmico» | y = a·ln(x) + b | Crecimientos que se van frenando. |
| «Inverso» | y = a/x + b | Proporcionalidad inversa (presión–volumen). |
| «Sinusoidal» | y = A·sin(ωx + φ) + C | Oscilaciones: péndulo, resorte. |
| «Crecimiento con saturación» | y = A − B·e^(−kx) | Magnitudes que **tienden a un valor final**, subiendo o bajando: carga de un capacitor, calentamiento, enfriamiento. |
| «Personalizada» | La que escribas | Cualquier otra. |

Algunos modelos tienen requisitos sobre los datos: el exponencial necesita valores de y positivos; el de potencia, x e y positivos; el logarítmico, x positivos; el inverso no admite x = 0; el sinusoidal necesita al menos 4 puntos.

### El modo «✨ Automático»

Es el que viene elegido. Prueba todos los modelos que tienen sentido para esos datos y se queda con el mejor según un criterio llamado **AICc**, que hace dos cosas a la vez: premia que la curva pase cerca de los puntos y **castiga la complejidad innecesaria**. Entre dos modelos que ajustan casi igual, gana el más simple.

![](../img/g10-ajuste-automatico.png)
*Ajuste automático sobre la posición de un carrito: la página eligió el modelo cuadrático.*

El resultado incluye una tabla, «Modo automático: comparación de modelos», con todos los modelos probados, su R² y su ΔAICc. El elegido tiene 0 y una marca ✓; cuanto mayor es el ΔAICc de los demás, peores son frente al elegido. El modelo sinusoidal solo puede ganar si se ve una oscilación que se repite; si no, figura como «descartado».

> [!NOTE]
> El modo automático es un buen punto de partida, pero no reemplaza a la física. Si sabés que el movimiento es uniformemente acelerado, elegí «Cuadrático» aunque el automático proponga otra cosa: el modelo lo decide la teoría, no la estadística.

## Paso 2 · Elegir los datos

- **«Variable a Ajustar»:** cuál de las variables.
- **«Gráfica de Referencia»:** sobre qué gráfica se dibuja la curva. Esa gráfica define el eje X del ajuste: el tiempo (en la unidad elegida) u otra variable.
- **«DATOS A AJUSTAR»:**

| Opción | Qué puntos usa | Cuándo conviene |
|---|---|---|
| «Todos los Datos» | Todos. | Cuando toda la captura corresponde al fenómeno. |
| «Puntos Seleccionados Manualmente» | Los marcados en rojo en la gráfica (al menos 2). | Para ajustar solo un tramo: la parte recta, la caída, una oscilación. |
| «Rango de Puntos» | Del punto «Desde» al punto «Hasta», numerados como en la tabla. | Cuando conocés los números de fila. |

> [!TIP]
> Para ajustar un tramo, lo más cómodo es: botón ⬚ de la gráfica → arrastrar un rectángulo sobre el tramo → elegir «Puntos Seleccionados Manualmente» → «REALIZAR AJUSTE» (capítulo 10).

## Paso 3 · Realizar el ajuste

- **«Color de la línea de ajuste»:** rojo por defecto. Si los datos también son rojos, elegí otro para distinguirlos.
- **«Ver solo el modelo (ocultar datos)»:** deja a la vista únicamente la curva ajustada.
- **«Proyectar curva teórica (extender el ajuste)»:** sin marcar, la curva se dibuja solo sobre el tramo ajustado; marcada, se prolonga un poco hacia ambos lados para ver qué predice el modelo fuera de los datos.
- **«REALIZAR AJUSTE»:** calcula y dibuja.
- **«LIMPIAR AJUSTE»:** quita la curva y el resultado.

## Leer el resultado

Debajo de los botones aparece el bloque «RESULTADO DEL AJUSTE».

![](../img/g11-ajuste-resultado.png){w=7.5}
*Resultado de un ajuste: ecuación, R², parámetros con su incertidumbre, comparación de modelos y explicación.*

| Dato | Qué significa |
|---|---|
| «Ecuación obtenida» | La función con los números ya calculados. |
| «R² (calidad del ajuste)» | Un número entre 0 y 1. Indica qué fracción de la variación de los datos queda explicada por el modelo. Se muestra en verde (0,98 o más), ámbar (0,9 o más) o rojo (menos). |
| «Puntos usados» | Cuántos puntos entraron en el cálculo. |
| «Parámetros del modelo» | Cada parámetro con la forma **valor ± incertidumbre**. |
| Texto explicativo | El significado de cada parámetro y cómo interpretar R². |

**La incertidumbre (el «±»)** es el error estándar del parámetro: da una idea del rango razonable de su valor, suponiendo que las diferencias entre los puntos y la curva son ruido al azar. Un parámetro «31,06 ± 0,06» está bien determinado; uno «0,09 ± 0,13» es compatible con cero.

> **Ejemplo.** Para el carrito de la figura: y = 31,06·x² − 0,089·x + 8,006, con R² = 1. Como la posición de un movimiento uniformemente acelerado es x = ½·a·t² + v₀·t + x₀, el coeficiente de t² es la mitad de la aceleración: a = 2 × 31,06 = 62,1 cm/s². El término lineal (−0,09 ± 0,13) es compatible con cero: el carrito partió del reposo. El término independiente (8,0 cm) es la posición inicial.

> [!WARNING]
> Un R² alto no prueba que el modelo sea el correcto: una curva con muchos parámetros puede pasar cerca de todos los puntos sin tener sentido físico. Mirá siempre también la gráfica y preguntate si la forma de la función corresponde al fenómeno.

## Valores iniciales y parámetros fijos

Al elegir un modelo concreto (no el automático) aparece el panel «Parámetros del modelo (opcional): valor inicial y/o fijar», con un casillero por parámetro.

![](../img/g12-ajuste-parametros.png){w=7.5}
*El panel de parámetros del modelo cuadrático.*

- **Vacío** (dice «auto»): la página estima el valor sola. Es lo normal.
- **Con un número:** ese es el valor desde el que empieza a buscar. Sirve cuando un ajuste difícil no converge.
- **Con «Fijar» marcado:** el parámetro queda **exactamente** en el valor escrito y se ajustan solo los demás.

Fijar un parámetro es una forma de poner la física en el ajuste:

> **Ejemplo.** Si el carrito parte del reposo, la velocidad inicial es cero: en el modelo cuadrático se fija b = 0. Si además se mide desde el punto de partida, se fija c = 0. Queda un solo parámetro libre, a, y su incertidumbre baja.

En el resultado, los parámetros fijados aparecen marcados «(fijo)», con una nota que aclara que el R² corresponde a ese modelo restringido. Mensajes posibles: «Para fijar … tenés que escribir su valor.» y «El ajuste con esos valores no converge: probá otros valores iniciales.».

## Comparación teórico vs experimental

Debajo del resultado hay un bloque para comparar lo obtenido con lo que predice la teoría.

![](../img/g13-ajuste-teorico.png){w=7.5}
*Comparación de un parámetro con su valor teórico.*

Escribí el valor teórico de uno o más parámetros (se acepta coma decimal). Para cada uno, la página muestra el valor teórico, el experimental, la diferencia y el **error porcentual**:

- error absoluto = |valor experimental − valor teórico|
- error relativo = error absoluto / |valor teórico|
- error porcentual = error relativo × 100 %

El resultado se colorea como referencia: verde hasta 5 % (bueno), ámbar entre 5 y 15 % (aceptable) y rojo por encima de 15 %.

## Escribir una ecuación propia: «Personalizada»

Cuando ninguna función de la lista sirve, se puede escribir cualquier otra.

![](../img/g14-ajuste-personalizada.png){w=7.5}
*El modelo «Personalizada» con una ecuación de ejemplo y sus parámetros.*

Reglas para escribirla en «Tu ecuación: y =»:

- **`x`** es la variable. Cualquier otra letra o palabra (`a`, `b`, `k`, `tau`, `phi`…) es un **parámetro** a ajustar.
- Operaciones: `+`, `-`, `*`, `/`, `^` y paréntesis. La multiplicación **siempre** lleva asterisco.
- Funciones: `exp`, `sqrt`, `abs`, `ln`, `log10`, `sin`, `cos`, `tan`, `asin`, `acos`, `atan`.
- Constantes: `pi` y `e`.
- Los ángulos van en radianes, salvo que marques «Ángulos en grados (sin, cos, tan)».

Los recuadros de «Ejemplos (clic para usar)» cargan ecuaciones listas: una recta, una parábola, un decaimiento exponencial, una carga con saturación, una onda y una campana.

| Para… | Se escribe… |
|---|---|
| Recta | `a*x + b` |
| Decaimiento hacia un valor final (un enfriamiento, por ejemplo) | `a*exp(-b*x) + c` |
| Carga de un capacitor | `A*(1 - exp(-x/tau))` |
| Oscilación amortiguada | `A*exp(-b*x)*sin(w*x + phi) + C` |

Por cada parámetro aparece un casillero con un «1» y la casilla «Fijar». Ese 1 no es un dato: la página prueba sola varios puntos de partida y, si la ecuación tiene un `sin` o un `cos`, empieza por la frecuencia que se ve en los datos. Los valores que escribas a mano sí se usan como punto de partida; cambialos solo si el ajuste no sale.

> [!TIP]
> En una **oscilación**, comprobá que el resultado coincida con lo que se ve: si una oscilación completa dura T segundos, la frecuencia angular tiene que dar cerca de 6,28 / T. Si no coincide, escribí ese valor como inicial para `w` y repetí el ajuste.

El enlace «❓ ¿Cómo se escribe?» abre una ayuda con estas reglas y más ejemplos.

![](../img/g15-ajuste-ayuda-ecuacion.png){w=10}
*La ayuda «Cómo escribir tu ecuación».*

| Error común | Forma correcta |
|---|---|
| `2x` | `2*x` |
| `e^x` para la exponencial | `exp(x)` |
| `sen(x)` | `sin(x)` |
| Usar otra letra como variable (`t`) | La variable es siempre `x`, aunque en el eje esté el tiempo. |

Mensajes posibles: «No pude interpretar la ecuación…», «Tu ecuación no tiene parámetros para ajustar…» y «No pude ajustar tu ecuación a estos datos. Revisá la fórmula o probá otra forma.».

## Ajuste por tramos

Algunos experimentos tienen **partes con comportamientos distintos**: un capacitor que primero se carga y después se descarga, un objeto que sube y después baja. Un solo modelo no describe todo.

El botón «DETECTAR TRAMOS Y AJUSTAR» busca solo dónde cambia el comportamiento, divide los datos en tramos y ajusta cada uno con su mejor modelo.

![](../img/g16-tramos.png)
*Carga y descarga de un capacitor: la página detectó dos tramos y ajustó cada uno (rojo y azul).*

![](../img/g17-tramos-resultado.png){w=7.5}
*El resultado de cada tramo: puntos que abarca, modelo, ecuación, R² y parámetros.*

Para cada tramo se puede:

- cambiar su **color**;
- cambiar su **modelo** con el desplegable («Automático (mejor)» o cualquiera de la lista). El tramo se recalcula al instante.

> **Ejemplo.** En la figura, los dos tramos salieron con el modelo «crecimiento con saturación». El tramo 1 sube hacia 3,1 V con k = 0,4534: como k = 1/τ, la constante de tiempo de la carga es τ = 1/0,4534 ≈ 2,2 s. El tramo 2 baja hacia un valor final prácticamente nulo (−0,006 ± 0,004 V) con k = 0,4429, es decir, τ ≈ 2,3 s: la descarga tiene casi la misma constante de tiempo, como corresponde al mismo circuito.

Cosas a saber:

- Usa **todos** los datos de la variable elegida. Hacen falta al menos 8 puntos; con menos de 16 queda un solo tramo.
- Si toda la serie es una oscilación clara, la página propone **una sola** función sinusoidal en lugar de partirla, y lo avisa.
- El ajuste por tramos y el ajuste común **se excluyen**: hacer uno borra el otro.
- «LIMPIAR TRAMOS» quita todo.

## Buenas prácticas

- **Primero limpiá, después ajustá.** Quitá los puntos del principio y del final que no corresponden al fenómeno (capítulo 15), o ajustá solo el tramo seleccionado.
- **Configurá las gráficas antes.** «APLICAR CONFIGURACIÓN» en la sección de gráficas borra el ajuste.
- **Mirá las unidades.** Los parámetros salen en las unidades de los ejes: si el tiempo está en segundos y la posición en centímetros, la aceleración queda en cm/s².
- **Informá el resultado con su incertidumbre** y con cifras razonables: «a = 62,1 ± 0,1 cm/s²», no «62,1178942».
- **Guardá una versión** antes de probar otro modelo («Guardar / Retomar ▾» → «Guardar una versión con nombre…», capítulo 17), o duplicá el espacio de trabajo para comparar dos ajustes lado a lado (capítulo 16).

## Mensajes frecuentes

| Mensaje | Qué hacer |
|---|---|
| «Necesitas al menos 2 puntos de datos para realizar el ajuste» | Cargar o seleccionar más puntos. |
| «Elegiste «Puntos Seleccionados» pero no hay puntos marcados…» | Marcar puntos en la gráfica o volver a «Todos los Datos». |
| «Completá un rango válido (desde/hasta, con al menos 2 puntos).» | Revisar los números del rango. |
| «No se pudo ajustar ningún modelo automáticamente a estos datos…» | Elegir un modelo a mano. |
| R² aparece como «N/A» | Los datos no varían (son una meseta): no hay nada que ajustar. |
