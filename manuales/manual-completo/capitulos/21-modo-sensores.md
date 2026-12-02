# 21 · Modo SENSORES en tiempo real

En una captura normal, la página guarda **todo** lo que envía la placa. En el modo SENSORES es al revés: la pantalla muestra los valores en vivo, en grande, y **vos decidís en qué momento registrar** cada uno. Cada registro es una fila de la tabla y, si querés, una foto.

Es el modo indicado para experimentos **punto por punto**:

- agregar una masa, esperar a que el sistema se estabilice y registrar;
- medir a distintas distancias de una lámpara o de un imán;
- tomar la temperatura cada vez que cambia algo en el montaje;
- cualquier práctica en la que importa **el estado**, no la evolución continua.

Se abre con «EXTRAS ▾» → «SENSORES» y se sale con «INICIO».

## La pantalla

![](../img/l02-sensores-numerado.png)
*El modo SENSORES con seis datos registrados.*

| N.º | Elemento | Qué hace |
|---|---|---|
| 1 | «CONECTAR» | Conecta la micro:bit. En computadora usa USB; en celular o tablet, Bluetooth. |
| 2 | «REGISTRAR DATO» | Guarda los valores de este instante en la tabla. |
| 3 | «Modo tiempo» | Agrega la columna de tiempo a los registros. |
| 4 | «Foto al registrar» | Saca una foto con la cámara en cada registro. |
| 5 | «Datos registrados» | La tabla, con el contador de registros. |
| 6 | Video en vivo | Lo que ve la cámara. |
| 7 | Tarjetas de sensores | El valor actual de cada variable, en grande. El nombre se puede editar. |
| 8 | Cronómetro | El tiempo desde el primer registro. |
| 9 | «REGISTRAR DATO» (grande) | El mismo botón 2, más cómodo. |
| 10 | Barra inferior | Qué graficar al terminar, y la exportación. |

Al entrar, la página prende la cámara (pide permiso la primera vez). Si no hay cámara, la zona de video indica «Sin cámara activa» y el modo funciona igual, sin fotos.

## Cómo se trabaja

1. Antes de entrar, configurá en «VARIABLES» cuántas variables envía la placa y sus nombres (capítulo 11). Aparece una tarjeta por variable.
2. Tocá «CONECTAR» y elegí la placa. El estado pasa a «CAPTURANDO» y las tarjetas empiezan a mostrar los valores. Debajo se lee la frecuencia con que llegan los datos.
3. Prepará el montaje para la primera medición.
4. Cuando el valor esté estable, tocá «REGISTRAR DATO». Se agrega una fila a la tabla y, si «Foto al registrar» está marcada, se saca una foto.
5. Cambiá lo que haya que cambiar (otra masa, otra distancia) y registrá de nuevo.
6. Al terminar, tocá «DETENER».

![](../img/l01-sensores-inicio.png)
*El modo SENSORES al entrar, antes de conectar.*

El cronómetro arranca con el **primer registro**: ese es t = 0. Si desmarcás «Modo tiempo», la tabla no guarda el tiempo y los registros quedan simplemente numerados.

> [!TIP]
> Esperá a que el número deje de cambiar antes de registrar. Si el valor oscila un poco, registrá tres veces en la misma condición y después promediá: es una buena forma de estimar la incertidumbre.

En la tabla, cada fila tiene una miniatura de la foto (un clic la abre en grande) y una «×» para borrarla.

## Terminar: detener, graficar y volver

![](../img/l03b-sensores-detenido.png)
*Después de «DETENER»: los registros quedan en la tabla.*

«DETENER» corta la lectura en vivo, desconecta la placa y apaga la cámara. Los datos registrados quedan en la tabla.

En la barra inferior se elige cómo armar la gráfica:

- **«Eje X»:** el tiempo o una de las variables.
- **«Eje Y»:** qué variables graficar.
- **«Gráficas»:** cuántas (1 a 3).

Después hay dos caminos:

| Botón | Qué hace |
|---|---|
| «GENERAR GRÁFICA Y VOLVER» | Pasa los registros a la pantalla principal, con sus fotos, y arma la gráfica. Desde ahí se analizan como cualquier captura. |
| «EXPORTAR .ZIP» | Descarga un archivo con `datos.csv` y la carpeta `fotos/`. |

![](../img/l04-sensores-grafica.png)
*De vuelta en la pantalla principal: los seis registros, graficados. En la barra aparece el botón «FOTOS».*

> [!NOTE]
> Si tocás «GENERAR GRÁFICA Y VOLVER» con la lectura todavía en marcha, la página la detiene primero, igual que «DETENER»: corta la lectura, desconecta la placa y apaga la cámara. A la pantalla principal pasan solo los datos registrados.

> [!WARNING]
> «GENERAR GRÁFICA Y VOLVER» **reemplaza** los datos que hubiera en la pantalla principal, sin preguntar. Si tenías una captura que querés conservar, usá antes otro espacio de trabajo (capítulo 16).

Si salís con «INICIO» y hay registros, la página pregunta: «Hay N datos registrados. ¿Transferir datos y fotos a la vista principal?».

## Ver las fotos: «ANÁLISIS FOTO A FOTO»

Cuando los datos tienen fotos, en la barra de la pantalla principal aparece el botón «FOTOS». Abre un visor a pantalla completa.

![](../img/l05-foto-a-foto.png)
*El visor «ANÁLISIS FOTO A FOTO»: la foto del punto 4 y sus valores.*

- ◀ y ▶, o la barra, pasan de una foto a otra. También las flechas del teclado.
- El recuadro muestra el número de punto, el tiempo y los valores registrados en ese momento.
- «CERRAR ✕» o Esc vuelve a la gráfica.

En la tabla de la pantalla principal, los puntos con foto tienen además un botón 📷.

> **Ejemplo · Ley de Hooke con sensor.** Un resorte cuelga frente a un sensor de ultrasonido que mide su posición. Se cuelga una masa, se espera a que deje de oscilar y se registra; se agrega otra masa y se repite. Cada foto documenta cuántas masas había. Las masas se anotan aparte; al terminar, las posiciones registradas y las masas se cargan juntas en una «TABLA DE VALORES» (capítulo 7) para graficar el estiramiento en función de la masa.

## SENSORES o captura normal

| | Captura normal | Modo SENSORES |
|---|---|---|
| Qué se guarda | Todo lo que llega | Solo cuando se toca «REGISTRAR DATO» |
| Cantidad de puntos | Cientos o miles | Los que elijas (5, 10, 20) |
| Sirve para | Ver cómo evoluciona algo en el tiempo | Comparar estados o condiciones |
| Fotos | Por intervalo o con cada dato | Una por registro, cuando vos decidís |
