# PARTE IV — Guardar y documentar

Cómo no perder el trabajo y cómo convertirlo en un documento: el guardado, el informe de laboratorio del estudiante y el protocolo de práctico del docente.

# 17 · Guardar y retomar el trabajo

Todo lo que se hace en la página (datos, gráficas, ajustes, anotaciones, informe y protocolo) forma un **proyecto**. Este capítulo explica dónde queda guardado y cómo recuperarlo. Todas las opciones están en un solo botón: «Guardar / Retomar ▾».

![](../img/a06-menu-guardar.png){w=7.5}
*El menú «Guardar / Retomar ▾».*

## Las tres formas de guardar

| | Dónde queda | Se hace… | Sirve para… |
|---|---|---|---|
| **Autoguardado** | En este navegador | Solo | Retomar en la misma computadora si se cerró la pestaña. |
| **Archivo** | Donde lo guardes (disco, pendrive, correo) | A mano | Llevar el trabajo a otra computadora, entregarlo, tener una copia. |
| **Google Drive** | En tu cuenta de Google | Solo, una vez conectado | Trabajar desde varios equipos. |

> [!IMPORTANT]
> El autoguardado **no es una copia de seguridad**. Vive en el navegador de esa computadora: se pierde si se borran los datos de navegación, si se usó una ventana de incógnito o si la computadora del liceo se restaura al apagarse. Antes de irte, guardá un archivo o usá Drive.

## El nombre del experimento

En la barra, al lado de «Guardar / Retomar ▾», hay una pastilla que dice «Experimento sin nombre». Un clic abre la pregunta «¿Cómo se llama este experimento?».

Ese nombre se usa en tres lugares:

- es el **título** de la portada del informe;
- forma parte del **nombre de los archivos** que se descargan (el proyecto, el PDF, el Word);
- es el nombre del archivo en **Google Drive**.

> [!TIP]
> Poné el nombre al empezar. «Péndulo – Grupo 3» es mucho más fácil de encontrar después que «proyecto_informe».

## Autoguardado en el navegador

Mientras trabajás, la página guarda sola el proyecto completo poco después de cada cambio, y también al salir de la pestaña.

Al volver a abrir la página **no** restaura nada automáticamente: la pantalla aparece vacía. Si hay un trabajo guardado, el menú «Guardar / Retomar ▾» muestra arriba una opción nueva:

- «Retomar mi último trabajo · hace 5 min (120 puntos)»

Al elegirla, vuelve todo como estaba. Si en ese momento hay algo abierto, pide confirmación, porque lo reemplaza.

## Guardar en un archivo

«Guardar mi trabajo en un archivo» descarga un archivo llamado `proyecto_` más el nombre del experimento, con extensión **`.fisicabit.json`**. Contiene:

- los datos, las variables y las gráficas, con su configuración;
- la selección, el tiempo cero, los ajustes de curva y los tramos;
- todos los espacios de trabajo, las tiradas y los conjuntos de comparación;
- las anotaciones de las gráficas y las fotos;
- el informe y el protocolo, con sus imágenes.

Es un solo archivo y se puede enviar por correo o subir a una plataforma como cualquier otro.

### Abrir un trabajo guardado

«Abrir un trabajo guardado…» pide el archivo. Acepta un `.fisicabit.json` o el `.zip` de «Descargar todo». Si hay datos abiertos, avisa que se van a reemplazar; antes de hacerlo guarda una versión de seguridad.

## Descargar todo

«Descargar todo (informe + datos)» baja un archivo `.zip` con el trabajo completo, listo para entregar:

| Dentro del ZIP | Qué es |
|---|---|
| `proyecto.fisicabit.json` | El proyecto, para seguir editando. |
| `datos.csv` | Los datos, para una planilla. |
| `graficos/` | Cada gráfica como imagen PNG. |
| `fotos_montaje/` y `fotos_datos/` | Las fotos. |
| `dibujo.png` y `apuntes.txt` | El dibujo y los apuntes del informe, si los hay. |
| El informe en PDF y en Word | El documento terminado. |

«Exportar datos a CSV» descarga solo la planilla, igual que el botón «EXPORTAR CSV» de la barra.

## Historial de versiones

Además del estado actual, la página guarda **versiones anteriores**: fotos del proyecto en distintos momentos. Sirven para volver atrás más allá de lo que alcanza Ctrl+Z.

### Tres tipos de versión

| Tipo | Cuándo se guarda | Cuántas se conservan |
|---|---|---|
| «AUTOMÁTICA» | Cada pocos minutos, si los datos cambiaron. | Las 40 más recientes. |
| «SEGURIDAD» | Sola, justo antes de una acción que reemplaza el trabajo: abrir otro proyecto, retomar uno, restaurar una versión, reiniciar todo, cerrar un espacio de trabajo. | Las 12 más recientes. |
| «CON NOMBRE» | Cuando vos lo pedís. | Todas: no se borran solas. |

### Guardar una versión con nombre

«Guardar una versión con nombre…» pregunta cómo llamarla. Conviene hacerlo en los momentos clave:

![](../img/h03-version-nombre.png){w=9}
*Guardando una versión con nombre.*

> **Ejemplo.** Tres versiones que vale la pena guardar en casi cualquier práctica: «Datos crudos» (recién capturados), «Sin los primeros puntos» (después de depurar) y «Ajuste final».

### Ver y restaurar versiones

«Ver versiones anteriores…» abre el «HISTORIAL DE VERSIONES».

![](../img/h04-historial.png)
*El historial: tres versiones con nombre y una automática.*

Cada fila muestra el tipo, la fecha y la hora, el nombre, cuántos puntos tenía y cuánto ocupa. Tiene dos botones:

- «RESTAURAR»: vuelve a esa versión. Pide confirmación y aclara que lo que está abierto **se guarda antes** como versión de seguridad, así que no se pierde nada.
- «✕»: borra esa versión. No pide confirmación.

La ventana tiene dos pestañas, «EN ESTE NAVEGADOR» y «EN GOOGLE DRIVE», y se cierra con ✕ o con Esc.

> [!NOTE]
> Las versiones de «EN ESTE NAVEGADOR» tienen la misma limitación que el autoguardado: viven solo en esa computadora.

## Google Drive (opcional)

Conectar una cuenta de Google permite guardar y retomar los experimentos desde cualquier computadora.

### Conectar

1. «Guardar / Retomar ▾» → «Conectar con Google».
2. Elegí tu cuenta y aceptá el permiso.

La página pide un permiso limitado: **solo puede ver y modificar los archivos que ella misma crea**. No accede al resto de tu Drive.

Si al conectar no hay nada abierto y en Drive ya hay experimentos, aparece un cartel: «Tu último experimento en Google Drive es «…» · N puntos. ¿Retomarlo?», con «Retomar trabajo» y «Descartar».

### Lo que cambia una vez conectado

El menú muestra opciones nuevas:

| Opción | Qué hace |
|---|---|
| «Nombre del experimento» | El mismo nombre de la barra; define el nombre del archivo en Drive. |
| «Guardar automáticamente en Drive» | Marcada por defecto: el proyecto se sube solo cada vez que cambia. |
| «Guardar ahora en Drive» | Sube el proyecto en ese momento. |
| «Guardar el informe (PDF + Word) en Drive» | Sube el informe terminado. |
| «Abrir / cambiar de experimento…» | Lista «Tus proyectos en Google Drive», del más reciente al más antiguo, con un botón «Abrir» en cada uno. |
| «Nuevo experimento» | Guarda el actual, pide un nombre y empieza uno en blanco. |
| «Cerrar sesión de Google» | Desconecta la cuenta. |

### Dónde quedan las cosas en Drive

| Carpeta | Contenido |
|---|---|
| `fisicabit` | Los proyectos (`.fisicabit.json`). |
| `fisicabit / Informes` | Los informes en PDF y Word. |
| `fisicabit / Versiones` | Las versiones con nombre. |
| `fisicabit / prácticas de micro:bit` | Los programas de MakeCode (capítulo 23). |
| `fisicabit / piezas 3d` | Las piezas guardadas (capítulo 27). |

La pestaña «EN GOOGLE DRIVE» del historial muestra las copias que Drive conserva del experimento (durante unos 30 días) y las versiones con nombre.

### El puntito del botón

El círculo que acompaña a «Guardar / Retomar ▾» resume el estado:

| Color | Significado |
|---|---|
| Gris | No conectado a Drive: el trabajo se guarda solo en este navegador. |
| Verde | Conectado a Google y guardando automáticamente. |
| Ámbar | Conectado, pero con el guardado automático apagado. |

## Empezar de cero: «Reiniciar todo»

Dentro del informe, el menú «DESCARGAR ▾» tiene la opción «Reiniciar todo». Borra los datos, los ajustes, los apuntes, las fotos, el informe y el protocolo. Pide confirmación y guarda antes una versión de seguridad.

Es distinto de «LIMPIAR», que solo borra los datos y el video del espacio de trabajo actual.

## Una rutina que funciona

1. **Al empezar:** poné el nombre del experimento.
2. **Después de capturar:** guardá una versión «Datos crudos».
3. **Al terminar la clase:** «Guardar mi trabajo en un archivo» (o verificá que el puntito esté en verde, si usás Drive).
4. **Para entregar:** «Descargar todo (informe + datos)».
