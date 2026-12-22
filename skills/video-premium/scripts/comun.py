"""Funciones compartidas de video-premium: leer vídeo, tipografías, dibujo y colores."""
from __future__ import annotations

import json
import math
import shutil
import subprocess
import sys
import urllib.request
from fractions import Fraction
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FUENTES = Path(__file__).resolve().parent.parent / "fuentes"
ORIGEN = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
# Tipografías libres (licencia OFL). Se descargan solas la primera vez.
TIPOS = {
    "gruesa": "poppins/Poppins-ExtraBold.ttf",
    "negrita": "poppins/Poppins-SemiBold.ttf",
    "fina": "poppins/Poppins-Medium.ttf",
    "serif": "instrumentserif/InstrumentSerif-Italic.ttf",
}


def avisar(m: str) -> None:
    print(m, flush=True)


def fallar(m: str) -> None:
    print(f"ERROR: {m}", file=sys.stderr, flush=True)
    sys.exit(1)


def programa(nombre: str) -> str:
    r = shutil.which(nombre)
    if not r:
        fallar(f"No encuentro «{nombre}». Instálalo (paso 1 de la skill) y vuelve a probar.")
    return r


def ejecutar(args: list) -> str:
    args = [str(x) for x in args]
    if args[0] in ("ffmpeg", "ffprobe"):
        nombre = args[0]
        args[0] = programa(nombre)
        if nombre == "ffmpeg":
            args[1:1] = ["-nostdin", "-y", "-v", "error"]
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        fallar("Falló " + Path(args[0]).stem + ":\n" + "\n".join((r.stderr or "").strip().splitlines()[-12:]))
    return r.stdout


def info(video: Path) -> dict:
    d = json.loads(ejecutar(["ffprobe", "-v", "error", "-count_packets", "-show_streams", "-show_format", "-of", "json", video]))
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None)
    if not v:
        fallar(f"{video} no tiene imagen.")
    an, al = int(v["width"]), int(v["height"])
    giro = next((abs(int(float(s["rotation"]))) for s in v.get("side_data_list", []) if "rotation" in s), 0)
    if giro % 180 == 90:
        an, al = al, an
    return {"ancho": an, "alto": al, "fps": float(Fraction(v["r_frame_rate"])), "fotogramas": int(v["nb_read_packets"]),
            "duracion": float(d["format"]["duration"]), "audio": any(s["codec_type"] == "audio" for s in d["streams"])}


def abrir_fotogramas(video: Path, an: int, al: int, filtro: str = ""):
    """Va dando los fotogramas de un vídeo como imágenes, sin guardarlos en el disco."""
    orden = [programa("ffmpeg"), "-nostdin", "-v", "error", "-i", str(video)]
    if filtro:
        orden += ["-vf", filtro]
    p = subprocess.Popen(orden + ["-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE,
                         stderr=subprocess.DEVNULL)
    try:
        while True:
            crudo = p.stdout.read(an * al * 3)
            if len(crudo) < an * al * 3:
                break
            yield Image.frombytes("RGB", (an, al), crudo)
    finally:
        p.stdout.close()
        p.terminate()
        p.wait()


_letras: dict = {}


def letra(tipo: str, tam: float) -> ImageFont.FreeTypeFont:
    clave = (tipo, int(tam))
    if clave not in _letras:
        if tipo in TIPOS:
            ruta = FUENTES / Path(TIPOS[tipo]).name
            if not ruta.exists():
                FUENTES.mkdir(parents=True, exist_ok=True)
                avisar(f"Descargando la tipografía {ruta.name}…")
                urllib.request.urlretrieve(ORIGEN + TIPOS[tipo], ruta)
        else:
            ruta = Path(tipo).expanduser()
        _letras[clave] = ImageFont.truetype(str(ruta), int(tam))
    return _letras[clave]


def rgb(h: str) -> tuple:
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mezcla(a: tuple, b: tuple, t: float) -> tuple:
    return tuple(int(x + (y - x) * t) for x, y in zip(a, b))


# ---------- Curvas de movimiento (nada va en línea recta) ----------
def limitar(x: float) -> float:
    return 0.0 if x < 0 else 1.0 if x > 1 else x


def frena(x: float) -> float:
    return 1 - (1 - limitar(x)) ** 4


def acelera(x: float) -> float:
    return limitar(x) ** 3


def muelle(x: float) -> float:
    """Sale rápido, se pasa un poco y vuelve."""
    x = limitar(x)
    return 1 - math.exp(-6.2 * x) * math.cos(7.2 * x) if x < 1 else 1.0


def tramo(claves: list, t: float) -> float:
    """Valor entre fotogramas clave [[segundo, valor], …] con suavizado."""
    if t <= claves[0][0]:
        return claves[0][1]
    for (a, x), (b, y) in zip(claves, claves[1:]):
        if t <= b:
            u = (t - a) / max(b - a, 1e-6)
            return x + (y - x) * (u * u * (3 - 2 * u))
    return claves[-1][1]


# ---------- Dibujo ----------
def degradado(an: int, al: int, arriba: tuple, abajo: tuple) -> Image.Image:
    f = np.linspace(0, 1, al)[:, None, None]
    c = (np.array(arriba)[None, None] * (1 - f) + np.array(abajo)[None, None] * f).repeat(an, 1)
    return Image.fromarray(c.astype("uint8"))


def texto(cadena: str, tipo: str, tam: float, color, color2=None, sombra: float = 0.0, brillo=None,
          relieve: int = 0, oscuro=(0, 0, 0)) -> Image.Image:
    """Texto en su propia imagen transparente: degradado, sombra suave, halo de color y extrusión opcionales."""
    f = letra(tipo, tam)
    x0, y0, x1, y1 = f.getbbox(cadena)
    m = int(tam * 0.22) + relieve
    an, al = x1 - x0 + 2 * m, y1 - y0 + 2 * m
    mascara = Image.new("L", (an, al), 0)
    ImageDraw.Draw(mascara).text((m - x0, m - y0), cadena, font=f, fill=255)
    salida = Image.new("RGBA", (an, al), (0, 0, 0, 0))
    if sombra:
        s = mascara.filter(ImageFilter.GaussianBlur(tam * 0.07)).point(lambda v: int(min(255, v * sombra)))
        capa = Image.new("RGBA", (an, al), (0, 0, 0, 0))
        capa.putalpha(s)
        salida.alpha_composite(capa, (0, 0))
    if brillo:
        s = mascara.filter(ImageFilter.GaussianBlur(tam * 0.09)).point(lambda v: int(v * 0.6))
        capa = Image.new("RGBA", (an, al), tuple(brillo) + (0,))
        capa.putalpha(s)
        salida.alpha_composite(capa)
    for k in range(relieve, 0, -1):  # grosor 3D: capas oscuras desplazadas
        capa = Image.new("RGBA", (an, al), mezcla(oscuro, tuple(color2 or color), 0.25 + 0.35 * (1 - k / relieve)) + (255,))
        d = Image.new("L", (an, al), 0)
        d.paste(mascara, (k, k))
        salida.paste(capa, (0, 0), d)
    cara = degradado(an, al, color, color2 or color).convert("RGBA")
    salida.paste(cara, (0, 0), mascara)
    return salida


def redondeado(an: int, al: int, radio: int) -> Image.Image:
    g = Image.new("L", (an * 2, al * 2), 0)
    ImageDraw.Draw(g).rounded_rectangle((0, 0, an * 2 - 1, al * 2 - 1), radio * 2, fill=255)
    return g.resize((an, al), Image.LANCZOS)


def ficha(foto: Image.Image, an: int, al: int, giro: float = 0.0, rotulo: str = "") -> Image.Image:
    """Foto con esquinas redondeadas, borde blanco y sombra, girada en perspectiva."""
    f = foto.convert("RGB")
    esc = max(an / f.width, al / f.height)
    f = f.resize((math.ceil(f.width * esc), math.ceil(f.height * esc)), Image.LANCZOS)
    x, y = (f.width - an) // 2, (f.height - al) // 2
    f = f.crop((x, y, x + an, y + al))
    r = int(an * 0.09)
    carta = Image.new("RGBA", (an, al), (255, 255, 255, 255))
    b = max(4, an // 60)
    carta.paste(f.crop((b, b, an - b, al - b)), (b, b), redondeado(an - 2 * b, al - 2 * b, r - b))
    if rotulo:
        velo = Image.new("L", (1, al), 0)
        velo.putdata([int(170 * max(0.0, (j / al - 0.62) / 0.38)) for j in range(al)])
        carta.paste((10, 8, 6, 255), (0, 0), velo.resize((an, al)))
        t = texto(rotulo, "negrita", an * 0.15, (255, 255, 255), sombra=0.6)
        carta.alpha_composite(t, (max(0, (an - t.width) // 2), max(0, al - int(al * 0.10) - t.height // 2)))
    carta.putalpha(redondeado(an, al, r))
    m = an // 6
    g = Image.new("RGBA", (an + 2 * m, al + 2 * m), (0, 0, 0, 0))
    s = Image.new("L", g.size, 0)
    s.paste(redondeado(an, al, r), (m, m + m // 5))
    s = s.filter(ImageFilter.GaussianBlur(m / 3)).point(lambda v: int(v * 0.55))
    g.putalpha(s)
    g.alpha_composite(carta, (m, m))
    return girar(g, giro) if giro else g


def girar(img: Image.Image, grados: float) -> Image.Image:
    """Giro en el eje vertical con perspectiva (como una puerta)."""
    an, al = img.size
    a = math.radians(grados)
    lejos = 2.4 * an
    pts = []
    for x, y in ((-an / 2, -al / 2), (an / 2, -al / 2), (an / 2, al / 2), (-an / 2, al / 2)):
        z = x * math.sin(a)
        k = lejos / (lejos + z)
        pts.append((x * math.cos(a) * k + an / 2, y * k + al / 2))
    orig = [(0, 0), (an, 0), (an, al), (0, al)]
    A, B = [], []
    for (x, y), (u, v) in zip(pts, orig):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        B += [u, v]
    return img.transform((an, al), Image.PERSPECTIVE, np.linalg.solve(np.array(A), np.array(B)).tolist(), Image.BICUBIC)


def estela(img: Image.Image, x: float = 0, y: float = 0) -> Image.Image:
    """Desenfoque de movimiento barato: encoge y estira en una dirección (píxeles de estela)."""
    an, al = img.size
    if x > 1:
        img = img.resize((max(2, int(an / x)), al), Image.BOX).resize((an, al), Image.BILINEAR)
    if y > 1:
        img = img.resize((an, max(2, int(al / y))), Image.BOX).resize((an, al), Image.BILINEAR)
    return img


def pegar(lienzo: Image.Image, pieza: Image.Image, cx: float, cy: float, escala: float = 1.0, op: float = 1.0) -> None:
    """Pone una pieza centrada en (cx, cy), con escala y opacidad."""
    if op <= 0.01 or escala <= 0.01:
        return
    if abs(escala - 1) > 0.002:
        pieza = pieza.resize((max(1, int(pieza.width * escala)), max(1, int(pieza.height * escala))), Image.BILINEAR)
    m = pieza.getchannel("A")
    if op < 0.995:
        m = m.point(lambda v: int(v * op))
    lienzo.paste(pieza.convert("RGB"), (int(cx - pieza.width / 2), int(cy - pieza.height / 2)), m)
