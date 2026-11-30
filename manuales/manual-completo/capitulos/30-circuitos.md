# 30 · CIRCUITOS

Este módulo sirve para **dibujar el circuito** de una práctica: cómo se conecta un sensor, un LED o un motor a la micro:bit. Tiene dos vistas del mismo circuito, un catálogo de unos 135 componentes con su ficha técnica y un revisor que **avisa de las conexiones que pueden dañar la placa** o que no van a funcionar.

Se abre con «EXTRAS ▾» → «CIRCUITOS», en una **pestaña nueva**. También se abre dentro del protocolo de práctico, con el botón «CIRCUITO» (capítulo 19).

> [!NOTE]
> El módulo **dibuja y revisa**; no simula el funcionamiento del circuito (no calcula corrientes ni enciende los LED).

## La pantalla

![](../img/t01-circuitos-esquematico.png)
*El editor en la vista «Esquemático», con el ejemplo de un LDR conectado a P1.*

| N.º | Elemento | Qué hace |
|---|---|---|
| 1 | Nombre | El nombre del circuito. |
| 2 | «1 · ESQUEMÁTICO» / «2 · PROTOBOARD» | Las dos vistas. |
| 3 | «GENERAR PROTOBOARD →» | Arma la otra vista a partir de la actual. Al lado, un indicador dice si las dos coinciden. |
| 4 | «NUEVO», «ABRIR», «GUARDAR» | Empezar de cero, abrir un archivo o guardarlo (`.circuito.json`). |
| 5 | «SVG» y «PNG» | Descargan el dibujo como imagen. |
| 6 | Buscador | Busca componentes por nombre, por uso o por código. |
| 7 | Categorías | El catálogo, en grupos que se despliegan. |
| 8 | «SELECCIONAR» | Para elegir y mover lo dibujado. |
| 9 | «CABLE» | Para dibujar cables. |
| 10 | «EJEMPLOS ▾» | Circuitos ya armados. |
| 11 | «AVISOS» | La cantidad de problemas detectados. Aparece cuando hay una micro:bit en el dibujo. |

A la derecha hay un panel que muestra la ficha del componente o los datos de lo que esté elegido. El circuito se guarda solo en el navegador: al volver a abrir el módulo, sigue ahí.

## Las dos vistas

- **Esquemático:** el circuito con símbolos, como en un libro. En blanco y negro; solo los cables tienen color.
- **Protoboard:** el circuito como se arma de verdad, con los componentes pinchados en la placa de pruebas y los cables de colores.

![](../img/t02-circuitos-protoboard.png)
*El mismo circuito en la vista «Protoboard», estilo «REALISTA».*

En la protoboard se elige el estilo: «REALISTA», con dibujos a color, o «LÍNEA», en blanco y negro, pensado para imprimir. También se elige el tamaño: 30 o 60 columnas.

![](../img/t03-circuitos-protoboard-linea.png)
*Estilo «LÍNEA».*

### Pasar de una vista a la otra

Cada vista tiene su propio dibujo. Para no hacerlo dos veces:

- «GENERAR PROTOBOARD →» (desde el esquemático) arma la protoboard con los mismos componentes y las mismas conexiones.
- «← GENERAR ESQUEMÁTICO» (desde la protoboard) hace lo contrario.

Si la otra vista ya tenía algo, pide confirmación antes de reemplazarlo. El indicador de al lado muestra «VISTAS IGUALES ✓» o «VISTAS DISTINTAS»; al tocarlo, explica qué difiere.

> [!TIP]
> Dibujá primero el esquemático, que es más rápido y más fácil de revisar, y dejá que la página genere la protoboard.

## El catálogo

Los componentes están en nueve categorías:

| Categoría | Ejemplos |
|---|---|
| Básicos | Resistencia, LED, capacitores, potenciómetro, tierra, texto. |
| Alimentación | Pines de la micro:bit (3V, GND, P0…), pilas, portapilas, batería de 9 V, fuentes, reguladores. |
| Pulsadores y controles | Pulsador, interruptor, fin de carrera, joystick, teclado. |
| Sensores | LDR, termistor, DS18B20, DHT11, ultrasonido HC-SR04, barrera óptica, efecto Hall, celda de carga… |
| Luz, sonido y movimiento | LED RGB, láser, zumbador, motores, servo, relé, pantallas. |
| Diodos y transistores | Diodos, transistores, MOSFET. |
| Integrados | 555, amplificadores operacionales, drivers de motor, compuertas. |
| Placas | micro:bit, adaptador de nivel. |
| Instrumentos | Voltímetro, amperímetro, óhmetro, generador, osciloscopio. |

El **buscador** (tecla `/`) encuentra por nombre, por lo que mide o por código: «temperatura», «distancia», «555». Dos casillas filtran el catálogo: «Solo los que están en Tinkercad» y «Solo los que tienen bloques en MakeCode».

### La ficha de cada componente

Al pasar el mouse por un componente del catálogo, el panel derecho muestra su ficha.

![](../img/t04-circuitos-ficha.png)
*La ficha del sensor de ultrasonido HC-SR04.*

| Sección de la ficha | Contenido |
|---|---|
| Descripción | Qué es y qué mide. |
| «EN FÍSICA» | Para qué prácticas sirve. |
| «DATOS» | Alimentación, consumo, rango, resolución. |
| «PATAS» | Cada pata y su función. |
| «HOJA DE DATOS ↗» | El documento del fabricante. |
| «EN LA MICRO:BIT» | A qué pin conviene llevar cada pata y qué cuidados tener. |
| «EN MAKECODE + FISICABIT» | En los sensores con bloques propios: cómo los conecta el simulador y qué bloques los usan. |

Los sensores con bloques propios tienen además dos botones: «ARMAR ESTA CONEXIÓN», que carga el circuito ya hecho, y «PROGRAMARLO EN MAKECODE ↗», que abre el editor con un programa de ejemplo.

## Dibujar

| Para… | Hacé… |
|---|---|
| Poner un componente de dos patas (resistencia, LED) | Elegilo en el catálogo y **arrastrá de un punto a otro** (o clic y clic). |
| Poner un bloque, un integrado o un módulo | Elegilo y hacé **un clic** donde va. |
| Dibujar un cable | «CABLE» (tecla C) y arrastrar de un punto a otro. |
| Elegir algo | «SELECCIONAR» y clic. Con Mayús + clic, o arrastrando sobre el fondo, se eligen varios. |
| Mover | Arrastrar. Los cables conectados lo acompañan. |
| Girar | Tecla R. |
| Duplicar | Ctrl+D. |
| Borrar | Tecla Supr. |
| Acercar y alejar | Rueda del mouse. |
| Desplazar la vista | Arrastrar con el botón derecho, o con la barra espaciadora apretada. |
| Ver todo | «ENCUADRAR». |

Con un elemento elegido, el panel derecho permite cambiar su **rótulo** (R1, LED1…), su **valor** y, según el caso, el color del cable, del LED o del pulsador.

### El valor de una resistencia

Doble clic sobre una resistencia abre el **código de colores**.

![](../img/t08-circuitos-colores.png){w=9}
*«Resistencia · código de colores».*

Se puede escribir el valor (`220`, `4.7k`, `1M`) o elegir las bandas: las dos cosas quedan sincronizadas. Hay botones con los valores más comunes.

## La micro:bit en el circuito

Al elegir la placa, el panel muestra:

- **«Versión»:** micro:bit V1 o V2. Algunos avisos dependen de la versión.
- **«Conexión»:** «Simple (5 anillos)», con P0, P1, P2, 3V y GND, o «Con extensor (todos los pines)».
- **Los pines:** al tocar uno aparece su ficha, con para qué sirve, para qué no y qué tener en cuenta.

Algunas cosas que dicen esas fichas:

| Pines | Detalle |
|---|---|
| P0, P1, P2 | Los únicos anillos grandes; sirven para leer sensores analógicos. |
| 3V | Entrega una corriente limitada: no alcanza para motores ni servos. |
| P3, P4, P6, P7, P9, P10 | Comparten la pantalla de LED. |
| P5 y P11 | Comparten los botones A y B. |
| P19 y P20 | Reservados para la comunicación I2C. |
| Cada pin | Entrega solo unos pocos miliamperes. |

![](../img/t06-circuitos-ultrasonido.png)
*Una micro:bit con extensor y un sensor de ultrasonido. El panel de avisos indica que no hay problemas.*

No siempre hace falta dibujar la placa entera: en «Alimentación» están «3V de la micro:bit», «GND de la micro:bit» y «Pin de la micro:bit». Los pines sueltos con el mismo nombre se consideran **el mismo punto**, aunque no haya un cable entre ellos.

## Los avisos

Con una micro:bit en el dibujo, el módulo revisa las conexiones todo el tiempo. El botón «AVISOS» muestra cuántos problemas hay y abre la lista.

![](../img/t07-circuitos-avisos.png)
*Dos errores típicos: un LED conectado sin resistencia y un motor conectado directo a un pin.*

| Marca | Significado |
|---|---|
| ✕ | Error: puede dañar algo o directamente no funciona. |
| ▲ | Aviso: funciona, pero con un problema posible. |
| ● | Información útil. |

Al pasar el mouse por un aviso, se resaltan en el dibujo los elementos involucrados. Los más frecuentes:

| Aviso | Qué significa | Cómo se arregla |
|---|---|---|
| «LED en Pn: falta la resistencia» | El LED está directo entre un pin y GND: se daña el LED o el pin. | Poner una resistencia de 220 Ω o más en serie. |
| «… demasiada corriente para un pin» | Un motor, un relé o una lámpara conectados directo a un pin. | Usar un transistor, un MOSFET o un driver. |
| «… alimentado desde Pn» | El componente toma su alimentación de un pin de señal. | Alimentarlo desde 3V. |
| «… falta la masa común» | La señal llega a la placa, pero el GND del componente no está unido al de la micro:bit. | Unir los GND. |
| «… le falta tensión» | El componente necesita más de 3,3 V. | Fuente aparte, con los GND unidos. |
| «… señal de 5 V» | Un módulo de 5 V le manda señal a la placa. | Un divisor de tensión o un adaptador de nivel. |
| «… no se puede medir» | Un sensor analógico en un pin que no lee analógico. | Usar P0, P1 o P2. |
| «… comparte la pantalla» / «… comparte el botón» | El pin elegido tiene otra función. | Elegir otro pin o desactivar esa función en el programa. |
| «9 V directo a 3V» | Una fuente de más de 3,6 V conectada a la placa. | Usar un regulador. |
| «Mucho consumo desde 3V» | La suma de los consumos supera lo que entrega la placa. | Alimentar aparte lo que más consume. |

Si todo está bien: «✓ No se encontraron problemas de compatibilidad con la micro:bit.».

> [!IMPORTANT]
> Los avisos son una ayuda, no una garantía. Revisan reglas conocidas sobre las conexiones; no reemplazan la revisión del docente antes de alimentar el circuito.

## Ejemplos

«EJEMPLOS ▾» carga circuitos listos para estudiar o modificar:

- «LED con resistencia en P0»: la salida más simple.
- «LDR en divisor de tensión a P1»: medir luz como entrada analógica.
- «Ultrasonido HC-SR04P con extensor».
- «Servo con pilas aparte»: el servo se alimenta con pilas, comparte el negativo y la señal sale de P0.
- Un ejemplo por cada sensor con bloques en MakeCode + FisicaBit.

![](../img/t05-circuitos-servo.png)
*El ejemplo «Servo con pilas aparte».*

## Guardar y exportar

| Botón | Resultado |
|---|---|
| «PNG» | La vista actual como imagen, con fondo blanco, lista para pegar en un documento. |
| «SVG» | Lo mismo en formato vectorial, que no pierde calidad al agrandar. |
| «GUARDAR» | Un archivo `.circuito.json` para seguir editando después. |
| «ABRIR» | Carga un archivo guardado. |
| «NUEVO» | Empieza un circuito vacío (pide confirmación). |

Dentro del protocolo de práctico aparece además «Insertar en el protocolo».

## Atajos

| Tecla | Acción |
|---|---|
| / o Ctrl+K | Ir al buscador. |
| C | Cable. |
| R | Girar. |
| Supr | Borrar. |
| Ctrl+D | Duplicar. |
| Ctrl+A | Elegir todo. |
| Ctrl+Z / Ctrl+Y | Deshacer / rehacer. |
| Flechas | Mover lo elegido. |
| Esc | Cancelar, soltar lo elegido, limpiar la búsqueda. |
| Doble clic | Editar el valor, o terminar un cable. |
