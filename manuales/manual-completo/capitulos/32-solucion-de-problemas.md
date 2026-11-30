# 32 · Solución de problemas

Este capítulo reúne los problemas más comunes, ordenados por el momento en que aparecen. Para cada uno: qué se ve, por qué pasa y qué hacer.

## Antes que nada: tres comprobaciones

Casi la mitad de los problemas se resuelven con estas tres:

1. **¿Chrome o Edge?** Con otro navegador, la página abre pero no puede conectar la placa.
2. **¿La placa tiene el programa correcto?** La micro:bit tiene que estar enviando datos, por el medio que vas a usar (USB o Bluetooth).
3. **¿Hay otra pestaña usando la placa?** El editor de MakeCode, otra pestaña de fisicabit u otro programa pueden tener la placa tomada.

## La página no carga bien

| Lo que se ve | Causa | Solución |
|---|---|---|
| Una franja roja arriba: «No se pudieron descargar las librerías de gráficas…» | No hay conexión, o la red bloquea los servidores de donde se bajan las gráficas. | Verificar la conexión y recargar. En redes muy filtradas, probar con otra red. |
| Una franja que dice que el navegador no soporta USB ni Bluetooth | Se abrió con Firefox, Safari o en un iPhone/iPad. | Usar Chrome o Edge en computadora o Android. Igual se pueden cargar datos por CSV. |
| Los botones se ven apretados o en varios renglones | La ventana es angosta. | Agrandar la ventana o achicar el zoom (Ctrl y la tecla menos). |

## Conexión por USB

| Lo que se ve | Causa | Solución |
|---|---|---|
| La micro:bit no aparece en la ventana de «CONECTAR» | El cable es solo de carga, o el puerto falla. | Probar otro cable y otro puerto USB. En Windows puede hacer falta el driver «mbed serial». |
| «No se pudo abrir el puerto USB de la micro:bit.» | Otra pestaña o programa tiene la placa. | Cerrar el editor de MakeCode (con «✕ Volver») y otras pestañas; desenchufar y volver a enchufar. |
| «CONECTADO», pero al capturar no llega nada | El programa de la placa no envía por USB (por ejemplo, es un programa de Bluetooth). | Grabar un programa con los bloques «FisicaBit USB» o con `serial.writeLine`. |
| «⚠ Sin datos hace N s — ¿cable desconectado?» | La placa dejó de enviar. | Revisar el cable; apretar RESET en la placa. |
| «Se perdió la conexión serial. Verifica el cable USB.» | El cable se soltó durante la captura. | Reconectar. Los datos capturados siguen ahí. |

## Conexión por Bluetooth

| Lo que se ve | Causa | Solución |
|---|---|---|
| La placa no aparece en la lista | No tiene un programa con Bluetooth, está apagada o ya está conectada a otro equipo. | Grabar un programa con Bluetooth, apretar RESET, apagar el Bluetooth del otro equipo. |
| Aparece, pero se queda «conectando» | La placa pide emparejarse. | En MakeCode: ⚙ → «Configuración del proyecto» → «No Pairing Required». Volver a grabar. (Con «FisicaBit BT» ya viene así.) |
| «La micro:bit se conectó pero no tiene el canal de datos (UART).» | El programa no prende el servicio de datos. | Agregar «iniciar Bluetooth para fisicabit.com» (o `bluetooth.startUartService()`) y volver a grabar. |
| Conecta, pero no llegan datos | El programa no envía, o falta tocar «CAPTURAR». | Revisar que use el bloque de envío por Bluetooth. Tocar «CAPTURAR». |
| Antes conectaba y ahora no | El equipo recuerda mal la placa. | Olvidar el dispositivo en los ajustes de Bluetooth; en Chrome de computadora, `chrome://bluetooth-internals` → «Devices». RESET en la placa. |
| En Windows falla una y otra vez | La placa figura en los dispositivos de Windows. | Configuración → «Bluetooth y dispositivos» → «⋯» → «Quitar dispositivo». |
| Se desconecta seguido | Distancia, pilas bajas o pantalla del celular apagada. | Acercar la placa (hasta unos 10 m), cambiar las pilas, mantener la pantalla encendida. |
| En iPhone o iPad no hay forma | Apple no permite Bluetooth desde el navegador. | Usar Android o una computadora. |

## Durante la captura

| Lo que se ve | Causa | Solución |
|---|---|---|
| Aviso naranja «⚠ Datos llegan (N cols) pero se esperan M» | El número de variables o la opción de timestamp no coinciden con el programa. | Tocar el aviso: se corrige solo. |
| La gráfica tiene saltos sueltos | Errores de transmisión. | Activar «Filtro de picos» en «VARIABLES» y capturar de nuevo. Los que ya están se borran con «DEPURACIÓN DE DATOS». |
| Llegan menos datos por segundo de lo esperado | El bloque «para siempre» agrega su propia demora. | Usar «cada … ms» en el programa (capítulo 4). |
| La gráfica se ve «escalonada» | El sensor tiene poca resolución, o el programa redondea. | Es propio del sensor. Un ajuste de curva promedia esos escalones. |
| Solo se dibuja la primera variable | Las gráficas muestran por defecto la variable 1. | Marcar las otras en «CONFIGURACIÓN DE GRÁFICAS» → «Variables en Eje Y». |
| La temperatura da varios grados de más | El sensor interno mide la temperatura del procesador. | Usar una sonda externa (DS18B20). |

## Cámara y video

| Lo que se ve | Causa | Solución |
|---|---|---|
| «No se pudo acceder a la cámara» | Permiso negado, o cámara en uso por otro programa. | Permitir la cámara en el candado de la barra de direcciones; cerrar videollamadas. |
| «No hay video grabado» | La captura se hizo sin la cámara prendida. | Prender «CÁMARA» **antes** de «CAPTURAR». |
| «Este punto fue capturado antes de iniciar la grabación» | La cámara se prendió con la captura ya empezada. | Ídem. |
| La computadora se pone lenta | Video y datos a la vez exigen bastante. | Bajar los «FPS de grabación» y la frecuencia de envío. |
| Quedaron muchos menos puntos de los capturados | Estaba marcada «Sync video», o desmarcada «Conservar datos intermedios» con fotos por intervalo. | Es el comportamiento de esas opciones (capítulo 8). Revisarlas antes de capturar. |

## Gráficas y análisis

| Lo que se ve | Causa | Solución |
|---|---|---|
| La rueda del mouse no hace zoom | Es así a propósito. | Ctrl + rueda, o los botones + y −. |
| Desapareció el ajuste de curva | Se tocó «APLICAR CONFIGURACIÓN» en las gráficas. | Configurar primero, ajustar después. Ctrl+Z lo recupera. |
| Se borraron puntos sin querer | La tecla Supr borra los puntos seleccionados. | Ctrl+Z. |
| El ajuste no se parece a los datos | Modelo equivocado, o puntos que no corresponden al fenómeno. | Ajustar solo el tramo seleccionado; probar otro modelo; dar valores iniciales. |
| R² muy bajo con datos que «se ven bien» | Se incluyeron el reposo inicial o el final. | Seleccionar solo el tramo útil. |
| En una oscilación, la frecuencia ajustada no coincide con la que se ve | Con pocos puntos por oscilación, más de una frecuencia pasa por los mismos puntos. | Escribir un valor inicial para la frecuencia (capítulo 13). |
| «Mostrar gráficas de derivadas» está deshabilitada | No hay un ajuste cuadrático. | Hacer primero un ajuste cuadrático de la posición. |
| Los números tienen demasiados decimales | Formato numérico. | Bajar «Cifras significativas» en «CONFIGURACIÓN DE GRÁFICAS». |

## Datos y archivos

| Lo que se ve | Causa | Solución |
|---|---|---|
| «⚠ No se pudo analizar el CSV» | El archivo no tiene una tabla de números reconocible. | Abrirlo en una planilla, dejar una fila de títulos y las columnas de números, y volver a exportar. |
| El CSV se importa con valores disparatados | Decimales con coma en un archivo separado por comas. | Guardarlo separado por punto y coma, o con punto decimal. |
| Faltan columnas | La página toma como máximo tres variables. | Dejar en el archivo solo las columnas necesarias. |
| El CSV exportado se ve mal en la planilla | La planilla espera coma decimal. | Importarlo indicando punto como separador decimal. |
| Abrí la página y está vacía | El autoguardado no se restaura solo. | «Guardar / Retomar ▾» → «Retomar mi último trabajo». |
| No aparece «Retomar mi último trabajo» | Se borraron los datos de navegación, o se usó incógnito u otra computadora. | Abrir el archivo `.fisicabit.json`, si se guardó. |
| «El archivo no es un proyecto de fisicabit.» | Se eligió otro archivo. | Elegir el `.fisicabit.json` o el `.zip` de «Descargar todo». |

## Informe

| Lo que se ve | Causa | Solución |
|---|---|---|
| Una parte no sale en el PDF | Está vacía, o tiene el ojo cerrado. | Escribir algo en ella o volver a incluirla. |
| La misma gráfica sale dos veces | Está como parte automática y además insertada en el texto. | Destildar la parte automática. |
| «No se pudo generar el .docx…» | Sin conexión: no se pudo bajar el generador. | Revisar internet y reintentar. |
| En lugar del PDF se abre la ventana de impresión | Sin conexión, la página usa la impresión del navegador. | Elegir «Guardar como PDF» como impresora. |
| Las ecuaciones no se ven | Sin conexión no se pueden dibujar. | Se guardan igual; se verán al recuperar la conexión. |

## Módulos de EXTRAS

| Lo que se ve | Causa | Solución |
|---|---|---|
| MakeCode no termina de cargar | Sin conexión, o la red bloquea el editor embebido. | Botón «↗» para abrirlo en otra pestaña. |
| Después de MakeCode, la página no recibe datos | El editor sigue abierto y tiene la placa. | «✕ Volver». |
| El catálogo de piezas no aparece | Se lee de internet. | Revisar la conexión y «Reintentar». |
| El navegador bloqueó una ventana | Ventanas emergentes bloqueadas. | Permitirlas para el sitio. |
| La barra de 100 mm no mide 100 mm | La impresora ajustó la escala. | Imprimir al 100 %, sin «ajustar a la página». |
| En el análisis de video, g no da 9,8 | Cámara lenta sin declarar, o la escala fuera del plano del movimiento. | Capítulo 25. |

## Avisar de un error o proponer una mejora

Si algo no funciona y no está en estas tablas, se puede avisar a los autores desde la propia página: «AYUDA» → «SUGERENCIAS Y ERRORES», o el enlace «Abrir el formulario de reporte» del pie.

![](../img/a10-sugerencias.png){w=10}
*El formulario «SUGERENCIAS Y ERRORES».*

1. Elegí el **tipo**: «Error», «Sugerencia» o «Consulta».
2. Contá **qué pasó**: qué hiciste, qué esperabas y qué ocurrió.
3. Opcional: «Capturar pantalla» o «Adjuntar imagen». Una captura suele ahorrar muchas explicaciones.
4. Opcional: tu correo, si querés que te respondan.
5. «ENVIAR REPORTE».

El reporte llega a los autores junto con algunos datos técnicos del navegador (sistema, tamaño de pantalla, si tiene USB y Bluetooth). **No incluye tus mediciones.** Los datos que se envían se pueden ver en «Opciones técnicas», donde también está «Reportar en GitHub», para quienes prefieran un reporte público y con seguimiento.

Si el envío automático falla, se abre el programa de correo con el reporte ya escrito.

> [!TIP]
> Un buen reporte dice tres cosas: **qué hice** («importé un CSV con dos variables»), **qué esperaba** («ver las dos en la gráfica») y **qué pasó** («solo aparece la primera»). Con eso, el problema se puede reproducir y corregir.
