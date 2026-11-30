# 9 · Modo TIRADAS: repetir y sumar

Hay experimentos que duran un par de segundos: un carrito que baja por una rampa, una pelota que cae. Con un sensor de ultrasonido, en ese tiempo entran pocas mediciones, y con tan pocos puntos el ajuste de curva es pobre.

El modo **TIRADAS** resuelve eso repitiendo el experimento. Cada repetición (cada «tirada») se captura por separado; la página recorta el tramo útil, alinea todas las tiradas entre sí y **las suma en una sola nube de puntos**. Con muchas tiradas, el resultado tiene más datos y menos error que cualquiera de ellas sola.

Sirve para caída libre, planos inclinados y oscilaciones: cualquier movimiento que se pueda repetir igual.

## Cómo es el trabajo

1. Conectá la placa y tocá «TIRADAS». Aparece una franja celeste sobre la gráfica, con las instrucciones del momento.
2. **Calibración** (las primeras tiradas, tres por defecto): después de cada una, marcás a mano cuál es el tramo útil.
3. **Automático**: desde ahí, cada tirada nueva se recorta y se alinea sola.
4. «TERMINAR» cuando tengas suficientes. Los datos sumados quedan en la gráfica para analizarlos como siempre.

![](../img/e01-tiradas-inicio.png)
*El modo TIRADAS recién abierto. La franja guía indica el paso 1: calibración.*

> [!NOTE]
> Si ya había datos al tocar «TIRADAS», la página pregunta: «Hay N puntos cargados. ¿Usarlos como tirada 1?». «Aceptar» los toma como primera tirada; «Cancelar» los borra y empieza de cero.

## Paso 1 · Calibración

1. Tocá «CAPTURAR», hacé el experimento y tocá «DETENER».
2. La gráfica muestra **esa tirada sola**, con una propuesta de tramo útil ya marcada en rojo.
3. Si la propuesta está bien, tocá «USAR SELECCIÓN». Si no, arrastrá un rectángulo sobre los puntos del movimiento (el modo ⬚ ya está activo) y después «USAR SELECCIÓN».
4. Repetí hasta completar las tiradas de calibración.

![](../img/e02-tirada-marcar.png)
*Primera tirada: en rojo, el tramo del movimiento. La parte plana del final (el carrito ya salió del alcance del sensor) queda afuera.*

| Botón | Qué hace |
|---|---|
| «USAR SELECCIÓN» | Acepta la tirada con los puntos marcados (hacen falta al menos 3). |
| «SUGERIR» | Vuelve a proponer un tramo automáticamente. |
| «DESCARTAR» | Tira esa tirada: no cuenta. |

Con estas primeras tiradas la página aprende **cuánto dura** y **qué forma tiene** el tramo útil.

> [!TIP]
> El tramo útil es solo la parte en que el objeto se mueve como querés estudiar. Dejá afuera la espera inicial, el rebote o el momento en que el sensor pierde al objeto. Una buena calibración mejora todo lo que sigue.

## Paso 2 · Automático

Terminada la calibración, la guía cambia a «Paso 2 · Automático». Ahora solo hay que repetir: «CAPTURAR», experimento, «DETENER». Cada tirada se compara con el patrón de las anteriores:

- Si se parece, **se acepta sola** y aparece un aviso: «Tirada N aceptada · desvío X %».
- Si se aparta demasiado, queda **sospechosa** y la página pregunta qué hacer, explicando el motivo.

![](../img/e04-tiradas-sumadas.png)
*Siete tiradas sumadas. La nube de puntos tiene muchos más datos que una tirada sola; la línea gruesa es el promedio.*

Motivos por los que una tirada queda sospechosa:

| Motivo que muestra la página | Qué suele haber pasado |
|---|---|
| «se aleja X % del patrón» | El lanzamiento fue distinto (un empujón, un roce). |
| «es más corta que el tramo útil» | Se detuvo la captura antes de tiempo. |
| «tiene muy pocos puntos» | El sensor casi no vio al objeto. |
| «no se detecta un inicio de movimiento» | El objeto no se movió, o ya estaba en movimiento al empezar. |

Para una tirada sospechosa hay tres opciones: «ACEPTAR» (vale igual), «DESCARTAR» o «MARCAR TRAMO A MANO».

## La franja de TIRADAS

![](../img/e05-tiradas-franja.png)
*La franja con sus opciones, el resultado en verde y una ficha por cada tirada.*

| Control | Para qué sirve |
|---|---|
| «Calibración: N tiradas» | Cuántas tiradas se marcan a mano (1 a 10; 3 por defecto). |
| «Nube de puntos» | Muestra u oculta los puntos de todas las tiradas. |
| «Promedio ± desvío» | Dibuja la curva promedio (trazo grueso) y dos líneas finas que marcan la dispersión. Solo cuando el eje X es el tiempo. |
| «Incluir puntos espurios» | Suma también los puntos que la página consideró anómalos. Normalmente va desmarcada. |
| «Alineación» | Cómo se hacen coincidir las tiradas entre sí (ver abajo). |
| «Posición en cm / m» | En qué unidad mide el sensor. Se usa para calcular el ángulo en el resultado. |
| «Descartar al final: N muestras» | Quita las últimas muestras de cada tirada (0 a 5). Útil cuando el ultrasonido pierde al objeto al alejarse. |
| «VER TODAS» | Abre una ventana con una mini gráfica de cada tirada. |
| «TERMINAR» | Cierra el modo. |

Arriba a la derecha del título, una línea resume: cuántas tiradas hay, cuántas aceptadas, cuántas sospechosas y cuántos puntos sumados.

### Las fichas de cada tirada

Debajo de las opciones hay una ficha por tirada: «#1 ✓» (aceptada), «#2 ⚠» (sospechosa), «#3 ✕» (descartada). Un clic en una ficha muestra **esa tirada sola**, con sus datos (puntos útiles, duración del tramo, desvío) y los botones para aceptarla, descartarla o marcarla de nuevo. «VER TODAS JUNTAS», u otro clic en la ficha, vuelve a la vista sumada.

![](../img/e06-tiradas-todas.png){w=13}
*«TODAS LAS TIRADAS»: en gris la tirada completa; resaltado, el tramo útil.*

### Las dos formas de alinear

- **«por modelo MRUV (tiempo + posición)»** (por defecto). Supone un movimiento con **aceleración constante**. La página busca en cada tirada el instante en que arranca el movimiento y ajusta todas juntas con la misma aceleración, dejando que cada una tenga su propia posición y velocidad iniciales. Después corre cada tirada en el tiempo y en la posición para que todas caigan sobre la misma parábola. Tolera lanzamientos desprolijos: no importa si el carrito salió un poco antes o un poco más adelante.
- **«solo tiempo»**. Solo desplaza cada tirada en el tiempo hasta que coincide lo mejor posible con las demás. La posición no se toca. Es la opción para movimientos que **no** son de aceleración constante (una oscilación, por ejemplo).

## El resultado

Con la alineación por modelo, la franja muestra en verde el resultado del ajuste conjunto, por ejemplo:

> **Ejemplo.** «MRUV con aceleración común a todas las tiradas: a = 41.56 ± 3.268 cm/s² (R² = 0.9999, 93 puntos). Si es un plano inclinado: θ ≈ 3.4° con una esfera que rueda (a = 5/7·g·sen θ) · θ ≈ 2.428° deslizando sin fricción (a = g·sen θ).»

Es decir: la aceleración con su incertidumbre, la calidad del ajuste (R²), la cantidad de puntos usados y, por si el experimento es un plano inclinado, el ángulo que correspondería a esa aceleración en dos casos típicos.

Dos avisos pueden acompañar al resultado:

- «El modelo de aceleración constante no describe bien estas tiradas: revisá los datos o probá "solo tiempo".» El movimiento no es un MRUV, o hay tiradas malas.
- «Precisión baja: quedan N puntos útiles por tirada en promedio…» Hay pocos puntos por tirada. La página sugiere que el objeto siga frente al sensor más tiempo (recorrido más largo, sensor apuntando a lo largo del movimiento, un reflector plano) y sumar más tiradas.

## Terminar y analizar

«TERMINAR» cierra el modo y avisa: «Tiradas terminadas: N aceptadas, M puntos. El análisis se hace como siempre sobre esta gráfica.». A partir de ahí:

- En la gráfica quedan los puntos de las tiradas aceptadas, ya alineados, con el tiempo contado desde el inicio del movimiento.
- Se puede hacer un ajuste de curva sobre todos ellos (capítulo 13).
- «EXPORTAR CSV» agrega una columna «tirada» que dice de cuál salió cada punto.
- Si volvés a tocar «TIRADAS», el modo **se retoma** donde quedó y podés seguir sumando.
- «LIMPIAR» borra también las tiradas.

## Sugerencias para que salga bien

- **Mismo montaje en todas las tiradas.** No muevas el sensor ni la rampa entre una y otra.
- **Soltá, no empujes.** El modo MRUV absorbe pequeñas diferencias, pero un empujón distinto en cada tirada agrega dispersión.
- **Sensor de ultrasonido:** apuntalo a lo largo del movimiento y poné una pantalla plana en el objeto (en «CARTÓN ENCASTRABLE» hay una «pantalla reflectora» para carritos).
- **Entre 8 y 15 tiradas** suele alcanzar para un buen resultado. Mirá cómo baja la incertidumbre (el «±») a medida que sumás.
- **Revisá las sospechosas** antes de terminar. Una tirada mala aceptada por apuro empeora el promedio.
