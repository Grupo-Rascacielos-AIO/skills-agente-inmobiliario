#!/usr/bin/env bash
# Saca los PNG de los anuncios de disenos.html (4:5 a 1440×1800 y 9:16 a 1440×2560)
# con Chrome, Edge o Chromium sin abrir ventana. Salen en <carpeta>/salida/.
# Uso: bash capturar-anuncios.sh /ruta/a/anuncios/foto
set -euo pipefail
DIR="$(cd "${1:-.}" && pwd)"
[ -f "$DIR/disenos.html" ] || { echo "No encuentro $DIR/disenos.html"; exit 1; }

NAV=""
for c in \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" \
  "/Applications/Chromium.app/Contents/MacOS/Chromium" \
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" \
  "$(command -v google-chrome 2>/dev/null || true)" \
  "$(command -v chromium 2>/dev/null || true)" \
  "$(command -v chromium-browser 2>/dev/null || true)" \
  "$(command -v microsoft-edge 2>/dev/null || true)" \
  "/c/Program Files/Google/Chrome/Application/chrome.exe" \
  "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"; do
  if [ -n "$c" ] && [ -x "$c" ]; then NAV="$c"; break; fi
done
[ -n "$NAV" ] || { echo "No hay Chrome, Edge ni Chromium. Abre disenos.html?n=1&f=4x5 en el navegador y haz una captura."; exit 2; }

# Lee del propio HTML cuántos diseños hay y su nombre (campo id: de cada uno)
LISTA=$(grep -Eo '^\s*id:\s*"[^"]+"' "$DIR/disenos.html" | sed -E 's/.*"([^"]+)"/\1/')
[ -n "$LISTA" ] || { echo "No encuentro diseños (campo id:) en disenos.html"; exit 1; }
mkdir -p "$DIR/salida"
n=0
while IFS= read -r nombre; do
  n=$((n + 1))
  for f in 4x5 9x16; do
    if [ "$f" = 4x5 ]; then W=1440; H=1800; else W=1440; H=2560; fi
    "$NAV" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
      --virtual-time-budget=8000 --window-size=$W,$H \
      --screenshot="$DIR/salida/$n-$nombre-$f.png" "file://$DIR/disenos.html?n=$n&f=$f" >/dev/null 2>&1
    echo "  salida/$n-$nombre-$f.png"
  done
done <<< "$LISTA"
echo "Listo. Mira cada PNG antes de subirlo a Meta."
