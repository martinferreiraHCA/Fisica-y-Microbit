# PARTE V — Otras formas de medir y de mirar

Tres variantes de la pantalla principal: el modo LAB, que pone juntos el video, la gráfica y la tabla; el modo SENSORES, para registrar valores cuando uno decide; y la página en el celular.

# 20 · Modo LAB

El modo LAB es **otra forma de ver la misma captura**: en una sola pantalla están el video del experimento, la gráfica y la tabla, y una barra permite recorrer los datos como si fueran una película. Es ideal para **mostrar y discutir** un experimento con el proyector, y para relacionar cada punto de la gráfica con lo que pasaba en el montaje.

Se abre con «EXTRAS ▾» → «LAB» y se sale con «INICIO». Los datos son los mismos que en la pantalla principal: lo que se captura en un lado está en el otro.

## La pantalla

![](../img/k03-lab-numerado.png)
*El modo LAB con una captura grabada con cámara.*

| N.º | Elemento | Qué hace |
|---|---|---|
| 1 | «BT» | Conecta la micro:bit por Bluetooth sin salir del modo. Si ya está conectada, muestra «BT ✓». |
| 2 | «CAPTURAR» / «DETENER» | Inicia y detiene la captura. |
| 3 | «DIFERENCIA» | Calcula la diferencia entre dos puntos. |
| 4 | «RESET ZOOM» | Vuelve a la vista completa de la gráfica. |
| 5 | «✎ ANOTAR» | Abre el editor de anotaciones (capítulo 10). |
| 6 | Zona de video | La cámara en vivo o el video grabado. El botón «−» la oculta. |
| 7 | Selector de magnitud | Un botón por variable: elige cuál se grafica. |
| 8 | Barra de tiempo | Recorre la captura; los botones ◀ y ▶ pasan de a un punto. |
| 9 | Velocidad | «¼x», «½x», «1x», «2x», y ▶ para reproducir. |
| 10 | Panel «DATOS» | La tabla, con búsqueda y filtro. |

A la derecha de la barra superior, un recuadro muestra el estado: «CONECTADO», «BLUETOOTH CONECTADO», «CAPTURANDO (n)» o «DESCONECTADO».

## Capturar desde LAB

1. Conectá la placa: con «BT», o antes de entrar, desde la pantalla principal (USB o Bluetooth).
2. Si vas a filmar, prendé la «CÁMARA» en la pantalla principal antes de entrar (capítulo 8).
3. Tocá «CAPTURAR», hacé el experimento y tocá «DETENER».

![](../img/k01-lab-inicio.png)
*El modo LAB antes de capturar, con la cámara en vivo.*

Mientras se captura, la gráfica se va dibujando, la tabla se va completando y el cursor de la barra de tiempo acompaña al último punto. Abajo a la izquierda se leen su número, el tiempo y los valores de ese instante.

![](../img/k02-lab-capturando.png)
*El modo LAB durante la captura: la curva y la tabla se arman en vivo, junto a la imagen de la cámara.*

> [!WARNING]
> Si tocás «CAPTURAR» sin placa conectada, no pasa nada: el estado muestra «DESCONECTADO».

## Recorrer la captura

Con la captura detenida:

- **Clic en un punto** de la gráfica o en una **fila** de la tabla: la línea verde vertical salta a ese instante y el video muestra ese cuadro.
- **Barra de tiempo:** arrastrala para moverte de forma continua.
- **◀ y ▶:** un punto hacia atrás o hacia adelante.
- **▶ (reproducir):** recorre la captura sola, a la velocidad elegida. Con «¼x» se ve en cámara lenta.

Abajo a la izquierda se lee el punto actual: su número, el tiempo y el valor.

> **Ejemplo.** En una oscilación, llevá la barra a un máximo de la gráfica y mirá el video: ¿dónde está el objeto en ese instante? Después llevala a un cruce por cero. Es una forma directa de relacionar la gráfica con el movimiento.

## Diferencia entre dos puntos

1. Tocá «DIFERENCIA». Se abre un panel verde sobre la tabla.
2. Hacé clic en el punto **A** (en la tabla o en la gráfica) y después en el punto **B**.

![](../img/k04-lab-diferencia.png)
*«DIFERENCIA ENTRE PUNTOS»: A y B marcados en la gráfica y el resultado a la derecha.*

El panel muestra Δt, el cambio de cada variable y la **tasa de cambio** (Δy/Δt), que es la pendiente promedio de la curva entre A y B. «LIMPIAR» borra los dos puntos.

## La tabla

El panel «DATOS» permite buscar, filtrar por «Seleccionados», corregir un valor y borrar un punto con «×». Si los datos tienen fotos (porque vienen del modo SENSORES), aparece una columna «Foto» y la zona de video muestra la foto del punto elegido.

## Editar los rótulos

Los rótulos de los ejes se pueden cambiar con un clic, igual que en la pantalla principal.

## Cuándo usar LAB y cuándo la pantalla principal

| Usá LAB para… | Usá la pantalla principal para… |
|---|---|
| Mirar video, gráfica y tabla a la vez. | Ajustar curvas, calcular áreas y derivadas. |
| Recorrer la captura punto por punto. | Configurar varias gráficas y variables. |
| Mostrar el experimento a la clase. | Depurar datos y poner el tiempo cero. |
| Medir una diferencia rápida entre dos instantes. | Armar el informe. |

En el celular, «LAB» abre una versión propia de tres zonas (capítulo 22).
