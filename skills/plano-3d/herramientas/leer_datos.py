"""Lee plano-data.js (window.PLANO_DATA = {...}) y lo devuelve como diccionario de Python.

Solo usa la biblioteca estándar. Entiende comentarios // y /* */, comillas simples o dobles,
claves sin comillas y comas finales, que es como se escribe plano-data.js.
"""
import json
import re


def _a_json(js):
    out, i, n = [], 0, len(js)
    while i < n:
        c = js[i]
        if c in "'\"":  # cadena
            q, j, buf = c, i + 1, []
            while j < n and js[j] != q:
                if js[j] == "\\" and j + 1 < n:
                    buf.append(js[j:j + 2]); j += 2; continue
                buf.append(js[j]); j += 1
            s = "".join(buf)
            if q == "'":
                s = s.replace("\\'", "'").replace('"', '\\"')
            out.append('"' + s + '"'); i = j + 1
        elif js.startswith("//", i):
            j = js.find("\n", i); i = n if j < 0 else j
        elif js.startswith("/*", i):
            j = js.find("*/", i + 2); i = n if j < 0 else j + 2
        else:
            out.append(c); i += 1
    s = "".join(out)
    s = re.sub(r'([{,]\s*)([A-Za-z_$][\w$]*)\s*:', r'\1"\2":', s)   # claves sin comillas
    s = re.sub(r',(\s*[\]}])', r'\1', s)                              # comas finales
    return s


def leer(ruta):
    with open(ruta, encoding="utf-8") as f:
        js = f.read()
    m = re.search(r'PLANO_DATA\s*=\s*', js)
    if not m:
        raise ValueError("No encuentro «window.PLANO_DATA = {» en " + ruta)
    cuerpo = js[m.end():].strip()
    if cuerpo.endswith(";"):
        cuerpo = cuerpo[:-1]
    try:
        return json.loads(_a_json(cuerpo))
    except json.JSONDecodeError as e:
        raise ValueError(f"plano-data.js tiene un error de sintaxis cerca del carácter {e.pos}: {e.msg}") from e
