# 19 · El PROTOCOLO DE PRÁCTICO (docentes)

El protocolo es la **guía que el docente prepara para la clase**: objetivos, materiales, montaje, programa de la micro:bit, procedimiento y preguntas. Se escribe con el mismo editor del informe (capítulo 18), pero con una plantilla distinta y con cinco herramientas extra pensadas para armar una práctica: dibujar el montaje, el circuito, la gráfica teórica y los bloques del programa, y pedirle ayuda a una inteligencia artificial.

Se abre con «INFORME ▾» → «PROTOCOLO DE PRÁCTICO», o directamente con la dirección `fisicabit.com/#protocolo`.

![](../img/j01-protocolo.png)
*El protocolo de práctico con su plantilla.*

## Informe y protocolo: qué cambia

| | Informe | Protocolo |
|---|---|---|
| Lo escribe | El estudiante | El docente |
| Plantilla | Objetivo, fundamento, materiales, procedimiento, resultados, conclusión | Objetivos, fundamento, materiales, montaje, programación, procedimiento, registro de datos, análisis y preguntas |
| Datos capturados | Entran solos | No entran, salvo que se tilden |
| Portada | «Estudiante(s)» | «Docente» |
| Herramientas extra | — | Grupo «Laboratorio» en la cinta |

Los dos documentos **conviven en el mismo proyecto**: se guardan juntos y se pasa de uno a otro desde el menú «INFORME ▾». Todo lo demás (partes, formato, tablas, ecuaciones, imágenes, vista previa, PDF y Word) funciona igual que en el informe.

## La plantilla del protocolo

«PLANTILLA COMPLETA» crea estas partes, cada una con su pista:

1. **Objetivos**
2. **Fundamento teórico**
3. **Materiales**
4. **Montaje experimental**
5. **Programación de la micro:bit**
6. **Procedimiento**
7. **Registro de datos**
8. **Análisis y preguntas**

Desde «AGREGAR PARTE» se puede sumar además «Seguridad y cuidados».

## Las herramientas de «Laboratorio»

En el protocolo, la cinta tiene un grupo más, con cinco botones.

![](../img/j02-cinta-laboratorio.png)
*La cinta del protocolo. Debajo de «DESHACER», el grupo de laboratorio: «MONTAJE», «CIRCUITO», «TEÓRICA», «BLOQUES» e «IA».*

| Botón | Qué abre | Qué inserta en el protocolo |
|---|---|---|
| «MONTAJE» | El diseñador de guías de armado (capítulo 29). | El dibujo del dispositivo armado, o un anexo completo de armado paso a paso. |
| «CIRCUITO» | El editor de circuitos (capítulo 30). | El esquemático o la protoboard, como figura. |
| «TEÓRICA» | Una ventana para graficar funciones. | La gráfica del modelo esperado, o ejes en blanco. |
| «BLOQUES» | Una lista de programas para la micro:bit. | El programa dibujado en bloques, o como texto. |
| «IA» | Un asistente para armar un pedido a una IA. | Un protocolo completo, importado de la respuesta. |

Antes de usar cualquiera, poné el cursor en la parte del documento donde querés que quede.

### «MONTAJE»

Abre a pantalla completa el diseñador de guías de armado. Ahí se arma el dispositivo con elementos de laboratorio y piezas del catálogo. Cuando está listo, hay dos botones:

- «Insertar dibujo»: agrega el dispositivo armado como una figura, visto desde el ángulo que se está mirando.
- «Insertar anexo de armado»: agrega una parte nueva, «Anexo · Ensamblado del montaje experimental», con el dispositivo, la lista de piezas y un dibujo por cada paso.

### «CIRCUITO»

Abre el editor de circuitos. El botón «Insertar en el protocolo» agrega la pestaña que se está viendo (esquemático o protoboard) como figura, con su pie.

### «TEÓRICA»: la gráfica del modelo

Dibuja la curva que la teoría predice, para que los estudiantes la comparen con lo que miden. O deja los ejes vacíos, para que grafiquen a mano.

![](../img/j03-teorica.png){w=13}
*«GRÁFICA TEÓRICA» con el modelo «MRUV · posición».*

- **«Modelo listo»:** carga una función ya escrita, con sus ejes y rótulos.
- **«Curva 1 · y =»**, y opcionalmente una segunda y una tercera curva (salen a trazos y punteada), cada una con su rótulo para la leyenda.
- **Ejes:** desde, hasta y rótulo. En el eje Y, si se dejan vacíos, los límites se calculan solos.
- **«Solo ejes y cuadrícula (para que el estudiante grafique a mano)»** y **«Cuadrícula fina»**.

Modelos listos:

| Mecánica | Oscilaciones | Otros |
|---|---|---|
| MRU · posición | Péndulo simple | Ley de Hooke |
| MRUV · posición | Movimiento armónico | Ley de Ohm |
| MRUV · velocidad | Oscilación amortiguada | Descarga de un capacitor |
| Caída libre | | Enfriamiento de Newton |
| | | Proporcionalidad inversa (ley de Boyle) |

Para escribir una función propia: la variable es `x` o `t`; se acepta la coma decimal; se pueden usar `^`, `²`, `³`, `sqrt` o `raiz`, `sen` o `sin`, `cos`, `tan`, `exp`, `ln`, `log`, `abs`, y las constantes `pi`, `e` y `g` (9,8).

> **Ejemplo.** Para la posición de un carrito que parte del reposo con a = 0,62 m/s²: `0,31·t²`, con el eje X de 0 a 2,5 y los rótulos «t (s)» y «x (m)».

«INSERTAR EN EL DOCUMENTO» la agrega como imagen: después se puede mover, achicar y ponerle pie.

### «BLOQUES»: el programa de la micro:bit

Muestra los programas tal como se ven en MakeCode, dibujados por el propio MakeCode y en el idioma del sitio.

![](../img/j04-bloques.png){w=13}
*«BLOQUES DE PROGRAMACIÓN»: a la izquierda, los programas; a la derecha, cómo se ven en bloques.*

- **«Listos para fisicabit.com»:** nueve programas de uso frecuente (los del capítulo 4). Debajo de cada uno se indica cómo configurar la página.
- **«Mis prácticas de MakeCode»:** los programas que guardaste desde «EXTRAS ▾» → «MAKECODE + FISICABIT» en ese navegador.
- **«Programa (se puede retocar)»:** el código del programa elegido. Se puede modificar; «VOLVER A DIBUJAR» actualiza los bloques.
- «INSERTAR BLOQUES» agrega la imagen; «INSERTAR COMO TEXTO» agrega el código.

> [!NOTE]
> Para dibujar los bloques hace falta conexión a internet. Sin conexión, igual se puede insertar el programa como texto.

### «IA»: escribir o adaptar un protocolo con ayuda

Esta herramienta **no usa ninguna IA por su cuenta**. Arma un pedido (un *prompt*) muy completo; vos lo copiás y lo pegás en la IA que uses, y después traés la respuesta. Nada se envía a ningún servicio desde la página.

La ventaja es que el pedido incluye lo que hay **hoy** en el sitio: las piezas 3D y de cartón del catálogo, los bloques de la extensión, los tipos de ajuste y los módulos de «EXTRAS». Así, la IA propone una práctica que realmente se puede hacer con fisicabit.

Tiene tres pestañas.

**«1 · Qué práctico».**

![](../img/j05-ia-1.png){w=13}
*Pestaña 1: los datos de la práctica.*

- Elegí «Escribir un protocolo nuevo» o «Adaptar un protocolo que ya tengo» (en ese caso, pegalo o cargalo de un archivo de texto).
- Completá «Tema o título», «Curso / nivel», «Duración», «Qué se mide y con qué» e «Indicaciones».
- Marcá qué querés que incluya la respuesta: el programa en bloques, la gráfica teórica, ejes en blanco, el circuito y una parte de seguridad.
- A la derecha, marcá las **piezas del catálogo** que vas a usar y escribí los elementos propios y, si querés, la secuencia de armado.

**«2 · Prompt».**

![](../img/j06-ia-2.png){w=13}
*Pestaña 2: el pedido armado, listo para copiar.*

El pedido se puede corregir a mano. «COPIAR EL PROMPT» lo copia; pegalo en la IA y esperá la respuesta.

**«3 · Pegar la respuesta».**

![](../img/j07-ia-3.png){w=13}
*Pestaña 3: la respuesta de la IA.*

Pegá la respuesta completa y tocá «IMPORTAR AL PROTOCOLO». La página reparte el texto en las partes del documento y convierte lo que reconoce:

| En la respuesta | Queda en el protocolo como… |
|---|---|
| Títulos de cada parte | Las partes del documento. |
| Listas, tablas y fórmulas | Contenido que se puede editar. |
| Un programa | La imagen de sus bloques. |
| Una gráfica teórica o unos ejes | La gráfica ya dibujada. |
| Un circuito o un montaje | Un recuadro gris, «▣ Falta insertar acá», que recuerda usar el botón «CIRCUITO» o «MONTAJE». |

Si algo no quedó bien, el botón ↶ del editor deshace la importación.

> [!WARNING]
> Lo que escribe una IA hay que **leerlo y corregirlo** antes de darlo a la clase: los valores numéricos, las conexiones eléctricas y los pasos del procedimiento pueden tener errores. La herramienta ahorra tiempo de redacción, no reemplaza el criterio del docente.

![](../img/j08-protocolo-con-insertos.png)
*Un protocolo con una gráfica teórica y un programa en bloques ya insertados.*

## Entregar el protocolo

Igual que el informe: «VISTA PREVIA» para revisar y «DESCARGAR ▾» para obtener el PDF o el Word. Los archivos se llaman `protocolo_` más el título y la fecha. Con Google Drive conectado, «GUARDAR EN DRIVE» los deja en la carpeta `fisicabit / Informes`.

## Una forma de trabajo

1. Poné el nombre de la práctica y aplicá la «PLANTILLA COMPLETA».
2. Con «IA», generá un primer borrador y corregilo.
3. Con «MONTAJE», armá el dispositivo e insertá el dibujo (o el anexo de armado).
4. Con «CIRCUITO», dibujá las conexiones del sensor.
5. Con «BLOQUES», insertá el programa.
6. Con «TEÓRICA», insertá los ejes en blanco o la curva esperada.
7. Revisá en «VISTA PREVIA» y descargá el PDF.

> [!TIP]
> Guardá el proyecto en un archivo (capítulo 17) y compartilo con colegas: pueden abrirlo, adaptar el protocolo a su grupo y volver a exportarlo.
