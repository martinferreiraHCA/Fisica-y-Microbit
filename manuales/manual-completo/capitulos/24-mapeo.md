# 24 · MAPEO

MAPEO sirve para medir una magnitud **punto por punto sobre una superficie** y ver el resultado como un mapa: con colores, con líneas que unen los puntos de igual valor y con flechas que indican hacia dónde cambia más rápido.

La práctica para la que está más preparado es el **mapeo del campo eléctrico en una cubeta con agua**: se miden potenciales con una punta de prueba y se obtienen las líneas equipotenciales y el campo. También sirve para mapear el campo magnético de un imán, la iluminación, la temperatura o el sonido.

Se abre con «EXTRAS ▾» → «MAPEO». Tiene su propia pantalla, oscura, y se cierra con «CERRAR».

![](../img/n01-mapeo-inicio.png)
*MAPEO recién abierto. A la izquierda, los cinco pasos; arriba, la franja que dice qué hacer ahora.*

## Cómo está organizado

El panel de la izquierda lleva de la mano en **cinco pasos**. La barra numerada 1–5 muestra en cuál estás y permite saltar a cualquiera. Arriba del mapa, una **franja guía** dice siempre qué toca hacer y ofrece el botón para hacerlo.

| Paso | Qué se hace |
|---|---|
| 1 · Práctica | Elegir qué se va a mapear y preparar la grilla. |
| 2 · Programa | Grabar en la micro:bit el programa de medición. |
| 3 · Conexión | Conectar la placa. |
| 4 · Medición | Medir punto por punto. |
| 5 · Resultado | Ver el mapa, calcular el campo y exportar. |

El botón «?» abre «Cómo se usa MAPEO», con el resumen de los pasos y los atajos.

![](../img/n02-mapeo-ayuda.png){w=9}
*La ayuda del módulo.*

## Paso 1 · Práctica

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
2. Elegí el **sensor**: «VOLTAJE (CUBETA)», «LUZ», «IMÁN», «SONIDO» o «TEMPERATURA».
3. Para voltaje, elegí el **pin** de la punta de prueba: P0, P1 (por defecto) o P2.
4. «ABRIR EN EL EDITOR ↗» abre el editor de MakeCode del sitio en otra pestaña, con el programa ya cargado. Grabalo con «Descargar».
5. Cerrá esa pestaña y tocá «LISTO».

El programa hace lo siguiente: al apretar **A**, mide (para voltaje, promedia 20 lecturas), envía el valor y muestra un tilde en la pantalla de la placa. Al apretar **B**, avisa que hay que deshacer la última medida.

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

> **Ejemplo.** En la figura, el corte va de x = 2 cm a x = 12 cm por el medio de la cubeta, entre las dos placas. La plantilla «Lineal» da a = 0,167 V/cm con R² = 0,9997: el campo entre las placas vale 0,167 V/cm, es decir, unos 17 V/m. Es prácticamente el valor que da «CALCULAR EL CAMPO» (17,1 V/m), que en lugar de una sola línea promedia todas las filas.

En las dos pestañas, los botones «PNG» y «SVG» descargan la gráfica que se está viendo. Mientras estén dibujadas, las dos gráficas también se pueden insertar en el informe desde el botón «IMAGEN» (capítulo 18).

## Medir a lo largo de una línea

No todas las prácticas necesitan un mapa. Para estudiar cómo cambia una magnitud **sobre una línea** —la tensión a lo largo de un trazo de grafito, la iluminación al alejarse de una lámpara, el campo sobre el eje de un imán— alcanza con una sola fila de puntos.

![](../img/n15-mapeo-linea-grilla.png)
*Una grilla de una sola fila: 21 puntos, uno por centímetro.*

1. En el paso 1, elegí la práctica. Para una magnitud propia, «Otra magnitud / carga a mano».
2. Abrí «Ajustar grilla y magnitud». En «Magnitud medida» elegí el tipo (o escribí el nombre y la unidad).
3. En «Dimensiones» escribí: «Ancho», el largo de la línea; «Alto», 1; «Paso X», la separación entre puntos; «Paso Y», un valor mayor que el alto (2, por ejemplo). Tocá «GENERAR GRILLA»: queda una sola fila.
4. Programá, conectá y medí como siempre (pasos 2 a 4): la punta recorre la fila de un extremo al otro.
5. «ANÁLISIS PROFESIONAL» abre directamente en «ANÁLISIS 1D», con los puntos medidos. No hay corte que definir: elegí la plantilla y tocá «AJUSTAR MODELO».

![](../img/n17-mapeo-linea-1d.png)
*Los 21 puntos de la línea con la recta ajustada y sus residuos.*

Con una sola fila la pantalla del mapa muestra solo los puntos, sin isolíneas ni flechas, y la pestaña «CAMPO 2D» no se usa.

> **Ejemplo · Resistencia de un trazo de grafito.** Dibujá con un lápiz blando una franja gruesa de 20 cm sobre un papel. Conectá un extremo a GND y el otro a 3V, y recorré el trazo con la punta de prueba, tocando cada centímetro. La tensión crece en proporción a la distancia: en la figura, la plantilla «Lineal» da a = 0,128 V/cm con R² = 0,9999. Como por todo el trazo pasa la misma corriente, esa recta muestra que **la resistencia es proporcional al largo**. Si además medís la corriente I, la resistencia por centímetro es a / I.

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
| «Necesitás al menos 4 puntos medidos para análisis profesional» | Faltan mediciones. |
| «Plotly no se cargó» | El análisis profesional necesita internet la primera vez. |
