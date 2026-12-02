"""Funciones compartidas por los scripts de la skill editar-video.

Solo usa la biblioteca estándar de Python (y numpy donde se indica).
Funciona en Mac y en Windows: rutas con pathlib y ffmpeg llamado con una lista de argumentos.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

# Se pueden cambiar con variables de entorno (útil para probar sin tocar los archivos del agente)
ESTILO = Path(os.environ.get("MI_ESTILO_VIDEO", Path.home() / ".claude" / "mi-estilo-video.md"))
MARCA = Path(os.environ.get("MI_MARCA_INMOBILIARIA", Path.home() / ".claude" / "mi-marca-inmobiliaria.md"))

# Valores por defecto del estilo (los pisa ~/.claude/mi-estilo-video.md)
ESTILO_POR_DEFECTO = {
    "subtitulos": "si",
    "subtitulos_fuente": "",
    "subtitulos_tamano": "7.5",
    "subtitulos_posicion_vertical": "62",
    "subtitulos_posicion_horizontal": "86",
    "subtitulos_mayusculas": "no",
    "subtitulos_palabras": "3",
    "subtitulos_color": "#FFFFFF",
    "subtitulos_borde": "#000000",
    "subtitulos_resaltado": "",
    "pausa_detectar": "0.6",
    "pausa_maxima": "0.25",
    "coletillas": "o sea, pues, bueno, vale, eh, este, a día de hoy, en plan, digamos, la verdad es que",
    "correcciones": "",
    "reel_formato": "9:16",
    "reel_duracion": "20-60",
}


def avisar(msg: str) -> None:
    print(msg, flush=True)


def fallar(msg: str) -> None:
    print(f"ERROR: {msg}", file=sys.stderr, flush=True)
    sys.exit(1)


def herramienta(nombre: str) -> str:
    ruta = shutil.which(nombre)
    if not ruta:
        fallar(f"No encuentro «{nombre}». Instálalo (ver el paso 1 de la skill) y vuelve a probar.")
    return ruta


def ejecutar(args: list, cwd: Path | None = None) -> subprocess.CompletedProcess:
    """Ejecuta un programa sin pasar por la consola (sin problemas de espacios ni comillas)."""
    args = [str(a) for a in args]
    if args[0] in ("ffmpeg", "ffprobe"):
        args[0] = herramienta(args[0])
        if Path(args[0]).stem == "ffmpeg" and "-nostdin" not in args:
            args.insert(1, "-nostdin")
    res = subprocess.run(args, cwd=str(cwd) if cwd else None, capture_output=True, text=True,
                         encoding="utf-8", errors="replace")
    if res.returncode != 0:
        cola = (res.stderr or "").strip().splitlines()[-15:]
        fallar("Falló: " + " ".join(args[:3]) + " …\n" + "\n".join(cola))
    return res


def info_video(video: Path) -> dict:
    """Ancho, alto (ya girado), fps, duración y canales de audio de un vídeo."""
    res = ejecutar(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", video])
    datos = json.loads(res.stdout)
    v = next((s for s in datos["streams"] if s.get("codec_type") == "video"), None)
    a = next((s for s in datos["streams"] if s.get("codec_type") == "audio"), None)
    if v is None:
        fallar(f"{video} no tiene imagen de vídeo.")
    ancho, alto = int(v["width"]), int(v["height"])
    giro = 0
    for sd in v.get("side_data_list", []) or []:
        if "rotation" in sd:
            giro = int(float(sd["rotation"]))
    if "rotate" in (v.get("tags") or {}):
        giro = int(float(v["tags"]["rotate"]))
    if abs(giro) % 180 == 90:
        ancho, alto = alto, ancho
    def leer_fps(campo: str) -> float:
        try:
            f = float(Fraction(v.get(campo, "0/0")))
        except (ValueError, ZeroDivisionError):
            return 0.0
        return f if 5 <= f <= 121 else 0.0

    nominal, media = leer_fps("r_frame_rate"), leer_fps("avg_frame_rate")
    # La nominal si es razonable; en vídeos de móvil con velocidad variable, la media.
    fps = nominal if nominal and (not media or abs(nominal - media) / media < 0.05) else (media or nominal or 30.0)
    # Redondea fps raros de móvil (29.97 → 30000/1001, 59.94 …) a un valor estándar
    estandar = [Fraction(24000, 1001), Fraction(24), Fraction(25), Fraction(30000, 1001), Fraction(30),
                Fraction(50), Fraction(60000, 1001), Fraction(60)]
    fps = min(estandar, key=lambda x: abs(float(x) - fps))
    duracion = float(datos.get("format", {}).get("duration") or v.get("duration") or 0)
    return {
        "ancho": ancho,
        "alto": alto,
        "fps": fps,
        "duracion": duracion,
        "canales": int(a.get("channels", 2)) if a else 0,
        "audio": a is not None,
    }


def duraciones(video: Path) -> tuple[float, float]:
    """Duración real de la pista de vídeo y de la de audio (en segundos)."""
    res = ejecutar(["ffprobe", "-v", "error", "-show_streams", "-of", "json", video])
    dv = da = 0.0
    for s in json.loads(res.stdout)["streams"]:
        if s.get("codec_type") == "video":
            dv = float(s.get("duration") or 0)
        elif s.get("codec_type") == "audio":
            da = float(s.get("duration") or 0)
    return dv, da


def leer_cabecera(ruta: Path) -> dict:
    """Lee el bloque --- clave: valor --- del principio de un .md (formato fijo de las skills)."""
    if not ruta.exists():
        return {}
    texto = ruta.read_text(encoding="utf-8", errors="replace")
    m = re.match(r"\s*---\s*\n(.*?)\n---", texto, re.S)
    if not m:
        return {}
    datos = {}
    for linea in m.group(1).splitlines():
        if ":" not in linea or linea.strip().startswith("#"):
            continue
        clave, valor = linea.split(":", 1)
        valor = re.sub(r"\s+#\s.*$", "", valor.strip())   # comentarios «  # así»; los colores #1F3A5F se respetan
        valor = valor.strip().strip('"').strip("'").strip()
        datos[clave.strip()] = valor
    return datos


def leer_estilo() -> dict:
    estilo = dict(ESTILO_POR_DEFECTO)
    for k, v in leer_cabecera(ESTILO).items():
        if v != "":
            estilo[k] = v
    return estilo


def leer_marca() -> dict:
    return leer_cabecera(MARCA)


def correcciones(estilo: dict) -> list[tuple[str, str]]:
    """«Cloud=Claude; ideal ista=Idealista» → [("cloud", "Claude"), ("ideal ista", "Idealista")]."""
    pares = []
    for trozo in re.split(r"[;\n]", estilo.get("correcciones", "")):
        if "=" in trozo:
            mal, bien = trozo.split("=", 1)
            if mal.strip() and bien.strip():
                pares.append((mal.strip().lower(), bien.strip()))
    return pares


def tiempo(seg: float) -> str:
    seg = max(0.0, seg)
    m, s = divmod(seg, 60)
    h, m = divmod(int(m), 60)
    if h:
        return f"{h}:{m:02d}:{s:04.1f}".replace(".", ",")
    return f"{m:02d}:{s:04.1f}".replace(".", ",")


def leer_json(ruta: Path) -> dict:
    try:
        return json.loads(Path(ruta).read_text(encoding="utf-8"))
    except FileNotFoundError:
        fallar(f"No existe {ruta}")
    except json.JSONDecodeError as e:
        fallar(f"{ruta} no es un JSON válido (línea {e.lineno}): {e.msg}")


def guardar_json(ruta: Path, datos) -> None:
    Path(ruta).write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")


def audio_16k(video: Path, carpeta: Path) -> Path:
    """Saca el audio a WAV mono 16 kHz (lo usan la transcripción y el ajuste de silencios)."""
    wav = carpeta / "audio16k.wav"
    if not wav.exists() or wav.stat().st_mtime < video.stat().st_mtime:
        ejecutar(["ffmpeg", "-y", "-v", "error", "-i", video, "-vn", "-ac", "1", "-ar", "16000",
                  "-c:a", "pcm_s16le", wav])
    return wav
