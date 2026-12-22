"""Pone subtítulos quemados (siempre visibles) a un vídeo montado.

Uso:
    python subtitulos.py CARPETA/montado.mp4 [--salida montado-subtitulado.mp4] [--solo-archivo]

Lee las palabras de <video>.palabras.json (lo deja montar.py) y el estilo de:
  1. ~/.claude/mi-estilo-video.md      (tamaño, posición, mayúsculas, palabras por grupo, correcciones…)
  2. ~/.claude/mi-marca-inmobiliaria.md (tipografía y color de acento del agente)
Sin ninguno de los dos: Arial en negrita, blanco con borde negro.

Posición: en vídeo vertical, al 62 % de la altura (por encima de la zona que tapan los botones y el texto de
Instagram, TikTok y YouTube Shorts). En horizontal, abajo (86 %).
Si existe la carpeta «fuentes/» junto al vídeo, usa las tipografías que haya dentro (.ttf u .otf).

Deja también un .srt (subtítulos aparte, para YouTube o para revisar el texto) y el .ass (el diseño).
--solo-archivo: crea el .ass y el .srt sin grabar el vídeo (para revisar el texto antes).

Si el ffmpeg instalado no sabe leer .ass (el de Homebrew en Mac viene sin libass), dibuja los mismos subtítulos con
Pillow y los pone encima: el resultado es el mismo y no hay que instalar otro ffmpeg.
"""
from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
import tempfile
import unicodedata
from pathlib import Path

from comun import (avisar, correcciones, duraciones, ejecutar, fallar, info_video, leer_estilo, leer_json,
                   leer_marca)

PUNTUACION_FINAL = re.compile(r"[.!?…:;]$")


def color_ass(hexa: str, por_defecto: str) -> str:
    h = (hexa or "").strip().lstrip("#")
    if not re.fullmatch(r"[0-9A-Fa-f]{6}", h):
        h = por_defecto.lstrip("#")
    r, g, b = h[0:2], h[2:4], h[4:6]
    return f"&H00{b}{g}{r}".upper()


def normal(t: str) -> str:
    t = unicodedata.normalize("NFKD", t.lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"[^\w]", "", t)


def aplicar_correcciones(palabras: list, pares: list) -> list:
    """Cambia palabras mal transcritas. Admite frases: «ideal ista=Idealista» une dos palabras en una."""
    reglas = sorted(((m.split(), b) for m, b in pares), key=lambda x: -len(x[0]))
    salida, k = [], 0
    while k < len(palabras):
        hecho = False
        for mal, bien in reglas:
            n = len(mal)
            trozo = palabras[k:k + n]
            if len(trozo) == n and [normal(p["p"]) for p in trozo] == [normal(x) for x in mal]:
                fin_punt = re.search(r"[^\w]+$", trozo[-1]["p"])
                ini_punt = re.match(r"^[^\w]+", trozo[0]["p"])
                texto = (ini_punt.group(0) if ini_punt else "") + bien + (fin_punt.group(0) if fin_punt else "")
                salida.append({"p": texto, "i": trozo[0]["i"], "f": trozo[-1]["f"]})
                k += n
                hecho = True
                break
        if not hecho:
            salida.append(dict(palabras[k]))
            k += 1
    return salida


def agrupar(palabras: list, maximo: int, max_letras: int) -> list:
    grupos, actual = [], []
    for k, p in enumerate(palabras):
        if actual:
            letras = sum(len(x["p"]) + 1 for x in actual) + len(p["p"])
            hueco = p["i"] - actual[-1]["f"]
            if len(actual) >= maximo or letras > max_letras or hueco > 0.35 or PUNTUACION_FINAL.search(actual[-1]["p"]):
                grupos.append(actual)
                actual = []
        actual.append(p)
    if actual:
        grupos.append(actual)
    return grupos


def limpiar(t: str, mayusculas: bool) -> str:
    t = t.replace("{", "(").replace("}", ")")
    t = re.sub(r"[,.;:]+$", "", t)  # sin comas ni puntos al final de cada palabra: se lee mejor
    return t.upper() if mayusculas else t


def ts_ass(s: float) -> str:
    s = max(0.0, s)
    h = int(s // 3600)
    m = int(s % 3600 // 60)
    return f"{h}:{m:02d}:{s % 60:05.2f}"


def ts_srt(s: float) -> str:
    s = max(0.0, s)
    ms = int(round(s * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def ffmpeg_lee_ass() -> bool:
    ruta = shutil.which("ffmpeg")
    if not ruta:
        return False
    filtros = subprocess.run([ruta, "-nostdin", "-hide_banner", "-filters"], capture_output=True, text=True).stdout
    return " ass " in filtros


def buscar_fuente(nombre: str, carpeta: Path) -> str:
    """Archivo de la tipografía en negrita: primero «fuentes/», después las del ordenador."""
    from PIL import ImageFont
    casa = Path.home()
    propias = [carpeta / "fuentes"]
    sistema = [casa / "Library/Fonts", Path("/Library/Fonts"), Path("/System/Library/Fonts/Supplemental"),
               Path("/System/Library/Fonts"), Path("C:/Windows/Fonts"),
               casa / "AppData/Local/Microsoft/Windows/Fonts", Path("/usr/share/fonts")]
    mejor, nota_mejor = "", -1
    buscado = normal(nombre)
    for k, lugar in enumerate(propias + sistema):
        if not lugar.is_dir():
            continue
        for f in sorted(lugar.rglob("*")):
            if f.suffix.lower() not in (".ttf", ".otf", ".ttc"):
                continue
            if buscado[:4] not in normal(f.stem) and k > 0:
                continue
            try:
                familia, corte = ImageFont.truetype(str(f), 20).getname()
            except OSError:
                continue
            corte = (corte or "").lower()
            if "italic" in corte or "oblique" in corte:
                continue
            nota = (4 if normal(familia) == buscado else 0) + (2 if k == 0 else 0)
            nota += 3 if corte in ("bold", "extrabold", "extra bold") else (1 if "bold" in corte else 0)
            if (normal(familia) == buscado or k == 0) and nota > nota_mejor:
                mejor, nota_mejor = str(f), nota
    if mejor:
        return mejor
    if buscado != "arial":
        avisar(f"No encuentro la tipografía «{nombre}»: uso Arial (puedes dejar su .ttf en «fuentes/»).")
        return buscar_fuente("Arial", carpeta)
    fallar("No encuentro ninguna tipografía. Deja un archivo .ttf en la carpeta «fuentes/» junto al vídeo.")
    return ""


def grabar_con_pillow(video: Path, salida: Path, dibujos: list, est: dict) -> None:
    """dibujos = [(inicio, fin, [(texto, color_hex), …]), …]. Una imagen por golpe y ffmpeg las pone encima."""
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        fallar("Falta Pillow para dibujar los subtítulos. Instálalo con:  " + sys.executable + " -m pip install pillow")
    letra = ImageFont.truetype(buscar_fuente(est["fuente"], video.parent), est["tamano"])
    borde = max(2, round(est["tamano"] * 0.09))
    franja = est["tamano"] * 2 + borde * 2
    franja += franja % 2
    util = est["ancho"] - 2 * est["margen"]
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        Image.new("RGBA", (est["ancho"], franja), (0, 0, 0, 0)).save(tmp / "vacio.png")
        lista, reloj = ["ffconcat version 1.0"], 0.0

        def poner(nombre: str, dura: float) -> None:
            lista.extend([f"file {nombre}", f"duration {dura:.4f}"])

        for n, (a, b, trozos) in enumerate(dibujos):
            if a > reloj + 0.001:
                poner("vacio.png", a - reloj)
                reloj = a
            if b <= reloj:
                continue
            espacio = letra.getlength(" ")
            total = sum(letra.getlength(t) for t, _ in trozos) + espacio * (len(trozos) - 1)
            f, esp = letra, espacio
            if total > util:  # una palabra muy larga: se encoge para que no se salga
                f = letra.font_variant(size=max(12, int(est["tamano"] * util / total)))
                esp = f.getlength(" ")
                total = sum(f.getlength(t) for t, _ in trozos) + esp * (len(trozos) - 1)
            img = Image.new("RGBA", (est["ancho"], franja), (0, 0, 0, 0))
            d = ImageDraw.Draw(img)
            x0 = (est["ancho"] - total) / 2
            for pasada in ("borde", "letra"):
                x = x0
                for t, color in trozos:
                    if pasada == "borde":
                        d.text((x, franja / 2), t, font=f, anchor="lm", fill=est["borde"], stroke_width=borde,
                               stroke_fill=est["borde"])
                    else:
                        d.text((x, franja / 2), t, font=f, anchor="lm", fill=color)
                    x += f.getlength(t) + esp
            img.save(tmp / f"g{n:05d}.png")
            poner(f"g{n:05d}.png", b - reloj)
            reloj = b
        poner("vacio.png", 1.0)
        lista.append("file vacio.png")
        (tmp / "lista.txt").write_text("\n".join(lista) + "\n", encoding="utf-8")
        ejecutar(["ffmpeg", "-y", "-v", "error", "-i", str(video), "-f", "concat", "-safe", "0", "-i", "lista.txt",
                  "-filter_complex", f"[1:v]format=rgba[s];[0:v][s]overlay=0:{est['y'] - franja // 2}:eof_action=pass[v]",
                  "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                  "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", str(salida)], cwd=tmp)


def main() -> None:
    ap = argparse.ArgumentParser(description="Subtítulos quemados con el estilo del agente.")
    ap.add_argument("video")
    ap.add_argument("--salida")
    ap.add_argument("--solo-archivo", action="store_true")
    args = ap.parse_args()

    video = Path(args.video).expanduser().resolve()
    carpeta = video.parent
    datos = leer_json(video.with_suffix(".palabras.json"))
    palabras = datos["palabras"]
    if not palabras:
        fallar("No hay palabras para subtitular.")
    estilo, marca = leer_estilo(), leer_marca()
    info = info_video(video)
    an, al = info["ancho"], info["alto"]
    vertical = al > an

    fuente = estilo["subtitulos_fuente"] or marca.get("tipografia_texto") or "Arial"
    lado_corto = min(an, al)
    tamano = round(lado_corto * float(estilo["subtitulos_tamano"]) / 100)
    pos = float(estilo["subtitulos_posicion_vertical" if vertical else "subtitulos_posicion_horizontal"])
    y = round(al * pos / 100)
    mayus = estilo["subtitulos_mayusculas"].lower().startswith("s")
    maximo = max(1, min(6, int(float(estilo["subtitulos_palabras"]))))
    max_letras = 18 if vertical else 32
    blanco = color_ass(estilo["subtitulos_color"], "#FFFFFF")
    borde = color_ass(estilo["subtitulos_borde"], "#000000")
    resaltado_hex = estilo["subtitulos_resaltado"] or marca.get("color_acento", "")
    resaltar = bool(re.fullmatch(r"#?[0-9A-Fa-f]{6}", resaltado_hex.strip())) and resaltado_hex.lower() not in ("no",)
    resaltado = color_ass(resaltado_hex, "#FFD400")

    palabras = aplicar_correcciones(palabras, correcciones(estilo))
    grupos = agrupar(palabras, maximo, max_letras)

    margen = round(an * 0.08)
    cab = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {an}
PlayResY: {al}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,{fuente},{tamano},{blanco},{blanco},{borde},&H64000000,-1,0,0,0,100,100,0,0,1,{max(2, round(tamano * 0.09))},{max(1, round(tamano * 0.04))},5,{margen},{margen},0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    eventos, srt, dibujos = [], [], []
    hexa = lambda h, x: h if re.fullmatch(r"#[0-9A-Fa-f]{6}", (h or "").strip()) else x
    color_base, color_vivo = hexa(estilo["subtitulos_color"], "#FFFFFF"), "#" + resaltado_hex.strip().lstrip("#")
    for g, grupo in enumerate(grupos):
        ini = grupo[0]["i"]
        fin = grupo[-1]["f"] + 0.25
        if g + 1 < len(grupos):
            fin = min(fin, grupos[g + 1][0]["i"])
        fin = max(fin, ini + 0.3)
        textos = [limpiar(p["p"], mayus) for p in grupo]
        srt.append(f"{len(srt) + 1}\n{ts_srt(ini)} --> {ts_srt(fin)}\n{' '.join(textos)}\n")
        pos_tag = f"{{\\an5\\pos({an // 2},{y})}}"
        if not resaltar or len(grupo) == 1:
            eventos.append(f"Dialogue: 0,{ts_ass(ini)},{ts_ass(fin)},Sub,,0,0,0,,{pos_tag}{' '.join(textos)}")
            dibujos.append((ini, fin, [(t, color_base) for t in textos]))
            continue
        for k, p in enumerate(grupo):  # la palabra que suena, en el color de acento
            a = ini if k == 0 else p["i"]
            b = grupo[k + 1]["i"] if k + 1 < len(grupo) else fin
            if b <= a:
                continue
            partes = [(f"{{\\c{resaltado}}}{t}{{\\c{blanco}}}" if j == k else t) for j, t in enumerate(textos)]
            eventos.append(f"Dialogue: 0,{ts_ass(a)},{ts_ass(b)},Sub,,0,0,0,,{pos_tag}{' '.join(partes)}")
            dibujos.append((a, b, [(t, color_vivo if j == k else color_base) for j, t in enumerate(textos)]))

    ass = video.with_suffix(".ass")
    ass.write_text(cab + "\n".join(eventos) + "\n", encoding="utf-8")
    video.with_suffix(".srt").write_text("\n".join(srt), encoding="utf-8")
    avisar(f"Subtítulos: {len(grupos)} grupos · fuente {fuente} {tamano} px · altura {pos:.0f} % · "
           f"{'resaltado ' + resaltado_hex if resaltar else 'sin resaltado'}")
    if args.solo_archivo:
        avisar(f"Archivos: {ass.name} y {ass.with_suffix('.srt').name}")
        return

    salida = Path(args.salida).expanduser().resolve() if args.salida else carpeta / f"{video.stem}-subtitulado.mp4"
    if not ffmpeg_lee_ass():
        grabar_con_pillow(video, salida, dibujos, {
            "fuente": fuente, "tamano": tamano, "ancho": an, "margen": margen, "y": y,
            "borde": hexa(estilo["subtitulos_borde"], "#000000")})
        dv, da = duraciones(salida)
        avisar(f"Listo: {salida} · imagen {dv:.3f} s · sonido {da:.3f} s")
        return
    filtro = f"ass={ass.name}"
    if (carpeta / "fuentes").is_dir():
        filtro += ":fontsdir=fuentes"
    # Se ejecuta dentro de la carpeta y con nombres relativos: así funciona igual en Windows (C:\...).
    ejecutar(["ffmpeg", "-y", "-v", "error", "-i", video.name, "-vf", filtro, "-c:v", "libx264", "-preset", "medium",
              "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", str(salida)],
             cwd=carpeta)
    dv, da = duraciones(salida)
    avisar(f"Listo: {salida} · imagen {dv:.3f} s · sonido {da:.3f} s")


if __name__ == "__main__":
    main()
