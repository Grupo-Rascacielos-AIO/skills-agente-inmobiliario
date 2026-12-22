"""Monta un vídeo vertical con acabado premium a partir de un plan.json.

Uso:
    python montar_premium.py plan.json                    # vídeo entero
    python montar_premium.py plan.json --fotos 0.5 1.8    # solo esos segundos, como imágenes, para mirarlos antes

Las capas, de atrás a delante:   vídeo → lo que va DETRÁS → la persona recortada → lo que va DELANTE
Cada efecto del plan lleva su segundo de entrada («i») y de salida («f») y trae su propio sonido.
La lista completa de efectos y sus opciones está en referencias/efectos.md.
"""
from __future__ import annotations

import argparse
import json
import math
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

import sonidos
from comun import (abrir_fotogramas, acelera, avisar, ejecutar, estela, fallar, ficha, frena, info, letra, limitar,
                   mezcla, muelle, pegar, programa, redondeado, rgb, texto, tramo)


class Escena:
    def __init__(self, plan: dict, carpeta: Path):
        self.plan, self.carpeta = plan, carpeta
        self.video = self.ruta(plan["video"])
        d = info(self.video)
        self.an, self.al, self.fps, self.n = d["ancho"], d["alto"], d["fps"], d["fotogramas"]
        self.audio = self.video if d["audio"] else None
        self.alfa = self.ruta(plan["alfa"]) if plan.get("alfa") else None
        c = {"acento": "#FA5659", "acento_claro": "#FFC2A8", "claro": "#FFFFFF", "oscuro": "#14110E", **plan.get("colores", {})}
        self.c = {k: rgb(v) for k, v in c.items()}
        self.u = self.an / 1080  # todo se dibuja en proporción al ancho
        self.piezas: dict = {}
        self.persona = (0.5, 0.45, 0.3)  # centro x, alto de la cabeza, ancho (se mide en cada fotograma)
        self.cam = (1.0, 0.0, 0.0)

    def ruta(self, r: str) -> Path:
        p = Path(r).expanduser()
        return p if p.is_absolute() else self.carpeta / p

    def pieza(self, clave, crear):
        if clave not in self.piezas:
            self.piezas[clave] = crear()
        return self.piezas[clave]

    # ---- medir dónde está la persona, para colocar las cosas a su alrededor ----
    def medir(self, mascara: Image.Image) -> None:
        m = np.asarray(mascara.resize((108, 192), Image.BOX)) > 120
        if m.sum() < 25:
            return
        filas, cols = np.where(m.any(1))[0], np.where(m.any(0))[0]
        nuevo = ((cols[0] + cols[-1]) / 216, filas[0] / 192, (cols[-1] - cols[0]) / 108, filas[-1] / 192)
        viejo = self.persona if len(self.persona) == 4 else nuevo
        self.persona = tuple(a + (b - a) * 0.25 for a, b in zip(viejo, nuevo))  # suavizado: que no tiemble


def entrada(e: dict, t: float, dentro: float = 0.24, fuera: float = 0.17) -> tuple:
    """(progreso de entrada 0-1, progreso de salida 0-1)"""
    return limitar((t - e["i"]) / dentro), limitar((t - (e["f"] - fuera)) / fuera)


# ------------------------------------------------------------------ efectos
def palabra(s: Escena, l: Image.Image, e: dict, t: float) -> None:
    """Palabra gigante. En la capa «detras», la cabeza tapa parte de las letras."""
    def crear():
        color = s.c.get(e.get("color", "claro"), None) or rgb(e["color"])
        color2 = s.c.get(e.get("color2", ""), None) or mezcla(color, s.c["acento"], 0.0 if e.get("color", "claro") == "claro" else 0.25)
        tipo, ancho = e.get("letra", "serif"), e.get("ancho", 0.94) * s.an
        prueba = letra(tipo, 200).getbbox(e["texto"])
        tam = min(200 * ancho / max(1, prueba[2] - prueba[0]), e.get("alto_max", 0.30) * s.al)
        return texto(e["texto"], tipo, tam, color, color2, sombra=0.75, brillo=s.c["acento"] if e.get("halo") else None)
    g = s.pieza(("p", e["texto"]), crear)
    a, b = entrada(e, t)
    x, y = e.get("x", 0.5) * s.an, e.get("y", 0.34) * s.al
    p = g
    if a < 1:
        p = estela(p, y=1 + 26 * (1 - frena(a)))
    if b > 0:
        p = estela(p, x=1 + 40 * acelera(b))
    if e.get("arriba"):
        ch = s.pieza(("pa", e["arriba"]), lambda: texto(e["arriba"], "fina", 58 * s.u, s.c["claro"], sombra=1.0))
        a2 = frena((t - e["i"]) / 0.3)
        pegar(l, ch, x, y - g.height * 0.40 - 10 * s.u + (1 - a2) * 40 * s.u, 1, a2 * (1 - b))
    pegar(l, p, x + b * 90 * s.u, y, 1.10 - 0.10 * frena(a), min(1, a * 1.6) * (1 - b) * e.get("opacidad", 0.96))


def fichas(s: Escena, l: Image.Image, e: dict, t: float) -> None:
    """Fotos que salen de detrás de la persona y se abren a los lados."""
    fotos = e["fotos"]
    an = int(e.get("ancho", 0.40) * s.an)
    al = int(an * e.get("proporcion", 1.25))
    px, py, pw = s.persona[0], s.persona[1], s.persona[2]
    for k, foto in enumerate(fotos):
        lado = -1 if k % 2 == 0 else 1
        f = foto if isinstance(foto, dict) else {"foto": foto}
        g = s.pieza(("f", f["foto"], k), lambda: ficha(Image.open(s.ruta(f["foto"])), an, al, 24 * lado, f.get("texto", "")))
        u = (t - e["i"] - k * 0.09) / 0.5
        if u <= 0:
            continue
        m, (_, b) = muelle(u), entrada(e, t)
        destino = f.get("x", 0.5 + lado * 0.29)
        x = px + (destino - px) * m
        y = f.get("y", 0.36 + 0.17 * (k // 2)) + 0.012 * math.sin(t * 2.2 + k * 1.7)
        pegar(l, g, x * s.an + lado * acelera(b) * 260 * s.u, (py + 0.12 + (y - py - 0.12) * m) * s.al,
              (0.45 + 0.55 * m) * (1 - 0.25 * b), min(1, u * 5) * (1 - b))


def contador(s: Escena, l: Image.Image, e: dict, t: float) -> None:
    """Número enorme con grosor que corre a saltos y frena. Va delante."""
    dur = e.get("corre", 0.55)
    v = e.get("de", 0) + (e["a"] - e.get("de", 0)) * frena((t - e["i"]) / dur)
    v = int(round(v / e.get("paso", 1)) * e.get("paso", 1)) if t < e["i"] + dur else e["a"]
    txt = e.get("antes", "") + f"{v:,}".replace(",", ".") + e.get("despues", "")
    fin = e.get("antes", "") + f"{e['a']:,}".replace(",", ".") + e.get("despues", "")
    ancho = letra("gruesa", 200).getlength(fin)
    tam = min(e.get("tam", 0.34) * s.an, 200 * 0.9 * s.an / ancho)
    g = s.pieza(("c", txt), lambda: texto(txt, "gruesa", tam, s.c["claro"], s.c["acento_claro"], sombra=0.9, relieve=int(tam * 0.05), oscuro=s.c["acento"]))
    a, b = entrada(e, t)
    cambio = (t - e["i"]) * 14 % 1 if t < e["i"] + dur else limitar((t - e["i"] - dur) / 0.25)
    late = 1 + (0.03 * (1 - cambio) if t < e["i"] + dur else 0.09 * (1 - frena(cambio)))
    x, y = e.get("x", 0.5) * s.an, e.get("y", 0.66) * s.al
    p = estela(g, x=1 + 34 * acelera(b)) if b > 0 else g
    pegar(l, p, x, y, (0.7 + 0.3 * muelle(a)) * late, min(1, a * 2) * (1 - b))
    for clave, dy in (("arriba", -0.60), ("abajo", 0.52)):
        if e.get(clave):
            h = s.pieza(("ct", e[clave]), lambda: texto(e[clave], "negrita", 62 * s.u, s.c["claro"], sombra=1.2))
            q = frena((t - e["i"] - 0.08) / 0.3)
            pegar(l, h, x, y + dy * tam + (1 - q) * 30 * s.u, 1, q * (1 - b))


def cristal(s: Escena, l: Image.Image, x: int, y: int, an: int, al: int, radio: int, op: float) -> None:
    """Panel de cristal: desenfoca lo que tiene debajo, lo oscurece y le pone un filo de luz."""
    x, y = int(x), int(y)
    caja = (max(0, x), max(0, y), min(s.an, x + an), min(s.al, y + al))
    if caja[2] - caja[0] < 8 or caja[3] - caja[1] < 8 or op <= 0.02:
        return
    trozo = l.crop(caja)
    peq = trozo.resize((max(1, trozo.width // 8), max(1, trozo.height // 8)), Image.BOX).filter(ImageFilter.GaussianBlur(3))
    fondo = Image.blend(peq.resize(trozo.size, Image.BICUBIC), Image.new("RGB", trozo.size, s.c["oscuro"]), 0.58)
    m = s.pieza(("r", an, al, radio), lambda: redondeado(an, al, radio)).crop((caja[0] - x, caja[1] - y, caja[2] - x, caja[3] - y))
    l.paste(fondo, caja[:2], m.point(lambda v: int(v * op)))

    def filo():
        g = Image.new("L", (an * 2, al * 2), 0)
        ImageDraw.Draw(g).rounded_rectangle((2, 2, an * 2 - 3, al * 2 - 3), radio * 2, outline=255, width=4)
        g = np.asarray(g.resize((an, al), Image.LANCZOS), np.float32) * np.linspace(0.75, 0.12, al)[:, None]
        r = Image.new("RGBA", (an, al), (255, 255, 255, 0))
        r.putalpha(Image.fromarray(g.astype("uint8")))
        return r
    pegar(l, s.pieza(("filo", an, al, radio), filo), x + an / 2, y + al / 2, 1, op)


def icono(d: ImageDraw.ImageDraw, cual: str, cx: float, cy: float, r: float, color: tuple) -> None:
    if cual == "pin":
        d.ellipse((cx - r * .72, cy - r, cx + r * .72, cy + r * .44), fill=color)
        d.polygon([(cx - r * .60, cy + r * .05), (cx + r * .60, cy + r * .05), (cx, cy + r)], fill=color)
        d.ellipse((cx - r * .28, cy - r * .56, cx + r * .28, cy), fill=(255, 255, 255))
    elif cual == "casa":
        d.polygon([(cx - r, cy), (cx, cy - r), (cx + r, cy)], fill=color)
        d.rectangle((cx - r * .7, cy, cx + r * .7, cy + r * .85), fill=color)
        d.rectangle((cx - r * .2, cy + r * .25, cx + r * .2, cy + r * .85), fill=(255, 255, 255))
    elif cual == "ok":
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=color)
        d.line([(cx - r * .45, cy + r * .02), (cx - r * .1, cy + r * .38), (cx + r * .5, cy - r * .35)], fill=(255, 255, 255), width=int(r * .24), joint="curve")
    else:
        d.ellipse((cx - r * .5, cy - r * .5, cx + r * .5, cy + r * .5), fill=color)


def pildora(s: Escena, l: Image.Image, e: dict, t: float) -> None:
    """Etiqueta de cristal con icono, abajo: dice de qué va este tramo."""
    al = int(104 * s.u)
    g = s.pieza(("pt", e["texto"]), lambda: texto(e["texto"], "negrita", 46 * s.u, s.c["claro"]))
    an = int(g.width + al * 0.95)
    a, b = entrada(e, t, 0.35)
    q = muelle(a)
    x = e.get("x", 0.5) * s.an - an / 2
    y = e.get("y", 0.80) * s.al - al / 2 + (1 - q) * 120 * s.u + acelera(b) * 60 * s.u
    op = min(1, a * 2.5) * (1 - b)
    cristal(s, l, x, y, an, al, al // 2, op)

    def ico():
        i = Image.new("RGBA", (al * 2, al * 2), (0, 0, 0, 0))
        icono(ImageDraw.Draw(i), e.get("icono", "pin"), al, al, al * 0.52, s.c["acento"])
        return i.resize((al, al), Image.LANCZOS)
    pegar(l, s.pieza(("pi", e.get("icono", "pin"), al), ico), x + al * 0.56, y + al / 2, 1, op)
    pegar(l, g, x + al * 0.86 + g.width / 2 - 6 * s.u, y + al / 2, 1, op)


def ruta(s: Escena, l: Image.Image, e: dict, t: float) -> None:
    """Tarjeta de cristal con un recorrido: sale de un punto y llega a los sitios que se nombran."""
    an, fila = int(0.80 * s.an), int(124 * s.u)
    paradas = e["paradas"]
    al = int(fila * (len(paradas) + 1) + 40 * s.u)
    a, b = entrada(e, t, 0.4)
    q = muelle(a)
    x, y = (s.an - an) / 2, e.get("y", 0.66) * s.al - al / 2 + (1 - q) * 160 * s.u + acelera(b) * 80 * s.u
    op = min(1, a * 2.5) * (1 - b)
    cristal(s, l, x, y, an, al, int(44 * s.u), op)
    capa = Image.new("RGBA", (an, al), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    cx, y0 = int(78 * s.u), int(20 * s.u + fila / 2)
    filas = [{"texto": e["origen"], "en": e["i"]}] + paradas
    for k, p in enumerate(filas):
        cy = y0 + k * fila
        u = frena((t - p["en"]) / 0.32)
        if k:
            largo = fila - 62 * s.u
            for z in range(7):  # línea de puntos que avanza hasta la parada
                if u * 7 > z:
                    yy = cy - fila + 38 * s.u + largo * z / 6.2
                    d.ellipse((cx - 5 * s.u, yy - 5 * s.u, cx + 5 * s.u, yy + 5 * s.u), fill=s.c["acento_claro"] + (255,))
        if u > 0:
            r = 30 * s.u * muelle((t - p["en"] - (0.12 if k else 0)) / 0.4)
            if r > 3:
                icono(d, "casa" if k == 0 else "ok", cx, cy, r, s.c["acento"] + (255,))
            g = s.pieza(("rt", p["texto"]), lambda: texto(p["texto"], "negrita", 46 * s.u, s.c["claro"]))
            pegar(capa, g, 0, 0, 1, 0)
            m = g.getchannel("A").point(lambda v: int(v * u))
            capa.paste(g, (int(cx + 52 * s.u - g.height * .1 + (1 - u) * 40 * s.u), int(cy - g.height / 2)), m)
            if p.get("dato"):
                h = s.pieza(("rd", p["dato"]), lambda: texto(p["dato"], "gruesa", 40 * s.u, s.c["acento_claro"]))
                capa.paste(h, (int(an - h.width - 26 * s.u), int(cy - h.height / 2)), h.getchannel("A").point(lambda v: int(v * u)))
    pegar(l, capa, x + an / 2, y + al / 2, 1, op)


def anillo(s: Escena, l: Image.Image, e: dict, t: float, delante: bool) -> None:
    """Aro de luz que rodea a la persona: la mitad de atrás va detrás y la de delante, por encima."""
    a, b = limitar((t - e["i"]) / max(0.2, (e["f"] - e["i"]) * 0.7)), entrada(e, t)[1]
    cx, cy = s.persona[0] * s.an, e.get("y", 0.62) * s.al
    rx, ry = e.get("radio", 0.40) * s.an, e.get("radio", 0.40) * s.an * 0.26
    vuelta = frena(a) * 2 * math.pi * 1.15
    pts = []
    for k in range(90):
        g = -math.pi * 0.75 + vuelta * k / 89
        if (math.sin(g) > 0) == delante:
            pts.append((cx + rx * math.cos(g), cy + ry * math.sin(g), k / 89))
    if not pts:
        return
    x0, y0 = int(cx - rx - 60 * s.u), int(cy - ry - 60 * s.u)
    tam = (int(2 * rx + 120 * s.u), int(2 * ry + 120 * s.u))
    m = Image.new("L", tam, 0)
    d = ImageDraw.Draw(m)
    for x, y, u in pts:
        r = (2.5 + 5.5 * u) * s.u * (1.25 if delante else 0.9)
        d.ellipse((x - x0 - r, y - y0 - r, x - x0 + r, y - y0 + r), fill=int(90 + 165 * u))
    halo = m.filter(ImageFilter.GaussianBlur(16 * s.u)).point(lambda v: min(255, int(v * 1.9)))
    for mm, c in ((halo, s.c["acento"]), (m.filter(ImageFilter.GaussianBlur(1.2)), s.c["claro"])):
        l.paste(Image.new("RGB", tam, c), (x0, y0), mm.point(lambda v: int(v * (1 - b))))


def subtitulo(s: Escena, l: Image.Image, e: dict, t: float) -> None:
    """Línea pequeña, para lo que no lleva gráfico."""
    g = s.pieza(("s", e["texto"]), lambda: texto(e["texto"], "negrita", e.get("tam", 60) * s.u, s.c["claro"], sombra=1.4))
    a, b = entrada(e, t, 0.14, 0.08)
    pegar(l, g, s.an / 2, e.get("y", 0.66) * s.al + (1 - frena(a)) * 18 * s.u, 1, a * (1 - b))


# ------------------------------------------------------------------ fondo
def color_que_vuelve(s: Escena, img: Image.Image, mascara, e: dict, t: float) -> Image.Image:
    """Empieza todo en gris oscuro menos la persona; en «golpe» el color sale de ella y llena la pantalla."""
    if t >= e["f"]:
        return img
    gris = ImageEnhance.Brightness(img.convert("L").convert("RGB")).enhance(e.get("luz", 0.42))
    u = (t - e["golpe"]) / (e["f"] - e["golpe"])
    if u > 0:
        cx, cy = s.persona[0] * s.an, (s.persona[1] + 0.08) * s.al
        r = frena(u) * math.hypot(s.an, s.al)
        m = Image.new("L", (s.an // 4, s.al // 4), 0)
        ImageDraw.Draw(m).ellipse(((cx - r) / 4, (cy - r) / 4, (cx + r) / 4, (cy + r) / 4), fill=255)
        m = m.filter(ImageFilter.GaussianBlur(7))
        borde = ImageChops.multiply(m, ImageChops.invert(m)).point(lambda v: min(255, v * 4)).resize(img.size, Image.BILINEAR)
        gris = Image.composite(img, gris, m.resize(img.size, Image.BILINEAR))
        gris.paste(Image.new("RGB", img.size, s.c["acento_claro"]), (0, 0), borde.point(lambda v: int(v * 0.7 * (1 - u))))
    return Image.composite(img, gris, mascara) if mascara else gris


SONIDOS = {"palabra": [(0, "barrido", -13)], "fichas": [(0, "barrido", -11), (0.09, "pop", -18)],
           "contador": [], "pildora": [(0, "pop", -14)], "ruta": [(0, "barrido", -14)], "anillo": [(0, "subida", -12)],
           "color": [], "destello": [(-0.12, "barrido", -7), (0, "golpe", -5)], "subtitulo": [], "golpe": [(0, "golpe", -4)]}


def golpes(efectos: list) -> list:
    g = []
    for e in efectos:
        if e.get("sonido") is False:
            continue
        g += [(e["i"] + d, n, v) for d, n, v in SONIDOS.get(e["tipo"], [])]
        if e["tipo"] == "contador":
            c = e.get("corre", 0.55)
            g += [(e["i"] + c * (1 - (1 - k / 9) ** 0.5), "tic", -13) for k in range(9)] + [(e["i"] + c, "brillo", -15)]
        if e["tipo"] == "color":
            g += [(e["golpe"] - 0.14, "barrido", -8), (e["golpe"], "golpe", -4)]
        if e["tipo"] == "ruta":
            g += [(p["en"] + 0.12, "tic", -11) for p in e["paradas"]]
    return [x for x in g if x[0] > -0.2]


DETRAS, DELANTE = {"palabra", "fichas"}, {"contador", "pildora", "ruta", "subtitulo"}
PINTAR = {"palabra": palabra, "fichas": fichas, "contador": contador, "pildora": pildora, "ruta": ruta, "subtitulo": subtitulo}


def fotograma(s: Escena, img: Image.Image, k: int) -> Image.Image:
    t = k / s.fps
    ef = s.plan["efectos"]
    mascara = None
    if s.alfa:
        f = s.alfa / f"{k:05d}.png"
        if f.exists():
            mascara = Image.open(f).convert("L")
    z = tramo(s.plan.get("camara", [[0, 1.0], [s.n / s.fps, 1.06]]), t)
    for e in ef:  # empujón de cámara en los golpes
        if e["tipo"] in ("destello", "golpe") and 0 <= t - e["i"] < 0.35:
            z += 0.05 * (1 - frena((t - e["i"]) / 0.35))
    if z > 1.001:
        cx, cy = s.plan.get("centro", [0.5, 0.42])
        w, h = s.an / z, s.al / z
        caja = ((s.an - w) * cx, (s.al - h) * cy, (s.an - w) * cx + w, (s.al - h) * cy + h)
        img = img.resize((s.an, s.al), Image.BICUBIC, box=caja)
        mascara = mascara.resize((s.an, s.al), Image.BILINEAR, box=caja) if mascara else None
    if mascara:
        s.medir(mascara)
    limpia = img
    for e in ef:
        if e["tipo"] == "color":
            limpia = color_que_vuelve(s, img, mascara, e, t)
    lienzo = limpia.copy()
    vivos = [e for e in ef if e["i"] <= t < e.get("f", e["i"] + 0.3)]
    for e in vivos:
        capa = e.get("capa", "detras" if e["tipo"] in DETRAS else "delante")
        if e["tipo"] == "anillo":
            anillo(s, lienzo, e, t, False)
        elif e["tipo"] in PINTAR and capa == "detras":
            PINTAR[e["tipo"]](s, lienzo, e, t)
    if mascara:
        lienzo.paste(limpia, (0, 0), mascara)
    for e in vivos:
        capa = e.get("capa", "detras" if e["tipo"] in DETRAS else "delante")
        if e["tipo"] == "anillo":
            anillo(s, lienzo, e, t, True)
        elif e["tipo"] in PINTAR and capa == "delante":
            PINTAR[e["tipo"]](s, lienzo, e, t)
        elif e["tipo"] == "destello":
            lienzo = Image.blend(lienzo, Image.new("RGB", lienzo.size, (255, 255, 255)), 0.85 * (1 - frena((t - e["i"]) / 0.3)))
    return lienzo


def main() -> None:
    ap = argparse.ArgumentParser(description="Vídeo premium a partir de un plan.")
    ap.add_argument("plan")
    ap.add_argument("--fotos", nargs="+", type=float, help="segundos que quieres mirar antes de montar")
    a = ap.parse_args()
    ruta_plan = Path(a.plan).expanduser().resolve()
    plan = json.loads(ruta_plan.read_text(encoding="utf-8"))
    s = Escena(plan, ruta_plan.parent)
    for e in plan["efectos"]:
        if e["tipo"] not in SONIDOS:
            fallar(f"No conozco el efecto «{e['tipo']}». Los que hay: {', '.join(sorted(SONIDOS))}")
        e.setdefault("f", e["i"] + 0.3)
    if s.alfa and not any(s.alfa.glob("*.png")):
        fallar("La carpeta «alfa» está vacía: lanza antes recortar_persona.py.")
    salida = s.ruta(plan.get("salida", ruta_plan.stem + "-premium.mp4"))
    quiero = {int(round(x * s.fps)) for x in a.fotos} if a.fotos else None
    if quiero is None:
        tmp = tempfile.TemporaryDirectory()
        wav = Path(tmp.name) / "mezcla.wav"
        mus = dict(plan["musica"], archivo=str(s.ruta(plan["musica"]["archivo"]))) if plan.get("musica") else None
        carpeta = s.ruta(plan["sonidos_carpeta"]) if plan.get("sonidos_carpeta") else None
        mezcla_final = sonidos.mezclar(s.audio, s.n / s.fps, golpes(plan["efectos"]), mus, carpeta)
        with wave.open(str(wav), "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(sonidos.HZ)
            w.writeframes((mezcla_final * 32767).astype("<i2").tobytes())
        p = subprocess.Popen([programa("ffmpeg"), "-nostdin", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s",
                              f"{s.an}x{s.al}", "-r", f"{s.fps}", "-i", "-", "-i", str(wav), "-c:v", "libx264", "-preset",
                              "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags",
                              "+faststart", str(salida)], stdin=subprocess.PIPE)
    for k, img in enumerate(abrir_fotogramas(s.video, s.an, s.al)):
        if quiero is not None and k not in quiero:
            if s.alfa and k % 6 == 0 and (s.alfa / f"{k:05d}.png").exists():
                s.medir(Image.open(s.alfa / f"{k:05d}.png").convert("L"))
            if k > max(quiero):
                break
            continue
        final = fotograma(s, img, k)
        if quiero is not None:
            f = salida.parent / f"{salida.stem}-{k / s.fps:05.2f}s.jpg"
            final.save(f, quality=88)
            avisar(f"Imagen: {f}")
        else:
            p.stdin.write(final.tobytes())
            if k % 60 == 0:
                avisar(f"{k}/{s.n} fotogramas")
    if quiero is None:
        p.stdin.close()
        if p.wait():
            fallar("ffmpeg no ha podido guardar el vídeo.")
        d = info(salida)
        avisar(f"Listo: {salida} · {d['duracion']:.2f} s · {d['ancho']}x{d['alto']}")


if __name__ == "__main__":
    main()
