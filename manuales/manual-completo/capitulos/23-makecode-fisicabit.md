# PARTE VI — Herramientas de EXTRAS

El menú «EXTRAS ▾» reúne módulos que complementan la captura: programar la placa, mapear un campo, analizar videos, fabricar piezas y dibujar montajes y circuitos. Cada uno se abre a pantalla completa (o en una pestaña aparte) y al cerrarlo se vuelve a la pantalla principal.

# 23 · MAKECODE + FISICABIT

Este módulo pone el **editor oficial de MakeCode** dentro del sitio. Es el mismo de makecode.microbit.org, con una diferencia: ya trae cargada la extensión **FisicaBit USB**, que agrega bloques para enviar datos a la página con el formato correcto. No hay que buscar ni instalar nada.

Se abre con «EXTRAS ▾» → «MAKECODE + FISICABIT». Necesita conexión a internet, y la primera vez puede demorar en cargar.

![](../img/m01-makecode.png)
*El editor de MakeCode dentro del sitio.*

## Lo que agrega fisicabit

En la lista de categorías del editor aparecen tres que no están en el MakeCode común:

| Categoría | Bloques para… |
|---|---|
| «FisicaBit USB» | Enviar a fisicabit.com el tiempo y uno, dos o tres valores; leer los sensores internos y los pines analógicos. |
| «Ultrasonido» | Medir distancia con sensores HC-SR04 y HY-SRF05, y enviarla directamente. |
| «DS18B20» | Leer una sonda de temperatura DS18B20. |

El bloque central es **«enviar a fisicabit.com tiempo y … cada … ms»**: va dentro de «para siempre» y se ocupa de todo (leer el reloj, armar el renglón, respetar la frecuencia). El capítulo 4 muestra los programas más usados.

## La tira de fisicabit

Arriba del editor flota una tira negra con los botones propios del sitio.

![](../img/m02-makecode-tira.png)
*La tira de fisicabit sobre el editor.*

| N.º | Botón | Qué hace |
|---|---|---|
| 1 | «GUARDAR EN DRIVE» | Sube la práctica a Google Drive (carpeta `fisicabit / prácticas de micro:bit`). Desde ahí, los cambios se suben solos. |
| 2 | «MIS PRÁCTICAS ▾» | Lista las prácticas guardadas y permite abrir una o crear otra. |
| 3 | «SENSORES ▾» | Muestra los sensores que tienen bloques propios, con su conexión. |
| 4 | «BLUETOOTH» | Prepara la práctica para enviar por Bluetooth. |
| 5 | «AYUDA» | Instrucciones resumidas del módulo. |
| 6 | «↗» | Abre makecode.microbit.org en otra pestaña. |
| 7 | «▲» | Esconde la tira (queda una pestañita «▼ FisicaBit» para volver a mostrarla). |
| 8 | «✕ Volver» | Cierra el editor y vuelve al sitio. |

La tira se puede **arrastrar** desde los puntitos de la izquierda, por si tapa algo; con doble clic en ellos vuelve a su lugar.

Cuando el sitio tiene la placa conectada por USB aparece un botón más, «SOLTAR USB»: desconecta la placa de la página para que MakeCode pueda grabarla.

## Armar, grabar y volver

1. **Armá el programa.** Dentro de «para siempre», poné el bloque «enviar a fisicabit.com tiempo y … cada 100 ms» y elegí qué medir.
2. **Grabalo** con el botón violeta «Descargar». Si la placa está vinculada con el navegador, se graba directo; si no, se descarga un archivo `.hex` que hay que arrastrar al disco **MICROBIT**.
3. **Cerrá el editor** con «✕ Volver». Aparece el aviso «MakeCode cerrado: la micro:bit quedó libre. En el sitio, usá USB → Conectar.».
4. En el sitio: «CONECTAR», revisá el número de variables y «CAPTURAR».

> [!IMPORTANT]
> El paso 3 no es opcional. Mientras el editor está abierto, MakeCode usa el cable USB y los datos no llegan a la página, o llegan cortados. Cerrar el editor es lo que libera la placa. La práctica queda guardada.

## Tus prácticas

El editor guarda solo cada práctica en el navegador (hasta 20, las más recientes). Al volver a entrar, abre la última.

«MIS PRÁCTICAS ▾» muestra la lista. Cada práctica indica si está «solo en este navegador» o también en Drive (☁ con la fecha), y cuál está abierta. Al final, «＋ Nueva práctica con la extensión» empieza una en blanco.

![](../img/m06-makecode-practicas.png)
*El menú «MIS PRÁCTICAS ▾».*

Para tenerlas en cualquier computadora, conectá tu cuenta de Google desde ese mismo menú y usá «GUARDAR EN DRIVE».

> [!NOTE]
> Las prácticas guardadas acá aparecen después en la herramienta «BLOQUES» del protocolo de práctico (capítulo 19), listas para insertar en la guía de la clase.

## Sensores con bloques propios

«SENSORES ▾» lista los sensores externos que la extensión conoce. Para cada uno muestra su dibujo, **cómo se conecta** y dos botones.

![](../img/m03-makecode-sensores.png)
*El menú «SENSORES ▾».*

| Sensor | Conexión que propone |
|---|---|
| HC-SR04 (ultrasonido) | VCC → 3V · TRIG → P8 · ECHO → P12 · GND → GND |
| HY-SRF05 (ultrasonido) | La misma que el HC-SR04. |
| DS18B20 (temperatura) | GND → GND · DAT → P0 · VCC → 3V |

- «Ver el circuito ↗» abre el editor de circuitos con ese sensor ya conectado (capítulo 30).
- «Programa de ejemplo ↗» abre, en otra pestaña, una práctica nueva que lee ese sensor y lo envía a la página. Al terminar de grabar, se cierra esa pestaña.

Los pines se pueden cambiar en los bloques; lo importante es que el programa y el cableado coincidan.

## Enviar por Bluetooth

MakeCode no permite usar **Radio** y **Bluetooth** en el mismo programa, y todo proyecto nuevo trae Radio. Por eso el paso a Bluetooth se hace con un botón.

![](../img/m04-makecode-bluetooth.png)
*El cuadro «ACTIVAR BLUETOOTH EN ESTA PRÁCTICA».*

Al tocar «BLUETOOTH» y después «ACTIVAR BLUETOOTH»:

1. Se quita Radio de la práctica (si usabas bloques de Radio, dejan de funcionar).
2. Aparece la categoría **«FisicaBit BT»**, con dos bloques: «iniciar Bluetooth para fisicabit.com», que va en «al iniciar», y «enviar a fisicabit.com por Bluetooth tiempo y … cada … ms», que va en «para siempre».
3. Los bloques de USB siguen disponibles.

Cuando la práctica ya usa Bluetooth, el botón se ve azul y dice «BLUETOOTH ✓». El mismo cuadro ofrece «Volver a Radio».

Después de grabar: cerrar con «✕ Volver» y, en el sitio, conectar con «BLUETOOTH» (capítulo 5). La conexión sin emparejamiento ya viene configurada.

## La ayuda del módulo

«AYUDA» resume el flujo en tres pasos (armar, grabar, capturar) y da la solución a un caso particular: si las categorías de fisicabit no aparecen, se agrega la extensión a mano desde «Extensiones», pegando la dirección que indica la ayuda.

![](../img/m05-makecode-ayuda.png)
*La ayuda «PROGRAMAR LA MICRO:BIT SIN SALIR DEL SITIO».*

## Problemas frecuentes

| Lo que pasa | Qué hacer |
|---|---|
| El editor queda cargando | Revisar la conexión. Si la red del centro bloquea el editor embebido, usar «↗» para abrir MakeCode en otra pestaña. |
| «Descargar» no graba la placa | Si el sitio tiene la placa conectada, tocar «SOLTAR USB» y reintentar. O arrastrar el `.hex` al disco MICROBIT. |
| Conecto en el sitio y no llegan datos | Falta cerrar el editor con «✕ Volver». |
| No se guardan las prácticas | El navegador tiene el almacenamiento lleno o bloqueado: usar «GUARDAR EN DRIVE». |
| El navegador bloqueó una pestaña nueva | Permitir las ventanas emergentes para el sitio. |

> [!NOTE]
> La tecla **Esc** cierra el menú o la ayuda que esté abierta; si no hay ninguno abierto, puede cerrar el editor. Para salir, usá siempre «✕ Volver»: es lo que guarda la práctica y deja la placa libre.
