# Videos sintéticos para las capturas del manual (dibujados, no filmados):
#   .tmp/video/pendulo.mjpeg  -> "cámara" simulada del navegador (péndulo con la micro:bit colgada)
#   .tmp/video/tiro.webm -> video de un tiro oblicuo con una regla de 1 m, para VIDEO + MOVIMIENTO y Tracker
import math, subprocess, os, shutil
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.tmp', 'video')
os.makedirs(OUT + '/pend', exist_ok=True); os.makedirs(OUT + '/tiro', exist_ok=True)

def font(size, bold=False):
    for p in (['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if bold else []) + ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

# ---------- Escena A: péndulo (640x480, 30 fps, 20 s) ----------
W, H, FPS = 640, 480, 30
for i in range(FPS * 20):
    t = i / FPS
    th = math.radians(24) * math.exp(-t / 9) * math.cos(2 * math.pi * 0.55 * t)
    im = Image.new('RGB', (W, H), (236, 236, 232)); d = ImageDraw.Draw(im)
    d.rectangle([0, 400, W, H], fill=(205, 198, 186)); d.line([0, 400, W, 400], fill=(120, 115, 105), width=2)   # mesa
    d.rectangle([70, 388, 250, 400], fill=(40, 40, 40))                       # base del soporte
    d.rectangle([150, 40, 160, 390], fill=(90, 90, 90))                       # varilla vertical
    d.rectangle([150, 40, 400, 50], fill=(90, 90, 90))                        # brazo
    d.rectangle([140, 30, 170, 60], fill=(30, 30, 30))                        # nuez
    px, py, L = 390, 50, 250
    bx, by = px + L * math.sin(th), py + L * math.cos(th)
    d.line([px, py, bx, by], fill=(20, 20, 20), width=2)                      # hilo
    # micro:bit colgada (rectángulo que acompaña al hilo)
    c, s = math.cos(th), math.sin(th)
    def rot(x, y): return (bx + x * c + y * s, by - x * s + y * c)
    d.polygon([rot(-32, 0), rot(32, 0), rot(32, 52), rot(-32, 52)], fill=(25, 25, 25))
    for r in range(5):
        for q in range(5):
            x, y = rot(-12 + q * 6, 12 + r * 6); d.ellipse([x - 1.6, y - 1.6, x + 1.6, y + 1.6], fill=(220, 60, 50) if (r + q) % 2 == 0 else (90, 30, 30))
    d.polygon([rot(-32, 44), rot(32, 44), rot(32, 52), rot(-32, 52)], fill=(196, 160, 60))
    # transportador de referencia
    d.arc([px - 120, py - 120, px + 120, py + 120], 60, 120, fill=(150, 150, 150), width=1)
    d.line([px, py, px, py + 135], fill=(170, 170, 170), width=1)
    d.text((16, 448), 'Péndulo · micro:bit colgada (acelerómetro)', fill=(70, 70, 70), font=font(15))
    im.save(f'{OUT}/pend/{i:04d}.jpg', quality=90)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', OUT + '/pend/%04d.jpg', '-c:v', 'mjpeg', '-q:v', '3', '-f', 'mjpeg', OUT + '/pendulo.mjpeg'], check=True)

# ---------- Escena B: tiro oblicuo (1280x720, 30 fps) ----------
W, H, FPS, PXM = 1280, 720, 30, 380.0      # 380 px = 1 m
floor = 640
def to_px(x, y): return (120 + x * PXM, floor - y * PXM)
x0, y0, vx, vy, g = 0.25, 0.30, 1.75, 3.55, 9.8
tf = (vy + math.sqrt(vy * vy + 2 * g * (y0 - 0.035))) / g
pre, post = 20, 25
nfl = int(tf * FPS) + 1
for i in range(pre + nfl + post):
    t = min(max((i - pre) / FPS, 0), tf)
    x, y = x0 + vx * t, y0 + vy * t - 0.5 * g * t * t
    if i >= pre + nfl: x, y = x0 + vx * tf, 0.035
    im = Image.new('RGB', (W, H), (240, 240, 236)); d = ImageDraw.Draw(im)
    d.rectangle([0, floor, W, H], fill=(200, 194, 182)); d.line([0, floor, W, floor], fill=(110, 105, 95), width=3)
    # regla de 1 m parada (franjas de 10 cm)
    rx = 60
    for k in range(10):
        ya, yb = floor - (k + 1) * PXM / 10, floor - k * PXM / 10
        d.rectangle([rx, ya, rx + 22, yb], fill=(20, 20, 20) if k % 2 == 0 else (250, 250, 250), outline=(20, 20, 20))
    d.text((rx - 6, floor - PXM - 34), '1 m', fill=(20, 20, 20), font=font(24, True))
    # lanzador (rampa)
    lx, ly = to_px(x0, y0)
    d.polygon([(lx - 110, floor), (lx + 6, floor), (lx + 6, ly + 14)], fill=(70, 70, 70))
    # pelota
    bx, by = to_px(x, y); r = 13
    d.ellipse([bx - r, by - r, bx + r, by + r], fill=(215, 55, 40), outline=(120, 20, 10), width=2)
    d.text((W - 330, 20), 'Tiro oblicuo · 30 cuadros/s', fill=(90, 90, 90), font=font(20))
    im.save(f'{OUT}/tiro/{i:04d}.png')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', OUT + '/tiro/%04d.png', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '24', '-pix_fmt', 'yuv420p', '-g', '1', OUT + '/tiro.webm'], check=True)
print('frames tiro:', pre + nfl + post, 'tf=%.3f s' % tf, 'alcance=%.2f m' % (vx * tf), 'altura max=%.2f m' % (y0 + vy * vy / (2 * g)))
shutil.rmtree(OUT + '/pend'); shutil.rmtree(OUT + '/tiro')
