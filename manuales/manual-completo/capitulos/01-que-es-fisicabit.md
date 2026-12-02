# PARTE I — Primeros pasos

# 1 · Qué es fisicabit y qué se puede hacer

fisicabit es un laboratorio de Física que funciona dentro del navegador. No se instala nada: se abre [fisicabit.com](https://fisicabit.com), se conecta una micro:bit y los datos que miden sus sensores aparecen en una gráfica mientras ocurre el experimento. Después, en la misma página, se analizan esos datos y se arma el informe.

## El recorrido habitual

Casi todos los trabajos siguen estos cinco pasos, y la pantalla está ordenada de izquierda a derecha en ese mismo orden:

1. **Programar** la micro:bit para que envíe lo que mide (capítulo 4).
2. **Conectar** la placa por USB o por Bluetooth (capítulo 5).
3. **Capturar** los datos y verlos en la gráfica en tiempo real (capítulo 6).
4. **Analizar**: limpiar puntos, ajustar una curva, calcular diferencias, áreas o derivadas (capítulos 10 a 15).
5. **Documentar y guardar**: informe en PDF o Word, archivo del proyecto o Google Drive (capítulos 17 a 19).

## Qué se puede hacer

| Quiero… | Se hace con… | Capítulo |
|---|---|---|
| Ver en una gráfica lo que mide un sensor | «CONECTAR» o «BLUETOOTH» y «CAPTURAR» | 5 y 6 |
| Trabajar con datos que ya tengo (planilla, otro sensor) | «INGRESO DE DATOS ▾» | 7 |
| Filmar el experimento junto con los datos | «CÁMARA» | 8 |
| Repetir un experimento corto muchas veces y sumar los resultados | «TIRADAS» | 9 |
| Encontrar la ecuación que describe los datos | Panel lateral → «AJUSTE DE CURVA» | 13 |
| Calcular pendientes, áreas, velocidad y aceleración | Panel lateral → «ANÁLISIS DE DATOS» | 14 |
| Escribir el informe de laboratorio | «INFORME ▾» → «INFORME» | 18 |
| Preparar la guía del práctico para la clase | «INFORME ▾» → «PROTOCOLO DE PRÁCTICO» | 19 |
| Programar la micro:bit sin salir del sitio | «EXTRAS ▾» → «MAKECODE + FISICABIT» | 23 |
| Medir punto por punto, sobre un plano o a lo largo de una línea | «EXTRAS ▾» → «MAPEO» | 24 |
| Estudiar un movimiento a partir de un video | «EXTRAS ▾» → «VIDEO + MOVIMIENTO» o «TRACKER» | 25 y 26 |
| Fabricar soportes, poleas o rampas | «EXTRAS ▾» → «PIEZAS 3D» o «CARTÓN ENCASTRABLE» | 27 y 28 |
| Dibujar el montaje o el circuito | «EXTRAS ▾» → «GUÍAS DE ARMADO» o «CIRCUITOS» | 29 y 30 |

## Qué hace falta

- **Un navegador Chrome o Edge** actualizado. Son los que permiten que una página web hable con la micro:bit.
- **Una micro:bit** (V1 o V2) y un cable USB **de datos**. Algunos cables solo cargan: con esos la placa no aparece.
- **Conexión a internet** al abrir la página. Las gráficas, el PDF del informe, MakeCode y los catálogos de piezas se descargan de internet.

Según el equipo, se puede hacer más o menos:

| Equipo | USB | Bluetooth | Sin micro:bit (CSV, tabla, video) |
|---|---|---|---|
| Computadora con Chrome o Edge | Sí | Sí | Sí |
| Celular o tablet Android con Chrome | No | Sí | Sí |
| iPhone o iPad (cualquier navegador) | No | No | Sí |
| Computadora con Firefox o Safari | No | No | Sí |

> [!NOTE]
> En iPhone y iPad ningún navegador puede conectarse a la micro:bit: es una limitación de Apple, no de la página. Al abrir el sitio aparece un aviso que lo explica. Igual se puede cargar un archivo CSV o una tabla, analizar un video y armar el informe.

## Qué datos quedan guardados, y dónde

La página no tiene cuentas de usuario ni guarda las mediciones en un servidor. El trabajo queda en tres lugares posibles, y los tres se manejan desde «Guardar / Retomar ▾» (capítulo 17):

- **En el navegador**, automáticamente, mientras se trabaja. Sirve para retomar en la misma computadora.
- **En un archivo** `.fisicabit.json`, que se descarga y se puede llevar a otra computadora.
- **En Google Drive**, si elegís conectar tu cuenta. Es opcional.

> [!WARNING]
> El guardado en el navegador se pierde si se borran los datos de navegación o si se usa una ventana de incógnito. Para un trabajo que importa, guardá también un archivo o usá Drive.

## Idioma

La página está en español, inglés y portugués. El idioma se cambia con el selector «ES / EN / PT» de la barra superior y se recuerda en ese navegador. Algunos textos (por ejemplo, el estado «CAPTURANDO» y casi todo el modo SENSORES) quedan siempre en español.

## Ayuda dentro de la página

- «AYUDA» abre un tutorial con secciones desplegables: componentes, código de ejemplo para la micro:bit, Bluetooth paso a paso, frecuencias recomendadas y solución de problemas.
- «EJEMPLOS» ofrece programas listos para grabar en la placa (capítulo 4).
- Muchos módulos tienen su propio botón «?» o «Ayuda» con instrucciones de ese módulo.
- Para avisar de un error o proponer una mejora: «AYUDA» → «SUGERENCIAS Y ERRORES», o el enlace «Abrir el formulario de reporte» al pie de la página (capítulo 32).

![](../img/a08-ayuda.png){w=11}
*La ventana «TUTORIAL Y GUÍA DE USO». Cada título se despliega con un clic.*
