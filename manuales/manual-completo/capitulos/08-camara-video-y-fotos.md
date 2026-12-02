# 8 · Cámara, video sincronizado y fotos

Con la cámara prendida, la página **graba el experimento junto con los datos**. Después, cada punto de la gráfica se puede ver en el video: qué estaba pasando en el montaje justo en ese instante. Sirve para entender una curva, para mostrar el experimento en clase y para analizar el movimiento cuadro a cuadro (capítulos 25 y 26).

## El orden correcto

1. Tocá «CÁMARA» y aceptá el permiso que pide el navegador.
2. Conectá la micro:bit (si no estaba conectada).
3. Tocá «CAPTURAR»: el video y los datos empiezan juntos.
4. Tocá «DETENER»: se cierran los dos.

> [!WARNING]
> Prendé la cámara **antes** de capturar. Si la prendés con la captura en marcha, los datos anteriores no tienen video asociado.

## La sección «VIDEO»

Al prender la cámara, el botón «CÁMARA» queda resaltado y aparece una sección nueva, «VIDEO», arriba del panel lateral.

![](../img/d01-camara-activa.png)
*Cámara prendida: la sección «VIDEO» muestra lo que ve la cámara.*

| Control | Para qué sirve |
|---|---|
| Lista de cámaras | Elegir cuál usar si hay más de una (la de la notebook, una webcam, la del celular). |
| «⟲» | Cambiar entre la cámara frontal y la trasera, o pasar a la siguiente. |
| «FPS de grabación» | Cuadros por segundo del video: 15, 24, 30 (por defecto) o 60. |
| «CAPTURA DE FOTOS» | Sacar fotos automáticamente durante la captura (ver más abajo). |
| «DETENER CÁMARA» | Apaga la cámara y oculta la sección. |
| «DESCARGAR VIDEO» | Aparece al terminar una captura grabada. Baja el video a la computadora. |

Si el navegador no puede usar la cámara, avisa «No se pudo acceder a la cámara». Las causas habituales: se negó el permiso, o la cámara está siendo usada por otro programa (una videollamada, por ejemplo).

## Durante la captura

Mientras se captura, la vista de la cámara muestra «● REC». La página no graba la imagen sola: le superpone un **recuadro con los datos** del momento (el tiempo, la frecuencia y el valor de cada variable). Ese recuadro queda dentro del video.

![](../img/d02-camara-grabando.png)
*Captura con video: «● REC» en la vista de la cámara.*

El recuadro se ajusta desde la sección «VARIABLES»:

- «Overlay: opacidad» (0 a 100 %; 85 % por defecto): qué tan transparente es.
- «Overlay: tamaño» (50 a 200 %; 100 % por defecto): el tamaño de la letra.

## Después de la captura: ver un punto en el video

En la sección «DATOS», cada fila tiene un botón «▶» en la columna 📹. Al tocarlo se abre la ventana «REPRODUCCIÓN DE VIDEO» con el video parado en el cuadro de ese punto.

![](../img/d04-tabla-video.png)
*La tabla de datos después de una captura con cámara: cada fila tiene su botón «▶».*

![](../img/d05-reproduccion.png){w=11}
*«REPRODUCCIÓN DE VIDEO»: el video en el instante del punto elegido, con el recuadro de datos que quedó grabado.*

Debajo del video se lee el tiempo del punto, sus valores y en qué segundo del video está. La ventana se cierra con «CERRAR», con la tecla Esc o con un clic fuera.

Dos mensajes posibles:

- «No hay video grabado»: la captura se hizo sin cámara.
- «Este punto fue capturado antes de iniciar la grabación»: ese dato es anterior al video.

> [!TIP]
> En el modo LAB (capítulo 20) esta misma idea está más a mano: la gráfica, el video y la tabla se ven juntos, y una barra permite recorrer la captura como si fuera una película.

## Descargar el video

«DESCARGAR VIDEO» baja un archivo llamado `microbit_video_` más la fecha y la hora. El formato es MP4 si el navegador lo permite y, si no, WebM. Los dos se abren en cualquier reproductor moderno.

El video queda en la memoria de la página mientras la pestaña esté abierta. «LIMPIAR» y «NUEVA CAPTURA» lo borran: si lo querés conservar, descargalo antes.

## Un dato por cada cuadro: «Sync video (30 FPS)»

La micro:bit puede enviar 50 o 100 datos por segundo, pero el video tiene 30 cuadros por segundo (o los que elijas en «FPS de grabación»). Muchos datos quedan «entre» dos cuadros.

La casilla «Sync video (30 FPS)», en la sección «VARIABLES», resuelve eso: al detener la captura, la página **conserva solo los datos que coinciden con un cuadro** del video y descarta los demás. El número del rótulo es el de «FPS de grabación»: con 15 FPS dice «Sync video (15 FPS)» y quedan unos 15 datos por segundo.

| | Con «Sync video» | Sin «Sync video» |
|---|---|---|
| Datos que quedan | Uno por cuadro (unos 30 por segundo, con 30 FPS) | Todos |
| Ventaja | Cada punto de la tabla corresponde exactamente a una imagen. | Máxima resolución en el tiempo. |
| Conviene para | Analizar el video cuadro a cuadro. | Fenómenos rápidos, ajustes de curva finos. |

> [!WARNING]
> El descarte se hace al tocar «DETENER» y no se puede revertir cambiando la casilla después. Decidilo antes de capturar.

## Fotos automáticas

Para experimentos lentos (una planta que crece, hielo que se derrite, una reacción) puede servir más una serie de fotos que un video. En «CAPTURA DE FOTOS» → «Modo de captura» hay tres opciones:

| Modo | Qué hace |
|---|---|
| «Desactivado» | No saca fotos (por defecto). |
| «Por intervalo de tiempo» | Saca una foto cada tantos segundos. El intervalo se elige entre 1 y 3600 s (5 s por defecto). |
| «Al registrar dato» | Saca una foto con cada dato que llega. Pensado para programas que envían pocos datos. |

![](../img/d06-seccion-video.png){w=6.2}
*La sección «VIDEO» con las fotos por intervalo activadas.*

Al sacar una foto la vista de la cámara hace un destello blanco. Después de la primera aparece el botón «VER GALERÍA DE FOTOS (N)», que abre una grilla con todas, cada una con su número, la hora y el punto de datos al que corresponde.

Con «Por intervalo de tiempo» aparece además la casilla **«Conservar datos intermedios»**:

- **Marcada** (por defecto): se guardan todos los datos que llegan, haya o no foto.
- **Desmarcada:** al tocar «DETENER» queda **un solo dato por cada foto**, el que estaba llegando cuando se sacó. Sirve para tener una tabla corta, con una fila por imagen.

> [!WARNING]
> Igual que con «Sync video», el descarte se hace al detener y no se puede revertir. Si la captura termina antes de la primera foto, no se descarta nada.

> [!NOTE]
> «Al registrar dato» con un programa que envía 20 datos por segundo llena la memoria en poco tiempo. Usalo solo con envíos lentos (uno por segundo o menos), o usá el modo SENSORES (capítulo 21), que saca una foto cada vez que **vos** decidís registrar un dato.

## Consejos para filmar

- **Cámara quieta.** Apoyala o usá un soporte. En «CARTÓN ENCASTRABLE» hay un soporte de celular para armar (capítulo 28).
- **Buena luz**, sin contraluz. Con poca luz la imagen sale movida.
- **Fondo liso** y que contraste con el objeto.
- Si después vas a medir sobre el video, poné en la escena algo de **longitud conocida** (una regla) en el mismo plano del movimiento.
- Si la computadora va lenta, bajá los «FPS de grabación» a 15 o 24.
