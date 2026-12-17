#!/usr/bin/env python3
"""Monta la maqueta 3D en UN SOLO archivo HTML, listo para abrir, enseñar en el chat o subir a una web.

Uso:
  python3 herramientas/montar_maqueta.py plano-data.js maqueta.html
  python3 herramientas/montar_maqueta.py plano-data.js maqueta.html --colores "#1f2a2e,#f4efe8,#c8643b" --titulo "Ático en el centro"
  python3 herramientas/montar_maqueta.py plano-data.js seccion.html --solo-seccion   # para pegar en una web que ya existe

Qué hace: mete dentro del HTML el estilo y la sección de plantilla/seccion.html, las piezas de three.js
(motor/vendor/), los datos de la vivienda y el motor. Lo único que se carga de fuera es three.min.js
desde cdnjs.cloudflare.com (versión fija r128), que funciona en la vista previa de la app de Claude.
Solo usa la biblioteca estándar de Python.
"""
import argparse
import html
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.path.insert(0, AQUI)
from leer_datos import leer  # noqa: E402

THREE_CDN = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
VENDOR = ["OrbitControls.js", "RoomEnvironment.js", "RoundedBoxGeometry.js"]
COLOR = re.compile(r"^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$")


def texto(ruta):
    with open(ruta, encoding="utf-8") as f:
        return f.read()


def script(codigo):
    # Evita que un «</script>» dentro del código cierre la etiqueta antes de tiempo
    return "<script>\n" + codigo.replace("</script", "<\\/script") + "\n</script>"


def main():
    ap = argparse.ArgumentParser(description="Monta la maqueta 3D en un solo HTML.")
    ap.add_argument("datos", help="plano-data.js de la vivienda")
    ap.add_argument("salida", help="archivo HTML que se crea (p. ej. maqueta.html)")
    ap.add_argument("--colores", help="tres colores: fondo oscuro, texto claro, acento. Ej: \"#1f2a2e,#f4efe8,#c8643b\"")
    ap.add_argument("--titulo", default="Plano 3D", help="título de la pestaña del navegador")
    ap.add_argument("--solo-seccion", action="store_true", help="solo el bloque para pegar en otra página")
    a = ap.parse_args()

    leer(a.datos)  # si los datos tienen un error, se ve aquí y no en blanco en el navegador
    plantilla = texto(os.path.join(RAIZ, "plantilla", "seccion.html"))
    estilo = re.search(r"<style>.*?</style>", plantilla, re.S).group(0)
    seccion = re.search(r"<section.*?</section>", plantilla, re.S).group(0)

    raiz_css = ""
    if a.colores:
        c = [x.strip() for x in a.colores.split(",")]
        if len(c) != 3 or not all(COLOR.match(x) for x in c):
            sys.exit("--colores necesita tres colores en hexadecimal separados por comas, p. ej. \"#1f2a2e,#f4efe8,#c8643b\"")
        raiz_css = (f"<style>:root{{--color-principal:{c[0]};--color-secundario:{c[1]};"
                    f"--color-acento:{c[2]}}}</style>")

    scripts = [f'<script src="{THREE_CDN}"></script>']
    scripts += [script(texto(os.path.join(RAIZ, "motor", "vendor", v))) for v in VENDOR]
    scripts.append(script(texto(a.datos)))
    scripts.append(script(texto(os.path.join(RAIZ, "motor", "plano3d.js"))))
    bloque = "\n".join([raiz_css, estilo, seccion] + scripts)

    if a.solo_seccion:
        salida = bloque + "\n"
    else:
        salida = f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(a.titulo)}</title>
<style>html,body{{margin:0;background:var(--color-principal,#1f2a2e);overflow-x:hidden}}</style>
</head>
<body>
{bloque}
</body>
</html>
"""
    with open(a.salida, "w", encoding="utf-8") as f:
        f.write(salida)
    print(f"Hecho: {a.salida} ({os.path.getsize(a.salida) // 1024} KB). Ábrelo en el navegador o enséñalo en el chat.")


if __name__ == "__main__":
    main()
