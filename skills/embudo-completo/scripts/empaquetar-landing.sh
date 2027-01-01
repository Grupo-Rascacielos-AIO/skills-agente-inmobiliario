#!/usr/bin/env bash
# Hace landing.zip listo para publicar: index.html en la raíz, rutas relativas,
# sin .DS_Store ni notas. Avisa si pasa de 30 MB o de 500 archivos.
# Uso: bash empaquetar-landing.sh /ruta/a/landing
set -euo pipefail
DIR="$(cd "${1:-.}" && pwd)"
cd "$DIR"
[ -f index.html ] || { echo "No hay index.html en $DIR"; exit 1; }

# Rutas que empiezan por «/» no funcionan si la landing no está en la raíz del dominio
if grep -Eq '(src|href)="/[^/]' index.html; then
  echo "AVISO: index.html tiene rutas que empiezan por «/». Cámbialas a relativas (img/foto.jpg, no /img/foto.jpg):"
  grep -Eon '(src|href)="/[^/][^"]*"' index.html | head -5
fi
# Huecos sin rellenar
if grep -q '\[tu-nombre\]\|\[HUECO' index.html; then
  echo "AVISO: quedan huecos sin rellenar ([tu-nombre], [HUECO…]) en index.html."
fi

rm -f landing.zip
CARPETAS=""
for c in img video css js fonts; do [ -d "$c" ] && CARPETAS="$CARPETAS $c"; done
# shellcheck disable=SC2086
zip -r -X -q landing.zip index.html $CARPETAS \
  -x "*.DS_Store" "*/LEEME*" "*/NOTAS*" "*.md" "*/bruto*"

TAM=$(wc -c < landing.zip | tr -d ' ')
N=$(unzip -Z1 landing.zip | grep -vc '/$' || true)
echo "Listo: $DIR/landing.zip · $((TAM / 1024 / 1024)) MB · $N archivos"
unzip -Z1 landing.zip | head -1 | grep -qx 'index.html' || echo "AVISO: index.html no es lo primero del zip (debería estar en la raíz)."
[ "$TAM" -gt $((30 * 1024 * 1024)) ] && echo "AVISO: pasa de 30 MB. Irá lenta en el móvil y hay sitios que no la aceptan. Comprime el vídeo (ver video-landing.md) o pon un enlace de YouTube."
[ "$N" -gt 500 ] && echo "AVISO: más de 500 archivos. Hay sitios que no la aceptan: quita los que no uses."
exit 0
