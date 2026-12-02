# 2 · La pantalla principal

Al abrir [fisicabit.com](https://fisicabit.com) aparece una sola pantalla con tres zonas: arriba, la **barra de botones**; en el centro, la **gráfica**; a la derecha, el **panel lateral** con las herramientas de análisis. Todo el trabajo habitual se hace acá; el resto de las herramientas (informe, mapeo, video, piezas 3D…) se abren encima, a pantalla completa, y al cerrarlas se vuelve a este lugar.

![](../img/a01-pantalla-inicial.png)
*La página recién abierta: sin conexión y sin datos.*

## Las zonas de la pantalla

![](../img/a02-pantalla-numerada.png)
*La pantalla principal con datos cargados.*

| N.º | Zona | Para qué sirve |
|---|---|---|
| 1 | Dispositivo | Conectar la micro:bit, capturar, repetir tiradas y prender la cámara. |
| 2 | Herramientas | «EXTRAS ▾» (módulos adicionales), «INFORME ▾» y «Guardar / Retomar ▾». |
| 3 | Nombre del experimento | Clic para ponerle nombre. Se usa en el informe y en los archivos que se guardan. |
| 4 | Datos | Cargar datos sin micro:bit, exportar, limpiar, deshacer y rehacer. |
| 5 | Ayuda | Programas de ejemplo, MakeCode, tutorial e idioma. |
| 6 | Estado | Dice en qué situación está la conexión: «DESCONECTADO», «CAPTURANDO»… |
| 7 | Espacios de trabajo | Pestañas para tener varios juegos de datos en el mismo proyecto (capítulo 16). |
| 8 | Título de la gráfica y variables | El título se edita con un clic; las pastillas muestran qué variable es cada color. |
| 9 | Controles de la gráfica | Seleccionar puntos, zoom, anotar y guardar la imagen (capítulo 10). |
| 10 | Panel lateral | Seis secciones plegables para configurar y analizar (capítulos 11 a 15). |

## La barra superior, botón por botón

La barra está ordenada de izquierda a derecha en el orden en que se usa: primero el dispositivo, después las herramientas, después los datos y al final la ayuda. Si la ventana es angosta, la barra ocupa dos renglones.

![](../img/a03-barra-superior.png)
*La barra superior. A la derecha, el indicador de estado.*

| N.º | Botón | Qué hace | Capítulo |
|---|---|---|---|
| 1 | «CONECTAR» | Conecta la micro:bit por cable USB. | 5 |
| 2 | «BLUETOOTH» | Conecta la micro:bit sin cable. | 5 |
| 3 | «TIRADAS» | Repite el experimento varias veces y suma los resultados. | 9 |
| 4 | «CÁMARA» | Prende la cámara para grabar video sincronizado con los datos. | 8 |
| 5 | «EXTRAS ▾» | Abre el menú de módulos: MakeCode, piezas 3D, mapeo, video… | 23 a 30 |
| 6 | «INFORME ▾» | Informe del estudiante o protocolo de práctico del docente. | 18 y 19 |
| 7 | «Guardar / Retomar ▾» | Guardar en archivo, abrir un trabajo, versiones y Google Drive. | 17 |
| 8 | Nombre del experimento | Dice «Experimento sin nombre» hasta que le ponés uno. | 17 |
| 9 | «INGRESO DE DATOS ▾» | «IMPORTAR CSV» y «TABLA DE VALORES». | 7 |
| 10 | «EXPORTAR CSV» | Descarga los datos para abrirlos en una planilla. | 7 |
| 11 | «LIMPIAR» | Borra los datos, el video y las fotos (pide confirmación). | 7 |
| 12 | ↶ y ↷ | Deshacer y rehacer (Ctrl+Z, Ctrl+Y). | 16 |
| 13 | «EJEMPLOS» | Programas listos para grabar en la micro:bit. | 4 |
| 14 | «MAKECODE ↗» | Abre el editor oficial de MakeCode en otra pestaña. | 4 |
| 15 | «AYUDA» | Tutorial y guía de uso, y acceso a «SUGERENCIAS Y ERRORES». | 1 y 32 |
| 16 | «ES / EN / PT» | Cambia el idioma de la página. | 1 |
| 17 | Estado | Estado de la conexión y de la captura. | 5 y 6 |

Al conectar la placa, los botones «CONECTAR» y «BLUETOOTH» se reemplazan por «CAPTURAR»; al capturar, «CAPTURAR» se reemplaza por «DETENER». Así, el primer botón de la barra siempre es **lo próximo que hay que hacer**.

### Los menús desplegables

Cuatro botones de la barra terminan en ▾ y abren un menú. Se cierran con un clic fuera del menú.

![](../img/a04-menu-extras.png){w=4.2} ![](../img/a05-menu-informe.png){w=4.6} ![](../img/a07-menu-ingreso.png){w=4.4}
*Los menús «EXTRAS ▾», «INFORME ▾» e «INGRESO DE DATOS ▾».*

El menú «Guardar / Retomar ▾» es más largo y se explica en el capítulo 17.

### El indicador de estado

El recuadro de la derecha de la barra informa qué está pasando. Estos son los textos más frecuentes:

| Texto | Significado |
|---|---|
| «DESCONECTADO» | No hay ninguna micro:bit conectada. |
| «CONECTADO — Presiona CAPTURAR» | La placa está conectada por USB; todavía no se guardan datos. |
| «BLUETOOTH CONECTADO — Presiona CAPTURAR» | Lo mismo, por Bluetooth. |
| «CAPTURANDO» | Los datos que llegan se están guardando y dibujando. |
| «PAUSADO» | La captura se detuvo; los datos quedan en pantalla para analizarlos. |
| «RECONECTANDO…» | Se cortó el Bluetooth y la página intenta recuperarlo sola. |
| «⚠ Sin datos hace N s — ¿cable desconectado?» | Hace más de 15 segundos que no llega nada por USB. |

Al lado del estado pueden aparecer dos recuadros más:

- Uno **rojo**, con «PUNTO #n SELECCIONADO» o «N PUNTOS SELECCIONADOS», cuando hay puntos marcados en la gráfica.
- Uno **naranja**, que empieza con ⚠, cuando lo que envía la micro:bit no coincide con lo que la página espera. Se corrige con un toque (capítulo 6).

## La gráfica

Ocupa el centro de la pantalla. Arriba tiene su título, las pastillas de las variables y una fila de botones chicos; a la izquierda y abajo, los rótulos de los ejes. Se pueden mostrar hasta **tres gráficas** a la vez, una debajo de la otra. El capítulo 10 explica todo lo que se puede hacer sobre ella.

## El panel lateral

A la derecha hay seis secciones. Cada una se abre y se cierra con un clic en su título (el triángulo ▶ pasa a ▼). Conviene tener abierta una sola a la vez: el panel tiene su propia barra de desplazamiento.

| Sección | Qué contiene | Capítulo |
|---|---|---|
| «VARIABLES» | Cuántas variables llegan, sus nombres y colores, y las opciones de captura. | 11 |
| «CONFIGURACIÓN DE GRÁFICAS» | Cuántas gráficas, qué va en cada eje, unidades, formato de los números. | 12 |
| «AJUSTE DE CURVA» | Buscar la función que mejor describe los datos. | 13 |
| «ANÁLISIS DE DATOS» | Estadísticas, diferencia entre dos puntos, área y derivadas. | 14 |
| «DEPURACIÓN DE DATOS» | Borrar puntos y elegir dónde está t = 0. | 15 |
| «DATOS» | La tabla con todos los puntos. | 15 |

Cuando corresponde aparecen dos secciones más: «VIDEO» (con la cámara prendida, capítulo 8) y «CONJUNTOS DE COMPARACIÓN» (si se cargó un segundo archivo para comparar, capítulo 7).

## El pie de la página

Debajo de todo están los créditos, la licencia (Creative Commons BY-SA 4.0), el correo de contacto y el enlace «Abrir el formulario de reporte» para avisar de errores o proponer mejoras.

> [!TIP]
> Si la pantalla es chica, achicá el zoom del navegador (Ctrl y la tecla menos) hasta que la barra entre cómoda. La gráfica se adapta sola.

> [!NOTE]
> Al cerrar o recargar la pestaña, el navegador pregunta si de verdad querés salir. Es a propósito: evita perder una captura por un clic equivocado.
