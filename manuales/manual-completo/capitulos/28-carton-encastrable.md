# 28 · CARTÓN ENCASTRABLE

No todos los centros tienen una impresora 3D. Este módulo propone otra forma de fabricar material de laboratorio: **piezas planas de cartón que se unen por encastre**, sin pegamento. Las piezas se **imprimen en hojas A4 comunes**, las hojas se pegan sobre cartón, se recorta por las líneas y se arma.

Se abre con «EXTRAS ▾» → «CARTÓN ENCASTRABLE». Es el mismo panel del capítulo 27, en el modo «ENCASTRE EN CARTÓN», así que la forma de elegir una pieza, mover los deslizadores y mirar el modelo es la misma.

![](../img/r01-carton-armado.png)
*El «plano inclinado» de cartón, visto ya armado.*

## Los diseños

| Diseño | Para qué sirve |
|---|---|
| Peine de ajuste | **Para imprimir primero:** ranuras de distinto ancho para saber cuál encastra justo con tu cartón. |
| Plano inclinado | Rampa o pista de 10° a 80°, con lugar opcional para el sensor de ultrasonido y regla de distancia. |
| Carro para micro:bit | Carrito con ruedas de cartón y ejes de palito de brochette, con ranura para la placa. |
| Pantalla reflectora de ultrasonido | Panel plano para montar sobre un carrito y que el sensor lo «vea» bien. |
| Soporte de péndulo | Columna con brazo, escala de ángulos y regla para el largo del hilo. |
| Polea con horquilla | Polea de tres discos, para una máquina de Atwood o para cambiar la dirección de un hilo. |
| Soporte sensor ultrasónico | Sostiene el HC-SR04, con una regla impresa en la base. |
| Atril para micro:bit | Sostiene la placa inclinada. |
| Soporte de celular | Para filmar con el celular quieto. |
| Pie para varilla | Mantiene vertical una varilla. |
| Gradilla para tubos de ensayo | Con cantidad y diámetro ajustables. |
| Caja encastrable, caja rectangular y caja cúbica | Cajas para guardar material; la cúbica admite agujeros (cámara oscura, mirilla). |
| Regla y transportador | Para pegar sobre cartón y recortar. |
| Plantilla de cartón | Punto de partida para un diseño propio. |

## Tres parámetros que están en todos los diseños

| Parámetro | Qué es | Cómo elegirlo |
|---|---|---|
| «Grosor del cartón (mm)» | El espesor del cartón que vas a usar. | Medilo. El corrugado común tiene unos 3 mm; el doble, entre 5 y 7 mm. |
| «Ancho extra de las ranuras» (holgura) | Cuánto más ancha (o más angosta) se hace cada ranura. | Positivo: más flojo. Negativo: más apretado. Lo dice el peine de ajuste. |
| «material» | Cómo se van a fabricar las piezas. | «carton», «laser» o «impresion3d» (ver abajo). |

El **material** cambia cómo salen las pestañas:

- **«carton»** (por defecto): las pestañas salen más largas de lo necesario, para que atraviesen de sobra la otra pieza aunque el corte a mano no sea perfecto. Después de armar, el sobrante se recorta al ras.
- **«laser»**: medidas exactas, descontando el ancho del corte del láser.
- **«impresion3d»**: medidas exactas, para imprimir las piezas planas en 3D.

## Del diseño a las hojas

El botón «VER HOJAS A4» cambia la vista: en lugar del modelo armado, muestra **las hojas tal como van a salir de la impresora**. «VER ARMADO 3D» vuelve al modelo.

![](../img/r02-carton-hojas.png)
*La vista de hojas A4: las piezas repartidas, cada una con su número.*

Cada hoja lleva:

- un título con el nombre del diseño y el número de hoja;
- una leyenda: **negro = cortar, azul = tinta** (reglas, ángulos y nombres, que se imprimen pero no se cortan);
- una **barra de calibración de 100 mm**, con el texto «esta barra debe medir 100 mm».

Las piezas más grandes que una hoja se reparten en varias, con franjas marcadas «superponer con la hoja de la derecha» o «…de abajo» para pegarlas en su lugar.

## Imprimir, pegar, cortar y armar

1. **Imprimí primero el «peine de ajuste»** y probalo con tu cartón: el número de la ranura que encastra justo es la holgura que tenés que poner en los demás diseños.
2. Elegí el diseño y ajustá sus medidas.
3. «🖨 IMPRIMIR EN A4 / PDF». En el cuadro de impresión, elegí **escala 100 %** (sin «ajustar a la página»).
4. **Verificá con una regla** que la barra de calibración mida 100 mm. Si mide otra cosa, la impresora está cambiando la escala.
5. Pegá las hojas sobre el cartón.
6. Cortá por las líneas **negras** con un cúter y una regla metálica.
7. Encastrá las piezas. Si elegiste material «carton», recortá al ras lo que sobra de las pestañas.

> [!WARNING]
> El cúter corta. Con estudiantes, usá una base de corte, regla metálica y supervisión; con grupos chicos, es mejor que el docente lleve las piezas ya cortadas.

> [!TIP]
> Entre una ranura y el borde de la pieza tiene que quedar, como mínimo, dos veces el grosor del cartón. Si no, se rompe al encastrar.

## Las descargas

![](../img/r04-carton-acciones.png){w=14}
*Las acciones del modo cartón.*

| Botón | Qué se obtiene | Para qué |
|---|---|---|
| «🖨 IMPRIMIR EN A4 / PDF» | Las hojas, en el cuadro de impresión. | Imprimir o guardar como PDF. |
| «DESCARGAR SVG (HOJAS A4)» | Todas las hojas en un archivo de dibujo. | Editarlas en otro programa. |
| «DESCARGAR SVG PARA LÁSER (ZONA DE CORTE)…» | Las piezas acomodadas en el material disponible. | Cortadora láser. |
| «DESCARGAR ZIP (UN SVG POR PIEZA)» | Un archivo por cada pieza, con su nombre. | Cortar piezas sueltas. |
| «STL DE PIEZAS PLANAS (3D)» | Las piezas planas con su espesor. | Imprimirlas en 3D. |
| «DESCARGAR STL» | El modelo armado. | Verlo o imprimirlo entero. |
| «💾 GUARDAR PIEZA…» y «DESCARGAR CÓDIGO .SCAD» | El diseño con sus medidas. | Seguir trabajando después. |

La casilla «Numerar las piezas en las hojas» imprime un número en cada pieza, para identificarlas al armar.

### Para cortadora láser

«DESCARGAR SVG PARA LÁSER…» abre un cuadro donde se indica **qué material hay**: uno o varios pedazos, con su ancho, su alto y la cantidad. Hay tamaños preparados (A4, A3, 300 × 200, 600 × 400…).

![](../img/r03-carton-laser.png){w=9}
*«SVG para corte láser · zona de corte».*

La página acomoda las piezas enteras en esos pedazos, aprovechando el espacio, y muestra una vista previa con el porcentaje de aprovechamiento. Si alguna no entra, lo avisa. Se puede ajustar el margen al borde y la separación entre piezas, y permitir que las gire. En los archivos, el negro es para cortar y el azul para grabar.

## Diseñar algo propio

- **«✦ ASISTENTE CON IA»:** funciona como en las piezas 3D (capítulo 27), pero le pide a la IA un diseño en pocas piezas planas, unidas solo por encastre y que entren en una hoja A4.
- **«ABRIR ARCHIVO .SCAD / .SVG»:** abre un diseño propio. Un archivo SVG hecho con otro programa (por ejemplo, un generador de cajas) se convierte en un diseño de cartón: cada forma cerrada es una pieza, y la página lo reparte en hojas A4 con su barra de calibración.
- **Desde una pieza 3D:** «📦 CONVERTIR A CARTÓN ENCASTRABLE…» (capítulo 27).

## Ideas de uso en clase

> **Ejemplo · Movimiento en un plano inclinado.** Se arman el «plano inclinado» (con el lugar para el sensor), el «carro para micro:bit» y la «pantalla reflectora». El sensor de ultrasonido queda arriba de la rampa, mirando hacia abajo. Con el modo TIRADAS (capítulo 9) se repite la bajada diez veces y se obtiene la aceleración. El mismo plano, con otro ángulo, permite estudiar cómo cambia.

> **Ejemplo · Péndulo.** El «soporte de péndulo» trae la escala de ángulos y la regla del hilo impresas. Con el «soporte de celular» se filma la oscilación para analizarla en VIDEO + MOVIMIENTO (capítulo 25).
