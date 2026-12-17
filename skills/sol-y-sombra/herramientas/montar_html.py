#!/usr/bin/env python3
"""Monta la página de sol y sombra en UN SOLO archivo HTML, para enseñarla en el chat o subirla a una web.

Uso (desde cualquier sitio):
  python3 herramientas/montar_html.py <carpeta-de-la-vivienda> sol.html
  python3 herramientas/montar_html.py <carpeta-de-la-vivienda> sol.html --titulo "Ático en la calle Mayor"

La carpeta tiene que tener plano-data.js y sol-data.js. Mete dentro del HTML el motor, la pieza de three.js
(motor/vendor/OrbitControls.js), los datos y, si `logo` apunta a un archivo de la carpeta, el logo.
Lo único que se carga de fuera es three.min.js desde cdnjs.cloudflare.com (versión fija r128), que funciona
en la vista previa de la app de Claude. Solo usa la biblioteca estándar de Python.
"""
import argparse
import base64
import html
import mimetypes
import os
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THREE_CDN = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"


def texto(ruta):
    with open(ruta, encoding="utf-8") as f:
        return f.read()


def script(codigo):
    return "<script>\n" + codigo.replace("</script", "<\\/script") + "\n</script>"


def main():
    ap = argparse.ArgumentParser(description="Monta sol y sombra en un solo HTML.")
    ap.add_argument("carpeta", help="carpeta de la vivienda (con plano-data.js y sol-data.js)")
    ap.add_argument("salida", help="archivo HTML que se crea (p. ej. sol.html)")
    ap.add_argument("--titulo", default="Sol y sombra", help="título de la pestaña del navegador")
    a = ap.parse_args()

    datos = {}
    for n in ("plano-data.js", "sol-data.js"):
        ruta = os.path.join(a.carpeta, n)
        if not os.path.isfile(ruta):
            sys.exit(f"Falta {n} en {a.carpeta}")
        datos[n] = texto(ruta)
    if "PLANO_DATA" not in datos["plano-data.js"]:
        sys.exit("plano-data.js no define window.PLANO_DATA")

    # Logo local → dentro del HTML (si es una URL de otra web, se deja tal cual)
    m = re.search(r"""logo\s*:\s*(['"])([^'"]+)\1""", datos["sol-data.js"])
    if m and not re.match(r"^(https?:|data:)", m.group(2)):
        ruta = os.path.join(a.carpeta, m.group(2))
        if os.path.isfile(ruta):
            tipo = mimetypes.guess_type(ruta)[0] or "image/png"
            with open(ruta, "rb") as f:
                uri = f"data:{tipo};base64,{base64.b64encode(f.read()).decode()}"
            datos["sol-data.js"] = datos["sol-data.js"].replace(m.group(0), f"logo: '{uri}'", 1)
        else:
            print(f"Aviso: no encuentro el logo «{m.group(2)}» en la carpeta; saldrá sin logo.")

    # Fuentes de Google que se hayan pegado en el index.html de la carpeta
    fuentes = ""
    idx = os.path.join(a.carpeta, "index.html")
    if os.path.isfile(idx):
        fuentes = "\n".join(re.findall(r'<link[^>]+fonts\.(?:googleapis|gstatic)\.com[^>]*>', texto(idx)))

    partes = [
        f'<script src="{THREE_CDN}"></script>',
        script(texto(os.path.join(RAIZ, "motor", "vendor", "OrbitControls.js"))),
        script(datos["plano-data.js"]),
        script(datos["sol-data.js"]),
        script(texto(os.path.join(RAIZ, "motor", "sol-y-sombra.js"))),
    ]
    salida = f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(a.titulo)}</title>
{fuentes}
<style>html,body{{margin:0;background:#f5f2ed;overflow-x:hidden}}</style>
</head>
<body>
<div id="sol-y-sombra"></div>
{chr(10).join(partes)}
</body>
</html>
"""
    with open(a.salida, "w", encoding="utf-8") as f:
        f.write(salida)
    print(f"Hecho: {a.salida} ({os.path.getsize(a.salida) // 1024} KB). Ábrelo en el navegador o enséñalo en el chat.")


if __name__ == "__main__":
    main()
