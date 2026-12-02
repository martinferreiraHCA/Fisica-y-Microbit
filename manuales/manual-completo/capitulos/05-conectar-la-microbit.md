# 5 · Conectar la micro:bit por USB o Bluetooth

Hay dos formas de conectar la placa. Las dos llevan al mismo lugar: el botón «CAPTURAR».

| | USB («CONECTAR») | Bluetooth («BLUETOOTH») |
|---|---|---|
| Dónde funciona | Chrome o Edge en computadora | Chrome o Edge en computadora o en Android |
| Ventajas | Simple y estable; la placa se alimenta por el cable. | La placa queda suelta: puede ir en un carrito, un péndulo o colgada de un resorte. |
| Cuidados | El cable limita el movimiento. | Hacen falta pilas, un programa con Bluetooth y estar a menos de unos 10 m. |
| Conviene para | Mesa de trabajo, sensores fijos, muchas muestras por segundo. | Objetos en movimiento y trabajo con celular. |

## Conexión por USB

1. Conectá la micro:bit con el cable. La placa tiene que tener un programa que envíe por USB (capítulo 4).
2. Tocá «CONECTAR». El navegador muestra una ventana con los dispositivos que reconoce como micro:bit.
3. Elegí la placa y tocá «Conectar».
4. El estado pasa a «CONECTADO — Presiona CAPTURAR». El botón «CAPTURAR» parpadea unos segundos para indicar el paso siguiente.

![](../img/b06-usb-conectado.png)
*Placa conectada por USB, lista para capturar.*

Desde ese momento la página lee lo que llega, pero **no guarda nada** hasta que toques «CAPTURAR». Eso evita que se acumulen datos viejos.

### Si la conexión USB falla

Si cerrás la ventana del navegador sin elegir nada, no pasa nada: no aparece ningún mensaje. Ante cualquier otro problema se abre el aviso «No se pudo conectar por USB», con los botones «Reintentar» y «Cerrar» y estas pistas:

- Cerrar MakeCode u otra pestaña o programa que esté usando la placa: solo uno puede tener el puerto abierto a la vez.
- Desenchufar y volver a enchufar la micro:bit; probar con otro cable (algunos son solo de carga).
- Si la micro:bit no aparece en la lista, en Windows puede hacer falta instalar el driver «mbed serial».

Durante la captura, si pasan más de 15 segundos sin datos el estado muestra «⚠ Sin datos hace N s — ¿cable desconectado?». Si el cable se suelta: «Se perdió la conexión serial. Verifica el cable USB.». En ese caso hay que volver a conectar; los datos ya capturados no se pierden.

> [!NOTE]
> La barra principal no tiene un botón para desconectar el USB. Para soltar la placa alcanza con desenchufarla o recargar la página (guardando antes, capítulo 17). Si vas a volver al editor de MakeCode del sitio, ese editor tiene el botón «Soltar USB» (capítulo 23).

## Conexión por Bluetooth

### Antes de conectar

- La placa tiene que tener un programa que **envíe por Bluetooth** y que acepte conexiones **sin emparejar** (capítulo 4). El programa de «EJEMPLOS» y los bloques «FisicaBit BT» ya vienen así.
- La micro:bit tiene que estar encendida (con pilas o con el cable solo como alimentación) y cerca.
- El Bluetooth de la computadora o del celular tiene que estar prendido.
- La placa **no** tiene que estar conectada a otro dispositivo.

### Los pasos

1. Tocá «BLUETOOTH».
2. Según el equipo, puede aparecer primero una ventana de guía (ver más abajo). Leela y tocá «CONECTAR».
3. En la ventana del navegador, elegí tu placa: aparece como «BBC micro:bit [xxxxx]», donde las cinco letras son propias de cada placa. Tocá «Vincular» o «Conectar».
4. Se abre una hoja que muestra el avance en cinco pasos.
5. Cuando los cinco pasos están en verde, tocá «CAPTURAR».

![](../img/b03-bt-conectando.png){w=7.6} ![](../img/b04-bt-conectado.png){w=7.6}
*La hoja de conexión Bluetooth: en marcha (izquierda) y terminada (derecha). Se cierra sola unos segundos después de conectar.*

| Paso de la hoja | Qué está pasando |
|---|---|
| 1 · Elegir la micro:bit | Esperando que elijas la placa en la ventana del navegador. |
| 2 · Conectar con la placa | Se establece el enlace. Mantené la micro:bit cerca. |
| 3 · Buscar el canal de datos | La página busca el servicio por el que la placa envía. |
| 4 · Activar la recepción | Le pide a la placa que empiece a enviar. |
| 5 · Listo | Conexión completa: «Tocá CAPTURAR para empezar a recibir datos». |

![](../img/b05-bt-barra.png)
*Con Bluetooth conectado, el estado dice «BLUETOOTH CONECTADO — Presiona CAPTURAR».*

### Las ventanas de guía

En **celulares y tablets** y en **Windows**, antes de abrir la ventana del navegador la página muestra una guía corta con lo que hay que tener listo. En Mac y Linux se va directo a elegir la placa.

![](../img/b01-bt-guia.png){w=7.8} ![](../img/b02-bt-windows.png){w=7.8}
*La guía «CONEXIÓN BLUETOOTH» (celulares) y la guía «BLUETOOTH EN WINDOWS».*

Lo esencial de esas guías:

- **Sin emparejamiento.** Si el programa se armó con la extensión fisicabit (categoría «FisicaBit BT»), ya está configurado. Si se usaron los bloques Bluetooth comunes de MakeCode, hay que activar «No Pairing Required» en ⚙ → «Project Settings».
- **En Android:** activar Bluetooth (y Ubicación en Android 11 o anterior), darle a Chrome el permiso «Dispositivos cercanos» y mantener la pantalla encendida durante la captura.
- **En Windows:** si la micro:bit figura en Configuración → «Bluetooth y dispositivos», quitarla de ahí («⋯» → «Quitar dispositivo») antes de conectar desde la página. En Windows esta guía vuelve a abrirse sola cuando un intento falla.

### Si se corta la conexión

Si la placa se aleja o se queda sin pilas, la página intenta **reconectar sola**: el estado muestra «RECONECTANDO…» y la hoja indica el número de intento. Hace varios intentos, cada vez con una espera un poco más larga. Si lo logra, avisa «Conexión recuperada. Si estabas capturando, los datos siguen llegando.».

- «Dejar de intentar» corta la reconexión.
- Si se agotan los intentos aparece «No se pudo recuperar la conexión.» y vuelven los botones «CONECTAR» y «BLUETOOTH».

### Mensajes de error de Bluetooth

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| «La micro:bit no respondió a tiempo.» | Pasó el tiempo de espera sin lograr el enlace. | Acercar la placa, reiniciarla con RESET y reintentar. |
| «La micro:bit se conectó pero no tiene el canal de datos (UART).» | El programa de la placa no prende el servicio de datos. | Volver a grabar un programa con Bluetooth (capítulo 4) y resetear la placa. |
| «No se pudo activar la recepción de datos.» | Falló el paso 4. | Reintentar; si se repite, olvidar el dispositivo (ver abajo). |
| «No se pudo abrir el selector Bluetooth.» | Bluetooth apagado o sin permisos. | Prender el Bluetooth. En Android, dar a Chrome el permiso «Dispositivos cercanos». |
| «Falló la conexión Bluetooth.» | Error general. | Olvidar o desvincular la placa en los ajustes de Bluetooth del equipo y resetearla. |

La hoja de error ofrece «Reintentar», «Ver ayuda» (abre la guía) y «Cerrar».

> [!TIP]
> Si una placa que antes conectaba deja de hacerlo, casi siempre se arregla **olvidando el dispositivo**: en Android o Mac, desde los ajustes de Bluetooth; en Chrome de computadora, escribiendo `chrome://bluetooth-internals` en la barra de direcciones → «Devices» → olvidar la micro:bit. Después, RESET en la placa y conectar de nuevo.

### La franja de conexión (celular y tablet)

En pantallas chicas o táctiles aparece una franja negra al pie con el estado de la conexión: «Sin conexión · tocá BLUETOOTH o CONECTAR», «Bluetooth conectado · nombre», o «CAPTURANDO» con los datos por segundo y la cantidad de puntos. El color del punto resume el estado: gris (sin conexión), azul (conectando), verde (conectado; parpadea al capturar), naranja (aviso) y rojo (error).

Al tocar la franja con Bluetooth conectado se abre una ficha con la placa, el estado, las reconexiones y los botones «Desconectar» y «Cerrar». El capítulo 22 muestra la página en el celular.

## ¿Y si no tengo micro:bit a mano?

Todo el análisis funciona igual con datos cargados desde un archivo o escritos en una tabla (capítulo 7). Para practicar, el repositorio del sitio incluye archivos de ejemplo.
