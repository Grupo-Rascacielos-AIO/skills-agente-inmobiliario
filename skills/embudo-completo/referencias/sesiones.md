# Una conversación por pieza

## Por qué
Cada pieza es un trabajo entero (los anuncios solos son copys, guiones, diseños y PNG). En una sola conversación larga, Claude acaba olvidando lo del principio y mezclando. Con el `BRIEF.md` como única fuente y una conversación por pieza, cada una trabaja con la cabeza limpia y todas dicen lo mismo. Es lo que hizo Guille en la clase: un brief y seis conversaciones a la vez.

## Con Claude Code

1. La carpeta del embudo ya tiene `BRIEF.md` y una subcarpeta por pieza.
2. Para cada pieza, el agente abre **una conversación nueva en esa misma carpeta**:
   - App de escritorio: «Nueva sesión» y elige la carpeta del embudo.
   - Terminal: abre otra pestaña, entra en la carpeta (`cd ruta/embudo-…`) y escribe `claude`.
3. Pega el mensaje de esa pieza (abajo, ya con la ruta puesta; dáselos así, listos para copiar).
4. Pueden ir a la vez. Lo único que conviene hacer antes es el guion del vídeo si la landing lo va a llevar (la landing puede salir con el hueco del vídeo y ponerlo después).
5. Cada conversación deja en `<pieza>/NOTAS.md` lo que las demás deban saber (por ejemplo: «la landing espera el vídeo en `video/vsl.mp4`», «el email 1 usa el mismo enlace de WhatsApp que el botón»). Si una conversación necesita cambiar algo del brief, **no lo cambia sola**: lo apunta en sus notas y se lo dice al agente.
6. Cuando estén todas, vuelve a la primera conversación (o abre otra) y pide: «Haz el montaje del embudo». Lee todas las `NOTAS.md`, comprueba que las piezas cuadran entre sí (promesa, cifras, calendario, enlace de WhatsApp) y escribe `MONTAJE.md`.

### Los mensajes para pegar

Dale uno por pieza del embudo elegido, cambiando `<carpeta>` por la ruta real:

```
Usa la skill embudo-completo. Haz la pieza ANUNCIOS del embudo que está en <carpeta>. Lee antes BRIEF.md. Guarda todo en <carpeta>/anuncios/ y apunta en anuncios/NOTAS.md lo que las demás piezas deban saber. Primero enséñame los 3 copys y espera mi OK antes de seguir.
```

```
Usa la skill embudo-completo. Haz la pieza VÍDEO DE LA LANDING (el guion) del embudo que está en <carpeta>. Lee antes BRIEF.md. Guarda todo en <carpeta>/video-landing/ y apunta en NOTAS.md lo que las demás piezas deban saber.
```

```
Usa la skill embudo-completo. Haz la pieza LANDING del embudo que está en <carpeta>. Lee antes BRIEF.md y, si existe, video-landing/NOTAS.md. Guarda todo en <carpeta>/landing/, deja el zip listo para «Subir .zip» en la RIC y apunta en landing/NOTAS.md lo que falte.
```

```
Usa la skill embudo-completo. Haz la pieza WHATSAPP Y SEGUIMIENTO del embudo que está en <carpeta>. Lee antes BRIEF.md (el calendario de seguimiento está ahí: respétalo). Guarda todo en <carpeta>/whatsapp/ y apunta en NOTAS.md lo que las demás piezas deban saber.
```

```
Usa la skill embudo-completo. Haz la pieza EMAILS del embudo que está en <carpeta>. Lee antes BRIEF.md (el calendario de seguimiento está ahí: respétalo). Guarda todo en <carpeta>/emails/ y apunta en NOTAS.md lo que las demás piezas deban saber.
```

```
Usa la skill embudo-completo. Haz la pieza VIDEOLLAMADA del embudo que está en <carpeta>. Lee antes BRIEF.md. Guarda todo en <carpeta>/videollamada/ y apunta en NOTAS.md lo que falte.
```

## En la app de Claude (sin terminal)

Todo en la misma conversación (mejor dentro de un Proyecto, con `mi-marca-inmobiliaria.md` y el `BRIEF.md` subidos al conocimiento del Proyecto):
1. Haz las piezas en el orden de la tabla del `SKILL.md`, una cada vez.
2. Al acabar cada una, entrégala como archivo, resume en dos líneas lo decidido y pregunta «¿pasamos a la siguiente?».
3. Si la conversación se hace muy larga, propón seguir en una conversación nueva del mismo Proyecto: «Usa la skill embudo-completo y haz la pieza X; el brief está en el Proyecto».
