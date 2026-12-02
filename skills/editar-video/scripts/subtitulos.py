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
"""
from __future__ import annotations

import argparse
import re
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
    eventos, srt = [], []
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
            continue
        for k, p in enumerate(grupo):  # la palabra que suena, en el color de acento
            a = ini if k == 0 else p["i"]
            b = grupo[k + 1]["i"] if k + 1 < len(grupo) else fin
            if b <= a:
                continue
            partes = [(f"{{\\c{resaltado}}}{t}{{\\c{blanco}}}" if j == k else t) for j, t in enumerate(textos)]
            eventos.append(f"Dialogue: 0,{ts_ass(a)},{ts_ass(b)},Sub,,0,0,0,,{pos_tag}{' '.join(partes)}")

    ass = video.with_suffix(".ass")
    ass.write_text(cab + "\n".join(eventos) + "\n", encoding="utf-8")
    video.with_suffix(".srt").write_text("\n".join(srt), encoding="utf-8")
    avisar(f"Subtítulos: {len(grupos)} grupos · fuente {fuente} {tamano} px · altura {pos:.0f} % · "
           f"{'resaltado ' + resaltado_hex if resaltar else 'sin resaltado'}")
    if args.solo_archivo:
        avisar(f"Archivos: {ass.name} y {ass.with_suffix('.srt').name}")
        return

    salida = Path(args.salida).expanduser().resolve() if args.salida else carpeta / f"{video.stem}-subtitulado.mp4"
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
