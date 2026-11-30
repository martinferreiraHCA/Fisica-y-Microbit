#!/usr/bin/env python3
"""Pasa las capturas crudas (.tmp/crudas, a 2×) a ../img, livianas para el documento.

- Achica las que son más anchas que ANCHO_MAX (alcanza de sobra para imprimir a 16 cm de ancho).
- Las guarda como PNG de 256 colores (paleta adaptativa): las pantallas del sitio tienen pocos colores,
  así que casi no se nota y el archivo pesa entre 3 y 6 veces menos.

Solo pasa las capturas que algún capítulo usa (más la de la portada), para no engordar el repositorio.

Uso:  python3 optimizar.py            (todas las que usa el manual)
      python3 optimizar.py a01 g1     (solo las que empiezan con esos prefijos)
      python3 optimizar.py --todas    (también las que ningún capítulo usa)
"""
import os, re, sys
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
CRUDAS = os.path.join(AQUI, '.tmp', 'crudas')
DEST = os.path.join(AQUI, '..', 'img')
ANCHO_MAX = 1800
os.makedirs(DEST, exist_ok=True)

# Recortes puntuales, en píxeles de la captura cruda: (izquierda, arriba, derecha, abajo).
# Sirven para quitar zonas vacías sin tener que repetir la captura.
RECORTES = {
    's01-guias-inicio': (380, 540, 2500, 1280),   # la pantalla de inicio ocupa solo el centro
    'o15-microbit': (0, 0, 964, 690),             # la pestaña tiene contenido solo arriba
}
# En estas, después de recortar se vuelve a pegar el borde inferior del recuadro (alto en píxeles).
BORDE_INFERIOR = {'o15-microbit': 12}

TODAS = '--todas' in sys.argv
prefijos = [a for a in sys.argv[1:] if not a.startswith('--')]

# imágenes que aparecen en los capítulos (y la de la portada, que pone generar-docx.js)
CAPS = os.path.join(AQUI, '..', 'capitulos')
usadas = {'b07-capturando.png'}
for f in os.listdir(CAPS):
    if f.endswith('.md'):
        usadas |= set(re.findall(r'\.\./img/([\w\-]+\.png)', open(os.path.join(CAPS, f), encoding='utf8').read()))

total_antes = total_despues = n = 0
for nombre in sorted(os.listdir(CRUDAS)):
    if not nombre.endswith('.png'):
        continue
    if prefijos and not any(nombre.startswith(p) for p in prefijos):
        continue
    if not TODAS and nombre not in usadas:
        continue
    origen = os.path.join(CRUDAS, nombre)
    im = Image.open(origen).convert('RGB')
    clave = nombre[:-4]
    if clave in RECORTES:
        completa = im
        im = completa.crop(RECORTES[clave])
        b = BORDE_INFERIOR.get(clave)
        if b:
            x0, _, x1, _ = RECORTES[clave]
            im.paste(completa.crop((x0, completa.height - b, x1, completa.height)), (0, im.height - b))
    if im.width > ANCHO_MAX:
        im = im.resize((ANCHO_MAX, round(im.height * ANCHO_MAX / im.width)), Image.LANCZOS)
    # paleta adaptativa de 256 colores; con tramado suave para fotos, degradados y vistas 3D
    q = im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    destino = os.path.join(DEST, nombre)
    q.save(destino, optimize=True)
    total_antes += os.path.getsize(origen)
    total_despues += os.path.getsize(destino)
    n += 1

print(f'{n} imágenes · {total_antes / 1e6:.1f} MB -> {total_despues / 1e6:.1f} MB')
faltan = sorted(u for u in usadas if not os.path.exists(os.path.join(DEST, u)))
if faltan:
    print('Faltan en img/ (no están en .tmp/crudas):', ', '.join(faltan))
