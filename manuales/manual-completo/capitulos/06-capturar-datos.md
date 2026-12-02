# 6 · Capturar datos

Con la placa conectada, capturar es apretar dos botones: «CAPTURAR» para empezar y «DETENER» para terminar. Este capítulo explica qué pasa en cada momento y cómo resolver los avisos más comunes.

## Empezar: «CAPTURAR»

Al tocar «CAPTURAR»:

- el botón pasa a ser «DETENER» y el estado dice «CAPTURANDO»;
- el tiempo empieza en **cero** con el primer dato que llega;
- la curva se dibuja a medida que llegan los datos;
- si la cámara está prendida, empieza a grabar (capítulo 8).

![](../img/b07-capturando.png)
*Una captura en marcha.*

### El recuadro de frecuencia

Durante la captura, en la esquina superior derecha de la primera gráfica aparece un recuadro verde con tres datos: cuántos datos por segundo están llegando (Hz), cuántos puntos van y una palabra que resume la calidad del muestreo.

![](../img/b08-indicador-hz.png){w=5}
*El recuadro de frecuencia: 20 datos por segundo.*

| Palabra | Datos por segundo |
|---|---|
| «ALTA» | 20 o más |
| «BUENA» | entre 5 y 20 |
| «MEDIA» | entre 2 y 5 |
| «BAJA» | menos de 2 |
| «SIN DATOS» | no está llegando nada |

> [!TIP]
> Mirá este recuadro al empezar cada captura. Si la frecuencia es mucho menor que la que pusiste en el programa, el capítulo 4 explica por qué («para siempre» agrega una demora propia) y cómo evitarlo.

## Terminar: «DETENER»

Al tocar «DETENER» la captura se cierra, las gráficas y la tabla se redibujan con todos los puntos y el estado pasa a «PAUSADO». La placa sigue conectada: se puede volver a capturar sin reconectar.

![](../img/b09-detenido.png)
*Captura detenida. Los datos quedan listos para analizar.*

## Volver a capturar: ¿continuar o empezar de nuevo?

Si ya hay datos y tocás «CAPTURAR» otra vez, la página pregunta qué hacer:

![](../img/b10-continuar-o-nueva.png){w=9}
*El aviso al capturar con datos ya cargados.*

- «CONTINUAR»: los datos nuevos se agregan a la misma gráfica y el tiempo sigue desde el último dato. La pausa cuenta como tiempo real: en la gráfica queda un hueco.
- «NUEVA CAPTURA»: se borran los datos y el video anteriores y el tiempo vuelve a cero.

> [!WARNING]
> «NUEVA CAPTURA» borra lo anterior. Si esos datos sirven, guardalos o exportalos antes (capítulo 7), o hacé la captura nueva en otro espacio de trabajo (capítulo 16). Si te equivocaste, Ctrl+Z la deshace.

## Cuando no se dibuja nada: el aviso de formato

Si la placa envía una cantidad de números distinta de la que la página espera, los renglones se descartan y aparece un aviso naranja en la barra:

![](../img/b11-aviso-formato.png)
*El programa envía el tiempo y dos valores (3 columnas), pero la página espera una sola variable (2 columnas).*

El aviso dice cuántas columnas llegan, cuántas se esperaban y qué cambiar: «Activa "Micro:bit envía timestamp"», «Desactiva "Micro:bit envía timestamp"», «Elegí N variable(s)» o «Llegan demasiadas columnas: revisá el bloque de envío».

Cuando termina con «· Tocá para corregir», **alcanza con tocarlo**: la página cambia sola la casilla o el número de variables y la captura sigue.

> **Ejemplo.** El programa envía `tiempo,x,y` y la página está en «1 Variable». Aviso: «⚠ Datos llegan (3 cols) pero se esperan 2. Elegí 2 variable(s) · Tocá para corregir». Un toque y empiezan a llegar los datos. Para ver la segunda variable hay que marcarla en «CONFIGURACIÓN DE GRÁFICAS» (capítulo 12).

## Qué hace la página con los datos que llegan

Además de dibujarlos, la página revisa cada renglón para que un error de transmisión no arruine la gráfica:

- Descarta renglones incompletos, con letras o con símbolos extraños.
- Descarta valores que claramente perdieron un dígito o que resultaron de dos renglones pegados.
- Si la placa se reinicia en medio de la captura, el tiempo sigue avanzando: no vuelve atrás.

Estas protecciones están siempre activas. Aparte existe el **«Filtro de picos»**, que es opcional y está en la sección «VARIABLES»: compara cada valor con los ocho anteriores y descarta los que se apartan demasiado. Conviene prenderlo cuando la gráfica muestra saltos aislados que no corresponden al experimento, y dejarlo apagado cuando el fenómeno tiene cambios bruscos de verdad (un choque, un golpe), porque podría descartarlos.

## Cuántos datos se pueden capturar

No hay un tope fijo de puntos. Durante la captura, cada curva se dibuja resumida para que la pantalla no se trabe, pero **todos** los datos se guardan y aparecen completos al detener. La tabla muestra 200 filas por página.

Para capturas largas (una hora de temperatura, por ejemplo), bajá la frecuencia en el programa: un dato por segundo son 3600 puntos, que se manejan sin problema.

## Buenas prácticas

- **Probá antes de medir.** Hacé una captura corta para ver que llegan datos y que la escala tiene sentido.
- **Empezá a capturar antes del fenómeno** y detené después. Los puntos sobrantes se borran en un momento (capítulo 15) y el cero del tiempo se corre adonde haga falta.
- **Ponele nombre a las variables** antes de capturar (capítulo 11): la gráfica, la tabla y el informe quedan rotulados.
- **Una captura por pregunta.** Si vas a comparar dos situaciones (dos inclinaciones, dos masas), usá un espacio de trabajo para cada una (capítulo 16).
- **Guardá al terminar** (capítulo 17).

## Durante la captura no se puede…

- Deshacer ni rehacer (Ctrl+Z, Ctrl+Y).
- Cambiar de espacio de trabajo, crear uno o cerrarlo.
- Restaurar una versión anterior.

En todos los casos la página avisa que primero hay que detener la captura.
