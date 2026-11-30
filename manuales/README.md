# Manuales de usuario — micro:bit DataLab Pro

Guías temáticas en formato Word (.docx) con capturas reales del sitio y pasos guiados,
con la misma estética minimalista de la plataforma (blanco y negro, tipografía Montserrat).

## Guías disponibles

| # | Archivo | Tipo | Contenido |
|---|---------|------|-----------|
| 0 | `Guia-rapida-Captura-de-datos.docx` | Guía rápida (3 págs.) | Capturar datos en 10 pasos con imágenes, para el usuario que solo quiere seguir instrucciones. |
| 1 | `Manual-1-Captura-1-variable-timestamp.docx` | Documentación completa | Captura de datos con timestamp para 1 variable, en dos caminos: Serial recomendado con la extensión **FisicaBit USB** (EXTRAS → MAKECODE + FISICABIT, un solo bloque) y Bluetooth clásico. Latencias explicadas, código comentado, procesamiento básico (T=0, depuración, CSV), notas al pie y glosario. |
| — | `Manual-completo-fisicabit.docx` | Manual de usuario completo (unas 250 págs.) | Toda la página, en 32 capítulos y 4 apéndices: primeros pasos, programa de la micro:bit, conexión y captura, ingreso de datos, cámara, tiradas, gráficas, **las seis secciones del panel lateral** (variables, configuración de gráficas, ajuste de curva, análisis de datos, depuración y tabla), espacios de trabajo, guardado, informe, protocolo de práctico, modos LAB y SENSORES, celular, todos los módulos de EXTRAS, cinco prácticas resueltas, solución de problemas, atajos y glosario. |

El manual completo tiene sus propias fuentes en [`manual-completo/`](manual-completo/LEEME.md): el texto
en Markdown (un archivo por capítulo), las capturas, los datos de ejemplo y los programas que toman
las capturas y arman el documento. Ahí se explica cómo editarlo y regenerarlo.

## Estructura (guía rápida y manual 1)

- `img/` — capturas de pantalla usadas en los manuales (PNG a 2× para buena calidad de impresión).
- `herramientas/` — scripts para regenerar las capturas y el documento:
  - `shots.js` — script de Playwright que abre el sitio, simula el flujo completo
    (conexión → captura de una oscilación amortiguada a 10 Hz → selección de punto →
    T=0 → depuración → exportar CSV) y guarda todas las capturas.
  - `makedocx.js` — genera el manual de documentación con la librería `docx` (npm).
  - `quickguide.js` — genera la guía rápida de 10 pasos.

## Cómo regenerar un manual

```bash
# 1. Servir el sitio localmente
python3 -m http.server 8765

# 2. Tomar las capturas (requiere playwright con Chromium)
node herramientas/shots.js

# 3. Generar los documentos (requiere: npm install docx)
node herramientas/makedocx.js   # manual de documentación
node herramientas/quickguide.js # guía rápida
```

Los manuales usan la tipografía **Montserrat** (la misma del informe del sitio).
Si no está instalada, puede descargarse desde [Google Fonts](https://fonts.google.com/specimen/Montserrat).
