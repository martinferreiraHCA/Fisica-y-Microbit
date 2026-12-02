# 29 · GUÍAS DE ARMADO

Una guía de armado es una **ficha que muestra cómo se monta el experimento**: el dispositivo terminado, la lista de piezas y un dibujo por cada paso, como las instrucciones de un mueble para armar. Este módulo permite hacerla sin saber dibujar: se eligen las piezas de un catálogo, se ubican en un espacio 3D y la página genera la ficha en hojas A4, en dibujo de línea.

Se abre con «EXTRAS ▾» → «GUÍAS DE ARMADO», en una **pestaña nueva**. También se abre dentro del protocolo de práctico, con el botón «MONTAJE» (capítulo 19).

## Tres formas de empezar

![](../img/s01-guias-inicio.png)
*La pantalla de inicio.*

| Opción | En qué consiste | Cuándo conviene |
|---|---|---|
| «1 · Contale a la IA qué querés armar» | Describís el montaje con tus palabras; el sitio arma un pedido para una IA y después importa su respuesta. | Para un montaje nuevo, rápido. |
| «2 · Empezar con una guía lista» | Elegís una guía ya hecha y la modificás. | Para las prácticas clásicas. |
| «3 · Armarla a mano» | Una ayuda te acompaña en cinco pasos. | Para tener control total. |

Abajo, «ABRIR UNA GUÍA GUARDADA» carga un archivo, y «SEGUIR CON LA GUÍA QUE TENÍA» retoma el trabajo anterior. Todo se guarda solo en el navegador.

### Las guías listas

![](../img/s02-guias-listas.png){w=11}
*«Guías listas».*

| Guía | Montaje |
|---|---|
| Ley de Hooke | Resorte colgado de un soporte, portapesas con pesas y regla. |
| Péndulo simple | Soporte con nuez y varilla, hilo, lenteja y barrera óptica. |
| Carrito en plano inclinado | Rampa, carrito y sensor de ultrasonido arriba. |
| Segunda ley de Newton | Carrito sobre riel, polea y masa colgante, con ultrasonido. |
| Caída libre con ultrasonido | Sensor arriba mirando hacia abajo y una pelota. |
| Máquina de Atwood | Polea colgada de un soporte y dos masas. |
| Enfriamiento de un líquido | Vaso, sonda de temperatura con pinza y micro:bit. |
| Péndulo con soporte de cartón | Usa un diseño del catálogo de cartón. |
| Calentamiento de agua | Soporte con aro, rejilla y pinza, mechero, vaso y sonda. |
| Densidad de un sólido | Balanza digital y probeta con agua. |

«USAR ESTA GUÍA» la carga, con sus piezas y sus pasos.

## La pantalla de trabajo

![](../img/s04-guias-numerado.png)
*El editor con la guía «Carrito en plano inclinado». Está elegida la pieza «Sensor de ultrasonido».*

| N.º | Elemento | Qué hace |
|---|---|---|
| 1 | Nombre | El nombre de la práctica. Es lo primero que aparece en la ficha. |
| 2 | «1 · EDITOR 3D» / «2 · FICHA» | Cambia entre armar el montaje y ver la ficha terminada. |
| 3 | «INICIO» | Vuelve a la pantalla de las tres opciones. |
| 4 | «ARMAR CON IA» | Abre el asistente. |
| 5 | «IMPRIMIR / PDF» | Imprime la ficha o la guarda como PDF. |
| 6 | «MÁS OPCIONES» | Muestra los controles avanzados. |
| 7 | «+ AGREGAR PIEZA» | Abre el catálogo. Debajo, la lista de piezas. |
| 8 | «+ PASO» | Agrega un paso. Encima, la lista de pasos. |
| 9 | «MOVER» / «ROTAR» | Elige qué hacen las flechas sobre la pieza. |
| 10 | «VISTA PREVIA DEL PASO» | Muestra cómo va a salir dibujado el paso actual. |
| 11 | «PASO ACTUAL» | El título y el texto del paso. Arriba, los datos de la pieza elegida. |

Debajo de la barra hay una **ayuda de cinco pasos** («1 · NOMBRE», «2 · PIEZAS», «3 · UBICAR», «4 · PASOS», «5 · FICHA») que explica qué hacer en cada momento y resalta el control que corresponde. Se recorre con «← ANTERIOR» y «SIGUIENTE →».

## Armar una guía

### 1 · Nombre

Escribí arriba el nombre de la práctica.

### 2 · Piezas

«+ AGREGAR PIEZA» abre el catálogo, ordenado por categorías.

![](../img/s06-guias-agregar-vidrio.png){w=11}
*«Agregar pieza»: un vaso de bohemia, con el volumen a elegir.*

| Categoría | Qué trae |
|---|---|
| Soportes y estructura | Soporte universal, varilla, nuez, pinza, aro, mesa, bloque, riel, plano inclinado. |
| Soportes ya armados | Combinaciones frecuentes: soporte con nuez y varilla, con nuez y pinza, con aro y rejilla; trípode con rejilla y mechero. |
| Mecánica | Resorte, masas, pesas, portapesas, poleas, carrito, esfera, lenteja de péndulo, hilo, regla, dinamómetro, imán. |
| Electrónica y sensores | micro:bit, portapilas, sensor de ultrasonido, barrera óptica, protoboard, servo, motor, láser, celular. |
| Vidrio y recipientes | Vaso de bohemia, probeta, matraces, tubo de ensayo, embudo, calorímetro, jeringa. En varios se elige el **volumen**. |
| Balanza y calor | Balanza, placa calefactora, trípode, rejilla, mechero, termómetro o sonda. |
| Ferretería | Tornillo, tuerca y arandela. |
| Encastre en cartón e Impresión 3D | Los diseños de los capítulos 27 y 28. |
| Tus archivos | Un archivo `.stl` o `.scad` propio. |

Cada elemento tiene sus medidas editables. «AGREGAR A LA GUÍA» lo suma al montaje. Los «soportes ya armados» entran con cada pieza por separado: después se pueden mover, quitar o repartir en pasos.

> [!NOTE]
> Los elementos de laboratorio son dibujos aproximados, con medidas habituales de catálogo. Sirven para mostrar el armado, no para fabricar la pieza.

### 3 · Ubicar

- **Clic** en una pieza (en el dibujo o en la lista): aparecen sus flechas.
- **Arrastrá las flechas** para llevarla a su lugar. Con «ROTAR», aparecen aros para girarla.
- En el panel derecho, «APOYAR EN EL PISO» la baja hasta la base y «DUPLICAR» crea una copia al lado.

| Para mover la vista | Hacé… |
|---|---|
| Girar | Arrastrar el fondo. |
| Acercar y alejar | Rueda del mouse. |
| Desplazar | Arrastrar con el botón derecho. |
| Ver todo | «ENCUADRAR». |

| Tecla (con el dibujo activo) | Acción |
|---|---|
| G / R | Mover / Rotar. |
| Supr | Borrar la pieza elegida. |
| Ctrl+D | Duplicar. |
| Esc | Soltar la pieza. |

### 4 · Pasos

Cada paso **agrega piezas** al conjunto. En la lista de piezas, la letra que tiene cada una (A, B, C…) dice en qué paso entra: se cambia con su desplegable. A la derecha, en «PASO ACTUAL», se escribe el título del paso y qué hay que hacer.

![](../img/s07-guias-previa-paso.png)
*«VISTA PREVIA DEL PASO»: así se va a dibujar el paso A en la ficha.*

Si un paso queda sin texto, la ficha lo escribe sola («Colocar: …»). En la ficha, las piezas nuevas de cada paso se dibujan entrando con una flecha.

### 5 · Ficha

La pestaña «2 · FICHA» muestra el documento terminado.

![](../img/s09-guias-ficha.png)
*La primera hoja de la ficha: el dispositivo armado, con letras que indican en qué paso se coloca cada parte.*

![](../img/s10-guias-ficha-pasos.png)
*La segunda hoja: la tira de piezas y un cuadro por cada paso.*

A la izquierda se completan los datos: nombre, tipo, versión, bajada, autor, fecha y descripción. La ficha se actualiza sola. «ZOOM −» y «ZOOM +» cambian el tamaño de la vista.

«IMPRIMIR / PDF» abre el cuadro de impresión del navegador, en A4; ahí se puede elegir «Guardar como PDF».

## Más opciones

«MÁS OPCIONES» suma controles para un trabajo más fino:

![](../img/s08-guias-mas-opciones.png)
*El editor con «MÁS OPCIONES» activado.*

- **«NUEVO», «ABRIR» y «GUARDAR»:** el archivo de una guía tiene extensión `.guia.json`.
- **Salto:** de a cuánto se mueve y se gira una pieza (1 mm · 15°, 5 mm · 45°, 10 mm · 90° o libre).
- **«POSICIÓN FINAL» / «ENTRADA»:** permite elegir desde dónde llega cada pieza en el dibujo del paso.
- **«HASTA EL PASO»:** muestra solo las piezas colocadas hasta el paso actual.
- **Posición y rotación con números**, y el **relleno** de cada pieza (blanco, gris o trama de puntos).
- **Estilo de la ficha:** cómo se resaltan las piezas nuevas, el grosor de la línea y si se incluye la lista de piezas.

## Armar con IA

![](../img/s11-guias-ia.png){w=11}
*«Armar la guía con IA», primera pestaña.*

1. **«1 · Contá qué querés»:** escribí con tus palabras qué lleva el montaje, cómo van unidas las piezas y en qué orden se arma. → «ARMAR EL PROMPT →».
2. **«2 · Copiá el prompt»:** «COPIAR EL PROMPT» y pegalo en la IA que uses. Es largo a propósito: incluye la lista de elementos disponibles y el formato de respuesta.
3. **«3 · Pegá la respuesta»:** pegá lo que respondió la IA y «CREAR LA GUÍA».

![](../img/s12-guias-ia-prompt.png){w=11}
*Segunda pestaña: el pedido listo para copiar.*

Nada se envía a ningún servicio desde la página. Si alguna pieza queda corrida, se acomoda después con el mouse. Si la respuesta tiene un error de formato, la página lo indica y sugiere pedirle a la IA que la revise.

## Dentro del protocolo de práctico

Cuando el módulo se abre desde el botón «MONTAJE» del protocolo, aparecen dos botones más: «Insertar dibujo» e «Insertar anexo de armado» (capítulo 19).

> [!TIP]
> Una buena guía de armado tiene pocos pasos (entre 3 y 8) y, en cada uno, una sola acción clara. Si un paso necesita tres oraciones para explicarse, conviene partirlo en dos.
