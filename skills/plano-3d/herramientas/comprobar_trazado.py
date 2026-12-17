#!/usr/bin/env python3
"""Comprueba el trazado de plano-data.js contra la imagen del plano, sin servidor ni navegador.

Uso:
  python3 herramientas/comprobar_trazado.py plano.png plano-data.js
  python3 herramientas/comprobar_trazado.py plano.png plano-data.js --salida comprobacion

Hace tres cosas:
  1. Revisa los datos y avisa de lo que no cuadra (paredes fuera del plano, muebles fuera de su estancia
     o mirando a una pared, escala imposible, tipos de mueble que no existen…).
  2. Crea comprobacion.html: el plano con el trazado pintado encima (rojo = paredes, azul = ventanas,
     verde = suelos, naranja = muebles con una flecha hacia donde miran). Se abre sin servidor.
  3. Si Pillow está instalado y el plano es PNG o JPG, crea también comprobacion.png para mirarla como imagen.
Sale con código 0 si no hay errores (los avisos no cuentan como error) y 1 si los hay.
"""
import argparse
import base64
import html as _html
import os
import re
import struct
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from leer_datos import leer  # noqa: E402

MUEBLES = {  # tipo: fondo en metros (None = no tiene frente, no se mira hacia dónde apunta)
    "sofa": .95, "mesaCentro": None, "alfombra": None, "muebleTV": .42, "lamparaPie": None,
    "planta": None, "comedor": None, "aparador": .45, "cocinaLineal": .62, "ducha": None,
    "lavabo": .46, "inodoro": .65, "banera": None, "cama": 2.0, "mesilla": None,
    "escritorio": .55, "armario": .6,
}
SUELOS = {"madera", "baldosa", "gres"}
ESTILOS = {"nordico", "moderno", "vacio"}
MIME = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml",
        ".webp": "image/webp", ".gif": "image/gif"}


def medidas_imagen(ruta):
    """Ancho y alto en píxeles de un PNG, JPG, GIF, WebP o SVG, sin librerías."""
    ext = os.path.splitext(ruta)[1].lower()
    with open(ruta, "rb") as f:
        b = f.read()
    if b[:8] == b"\x89PNG\r\n\x1a\n":
        return struct.unpack(">II", b[16:24])
    if b[:6] in (b"GIF87a", b"GIF89a"):
        return struct.unpack("<HH", b[6:10])
    if b[:4] == b"RIFF" and b[8:12] == b"WEBP":
        if b[12:16] == b"VP8X":
            return 1 + int.from_bytes(b[24:27], "little"), 1 + int.from_bytes(b[27:30], "little")
        if b[12:16] == b"VP8 ":
            w, h = struct.unpack("<HH", b[26:30]); return w & 0x3FFF, h & 0x3FFF
        if b[12:16] == b"VP8L":
            v = int.from_bytes(b[21:25], "little"); return (v & 0x3FFF) + 1, ((v >> 14) & 0x3FFF) + 1
    if b[:2] == b"\xff\xd8":
        i = 2
        while i < len(b) - 9:
            if b[i] != 0xFF:
                i += 1; continue
            m = b[i + 1]
            if m in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                h, w = struct.unpack(">HH", b[i + 5:i + 9]); return w, h
            i += 2 + struct.unpack(">H", b[i + 2:i + 4])[0]
    if ext == ".svg" or b.lstrip()[:5] in (b"<?xml", b"<svg "):
        t = b.decode("utf-8", "ignore")
        w = re.search(r'<svg[^>]*\swidth="([\d.]+)', t); h = re.search(r'<svg[^>]*\sheight="([\d.]+)', t)
        if w and h:
            return round(float(w.group(1))), round(float(h.group(1)))
        vb = re.search(r'viewBox="[\d.\-]+[ ,]+[\d.\-]+[ ,]+([\d.]+)[ ,]+([\d.]+)"', t)
        if vb:
            return round(float(vb.group(1))), round(float(vb.group(2)))
    if b[:4] == b"%PDF":
        raise ValueError("El plano es un PDF: pásalo antes a imagen PNG o JPG (una página) y traza sobre esa imagen.")
    raise ValueError("No sé leer las medidas de esta imagen. Usa PNG, JPG o SVG.")


def dentro(x, y, r, margen=0):
    return r[0] - margen <= x <= r[2] + margen and r[1] - margen <= y <= r[3] + margen


def solape(a, b):
    w = min(a[2], b[2]) - max(a[0], b[0]); h = min(a[3], b[3]) - max(a[1], b[1])
    return w * h if w > 0 and h > 0 else 0


def revisar(D, W, H):
    err, avisos = [], []
    px = D.get("px")
    if not isinstance(px, (int, float)) or px <= 0:
        return ["«px» (píxeles por metro) falta o no es un número positivo."], avisos
    for k in ("cx", "cz"):
        if not isinstance(D.get(k), (int, float)):
            err.append(f"Falta «{k}» (centro del dibujo en píxeles).")
    if D.get("estiloInicial") and D["estiloInicial"] not in ESTILOS:
        err.append(f"estiloInicial «{D['estiloInicial']}» no existe: usa 'nordico' o 'moderno'.")
    if D.get("alturaCorte", 1.15) > 1.3:
        avisos.append("alturaCorte pasa de 1,3 m: las paredes taparán el interior.")

    def rects(nombre, minimo=4):
        lista = D.get(nombre) or []
        buenos = []
        for i, r in enumerate(lista, 1):
            if not isinstance(r, list) or len(r) < minimo or not all(isinstance(v, (int, float)) for v in r[:4]):
                err.append(f"{nombre} n.º {i}: tiene que ser [x1, y1, x2, y2…] con números."); continue
            x1, y1, x2, y2 = r[:4]
            if x1 >= x2 or y1 >= y2:
                err.append(f"{nombre} n.º {i} {r[:4]}: x1 tiene que ser menor que x2 e y1 menor que y2."); continue
            if x1 < -2 or y1 < -2 or x2 > W + 2 or y2 > H + 2:
                err.append(f"{nombre} n.º {i} {r[:4]}: se sale del plano ({W} × {H} px)."); continue
            buenos.append(r)
        return buenos

    paredes, ventanas, suelos = rects("paredes"), rects("ventanas"), rects("suelos", 5)
    if not paredes:
        err.append("No hay paredes trazadas.")
    if not suelos:
        avisos.append("No hay suelos: la maqueta saldrá sin suelo.")
    for i, s in enumerate(suelos, 1):
        if s[4] not in SUELOS:
            err.append(f"suelos n.º {i}: «{s[4]}» no existe; usa 'madera', 'baldosa' o 'gres'.")
    for i, v in enumerate(ventanas, 1):
        for j, p in enumerate(paredes, 1):
            if solape(v, p) > 0.5 * (v[2] - v[0]) * (v[3] - v[1]):
                err.append(f"La ventana n.º {i} está también trazada como pared (pared n.º {j}). Un tramo es pared o ventana, nunca las dos.")

    todo = paredes + ventanas
    if todo:
        ancho = (max(r[2] for r in todo) - min(r[0] for r in todo)) / px
        alto = (max(r[3] for r in todo) - min(r[1] for r in todo)) / px
        if not 3 <= max(ancho, alto) <= 60:
            err.append(f"La vivienda mediría {ancho:.1f} × {alto:.1f} m: la escala «px» está mal calibrada.")
        else:
            avisos.append(f"Tamaño total: {ancho:.1f} × {alto:.1f} m. Compáralo con el plano.")

    m2_suelos = sum((s[2] - s[0]) * (s[3] - s[1]) for s in suelos) / px / px
    m2_etiq = 0.0
    for i, e in enumerate(D.get("etiquetas") or [], 1):
        if not isinstance(e, list) or len(e) < 4:
            err.append(f"etiquetas n.º {i}: tiene que ser [nombre, 'm²', x, y, destacada]."); continue
        try:
            m2_etiq += float(re.sub(r"[^\d,.]", "", str(e[1])).replace(",", "."))
        except ValueError:
            pass
        if suelos and not any(dentro(e[2], e[3], s) for s in suelos):
            avisos.append(f"La etiqueta «{e[0]}» no cae encima de ningún suelo.")
    if m2_etiq:
        dif = abs(m2_suelos - m2_etiq) / m2_etiq
        txt = f"Suelos trazados: {m2_suelos:.1f} m² · suma de las etiquetas: {m2_etiq:.1f} m²."
        avisos.append(txt + (" Difieren más de un 20 %: revisa la escala o los suelos." if dif > .2 else ""))

    for i, m in enumerate(D.get("muebles") or [], 1):
        if not isinstance(m, list) or len(m) < 3:
            err.append(f"muebles n.º {i}: tiene que ser [tipo, x, y, giro, {{opciones}}]."); continue
        tipo, x, y = m[0], m[1], m[2]
        giro = m[3] if len(m) > 3 and isinstance(m[3], (int, float)) else 0
        opc = m[4] if len(m) > 4 and isinstance(m[4], dict) else {}
        if tipo not in MUEBLES:
            err.append(f"muebles n.º {i}: «{tipo}» no existe. Tipos: {', '.join(sorted(MUEBLES))}."); continue
        if suelos and not any(dentro(x, y, s, 2) for s in suelos):
            avisos.append(f"{tipo} n.º {i} ({x}, {y}) no está encima de ningún suelo.")
        if any(dentro(x, y, p) for p in paredes):
            err.append(f"{tipo} n.º {i} ({x}, {y}) tiene el centro dentro de una pared.")
        fondo = MUEBLES[tipo]
        if fondo:
            if tipo == "cama":
                fondo = opc.get("l", 2.0)
            import math
            a = math.radians(giro)
            # recorre el tramo de delante del mueble, del borde hasta 15 cm más allá
            delante = [((fondo / 2 + k * .05) * px) for k in range(4)]
            if any(dentro(x + math.sin(a) * d, y + math.cos(a) * d, p) for d in delante for p in paredes):
                err.append(f"{tipo} n.º {i} ({x}, {y}, giro {giro}) mira a una pared: prueba con giro {((giro + 180 + 180) % 360) - 180}.")
    return err, avisos


def pintar_svg(D, W, H):
    h = []
    r = lambda q, f: f'<rect x="{q[0]}" y="{q[1]}" width="{q[2]-q[0]}" height="{q[3]-q[1]}" {f}/>'
    for s in D.get("suelos") or []:
        h.append(r(s, 'fill="rgba(40,170,90,.18)" stroke="#2a5" stroke-dasharray="6 4"'))
    for p in D.get("paredes") or []:
        h.append(r(p, 'fill="rgba(230,40,40,.55)"'))
    for v in D.get("ventanas") or []:
        h.append(r(v, 'fill="rgba(30,120,255,.6)"'))
    import math
    for i, m in enumerate(D.get("muebles") or [], 1):
        t, x, y = m[0], m[1], m[2]; g = m[3] if len(m) > 3 else 0
        a = math.radians(g or 0); dx, dy = math.sin(a) * 40, math.cos(a) * 40
        h.append(f'<circle cx="{x}" cy="{y}" r="7" fill="#f90"/><line x1="{x}" y1="{y}" x2="{x+dx:.0f}" y2="{y+dy:.0f}" '
                 f'stroke="#f90" stroke-width="3"/><text x="{x+9}" y="{y-9}" font-size="13" fill="#b60">{i}·{_html.escape(str(t))}</text>')
    for e in D.get("etiquetas") or []:
        h.append(f'<text x="{e[2]}" y="{e[3]}" font-size="14" font-weight="700" fill="#06c" text-anchor="middle">◆ {_html.escape(str(e[0]))}</text>')
    h.append(f'<circle cx="{D.get("cx",0)}" cy="{D.get("cz",0)}" r="9" fill="none" stroke="#000" stroke-width="2"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" style="position:absolute;inset:0;width:100%;height:100%">{"".join(h)}</svg>'


def pintar_png(plano, D, salida):
    try:
        from PIL import Image, ImageDraw
    except ImportError:
        return False
    if os.path.splitext(plano)[1].lower() not in (".png", ".jpg", ".jpeg", ".webp"):
        return False
    import math
    im = Image.open(plano).convert("RGBA"); capa = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(capa)
    for s in D.get("suelos") or []:
        d.rectangle(s[:4], fill=(40, 170, 90, 45), outline=(34, 136, 68, 255))
    for p in D.get("paredes") or []:
        d.rectangle(p[:4], fill=(230, 40, 40, 140))
    for v in D.get("ventanas") or []:
        d.rectangle(v[:4], fill=(30, 120, 255, 155))
    for i, m in enumerate(D.get("muebles") or [], 1):
        x, y = m[1], m[2]; a = math.radians((m[3] if len(m) > 3 else 0) or 0)
        d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(255, 150, 0, 255))
        d.line([x, y, x + math.sin(a) * 40, y + math.cos(a) * 40], fill=(255, 150, 0, 255), width=4)
        d.text((x + 9, y - 20), f"{i}.{m[0]}", fill=(170, 90, 0, 255))
    Image.alpha_composite(im, capa).convert("RGB").save(salida)
    return True


def main():
    ap = argparse.ArgumentParser(description="Comprueba el trazado del plano.")
    ap.add_argument("plano", help="imagen del plano (PNG, JPG o SVG)")
    ap.add_argument("datos", help="plano-data.js")
    ap.add_argument("--salida", default="comprobacion", help="nombre base de los archivos que crea")
    a = ap.parse_args()
    try:
        W, H = medidas_imagen(a.plano)
        D = leer(a.datos)
    except (OSError, ValueError) as e:
        sys.exit(f"ERROR: {e}")

    err, avisos = revisar(D, W, H)
    with open(a.plano, "rb") as f:
        uri = f"data:{MIME.get(os.path.splitext(a.plano)[1].lower(), 'image/png')};base64,{base64.b64encode(f.read()).decode()}"
    lista = "".join(f"<li class=e>{_html.escape(x)}</li>" for x in err) + "".join(f"<li>{_html.escape(x)}</li>" for x in avisos)
    with open(a.salida + ".html", "w", encoding="utf-8") as f:
        f.write(f"""<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Comprobar trazado</title>
<style>body{{margin:0;font:14px/1.4 system-ui,sans-serif;background:#f3f3f3;color:#222}}header{{padding:12px 16px;background:#fff;border-bottom:1px solid #ddd}}
.e{{color:#c00;font-weight:600}}#l{{position:relative;display:inline-block;margin:16px}}#l img{{display:block;max-width:calc(100vw - 32px);height:auto}}</style></head>
<body><header><b>Comprobar trazado</b> · rojo = paredes · azul = ventanas · verde = suelos · naranja = muebles (la flecha es el frente)
<ul>{lista or '<li>Todo cuadra.</li>'}</ul></header><div id="l"><img src="{uri}" alt="Plano">{pintar_svg(D, W, H)}</div></body></html>""")

    print(f"Plano: {W} × {H} px · {len(D.get('paredes') or [])} paredes · {len(D.get('ventanas') or [])} ventanas · "
          f"{len(D.get('suelos') or [])} suelos · {len(D.get('muebles') or [])} muebles")
    for x in err:
        print("ERROR:", x)
    for x in avisos:
        print("Aviso:", x)
    print(f"Creado {a.salida}.html (el plano con el trazado encima).")
    if pintar_png(a.plano, D, a.salida + ".png"):
        print(f"Creado {a.salida}.png: míralo y comprueba que lo rojo cae sobre los muros negros.")
    print("RESULTADO:", "hay que corregir los errores" if err else "sin errores")
    sys.exit(1 if err else 0)


if __name__ == "__main__":
    main()
