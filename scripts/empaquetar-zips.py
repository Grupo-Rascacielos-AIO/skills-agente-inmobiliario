#!/usr/bin/env python3
"""Crea un ZIP por skill en zips/ para subirlas a la app de Claude.

La app exige description <= 200 caracteres, así que aquí va una versión corta;
en el repo (Claude Code) se queda la larga con todos los disparadores.
"""
import json, pathlib, re, zipfile

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CORTAS = {
    "mi-marca": "Configura tu marca de agente inmobiliario (colores, tipografía, estilo, datos) la primera vez y la usan todas las demás skills. Úsala con «configura mi marca» o «cambia mis colores».",
    "presentacion-scroll": "Crea presentaciones web de scroll inmersivo con tu marca: preséntate a un propietario, tu servicio, un inmueble o un informe de zona. «Hazme una presentación de scroll».",
    "plano-3d": "Convierte el plano 2D de una vivienda en una maqueta 3D interactiva para web, con muebles nórdicos o modernos. «Pasa este plano a 3D».",
    "copywriter-inmobiliario": "Copywriter para agentes inmobiliarios: anuncios de portal, posts, guiones de reel, WhatsApp y emails a propietarios, objeciones. «Escríbeme el anuncio de este piso».",
    "informe-valoracion": "Informe de valoración para el propietario a partir de testigos: €/m², homogeneización y 3 precios con estrategia. Orientativo, no tasación. «Valora este piso con estos testigos».",
    "edificio-interactivo": "Convierte la foto de un edificio de obra nueva en una web: cada planta se pulsa y abre su vivienda en 3D con 6 estilos, precios y fotos. Para promotoras. «Hazme el edificio interactivo».",
    "preparar-videollamada": "Prepara la videollamada con un propietario: presentación con su casa, plano 3D, plan de marketing y valoración con mapa 3D, adelanto para WhatsApp y chuleta. «Prepara la videollamada».",
    "propuesta-propietario": "La propuesta que compartes en la videollamada tras el puente, con lo hablado, tu pitch, valoración sin precio, plan, anuncios y honorarios tras un botón y guion oculto. «Hazme la propuesta».",
    "equipo-inmobiliario": "Organiza un equipo de especialistas (estratega, copy, diseño, mercado, revisor) para tareas grandes del negocio. «Prepara la captación de este piso con el equipo».",
    "editar-video": "Quita silencios, fallos y coletillas de tus vídeos a cámara, pone subtítulos con tu marca y saca reels verticales de un vídeo largo. «Edita este vídeo».",
    "tomas-de-recurso": "Revisa tus vídeos del ordenador o del Drive, los etiqueta por tema y calidad, los ordena sin borrar nada y pone la mejor toma encima de tus vídeos. «Ordena mis vídeos del Drive».",
    "embudo-completo": "Monta tu embudo de captación completo con Claude, del brief a la campaña de Meta. Anuncios, landing lista para publicar, vídeo, WhatsApp, emails y videollamada. «Monta mi embudo».",
    "video-premium": "Edición de vídeo premium para agentes: persona recortada, palabras gigantes detrás, fotos que salen de su espalda, contadores, música y efectos. «Edítalo premium», «ponle efecto wow».",
    "transiciones-ia": "Transiciones con IA en Higgsfield: la reforma que aparece al caminar, la casa que se amuebla sola o el cambio de sitio. Te dice el coste antes de gastar. «Que se reforme sola».",
    "sol-y-sombra": "Simula el sol de una vivienda a partir de su plano: por dónde entra hora a hora, horas de sol por estancia y vídeo para el comprador. «¿Cuántas horas de sol tiene este ático?».",
}
FUERA = {".DS_Store", "_capturas", "node_modules", "CONTRATO-UNIFICACION.md", "__pycache__"}

salida = RAIZ / "zips"
salida.mkdir(exist_ok=True)
for nombre, corta in CORTAS.items():
    assert len(corta) <= 200, (nombre, len(corta))
    carpeta = RAIZ / "skills" / nombre
    skill = (carpeta / "SKILL.md").read_text()
    # Entre comillas: una descripción con «: » sin ellas no es YAML válido
    linea = "description: " + json.dumps(corta, ensure_ascii=False)
    skill = re.sub(r"^description:.*$", lambda _: linea, skill, count=1, flags=re.M)
    with zipfile.ZipFile(salida / f"{nombre}.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(carpeta.rglob("*")):
            if f.is_dir() or FUERA & set(f.relative_to(carpeta).parts):
                continue
            arc = f"{nombre}/{f.relative_to(carpeta)}"
            if f.name == "SKILL.md" and f.parent == carpeta:
                z.writestr(arc, skill)
            else:
                z.write(f, arc)
    print(f"{nombre}.zip  {(salida / f'{nombre}.zip').stat().st_size // 1024} KB")

# Pack con todos los ZIP dentro (para descargar de una vez)
with zipfile.ZipFile(salida / "todas-las-skills.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for nombre in CORTAS:
        z.write(salida / f"{nombre}.zip", f"{nombre}.zip")
print(f"todas-las-skills.zip  {(salida / 'todas-las-skills.zip').stat().st_size // 1024} KB")
