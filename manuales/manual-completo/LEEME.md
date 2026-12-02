# Manual de usuario completo — fuentes

Esta carpeta contiene todo lo necesario para **editar y volver a generar**
`manuales/Manual-completo-fisicabit.docx`.

| Carpeta | Contenido |
|---|---|
| `capitulos/` | El texto del manual: un archivo Markdown por capítulo, numerados en el orden en que aparecen. |
| `img/` | Las capturas de pantalla que usa el documento (ya optimizadas). |
| `datos/` | Archivos CSV de ejemplo: los que se ven en las capturas y los que usa el capítulo 31. |
| `herramientas/` | Los programas que toman las capturas y arman el documento. |

Hay tres maneras de cambiar el manual, de la más simple a la más completa.

## 1. Editar el .docx directamente

El documento es un Word común: se abre con Word, LibreOffice Writer o Documentos de Google.

- Los títulos usan los estilos «Título 1», «Título 2» y «Título 3». El índice se arma con ellos.
- Para actualizar el índice: clic derecho sobre el índice → «Actualizar campo» → «Actualizar toda la tabla».
- La tipografía es **Montserrat** (gratis en Google Fonts). Sin ella, el programa usa otra y la paginación cambia un poco.

Es lo más rápido para un retoque. La contra: si después se regenera el documento desde los capítulos,
los cambios hechos a mano en el .docx se pierden. Para cambios que tienen que durar, conviene el camino 2.

## 2. Editar el texto de un capítulo y regenerar

```bash
cd manuales/manual-completo/herramientas
node generar-docx.js
```

Requiere Node.js y la librería `docx` (`npm install docx`). Para que el índice salga con números de
página hacen falta además LibreOffice (`soffice`) y `pdftotext`; si no están, el documento se genera
igual y el índice se actualiza desde Word.

Otras formas de llamarlo:

```bash
node generar-docx.js --rapido   # una sola pasada, índice sin números de página
node generar-docx.js 13 14      # solo los capítulos 13 y 14, para probar (sale en .tmp/prueba.docx)
node generar-docx.js --pdf      # deja además un PDF en .tmp/pdf para revisar cómo quedó
```

### Cómo se escribe un capítulo

Es Markdown común (se lee bien en GitHub), con unas pocas convenciones:

| Se escribe | Resultado |
|---|---|
| `# 5 · Conectar la micro:bit` | Título de capítulo. El número define «Capítulo 5» y la numeración de las figuras (5.1, 5.2…). |
| `# PARTE II — Obtener los datos` | Portadilla de parte. El texto que sigue, hasta el próximo `#`, queda en esa hoja. |
| `## Sección` · `### Subsección` | Títulos 2 y 3. Los `##` entran al índice. |
| `**negrita**` · `*cursiva*` · `` `código` `` · `[texto](https://…)` | Formato dentro de un párrafo. |
| `- viñeta` · `1. paso` | Listas. Con dos espacios de sangría, viñeta de segundo nivel. |
| `![](../img/archivo.png)` y debajo `*Epígrafe.*` | Figura numerada con su epígrafe. |
| `![](a.png) ![](b.png)` | Dos imágenes lado a lado. |
| `![](x.png){w=9}` | Imagen con ancho fijo, en centímetros. |
| `> [!TIP]` · `> [!NOTE]` · `> [!WARNING]` · `> [!IMPORTANT]` | Recuadros «Sugerencia», «Nota», «Atención» e «Importante». |
| `> **Ejemplo.** …` | Recuadro de ejemplo (cualquier cita que no empiece con `[!…]`). |
| Tablas con barras `\|` | Tabla con encabezado negro. |
| Bloque entre ` ``` ` | Código. |
| `<!-- salto -->` | Salto de página. |

Los nombres de botones y opciones van entre comillas angulares, tal como se ven en la página: «CAPTURAR».

## 3. Volver a tomar las capturas

Hace falta cuando cambia la página. Las capturas se toman solas, con Playwright y Chromium, sobre una
copia local del sitio. **No hace falta tener una micro:bit**: `herramientas/sim.js` simula la placa
(por USB y por Bluetooth) y la cámara se reemplaza por un video dibujado.

```bash
# 1. Servir el sitio (desde la raíz del repositorio, en otra terminal)
python3 -m http.server 8765 --bind 127.0.0.1

# 2. Una sola vez: datos y videos de ejemplo
cd manuales/manual-completo/herramientas
node gendata.js          # CSV de ejemplo  -> ../datos
python3 genvideo.py      # videos de prueba -> .tmp/video (necesita Pillow y ffmpeg)

# 3. Tomar las capturas del tema que cambió (quedan en .tmp/crudas)
node capturas-05-panel.js

# 4. Pasarlas a ../img, livianas
python3 optimizar.py

# 5. Regenerar el documento
node generar-docx.js
```

Requiere `npm install playwright` (con su Chromium) y, para `optimizar.py` y `genvideo.py`, Python con Pillow.

### Qué captura cada programa

| Programa | Tema | Imágenes |
|---|---|---|
| `capturas-01-principal.js` | Pantalla principal, menús, ayuda, ejemplos | `a…` |
| `capturas-02-conexion.js` | Conexión por USB y Bluetooth, captura, avisos | `b…` |
| `capturas-03-ingreso.js` | Importar CSV, tabla de valores, exportar | `c…`, `y01` |
| `capturas-04-graficas.js` | Barra de la gráfica, selección, zoom, anotaciones | `f…` |
| `capturas-05-panel.js` | Las secciones del panel lateral | `g01`–`g24` |
| `capturas-06-camara-tiradas.js` | Cámara, tiradas, espacios de trabajo, tiempo cero | `d…`, `e…`, `h…`, `g25`–`g26` |
| `capturas-07-informe.js` | Informe y protocolo de práctico | `i…`, `j…` |
| `capturas-08-lab-sensores.js` | Modos LAB y SENSORES | `k…`, `l…` |
| `capturas-09-mapeo.js` | MAPEO en un plano (2D) y análisis profesional | `n01`–`n14` |
| `capturas-10-video.js` | VIDEO + MOVIMIENTO | `o…` |
| `capturas-11-extras.js` | Tracker, PIEZAS 3D, CARTÓN ENCASTRABLE, MakeCode | `p…`, `q…`, `r…`, `m…` |
| `capturas-12-guias-circuitos.js` | GUÍAS DE ARMADO y CIRCUITOS | `s…`, `t…` |
| `capturas-13-movil.js` | La página en el celular | `u…` |
| `capturas-14-bloques.js` | Imágenes de los programas en bloques | `v…`, `m01` |
| `capturas-15-practicas.js` | Las prácticas del capítulo 31 (y muestra los resultados de cada ajuste) | `y02`, `y03` |
| `capturas-16-mapeo-linea.js` | MAPEO en una línea (1D): resistencia del grafito e iluminación en lux | `n15`–`n21` |

Los que cubren varios temas aceptan el nombre del bloque para no repetir todo, por ejemplo
`node capturas-06-camara-tiradas.js tiradas` o `node capturas-11-extras.js piezas3d`.
Los nombres de los bloques están al principio de cada archivo.

### Cosas a saber

- `harness.js` tiene las funciones compartidas (abrir la página, conectar la placa simulada, recortar
  una sección, poner los números rojos sobre la captura).
- Los programas **bloquean Google Analytics** para que las visitas de prueba no cuenten en las
  estadísticas del sitio.
- `optimizar.py` solo copia a `img/` las imágenes que algún capítulo usa. Achica las muy grandes y
  las guarda con 256 colores, que es lo que mantiene el documento en un tamaño razonable. También
  tiene una lista corta de recortes puntuales.
- Los módulos que bajan cosas de internet (MakeCode, el motor de PIEZAS 3D, Tracker, las gráficas de
  «Análisis profesional» de MAPEO) necesitan conexión al tomar las capturas.
- Si un programa falla porque cambió el nombre de un botón o de una sección, el mensaje de error dice
  qué elemento no encontró: se corrige ese selector en el programa y se vuelve a correr.
- La carpeta `herramientas/.tmp` (capturas crudas, videos, PDF de revisión) no se sube al repositorio.

## Los datos de ejemplo

Los CSV de `datos/` son **simulados** (los genera `gendata.js`, siempre iguales) y se pueden importar
en la página con «INGRESO DE DATOS ▾» → «IMPORTAR CSV…» para repetir los ejemplos del manual.
Los resultados numéricos que cita el capítulo 31 salen de ajustar esos archivos en la propia página.
