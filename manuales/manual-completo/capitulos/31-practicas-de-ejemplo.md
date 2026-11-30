# PARTE VII — Referencia

Cinco prácticas resueltas de principio a fin, la guía de solución de problemas y los apéndices: atajos de teclado, archivos, glosario y créditos.

# 31 · Prácticas de ejemplo, paso a paso

Cinco prácticas que usan, combinadas, las herramientas de los capítulos anteriores. Cada una indica qué hace falta, cómo configurar la página y cómo llegar al resultado. Los números que aparecen son los de los **archivos de ejemplo** del manual (capítulo 7): con ellos se puede repetir cada análisis sin tener el montaje.

## Práctica 1 · Aceleración de un carrito en un plano inclinado

**Pregunta:** ¿con qué aceleración baja el carrito?

**Materiales:** micro:bit, sensor de ultrasonido HC-SR04, plano inclinado, carrito con una pantalla plana. (En «CARTÓN ENCASTRABLE» están el plano, el carrito y la pantalla, capítulo 28.)

**Programa:** «Distancia con ultrasonido HC-SR04» (capítulo 4), una variable.

**Montaje:** el sensor arriba del plano, mirando hacia abajo a lo largo de la pista. El carrito se suelta desde cerca del sensor.

**En la página:**

1. En «VARIABLES», poné el nombre «Posición (cm)».
2. «CONECTAR» y «CAPTURAR». Esperá un segundo, soltá el carrito y, cuando llegue abajo, «DETENER».
3. Seleccioná el punto donde empieza a moverse y, en «DEPURACIÓN DE DATOS», tocá «t = 0 EN EL PUNTO SELECCIONADO».
4. Con ⬚, seleccioná solo el tramo de bajada.
5. En «AJUSTE DE CURVA»: modelo «Cuadrático sin b», datos «Puntos Seleccionados Manualmente», «REALIZAR AJUSTE».

![](../img/g10-ajuste-automatico.png)
*La posición del carrito y su ajuste cuadrático.*

**Resultado.** Con el archivo de ejemplo se obtiene y = 31,02·x² + 7,97, con R² = 1. Como x = ½·a·t² + x₀:

- aceleración: a = 2 × 31,02 = **62,0 cm/s²** (0,62 m/s²);
- posición inicial: 8,0 cm.

**Para seguir:**

- En «ANÁLISIS DE DATOS» → «Mostrar gráficas de derivadas» se obtienen v(t) y a(t).
- En «Comparación teórico vs experimental», escribí la mitad de la aceleración esperada. Si el carrito deslizara sin rozamiento, a = g·sen θ.
- Repetí con otro ángulo en otro **espacio de trabajo** y compará.
- Si el sensor da pocos puntos por bajada, usá el modo **TIRADAS** (capítulo 9).

> [!TIP]
> La aceleración medida suele ser **menor** que g·sen θ: el rozamiento y la rotación de las ruedas se llevan parte. Esa diferencia no es un error de medición: es un resultado para discutir en la conclusión.

## Práctica 2 · Ley de Hooke con una tabla de valores

**Pregunta:** ¿cuál es la constante elástica del resorte?

**Materiales:** soporte, resorte, portapesas, pesas y una regla. No hace falta micro:bit.

**En la página:**

1. «INGRESO DE DATOS ▾» → «TABLA DE VALORES».
2. «Variables»: 2. «Eje X de la tabla»: «Otra magnitud». «GENERAR TABLA».
3. Encabezados: «Masa (g)» y «Estiramiento (cm)».
4. Cargá una fila por cada masa colgada y «CARGAR DATOS».
5. En la barra de la gráfica, dejá solo los puntos (sin la línea que los une).
6. En «AJUSTE DE CURVA»: modelo «Lineal» y «REALIZAR AJUSTE».

![](../img/y01-hooke-ajuste.png)
*Estiramiento en función de la masa, con su recta de ajuste.*

**Resultado.** Con los datos de ejemplo: y = 0,041·x − 0,064, con R² = 0,9997. La pendiente es el estiramiento por cada gramo: 0,041 cm/g.

Para llegar a la constante elástica hay que pasar a unidades del Sistema Internacional. El peso de la masa es F = m·g y la ley de Hooke dice F = k·x, entonces x = (g/k)·m: **la pendiente es g/k**.

- pendiente = 0,041 cm/g = 0,41 m/kg
- k = g / pendiente = 9,8 / 0,41 ≈ **24 N/m**

La ordenada al origen (−0,064 ± 0,060 cm) es compatible con cero, como corresponde: sin masa no hay estiramiento.

> [!TIP]
> Para leer k directamente de la pendiente, cargá en el eje X la **fuerza** en newtons (masa en kg × 9,8) y en el eje Y el estiramiento en metros. La pendiente es entonces 1/k.

## Práctica 3 · Carga y descarga de un capacitor

**Pregunta:** ¿cuál es la constante de tiempo del circuito?

**Materiales:** micro:bit, un capacitor electrolítico (por ejemplo, 220 µF), una resistencia (por ejemplo, 10 kΩ) y cables.

**Circuito:** la resistencia y el capacitor en serie. El pin P0 mide la tensión del capacitor. Para cargar, el extremo libre de la resistencia va a 3V; para descargar, se pasa a GND. (El capítulo 30 permite dibujarlo y revisarlo.)

> [!WARNING]
> Los capacitores electrolíticos tienen polaridad: la pata marcada con el signo «−» va a GND.

**Programa:** «Sensor analógico en P0» (capítulo 4). La lectura va de 0 a 1023, que corresponde a 0–3,3 V.

**En la página:**

1. Nombre de la variable: «Voltaje (V)» o «Lectura P0».
2. «CAPTURAR». Conectá la resistencia a 3V y esperá a que la curva se aplane. Pasala a GND y esperá otra vez. «DETENER».
3. En «AJUSTE DE CURVA», tocá «DETECTAR TRAMOS Y AJUSTAR».

![](../img/g16-tramos.png)
*La página separa la carga y la descarga y ajusta cada una.*

**Resultado.** Con el archivo de ejemplo:

- carga: y = 3,1 − 3,096·e^(−0,4534·x), es decir, k = 0,4534 s⁻¹ y τ = 1/k = **2,2 s**;
- descarga: y = −0,006 + 3,309·e^(−0,4429·(x − 11,8)), es decir, k = 0,4429 s⁻¹ y τ = **2,3 s**. El valor final (−0,006 ± 0,004 V) es compatible con cero: el capacitor se descarga del todo.

La teoría dice τ = R·C. Con R = 10 kΩ y C = 220 µF: τ = 10 000 × 0,000220 = 2,2 s.

> [!NOTE]
> Los capacitores electrolíticos tienen tolerancias grandes (20 % es habitual). Una diferencia de ese orden entre el τ medido y el calculado es esperable.

## Práctica 4 · Enfriamiento de un líquido

**Pregunta:** ¿cómo se enfría el agua caliente? ¿Hacia qué temperatura tiende?

**Materiales:** micro:bit, sonda de temperatura DS18B20, un vaso con agua caliente y un soporte para la sonda.

> [!WARNING]
> Agua caliente: usá un recipiente estable y no más de unos 60–70 °C. La micro:bit y los cables, lejos del agua; solo la sonda se sumerge.

**Programa:** lectura de la sonda cada 30 segundos (bloques «DS18B20», capítulo 23). No hacen falta más datos: el fenómeno es lento.

**En la página:**

1. Nombre: «Temperatura (°C)».
2. En «CONFIGURACIÓN DE GRÁFICAS», «Unidad tiempo»: «Minutos».
3. «CAPTURAR» y dejar correr 20 o 30 minutos. «DETENER».
4. En «AJUSTE DE CURVA»: modelo «Crecimiento con saturación» y «REALIZAR AJUSTE». A pesar del nombre, el modelo sirve para cualquier magnitud que tiende a un valor final, también bajando.

![](../img/y02-enfriamiento-ajuste.png)
*El enfriamiento del agua, en minutos, con su ajuste.*

**Resultado.** Con el archivo de ejemplo: y = 21,54 + 47,97·e^(−0,07716·x), con R² = 1. En la forma del modelo, y = A − B·e^(−k·x):

- **A = 21,5 °C** es el valor final, la temperatura a la que tiende el agua: la del ambiente.
- **B = −48 °C**: su valor absoluto es la diferencia inicial con el ambiente (el agua empezó en unos 69,5 °C). Es negativo porque la curva baja.
- **1/k = 13 minutos** es la constante de tiempo: cada 13 minutos, la diferencia con el ambiente se reduce a un 37 %.

> [!NOTE]
> El modo «Automático» elige este mismo modelo para estos datos. Con «Personalizada» y la ecuación `a*exp(-b*x) + c` se llega a los mismos números.

**Para seguir:** medí la temperatura ambiente con otro termómetro y comparala con c en «Comparación teórico vs experimental». Repetí con el vaso tapado, o con otro recipiente, en otro espacio de trabajo.

## Práctica 5 · Una oscilación amortiguada

**Pregunta:** ¿cuál es el período de la oscilación? ¿Qué tan rápido se amortigua?

**Materiales:** micro:bit con pilas, colgada de modo que pueda oscilar (de un resorte o como péndulo).

**Programa:** «1 sensor: aceleración» por Bluetooth, o con el botón «BLUETOOTH» del editor (capítulo 23). La placa va suelta: el cable estorbaría.

**En la página:**

1. «BLUETOOTH», elegir la placa y «CAPTURAR».
2. Apartá la placa de su posición de equilibrio, soltala y dejá que oscile unos 30 segundos. «DETENER».
3. Mirá la gráfica y estimá el período: cuánto dura una oscilación completa. En el ejemplo, unos 1,8 s.

**Camino simple: el período.** Seleccioná con ⬚ los primeros ciclos y ajustá con el modelo «Sinusoidal». El parámetro ω es la frecuencia angular, y el período es T = 2π/ω.

- Con los primeros 60 puntos del ejemplo: ω = 3,47 rad/s → T = 6,28 / 3,47 = **1,81 s**.

**Camino completo: período y amortiguamiento.** Con «Todos los Datos», modelo «Personalizada» y la ecuación:

```
A*exp(-b*x)*sin(w*x + phi) + C
```

No hace falta escribir valores iniciales: la página estima sola la frecuencia de la oscilación.

![](../img/y03-oscilacion-ajuste.png)
*La oscilación completa con su ajuste: una onda cuya amplitud decae exponencialmente.*

**Resultado.** Con el archivo de ejemplo: A = 920, b = 0,111 s⁻¹, w = 3,456 rad/s, con R² = 0,9997.

- período: T = 6,28 / 3,456 = **1,82 s**;
- amortiguamiento: 1/b = **9,0 s**. En ese tiempo la amplitud cae a un 37 % de la inicial.

> [!TIP]
> Comprobá siempre que el período que resulta coincida con el que se ve en la gráfica (aquí, unos 1,8 s). Si no coincide, escribí un valor inicial para w (6,28 / 1,8 ≈ 3,5) y repetí el ajuste.

**Para seguir:** filmá la oscilación con «CÁMARA» y recorrela en el modo LAB (capítulo 20); o medí el período con el modo delta (capítulo 14) entre dos máximos seguidos y comparalo con el del ajuste.

## Resumen: qué herramienta para qué práctica

| Práctica | Entrada de datos | Preparación | Análisis |
|---|---|---|---|
| Plano inclinado | Captura (ultrasonido) | Tiempo cero, selección del tramo | Cuadrático; derivadas |
| Ley de Hooke | Tabla de valores | Eje X = masa; solo puntos | Lineal |
| Capacitor | Captura (pin analógico) | — | Ajuste por tramos |
| Enfriamiento | Captura lenta (sonda) | Unidad de tiempo en minutos | Crecimiento con saturación |
| Oscilación | Captura por Bluetooth | Estimar el período | Sinusoidal o personalizada |
