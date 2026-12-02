# 24 · MAPEO

MAPEO sirve para medir una magnitud **punto por punto**. Tiene dos formas de trabajar:

- **En un plano (2D):** se mide sobre una superficie y el resultado es un **mapa**, con colores, con líneas que unen los puntos de igual valor y con flechas que indican hacia dónde cambia más rápido.
- **En una línea (1D):** se mide a lo largo de una recta y el resultado es una **gráfica en función de la posición**, con su ajuste.

En el plano, la práctica para la que está más preparado es el **mapeo del campo eléctrico en una cubeta con agua**: se miden potenciales con una punta de prueba y se obtienen las líneas equipotenciales y el campo. También sirve para mapear el campo magnético de un imán, la iluminación, la temperatura o el sonido. En línea trae tres prácticas: la **resistencia de un trazo de grafito**, la **iluminación al alejarse de una lámpara** (que se puede pasar a lux) y el **campo de un imán** según la distancia.

Se abre con «EXTRAS ▾» → «MAPEO». Tiene su propia pantalla, oscura, y se cierra con «CERRAR».

![](../img/n01-mapeo-inicio.png)
*MAPEO recién abierto. A la izquierda, los cinco pasos; arriba, la franja que dice qué hacer ahora.*

## Cómo está organizado

El panel de la izquierda lleva de la mano en **cinco pasos**. La barra numerada 1–5 muestra en cuál estás y permite saltar a cualquiera. Arriba del mapa, una **franja guía** dice siempre qué toca hacer y ofrece el botón para hacerlo.

| Paso | Qué se hace |
|---|---|
| 1 · Práctica | Elegir el tipo de mapeo y la práctica, y preparar la grilla o la línea. |
| 2 · Programa | Grabar en la micro:bit el programa de medición. |
| 3 · Conexión | Conectar la placa. |
| 4 · Medición | Medir punto por punto. |
| 5 · Resultado | Ver el mapa (o la gráfica), ajustar, calcular y exportar. |

El botón «?» abre «Cómo se usa MAPEO», con el resumen de los pasos y los atajos.

![](../img/n02-mapeo-ayuda.png){w=9}
*La ayuda del módulo.*

## Paso 1 · Práctica

Lo primero es el **tipo de mapeo**: «EN UN PLANO (2D)» o «EN UNA LÍNEA (1D)». Según cuál se elija, el paso muestra las prácticas y las medidas que corresponden. El mapeo en una línea tiene su propia sección más adelante; lo que sigue vale para el plano.

En «¿Qué vas a mapear?» se elige la práctica:

- «Campo eléctrico en cubeta con agua»
- «Campo magnético de un imán»
- «Iluminación»
- «Temperatura»
- «Sonido»
- «Otra magnitud / carga a mano»

Cada una define la magnitud, su unidad y el sensor que usará el programa.

### La cubeta y los electrodos

Para el campo eléctrico se indican las medidas de la zona a mapear, que tienen que coincidir con la cubeta real:

| Campo | Significado | Por defecto |
|---|---|---|
| «Largo (cm)» | Tamaño en la dirección x. | 14 |
| «Ancho (cm)» | Tamaño en la dirección y. | 10 |
| «Paso (cm)» | Distancia entre puntos de medición. | 2 |

Y la forma de los **«Electrodos»**: «Dos planos (chapas)», «Dos puntuales (tornillos)», «Un plano y un punto», «Coaxial (punto y anillo)», «Sin electrodos» o «A medida».

> [!TIP]
> El paso define cuántos puntos hay que medir. Con 14 × 10 cm y paso de 2 cm son 36 puntos (unos minutos). Con paso de 1 cm son 143: el mapa queda mucho más fino, pero lleva más tiempo. Para una primera prueba, dejá 2 cm.

Tres botones ayudan a preparar el montaje:

- **«MOVER Y DIBUJAR ELECTRODOS»:** permite arrastrar los electrodos sobre el dibujo, agregar otros («PLACA», «CÍRCULO», «ANILLO», «RECTÁNGULO» o «DIBUJAR A MANO») y decir a qué está conectado cada uno: al negativo (0 V, pin GND) o al positivo (3,3 V, pin 3V). «LISTO» cierra el editor.
- **«MONTAJE Y CONEXIONES»:** muestra el esquema de cables y los pasos del armado.
- **«CUBETA 3D PARA IMPRIMIR ↗»:** abre, en «PIEZAS 3D», una bandeja con la cuadrícula en el fondo y encastres para los electrodos (capítulo 27).

![](../img/n04-mapeo-electrodos.png)
*El editor de electrodos: dos placas, una a 0 V (azul) y otra a 3,3 V (roja).*

### El montaje de la cubeta

![](../img/n03-mapeo-montaje.png){w=10}
*«Montaje de la cubeta»: el esquema de conexiones y los pasos.*

1. **Cubeta.** La impresa en 3D, o una bandeja plana de plástico o vidrio con una hoja cuadriculada debajo.
2. **Electrodos.** Las chapas en los extremos (o los tornillos en sus lugares). Tienen que tocar el agua.
3. **Agua.** De la canilla, entre 5 y 8 mm de alto, pareja en toda la cubeta. **Sin sal:** con sal pasa demasiada corriente.
4. **Cables**, con cocodrilos: **GND** al electrodo de la izquierda, **3V** al de la derecha y **P1** a la punta de prueba (un clavo o un cable pelado en la punta).
5. **Punta.** Se apoya vertical, tocando el fondo, justo en el cruce de la cuadrícula que indica la pantalla.

> [!WARNING]
> Usá **solo los 3 V de la micro:bit**. No conectes fuentes externas a la cubeta mientras la punta esté en un pin de la placa, y no dejes que los cocodrilos de 3V y GND se toquen entre sí.

### Preparar la grilla

«PREPARAR LA GRILLA» arma los puntos a medir y pasa al paso siguiente. Un aviso indica cuántos son: «Grilla lista: 143 puntos para medir (22 quedan bajo los electrodos)». Los puntos tapados por un electrodo no se miden.

![](../img/n05-mapeo-grilla-lista.png)
*La grilla lista, con paso de 1 cm.*

> [!WARNING]
> Si ya había puntos medidos, preparar la grilla de nuevo los borra (la página pide confirmación).

## Paso 2 · Programa

La micro:bit necesita un programa que **mida y envíe un valor cada vez que se aprieta el botón A**. «CÓDIGO PARA LA MICRO:BIT» abre la ventana para conseguirlo.

![](../img/n06-mapeo-programa.png){w=10}
*«PROGRAMA PARA TU MICRO:BIT».*

1. Elegí el **transporte**: «USB · SERIAL» o «BLUETOOTH (BLE)».
2. Elegí el **sensor**: «VOLTAJE (CUBETA)», «RESISTENCIA (GRAFITO)», «LUZ», «IMÁN», «SONIDO» o «TEMPERATURA». Viene elegido el de la práctica.
3. Para voltaje y resistencia, elegí el **pin** de la punta de prueba: P0, P1 (por defecto) o P2.
4. «ABRIR EN EL EDITOR ↗» abre el editor de MakeCode del sitio en otra pestaña, con el programa ya cargado. Grabalo con «Descargar».
5. Cerrá esa pestaña y tocá «LISTO».

El programa hace lo siguiente: al apretar **A**, mide (para voltaje y resistencia, promedia 20 lecturas; para luz, 10), envía el valor y muestra un tilde en la pantalla de la placa. Al apretar **B**, avisa que hay que deshacer la última medida.

El programa de luz apaga la pantalla y espera medio segundo antes de medir, para dar tiempo a retirar la mano y no tapar los LED, que son los que hacen de sensor.

Si la placa ya tiene el programa, «YA LA TENGO PROGRAMADA» saltea este paso.

> [!NOTE]
> Algunos sensores tienen límites: el de sonido solo existe en la micro:bit V2; el de temperatura mide la del procesador, no la del ambiente; el magnético pide calibrar la primera vez, moviendo la placa en círculos.

## Paso 3 · Conexión

«CONECTAR USB» o «CONECTAR BLE». Usan la misma conexión que la pantalla principal (capítulo 5). Al conectar, el indicador pasa a «● Conectado», aparece el aviso «micro:bit conectada: ya podés medir» y **la captura arranca sola**.

![](../img/n07-mapeo-conexion.png)
*El paso 3, antes de conectar.*

> [!IMPORTANT]
> Por USB: después de grabar el programa, cerrá la pestaña del editor de MakeCode para que suelte la placa. Recién entonces tocá «CONECTAR USB».

## Paso 4 · Medición

La pantalla marca el **punto activo** con un anillo blanco y líneas punteadas hasta los ejes. La franja guía dice dónde poner la punta: «Punto 55 de 143 · Llevá la punta a x = 3 cm, y = 4 cm y presioná A».

![](../img/n08-mapeo-midiendo.png)
*Medición en marcha. Los puntos medidos se pintan según su valor; el anillo blanco marca el siguiente.*

Para cada punto:

1. Llevá la punta al lugar indicado.
2. Apretá el **botón A** de la micro:bit.
3. El valor se guarda, suena un pitido y el anillo **pasa solo al punto siguiente**.

El recorrido va por filas en zigzag, para que la punta nunca tenga que saltar de un lado al otro.

### Corregir

| Para… | Hacé… |
|---|---|
| Deshacer la última medida | Botón **B** de la placa, «DESHACER» en la franja o **Ctrl+Z**. |
| Volver a medir un punto | Clic sobre ese punto en la grilla y apretá A otra vez. |
| Saltear un punto | «SALTAR →», o la flecha → del teclado. |
| Escribir un valor a mano | Clic en el punto → «Valor manual» → «ASIGNAR (ENTER)». |
| Borrar el valor de un punto | «BORRAR», con el punto activo. |
| Empezar de nuevo, con la misma grilla | «RESET: BORRAR LOS PUNTOS» (pide confirmación). |

Las casillas «Pasar solo al punto siguiente» y «Sonido al registrar» vienen marcadas.

### Medir los electrodos

«MEDIR LOS ELECTRODOS» es un paso opcional y recomendable: pide poner la punta en el agua, pegada al electrodo negativo y después al positivo. Con esas dos lecturas la página sabe cuánta tensión hay **realmente** en el agua, y la usa para completar el mapa junto a los electrodos y para comparar en el paso 5.

> [!NOTE]
> Junto a las placas no se leen 0 V y 3,3 V exactos: una parte de la tensión cae en el contacto entre cada placa y el agua. Es normal. Si junto al positivo se lee **menos** que junto al negativo, los cables de 3V y GND están cruzados.

### Cuando termina

Al medir el último punto aparece «¡Mapa completo! Mirá el resultado en el paso 5», suenan tres tonos y el mapa pasa a mostrarse completo.

> [!TIP]
> Medí sin demorarte demasiado y sin mover los electrodos: con el tiempo se forman burbujas en las chapas y las lecturas cambian un poco.

## Paso 5 · Resultado

![](../img/n09-mapeo-completo.png)
*El mapa completo en el modo «Todo»: colores, isolíneas y flechas del campo.*

### Formas de ver el mapa

El desplegable «Modo» de «VISUALIZACIÓN» ofrece:

| Modo | Qué muestra |
|---|---|
| «Puntos» | Solo los puntos medidos, pintados según su valor. |
| «Mapa de calor» | Toda la superficie coloreada, interpolando entre puntos. |
| «Isolíneas (equipotenciales)» | Las líneas que unen puntos de igual valor. |
| «Gradiente (campo)» | Flechas que apuntan hacia donde el valor cambia más rápido. |
| «Isolíneas + Gradiente» | Las dos cosas. |
| «Todo» | Mapa de calor, isolíneas y gradiente. |

Se puede ajustar el «N° isolíneas» (12 por defecto) y el «Espaciado de flechas». A la derecha, una barra de colores indica qué valor corresponde a cada color.

![](../img/n10-mapeo-isolineas.png)
*«Isolíneas + Gradiente»: las equipotenciales (casi verticales) y el campo (flechas, perpendiculares a ellas).*

> **Ejemplo.** Entre dos placas paralelas las equipotenciales salen paralelas a las placas y a distancias iguales entre sí, y las flechas del campo son perpendiculares a ellas y todas del mismo largo: el campo es uniforme. Cerca de los bordes las líneas se curvan.

### Calcular el campo

«CALCULAR EL CAMPO (V EN FUNCIÓN DE X)» promedia el potencial de cada columna de puntos, lo grafica en función de la distancia y ajusta una recta. Como **E = −ΔV/Δx**, la pendiente de esa recta es el valor del campo.

![](../img/n12-mapeo-campo.png){w=10}
*«Campo a partir del potencial»: E con su incertidumbre, la recta ajustada y la comparación con la tensión medida.*

La ventana muestra el resultado («E = … ± … V/m»), hacia dónde apunta el campo, la ecuación de la recta con su R², y una tabla con el potencial medio de cada distancia. Se puede elegir entre qué distancias ajustar (por defecto deja afuera los extremos) y «EXPORTAR TABLA CSV».

### Posprocesamiento y datos

- **Estadísticas** del mapa: cantidad de puntos, mínimo, máximo, media y dispersión.
- «RELLENAR HUECOS» completa por interpolación los puntos que faltan; «SUAVIZAR 3×3» y «SUAVIZAR 5×5» atenúan el ruido; «RESTAR MÍNIMO» y «SUMAR» corren todos los valores.
- «EXPORTAR MATRIZ CSV» y «EXPORTAR LISTA CSV» descargan los datos; «IMPORTAR CSV» carga un mapa guardado.

> [!WARNING]
> Las operaciones de posprocesamiento **modifican los datos** del mapa. Antes de usarlas, guardá una sesión (ver más abajo) o exportá el CSV.

### Análisis profesional

«ANÁLISIS PROFESIONAL» abre una pantalla con gráficas de mayor calidad, pensadas para un informe. Tiene dos pestañas: «CAMPO 2D», con el mapa, y «ANÁLISIS 1D», para estudiar la magnitud a lo largo de una línea. «← VOLVER» regresa al mapa.

#### Campo 2D

![](../img/n13-mapeo-pro-2d.png)
*«CAMPO 2D» en visualización «Combinado»: mapa, isolíneas con sus valores y líneas de campo.*

En «Visualización» se elige cómo se dibuja el mapa:

| Visualización | Qué muestra |
|---|---|
| «Heatmap interpolado» | El mapa de colores, suavizado entre los puntos medidos. |
| «Isolíneas (con etiquetas)» | Las líneas de igual valor, cada una con su número. |
| «Streamlines del gradiente» | Las líneas de campo. |
| «Superficie 3D» | El valor como altura: una «loma» que se puede girar. |
| «Combinado (publicable)» | Mapa, isolíneas y líneas de campo juntos. Es la opción por defecto. |

«Densidad interp.» y «Densidad streamlines» ajustan el detalle del mapa y la cantidad de líneas de campo.

#### Análisis 1D

«ANÁLISIS 1D» toma los valores **sobre una línea** del mapa (un corte) y los compara con un modelo teórico.

![](../img/n14-mapeo-pro-1d.png)
*«ANÁLISIS 1D»: un corte entre las dos placas, con la recta ajustada (arriba) y los residuos (abajo).*

1. **«Definir corte».** En «Modo» se elige la línea: «Horizontal (y constante)», «Vertical (x constante)» o «Coordenadas explícitas», de un punto (x₁, y₁) a otro (x₂, y₂). «N° muestras» es la cantidad de puntos que se toman sobre ella (100 por defecto). La gráfica muestra el valor en función de la posición a lo largo del corte.
2. **«Modelo teórico».** En «Plantilla» hay funciones listas: «Lineal», «Placas paralelas», «Carga puntual», «Dipolo», «Cuadrado inverso», «Decaimiento exp.», «Gaussiana» y «Cilindro coaxial (cuba)». La «Expresión f(x)» se puede editar o escribir desde cero.
3. **«Parámetros».** Cada uno tiene su valor de partida y la casilla «ajustar». Sin la marca, ese parámetro queda fijo en el valor escrito. «+ AGREGAR PARÁMETRO» suma otro.
4. **«AJUSTAR MODELO»** busca los valores que mejor siguen los datos. «RECALCULAR SIN AJUSTAR» solo dibuja el modelo con los valores escritos, para probar a mano.

Abajo, «RESULTADOS DEL AJUSTE» informa si el ajuste convergió, la cantidad de puntos, χ², R² y cada parámetro con su incertidumbre. Los **residuos** (dato menos modelo) deberían quedar repartidos a los dos lados del cero; si dibujan una curva, el modelo no describe del todo los datos.

«CSV DEL CORTE» descarga los puntos del corte, con el modelo y los residuos si hay un ajuste.

> **Ejemplo.** En la figura, el corte va de x = 2 cm a x = 12 cm por el medio de la cubeta, entre las dos placas. La plantilla «Lineal» da a = 0,167 V/cm con R² = 0,9996: el campo entre las placas vale 0,167 V/cm, es decir, unos 17 V/m. Es prácticamente el valor que da «CALCULAR EL CAMPO» (17,1 V/m), que en lugar de una sola línea promedia todas las filas.

En las dos pestañas, los botones «PNG» y «SVG» descargan la gráfica que se está viendo. Mientras estén dibujadas, las dos gráficas también se pueden insertar en el informe desde el botón «IMAGEN» (capítulo 18).

## Mapeo en una línea (1D)

No todas las prácticas necesitan un mapa. Para estudiar cómo cambia una magnitud **a lo largo de una recta** alcanza con una fila de puntos, y el resultado se lee mejor en una gráfica que en un mapa de colores.

### Preparar la línea

1. En el paso 1, tocá «EN UNA LÍNEA (1D)».
2. En «¿Qué vas a medir?» elegí la práctica.
3. Escribí el «Largo (cm)» de la línea y el «Paso (cm)», la separación entre un punto y el siguiente.
4. Completá el dato propio de la práctica (la resistencia de referencia, o la distancia de la lámpara o del imán al primer punto).
5. Tocá «PREPARAR LA LÍNEA».

| Práctica | Qué queda en la gráfica | Ajuste que propone |
|---|---|---|
| «Resistencia de un trazo de grafito» | La resistencia entre el comienzo del trazo y la punta, en kΩ. | Recta: R = a·x + b |
| «Iluminación al alejarse de una lámpara» | El nivel de luz de la micro:bit, o la iluminación en lux si se calibra. | Inversa al cuadrado: E = k/d² + c |
| «Campo magnético al alejarse de un imán» | El campo magnético, en µT. | Inversa al cubo: B = k/d³ + c |
| «Otra magnitud / carga a mano» | Lo que envíe el programa, o valores escritos a mano. | Ninguno: se elige en el paso 5. |

«MONTAJE Y CONEXIONES» abre el esquema y los pasos de armado de la práctica elegida.

![](../img/n15-mapeo-tipo-linea.png)
*El paso 1 con «En una línea (1D)»: la práctica, el largo, el paso y la resistencia de referencia. A la derecha, la línea ya preparada.*

### La pantalla en línea

En lugar de la grilla, la pantalla muestra dos cosas:

- **Arriba, el montaje.** Un dibujo de lo que hay sobre la mesa, con su regla: el trazo de grafito con el cocodrilo de GND y la punta, o la lámpara (o el imán) con la micro:bit. Cada punto a medir es un círculo sobre la regla, y el que toca medir tiene un anillo blanco.
- **Abajo, la gráfica.** El valor en función de la posición. Cada medida aparece en el momento, justo debajo de su punto. Con dos o más medidas se dibuja la curva del ajuste, con un recuadro que muestra sus resultados.

![](../img/n17-mapeo-grafito-midiendo.png)
*Midiendo un trazo de grafito: el montaje con la punta en el punto que toca, y la gráfica que se va armando con su recta.*

Los pasos 2 a 4 son los mismos que en el plano: se graba el programa, se conecta la placa y se mide. La franja de arriba dice a qué posición llevar la punta o la placa; al apretar **A**, el valor se guarda y el anillo pasa al punto siguiente. Un clic sobre un punto de la regla, o a su altura en la gráfica, lo elige para volver a medirlo o para escribir su valor a mano.

### El resultado

![](../img/n18-mapeo-grafito-resultado.png)
*La línea completa: la resistencia en función de la posición, con su recta de ajuste y los resultados en el paso 5.*

En el paso 5:

- **«Modelo»** elige con qué función se comparan los datos: «Recta», «Inversa al cuadrado», «Inversa al cubo» o «Sin ajuste». Viene elegido el de la práctica.
- Debajo aparecen los **parámetros** con su incertidumbre, el R² y la cantidad de puntos.
- **«ANÁLISIS 1D (MÁS MODELOS)»** abre el análisis profesional en la pestaña «ANÁLISIS 1D», con el modelo de la práctica ya cargado. Ahí se ven los residuos y se pueden probar otras funciones.
- **«GUARDAR LA GRÁFICA (PNG)»** descarga la imagen del montaje con su gráfica, lista para un informe.
- **«EXPORTAR LISTA CSV»** descarga la tabla de posiciones y valores.

En los modelos inversos, **d** es la distancia a la fuente: la posición x más la «distancia al primer punto» que se escribió en el paso 1. El término **c** es lo que queda cuando la fuente está muy lejos: la luz de la habitación, o el campo magnético de la Tierra.

### Práctica: resistencia de un trazo de grafito

**Pregunta:** ¿cómo cambia la resistencia de un conductor con su largo?

La micro:bit no mide resistencia: mide tensión. Con una resistencia conocida en serie se arma un **divisor de tensión**, y la página calcula la resistencia a partir de la tensión leída.

![](../img/n16-mapeo-grafito-montaje.png){w=11}
*El montaje: GND al comienzo del trazo, la resistencia de referencia entre 3V y P1, y la punta también en P1.*

1. **Trazo.** Sobre una hoja, dibujá con un lápiz blando (6B o más) una franja de unos 20 cm de largo y medio centímetro de ancho, bien cargada y sin huecos. Marcá al costado una raya por cada centímetro.
2. **Cables.** GND va al comienzo del trazo: apoyá ahí una moneda o un clip que pise el grafito y enganchá el cocodrilo. La resistencia de referencia va entre 3V y P1. A P1 conectá también la punta de prueba.
3. **Resistencia de referencia.** Escribí su valor en el paso 1. Conviene que se parezca a la resistencia del trazo completo: con 100 kΩ suele andar.
4. **Programa.** En el paso 2 viene elegido «RESISTENCIA (GRAFITO)».
5. **Medición.** Apoyá la punta sobre el trazo en la marca que indica la pantalla y apretá **A**.

La resistencia sale de R = Rref · V / (3,3 − V), donde V es la tensión en la punta. La página guarda las dos cosas, la resistencia y la tensión: si después corregís el valor de la resistencia de referencia, rehace la cuenta sin volver a medir.

> **Ejemplo.** En la figura del resultado, la recta es R = 9,5·x + 1,9, con R² = 0,9998. La pendiente dice que **cada centímetro de trazo agrega 9,5 kΩ**: la resistencia crece en proporción al largo. El valor en x = 0 (1,9 kΩ) es la resistencia del contacto con el cocodrilo, que se suma a todas las medidas.

> [!TIP]
> Si todas las lecturas quedan cerca de 3,3 V, la resistencia de referencia es chica para ese trazo: usá una más grande. Si quedan cerca de 0 V, usá una más chica. Y si el trazo es muy fino o claro, repasalo: con resistencias demasiado altas las lecturas se vuelven inestables.

> [!WARNING]
> Apoyá la punta siempre con la misma presión y sin tocar el grafito con los dedos: el cuerpo también conduce y cambia la lectura.

### Práctica: iluminación y distancia, en lux

**Pregunta:** ¿cómo cambia la iluminación al alejarse de una lámpara?

1. **Lugar.** Una habitación a oscuras o con poca luz, y una lámpara chica y sin pantalla (la linterna de un celular sirve). Poné una regla o cinta en línea recta desde la lámpara.
2. **Distancias.** Elegí el primer punto a 10 cm o más de la lámpara y escribí esa distancia en «Distancia de la lámpara al primer punto (cm)».
3. **Medición.** Apoyá la micro:bit en cada marca, con los LED mirando a la lámpara y siempre a la misma altura. Apretá **A** y retirá la mano: mide medio segundo después.

Para una fuente chica se espera la **ley del inverso del cuadrado**: E = k/d² + c.

#### Pasar la lectura a lux

La micro:bit mide la luz con los LED de su pantalla y entrega un **nivel de 0 a 255 sin unidad**. No trae una conversión a lux, ni existe una oficial: hay que obtenerla comparando con un luxómetro (o con una app de luxómetro en el celular) puesto en el mismo lugar. La página usa la ecuación

**lux = a · L^b**

donde L es la lectura de la micro:bit y «^» indica una potencia (L elevado a b). Los valores de a y b se escriben en «PASAR LA LECTURA A LUX» (paso 1) o se obtienen con «CALIBRAR CON UN LUXÓMETRO»:

1. Poné la micro:bit y el luxómetro juntos, mirando hacia la luz.
2. Con la captura iniciada, apretá **A**: la lectura aparece sola en la ventana. Si no, escribila.
3. Escribí los lux que marca el luxómetro y tocá «AGREGAR».
4. Repetí con otra iluminación, más cerca y más lejos de la lámpara.
5. «USAR ESTA CALIBRACIÓN».

![](../img/n20-mapeo-lux-calibrar.png){w=11}
*La ventana de calibración con tres puntos y la ecuación que resulta.*

Con un solo punto la página usa una proporción directa (lux = a·L). Con dos o más ajusta también el exponente b, que corrige al sensor si no responde en proporción a la luz. Conviene calibrar con tres o cuatro puntos bien distintos, que cubran el rango en el que se va a medir.

Se puede medir primero y calibrar después: la página guarda la lectura original de cada punto y, al aplicar o cambiar la calibración, convierte todo de nuevo. «BORRAR LA CALIBRACIÓN» vuelve a mostrar el nivel sin unidad.

![](../img/n19-mapeo-luz-nivel.png){w=8.3} ![](../img/n21-mapeo-luz-lux.png){w=8.3}
*Los mismos datos (simulados) como nivel de luz, sin calibrar, y pasados a lux. En este ejemplo el sensor no responde en proporción a la luz, y recién calibrado sigue bien la ley del inverso del cuadrado.*

> **Ejemplo.** Con la calibración de la figura (lux = 2,50 · L^1,30), el ajuste da E = k/d² + c con k = 29 780 lux·cm², c = 4,1 lux y R² = 0,9999. El valor de c es la luz de fondo de la habitación. Con los mismos datos sin calibrar, el R² es 0,9916.

> [!WARNING]
> Los lux que se obtienen son una **estimación**. El sensor de luz de la micro:bit no está pensado para medir, cambia de una placa a otra y no ve los colores igual que el ojo. Sirve para comparar y para estudiar cómo cambia la iluminación con la distancia, no para certificar la iluminación de un lugar.

> [!NOTE]
> La misma conversión a lux está disponible en el mapeo en un plano, con la práctica «Iluminación».

### Práctica: campo de un imán

Se pone el imán en el extremo de una regla, con su eje a lo largo de ella, y se mide con la micro:bit a distintas distancias, siempre con la misma orientación. En «Distancia del imán al primer punto (cm)» va la distancia entre el imán y la primera marca.

Lejos del imán, el campo sobre su eje cae con el cubo de la distancia: B = k/d³ + c. El valor de c es el campo de fondo, el de la Tierra (entre 20 y 60 µT). La primera vez, la micro:bit pide inclinarla hasta llenar la pantalla: es la calibración de la brújula.

### Otra magnitud

«Otra magnitud / carga a mano» sirve para cualquier otra cosa que se mida sobre una recta: un sensor externo, o valores tomados con otro instrumento y escritos a mano en «Valor manual». El nombre y la unidad se escriben en «Ajustar grilla y magnitud», y el modelo se elige en el paso 5.

## Guardar el trabajo de MAPEO

- **Autoguardado.** El trabajo se guarda solo en el navegador. Si cerrás la página, al volver a abrir MAPEO ofrece «Restaurar» lo último.
- **«SESIONES GUARDADAS».** «GUARDAR COMO…» guarda el mapa con un nombre; después se puede «CARGAR», «RENOMBRAR» o «ELIMINAR».
- **«REINICIAR TODO»** borra los puntos, la cubeta y los electrodos configurados, desconecta la placa y vuelve al paso 1. Las sesiones guardadas con nombre no se borran.

«CERRAR» sale del módulo sin perder nada: al volver a entrar, todo sigue como estaba.

## Atajos

| Tecla o botón | Acción |
|---|---|
| ← y → | Punto anterior y siguiente. |
| Ctrl+Z | Deshacer la última medida. |
| Barra espaciadora | Registrar la lectura (cuando el programa envía sin parar). |
| Enter | Asignar el valor escrito a mano. |
| Esc | Cerrar la ventana abierta. |
| Botón A de la placa | Medir el punto activo. |
| Botón B de la placa | Deshacer la última medida. |

## Problemas frecuentes

| Lo que pasa | Causa y solución |
|---|---|
| Por USB no conecta | La pestaña del editor de MakeCode sigue abierta. Cerrarla. |
| Aprieto A y no se registra nada | La captura está en pausa («● INICIAR CAPTURA»), o no hay un punto activo. |
| Aviso «La micro:bit envía datos sin parar…» | La placa tiene otro programa, que envía continuamente. Se puede seguir con «REGISTRAR» o la barra espaciadora, o grabar el programa de MAPEO. |
| Todos los valores salen parecidos | La punta no toca el agua, o los electrodos no están conectados a 3V y GND. |
| El positivo da menos que el negativo | Los cables de 3V y GND están cruzados. |
| «Lectura al máximo (3,3 V): la punta no está tocando el trazo» | En la práctica del grafito, la punta quedó en el aire o sobre papel sin grafito. Apoyarla bien y volver a apretar A. |
| La resistencia da valores disparatados | La resistencia de referencia escrita no es la que está conectada, o está entre otros pines. Va entre 3V y el pin de la punta. Al corregir el valor, la página rehace la cuenta. |
| La iluminación no baja como se espera con la distancia | Sin calibrar, el nivel de la micro:bit no es proporcional a la iluminación. Calibrarlo con un luxómetro, y revisar que no haya reflejos ni otra luz. |
| «Necesitás al menos 4 puntos medidos para análisis profesional» | Faltan mediciones. |
| «Plotly no se cargó» | El análisis profesional necesita internet la primera vez. |
