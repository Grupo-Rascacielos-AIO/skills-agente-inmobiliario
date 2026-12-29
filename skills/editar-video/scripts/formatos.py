"""Saca un anuncio en los tres formatos de Meta, cada uno con sus subtítulos colocados en su sitio.

Uso:
    python formatos.py CARPETA/montado.mp4 [--titular "Tu casa lleva meses a la venta"] [--segundos-titular 12]
                       [--centro-y 0.42] [--centro-x 0.5] [--fondo "#1F3A5F"] [--solo 9x16,4x5,16x9]

Parte del vídeo montado SIN subtítulos que deja montar.py (y de su .palabras.json).

  9:16  Reels e Historias   1080 x 1920   el vídeo tal cual
  4:5   feed                1080 x 1350   quita un poco de arriba y de abajo (--centro-y dice por dónde)
  16:9  horizontal          1920 x 1080   si se grabó en vertical, a pantalla dividida: el texto animado a la
                                          izquierda, sobre el color de la marca, y la persona a la derecha

Si el vídeo se grabó en horizontal, el 16:9 sale entero y los otros dos se recortan alrededor de --centro-x.

--titular: una frase corta fija al principio (en 9:16 y 4:5, arriba; en 16:9, encima del texto animado).
La voz va tal cual. El vídeo de partida no se toca.
Si el ffmpeg instalado no sabe leer .ass (el de Homebrew en Mac), dibuja los mismos textos con Pillow.
"""
from __future__ import annotations

import argparse
import re
import sys
import tempfile
from pathlib import Path

from comun import (avisar, correcciones, duraciones, ejecutar, fallar, info_video, leer_estilo, leer_json,
                   leer_marca)
from subtitulos import agrupar, aplicar_correcciones, buscar_fuente, color_ass, ffmpeg_lee_ass, limpiar, ts_ass

TAM = {"9x16": (1080, 1920), "4x5": (1080, 1350), "16x9": (1920, 1080)}
PERSONA_16X9 = 864  # ancho de la mitad derecha: la persona en 4:5 a toda la altura


def es_hex(t: str) -> bool:
    return bool(re.fullmatch(r"#?[0-9A-Fa-f]{6}", (t or "").strip()))


def con_almohadilla(t: str) -> str:
    return "#" + t.strip().lstrip("#")


def claro(hexa: str) -> bool:
    h = hexa.lstrip("#")
    r, g, b = (int(h[k:k + 2], 16) for k in (0, 2, 4))
    return (0.299 * r + 0.587 * g + 0.114 * b) > 150


def recorte(an: int, al: int, prop: float, cx: float, cy: float) -> str:
    """Trozo más grande con la proporción pedida, alrededor de (cx, cy), sin salirse de la imagen."""
    if an / al > prop:
        w, h = round(al * prop), al
    else:
        w, h = an, round(an / prop)
    w, h = w - w % 2, h - h % 2
    x = max(0, min(an - w, round(cx * an - w / 2)))
    y = max(0, min(al - h, round(cy * al - h / 2)))
    return f"crop={w}:{h}:{x}:{y}"


def partir(texto: str, letras: int) -> str:
    lineas, actual = [], ""
    for p in texto.split():
        if actual and len(actual) + 1 + len(p) > letras:
            lineas.append(actual)
            actual = p
        else:
            actual = f"{actual} {p}".strip()
    return r"\N".join(lineas + [actual])


def dibujar_con_pillow(video: Path, salida: Path, vf: str, subs: list, titular: dict | None, est: dict) -> None:
    """subs = [(inicio, fin, [[(texto, color o None si aún no se ve), …], …líneas])]. Una imagen por cambio."""
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        fallar("Falta Pillow para dibujar los subtítulos. Instálalo con:  " + sys.executable + " -m pip install pillow")
    archivo = buscar_fuente(est["fuente"], video.parent)

    def letra(tam: int):
        # el tamaño de un .ass es el alto entero de la línea; en Pillow, el de la letra: se igualan aquí
        f = ImageFont.truetype(archivo, tam)
        return f.font_variant(size=max(12, round(tam * tam / sum(f.getmetrics()))))

    f_sub = letra(est["tam"])

    def lienzo(lineas, con_titular: bool):
        img = Image.new("RGBA", (est["W"], est["H"]), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        if con_titular:
            ft, alto = letra(titular["tam"]), titular["tam"]
            ls = titular["lineas"]
            y0 = titular["y"] - alto * (len(ls) - 1) / 2
            for pasada in ("caja", "texto"):
                for n, t in enumerate(ls):
                    y, medio = y0 + n * alto, ft.getlength(t) / 2
                    if pasada == "caja":
                        d.rectangle([titular["x"] - medio - 16, y - alto / 2 - 16, titular["x"] + medio + 16,
                                     y + alto / 2 + 16], fill="#FFFFFF")
                    else:
                        d.text((titular["x"], y), t, font=ft, anchor="mm", fill="#1C1A17")
        if lineas:
            f = f_sub
            ancho = lambda ln, f: sum(f.getlength(t) for t, _ in ln) + f.getlength(" ") * (len(ln) - 1)
            mayor = max(ancho(ln, f) for ln in lineas)
            if mayor > est["util"]:  # una palabra muy larga: se encoge para que no se salga
                f = f.font_variant(size=max(12, int(f.size * est["util"] / mayor)))
            y0 = est["y"] - est["tam"] * (len(lineas) - 1) / 2
            for pasada in ("borde", "letra") if est["con"] else ("letra",):
                for n, ln in enumerate(lineas):
                    x, y = est["x"] - ancho(ln, f) / 2, y0 + n * est["tam"]
                    for t, color in ln:
                        if color and pasada == "borde":
                            d.text((x, y), t, font=f, anchor="lm", fill=est["borde"], stroke_width=est["con"],
                                   stroke_fill=est["borde"])
                        elif color:
                            d.text((x, y), t, font=f, anchor="lm", fill=color)
                        x += f.getlength(t) + f.getlength(" ")
        return img

    fin_t = titular["fin"] if titular else 0.0
    cambios = sorted({0.0, fin_t, est["dur"] + 1} | {t for a, b, _ in subs for t in (a, b) if t < est["dur"]})
    with tempfile.TemporaryDirectory() as tmp:
        tmp, lista = Path(tmp), ["ffconcat version 1.0"]
        for n, (a, b) in enumerate(zip(cambios, cambios[1:])):
            if b - a < 0.001:
                continue
            medio = (a + b) / 2
            lineas = next((ls for i, f, ls in subs if i <= medio < f), None)
            lienzo(lineas, medio < fin_t).save(tmp / f"t{n:05d}.png", compress_level=1)
            lista += [f"file t{n:05d}.png", f"duration {b - a:.4f}"]
            ultimo = f"file t{n:05d}.png"
        (tmp / "lista.txt").write_text("\n".join(lista + [ultimo]) + "\n", encoding="utf-8")
        ejecutar(["ffmpeg", "-y", "-v", "error", "-i", str(video), "-f", "concat", "-safe", "0", "-i", "lista.txt",
                  "-filter_complex", f"[0:v]{vf}[b];[1:v]format=rgba[s];[b][s]overlay=0:0:eof_action=pass[v]",
                  "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-preset", "fast", "-crf", "18",
                  "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", str(salida)], cwd=tmp)


def main() -> None:
    ap = argparse.ArgumentParser(description="El anuncio en 9:16, 4:5 y 16:9, con subtítulos.")
    ap.add_argument("video")
    ap.add_argument("--titular", default="")
    ap.add_argument("--segundos-titular", type=float, default=12)
    ap.add_argument("--centro-x", type=float, default=0.5)
    ap.add_argument("--centro-y", type=float, default=0.42)
    ap.add_argument("--fondo", default="")
    ap.add_argument("--solo", default="9x16,4x5,16x9")
    args = ap.parse_args()

    video = Path(args.video).expanduser().resolve()
    carpeta = video.parent
    datos = leer_json(video.with_suffix(".palabras.json"))
    estilo, marca = leer_estilo(), leer_marca()
    palabras = aplicar_correcciones(datos["palabras"], correcciones(estilo))
    if not palabras:
        fallar("No hay palabras para subtitular.")
    pedidos = [f.strip().replace(":", "x") for f in args.solo.split(",") if f.strip()]
    malos = [f for f in pedidos if f not in TAM]
    if malos:
        fallar(f"No conozco el formato {', '.join(malos)}. Usa 9x16, 4x5 o 16x9.")

    info = info_video(video)
    an, al = info["ancho"], info["alto"]
    vertical = al > an
    if not vertical and al < 1920:
        avisar("AVISO: grabado en horizontal por debajo de 4K. El 9:16 y el 4:5 saldrán algo borrosos.")
    dur, _ = duraciones(video)

    fuente = estilo["subtitulos_fuente"] or marca.get("tipografia_texto") or "Arial"
    acento = estilo["subtitulos_resaltado"] or marca.get("color_acento", "")
    acento = con_almohadilla(acento) if es_hex(acento) else "#FFD400"
    fondo = args.fondo or marca.get("color_principal") or marca.get("color_oscuro") or ""
    fondo = con_almohadilla(fondo) if es_hex(fondo) else "#1C1A17"
    tinta = "#1C1A17" if claro(fondo) else "#FFFFFF"
    if acento.lower() == fondo.lower():
        acento = tinta
    mayus = estilo["subtitulos_mayusculas"].lower().startswith("s")
    maximo = max(1, min(6, int(float(estilo["subtitulos_palabras"]))))
    fuentes = ":fontsdir=fuentes" if (carpeta / "fuentes").is_dir() else ""
    con_ass = ffmpeg_lee_ass()
    hexa = lambda h, x: con_almohadilla(h) if es_hex(h) else x
    hechos = []

    for f in pedidos:
        W, H = TAM[f]
        partido = f == "16x9" and vertical
        if partido:
            tam, letra, sombra = 96, color_ass(tinta, "#FFFFFF"), 0
            grupos = agrupar(palabras, 7, 38)
            x_txt, y_txt, ancho_letras = (W - PERSONA_16X9) // 2, H // 2 + (60 if args.titular else 0), 17
        else:
            tam = round(1080 * float(estilo["subtitulos_tamano"]) / 100)
            letra, sombra = color_ass(estilo["subtitulos_color"], "#FFFFFF"), 1
            grupos = agrupar(palabras, maximo if f != "16x9" else maximo + 2, 18 if f != "16x9" else 32)
            pos = 86 if f == "16x9" else (float(estilo["subtitulos_posicion_vertical"]) if f == "9x16" else 72)
            x_txt, y_txt, ancho_letras = W // 2, round(H * pos / 100), 99
        borde = color_ass(estilo["subtitulos_borde"], "#000000")
        con = 0 if partido else max(2, round(tam * 0.09))
        res = color_ass(acento, "#FFD400")
        # Titular: caja blanca con letra oscura. BorderStyle 3 pinta la caja con el color de borde.
        ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,{fuente},{tam},{letra},{letra},{borde},&H64000000,-1,0,0,0,100,100,0,0,1,{con},{sombra * 3},5,0,0,0,1
Style: Tit,{fuente},{54 if f != '16x9' else 50},&H00171A1C,&H00171A1C,&H00FFFFFF,&H00FFFFFF,-1,0,0,0,100,100,0,0,3,16,0,5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
        ev, dib, tit_pil = [], [], None
        base_hex = tinta if partido else hexa(estilo["subtitulos_color"], "#FFFFFF")
        if args.titular:
            y_tit = {"9x16": 0.19, "4x5": 0.14, "16x9": 0.17}[f] * H
            x_tit = x_txt if partido else W // 2
            fin_t = dur if partido else min(dur, args.segundos_titular)
            limpio = limpiar(args.titular, False)
            # si no cabe en una línea, dos parecidas en vez de dejar una palabra suelta
            tit = partir(limpio, 28 if len(limpio) <= 28 else min(28, len(limpio) // 2 + 4))
            ev.append(f"Dialogue: 1,{ts_ass(0)},{ts_ass(fin_t)},Tit,,0,0,0,,{{\\an5\\pos({x_tit},{round(y_tit)})}}{tit}")
        if args.titular:
            tit_pil = {"lineas": tit.split(r"\N"), "x": x_tit, "y": round(y_tit), "fin": fin_t,
                       "tam": 54 if f != "16x9" else 50}
        for g, grupo in enumerate(grupos):
            ini = grupo[0]["i"]
            fin = grupo[-1]["f"] + (0.6 if partido else 0.25)
            if g + 1 < len(grupos):
                fin = min(fin, grupos[g + 1][0]["i"])
            fin = max(fin, ini + 0.3)
            textos = [limpiar(p["p"], mayus) for p in grupo]
            marcas = partir(" ".join(textos), ancho_letras).replace(r"\N", " \\N ").split(" ")
            for k, p in enumerate(grupo):
                a = ini if k == 0 else p["i"]
                b = grupo[k + 1]["i"] if k + 1 < len(grupo) else fin
                if b <= a:
                    continue
                piezas, j, lineas = [], 0, [[]]
                for m in marcas:
                    if m == r"\N":
                        piezas.append(m)
                        lineas.append([])
                        continue
                    if j == k:
                        piezas.append(f"{{\\c{res}}}{m}{{\\c{letra}}}")
                    elif partido and j > k:  # en la pantalla dividida las palabras van apareciendo
                        piezas.append(f"{{\\alpha&HFF&}}{m}{{\\alpha&H00&}}")
                    else:
                        piezas.append(m)
                    lineas[-1].append((m, acento if j == k else None if partido and j > k else base_hex))
                    j += 1
                dib.append((a, b, lineas))
                entra = r"\fscx94\fscy94\t(0,120,\fscx100\fscy100)" if partido and k == 0 else ""
                texto = " ".join(piezas).replace(r" \N ", r"\N")
                ev.append(f"Dialogue: 0,{ts_ass(a)},{ts_ass(b)},Sub,,0,0,0,,{{\\an5\\pos({x_txt},{y_txt}){entra}}}{texto}")
        if partido:
            r = recorte(an, al, PERSONA_16X9 / H, args.centro_x, args.centro_y)
            vf = (f"{r},scale={PERSONA_16X9}:{H}:flags=lanczos,setsar=1,"
                  f"pad={W}:{H}:{W - PERSONA_16X9}:0:color=0x{fondo.lstrip('#')}")
        else:
            r = recorte(an, al, W / H, args.centro_x, args.centro_y if f == "4x5" else 0.5)
            vf = f"{r},scale={W}:{H}:flags=lanczos,setsar=1"
        base = re.sub(r"[-_ ]?montado$", "", video.stem) or "anuncio"
        salida = carpeta / f"{base}-{f}.mp4"
        avisar(f"Formato {f}…")
        if con_ass:
            ruta_ass = carpeta / f"_{f}.ass"
            ruta_ass.write_text(ass + "\n".join(ev) + "\n", encoding="utf-8")
            ejecutar(["ffmpeg", "-y", "-v", "error", "-i", video.name, "-vf", f"{vf},ass={ruta_ass.name}{fuentes}",
                      "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy",
                      "-movflags", "+faststart", salida.name], cwd=carpeta)
            ruta_ass.unlink()
        else:
            dibujar_con_pillow(video, salida, vf, dib, tit_pil, {
                "fuente": fuente, "W": W, "H": H, "tam": tam, "x": x_txt, "y": y_txt, "con": con, "dur": dur,
                "util": (W - PERSONA_16X9 if partido else W) - 80,
                "borde": hexa(estilo["subtitulos_borde"], "#000000")})
        dv, da = duraciones(salida)
        hechos.append(salida.name)
        avisar(f"  {salida.name} · {W}x{H} · imagen {dv:.2f} s · sonido {da:.2f} s")
    avisar("Listos: " + ", ".join(hechos))


if __name__ == "__main__":
    main()
