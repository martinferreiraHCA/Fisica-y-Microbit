# 27 · PIEZAS 3D

Muchas prácticas necesitan una pieza que no está en el laboratorio: una polea, una nuez, un soporte para el sensor. Este módulo es un **catálogo de piezas de laboratorio para imprimir en 3D**, con una particularidad: cada pieza es **ajustable**. Se cambian sus medidas con unos deslizadores, se ve el resultado en el momento y se descarga el archivo listo para la impresora.

Se abre con «EXTRAS ▾» → «PIEZAS 3D». Todo el cálculo se hace en el navegador, con el motor del programa libre OpenSCAD.

![](../img/q01-piezas3d.png)
*El módulo con la pieza «polea».*

| N.º | Elemento | Qué hace |
|---|---|---|
| 1 | «IMPRESIÓN 3D» / «ENCASTRE EN CARTÓN» | Cambia entre este módulo y el de cartón (capítulo 28). |
| 2 | «PIEZA» | Abre el catálogo. |
| 3 | «✦ ASISTENTE CON IA» | Ayuda a crear una pieza nueva a partir de una descripción. |
| 4 | «ABRIR ARCHIVO .SCAD / .STL» | Abre un archivo propio. |
| 5 | «📦 CONVERTIR A CARTÓN ENCASTRABLE…» | Transforma la pieza en láminas de cartón. |
| 6 | «COTAS» | Muestra las medidas sobre la pieza. |
| 7 | «CORTE» | Corta la pieza por la mitad para ver el interior. |
| 8 | «ENCUADRAR» | Centra la pieza en la vista. |
| 9 | «VER CÓDIGO ▸» | Muestra el código que genera la pieza. |
| 10 | «CONSOLA» | Muestra los mensajes del motor, útiles si hay un error. |

## Elegir una pieza

El botón «PIEZA» despliega el catálogo, con una miniatura de cada una. La primera vez las miniaturas tardan unos segundos en dibujarse; después quedan guardadas.

![](../img/q05-piezas3d-catalogo.png)
*El catálogo de piezas.*

Piezas disponibles:

| Pieza | Para qué sirve |
|---|---|
| Base trípode | Base hueca para un soporte universal; se rellena con arena. |
| Pie para varilla | Base pesada para sostener una varilla vertical. |
| Soporte de varilla | Abrazadera con base atornillable. |
| Varilla roscada | Tramos que se enroscan entre sí para armar varillas largas. |
| Nuez doble | Une dos varillas en ángulo recto. |
| Perilla de apriete | Convierte una tuerca o un tornillo en un tornillo de mano. |
| Llaves para tornillos | Juego de llaves para tornillos y tuercas hexagonales. |
| Polea | Polea con garganta para hilo. |
| Set de pesas | Pesas huecas que se rellenan; la masa queda grabada en la tapa. |
| Bandeja para mapeo de campo eléctrico | La cubeta del módulo MAPEO (capítulo 24). |
| Plantilla en blanco | Punto de partida para escribir una pieza propia. |

El catálogo se lee de internet al abrir el módulo. Sin conexión aparece un aviso y el botón «Reintentar leer la carpeta»; igual se puede abrir un archivo propio.

## Ajustar las medidas

Debajo, en «PARÁMETROS», cada medida de la pieza tiene un **deslizador** y una casilla con su valor. Están agrupadas por tema.

- Al mover un deslizador, la pieza **se vuelve a dibujar sola** en un instante. Mientras tanto, la versión anterior queda semitransparente.
- Al pasar el mouse por un parámetro, su medida aparece **dibujada en amarillo** sobre la pieza: así se ve qué cambia cada uno.
- Abajo a la derecha se leen las dimensiones totales de la pieza en milímetros.

> [!TIP]
> Antes de imprimir, medí con un calibre lo que la pieza tiene que sujetar (el diámetro de la varilla, el ancho del sensor) y poné ese valor. Las impresoras suelen dejar los agujeros un poco más chicos: sumá entre 0,2 y 0,4 mm de holgura.

Si se desmarca «Render automático al cambiar parámetros», la pieza no se redibuja hasta tocar «RENDERIZAR». Es útil en computadoras lentas.

## Mirar la pieza

| Para… | Hacé… |
|---|---|
| Girar | Arrastrar con el botón izquierdo, o con un dedo. |
| Desplazar | Arrastrar con el botón derecho, o Mayús + arrastrar. |
| Acercar y alejar | Rueda del mouse, o pellizcar con dos dedos. |
| Volver a centrar | «ENCUADRAR». |

![](../img/q02-piezas3d-cotas.png)
*«COTAS: SÍ»: todas las medidas a la vista, como en un plano.*

![](../img/q03-piezas3d-corte.png)
*«CORTE»: la pieza cortada por la mitad para ver su interior. Cada clic pasa al corte siguiente y después lo quita.*

## Descargar e imprimir

![](../img/q04-piezas3d-acciones.png)
*Las acciones, al final de la columna izquierda.*

| Botón | Qué hace |
|---|---|
| «RENDERIZAR» | Vuelve a dibujar la pieza. |
| «💾 GUARDAR PIEZA…» | Guarda la pieza, con sus medidas, en tu biblioteca del navegador (y en Drive, si iniciaste sesión). |
| «DESCARGAR STL» | Baja el archivo `.stl`, que es el que entiende el programa de la impresora 3D. |
| «DESCARGAR CÓDIGO .SCAD» | Baja el código de la pieza, para seguir editándola en OpenSCAD. |

El camino habitual: ajustar las medidas → «DESCARGAR STL» → abrir el archivo en el programa de laminado de la impresora → imprimir.

Las piezas guardadas aparecen arriba del catálogo, en «Mis piezas». Con «Iniciar sesión con Google» y «☁ Sincronizar con Drive» quedan disponibles en cualquier computadora.

## Crear una pieza nueva con ayuda de una IA

«✦ ASISTENTE CON IA» sirve para obtener una pieza que no está en el catálogo. Igual que en el protocolo (capítulo 19), la página **no usa una IA por su cuenta**: arma el pedido, y vos lo llevás a la IA que uses.

![](../img/q07-piezas3d-ia.png){w=10}
*El asistente «Generá tu propia pieza».*

1. **Elegí qué hacer:** «Crear una pieza nueva a partir de una descripción», «Modificar la pieza que está ahora en el editor» o «Corregir el último error de render».
2. **Describí la pieza:** el nombre, qué es y para qué se usa, las dimensiones aproximadas y los detalles (agujeros, encastres).
3. «GENERAR PROMPT» y después «COPIAR PROMPT».
4. Pegalo en la IA (hay enlaces a varias) y copiá su respuesta.
5. Pegá la respuesta en el último recuadro y tocá «CARGAR LA PIEZA EN EL EDITOR».

La pieza aparece dibujada, con sus deslizadores. Si tiene un error o hay que ajustarla, se vuelve a abrir el asistente y se elige «Modificar» o «Corregir»: no hace falta empezar de cero. Para conservarla, «GUARDAR PIEZA…».

> **Ejemplo.** «Soporte en L para sostener un sensor HC-SR04 mirando a lo largo de un riel, con dos agujeros para los "ojos" del sensor. 60 mm de ancho, 50 mm de alto, base de 40 mm.»

## Ver y editar el código

«VER CÓDIGO ▸» muestra el código OpenSCAD de la pieza. Quien sepa programar puede modificarlo: los cambios se dibujan solos.

![](../img/q06-piezas3d-codigo.png)
*El código de la polea junto a la pieza.*

Las variables del comienzo del código son las que aparecen como deslizadores. La pieza «plantilla en blanco» explica cómo escribirlas.

## Abrir un archivo propio

«ABRIR ARCHIVO .SCAD / .STL» prueba un archivo de la computadora sin subirlo a ningún lado. Un archivo `.stl` se puede ver y descargar, pero no tiene medidas para ajustar: es una forma fija.

## Convertir a cartón

«📦 CONVERTIR A CARTÓN ENCASTRABLE…» transforma cualquier pieza en un conjunto de **láminas planas** que se cruzan y se encastran, para construirla en cartón en lugar de imprimirla.

![](../img/q08-piezas3d-a-carton.png){w=9}
*Las opciones de la conversión a cartón.*

Se elige cuántas láminas en cada dirección, el grosor del cartón, la holgura de las ranuras, la escala y el eje vertical. «CREAR EL DISEÑO DE CARTÓN» pasa al módulo de cartón con el diseño listo (capítulo 28). Pocas láminas (3 a 5 por lado) dan piezas fáciles de cortar; más láminas copian mejor la forma.

## Mensajes frecuentes

| Mensaje | Qué hacer |
|---|---|
| «Renderizando… (la primera vez carga el motor OpenSCAD, ~14 MB)» | Esperar: solo pasa la primera vez. |
| «Error: … — revisá la consola.» | El código tiene un error. La consola se abre sola e indica la línea. |
| «El render tardó demasiado y fue cancelado.» | La pieza es muy compleja: bajar la resolución o simplificarla. |
| «No se pudo leer el catálogo de piezas (¿sin conexión?)…» | Revisar internet y «Reintentar». |
| «Renderizá primero la pieza para poder convertirla a cartón.» | Tocar «RENDERIZAR» antes de convertir. |

El módulo se cierra con «✕» o con Esc.
