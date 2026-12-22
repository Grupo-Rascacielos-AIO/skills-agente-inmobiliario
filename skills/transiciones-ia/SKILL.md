---
name: transiciones-ia
description: Crea transiciones y escenas con inteligencia artificial para vídeos inmobiliarios usando Higgsfield - la reforma que aparece mientras caminas, la habitación vacía que se amuebla sola, el plano que se convierte en la casa, el agente que pasa del sofá a la playa sin cortar. Prepara las dos imágenes (cómo está y cómo quedará), escribe el prompt por segundos, elige el motor según el presupuesto, dice cuánto cuesta ANTES de gastar y monta el resultado en el vídeo. Úsala cuando el agente diga «hazme una transición con IA», «que se reforme sola», «amuéblalo con IA», «antes y después en vídeo», «cámbiame el fondo», «que salga en otro sitio», «usa Higgsfield», «vídeo con Kling / Seedance / Veo» o pregunte cuánto cuesta un vídeo con IA. Necesita una cuenta de Higgsfield con créditos.
---

# Transiciones con IA · el truco es dar la primera foto y la última

La IA no «inventa» la reforma: **tú le das cómo empieza y cómo acaba, y ella hace el camino**. Por eso queda creíble.

```
Fotograma real  →  la misma foto, reformada  →  vídeo de 4 s que une las dos  →  se pega en tu vídeo real
   (0 créditos)         (1-2 créditos)              (6-20 créditos)                 (0 créditos)
```

## Reglas que no se saltan
- **Coste antes que nada.** Antes de generar, dile los créditos y el dinero aproximado y espera su «sí». Después de cada tanda, di lo gastado y lo que queda.
- **Etiqueta siempre «Recreación con IA»** en pantalla cuando se vea una casa que no existe así. Nunca se presenta una reforma inventada como si fuera el estado real de la vivienda.
- **No se cambia lo que el comprador va a encontrar**: metros, ventanas, vistas, altura, columnas. Solo acabados y muebles.
- **La cara de la persona no se toca.** Mejor de espaldas en las reformas. En los cambios de fondo, la cara se compara con el original antes de entregar.
- Solo con imágenes propias o con permiso, y solo personas que hayan dicho que sí.

## Paso 1 · Conectar Higgsfield (una vez)
- **App de Claude**: Ajustes → Conectores → Añadir conector personalizado → `https://mcp.higgsfield.ai/mcp` → iniciar sesión.
- **ChatGPT**: directorio de plugins → Higgsfield → Conectar.
- **Claude Code o Codex**: `npm i -g @higgsfield/cli` y `higgsfield auth login` (abre el navegador; la contraseña la escribe el agente, nunca tú).

Comprueba el saldo antes de empezar. Los créditos del plan caducan cada mes.

## Paso 2 · Elegir la transición
| Transición | Primera imagen | Última imagen | Cámara |
|---|---|---|---|
| **La reforma sale de sus pasos** | fotograma real, persona de espaldas | mismo encuadre, reformado | la sigue por detrás, andando |
| **Se amuebla sola** | habitación vacía | la misma, amueblada | casi quieta, un empuje lento |
| **Del plano a la casa** | plano 2D | foto o render del 3D | sube y gira |
| **Día → noche** | fachada de día | la misma de noche con luces | quieta |
| **Cambio de sitio** (sofá → playa) | tu vídeo hablando | — (es vídeo a vídeo) | la del original |

## Paso 3 · Las dos imágenes
1. Saca el fotograma limpio del vídeo: `ffmpeg -ss 12.4 -i casa.mov -frames:v 1 -q:v 1 inicio.jpg`. Nítido, sin movimiento.
2. Edita ESA imagen (Nano Banana Pro o Seedream) con este molde:
```
Edita esta foto. Mantén exactamente el encuadre, la perspectiva, las ventanas, las vistas, la luz del sol y a la persona
(misma postura, pelo y ropa). Cambia solo: [suelo → tarima de teca], [paredes → blanco liso], [barandilla → vidrio].
Fotografía inmobiliaria real, sin texto ni logotipos.
```
3. Ponlas una encima de otra: si las ventanas o el horizonte no coinciden, repite la imagen. **Barato aquí (1-2 créditos), caro en vídeo.**

## Paso 4 · El prompt del vídeo, por segundos
Molde en `referencias/prompts.md`. Siempre lleva: qué es en una frase, **qué pasa en cada segundo**, qué no se puede mover y qué no queremos.

## Paso 5 · El motor
Lee `referencias/motores.md` (costes medidos en diciembre de 2026; comprueba el precio en la pantalla antes de generar).
- **Para probar**: el barato, 4 s, 720p.
- **Para publicar**: el motor bueno, solo con el prompt que ya funcionó.
- Cuenta con 2 o 3 intentos por toma. Presupuesta el triple.

## Paso 6 · Montarlo para que no se note
- Corta tu vídeo real **justo en el fotograma** que usaste como inicio y pega ahí la transición: el empalme desaparece.
- Iguala tamaño y fotogramas: `ffmpeg -i ia.mp4 -vf "scale=1920:1080,fps=30" -c:v libx264 -crf 16 ia-30.mp4`.
- Sonido: viento o ambiente de tu toma por debajo y un barrido suave en el cambio.
- Etiqueta «Recreación con IA» abajo, visible mientras dure.
- Antes de entregar, mira la transición a cámara lenta: manos, puertas, texto deformado, ventanas que bailan.

## Cuándo NO usarla
- Si enseñas la casa a un comprador como está hoy: vídeo real.
- Si con dos fotos y una cortinilla se entiende igual: ahórrate los créditos.
