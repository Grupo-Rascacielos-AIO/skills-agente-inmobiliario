---
name: embudo-completo
description: Úsala cuando un agente inmobiliario quiera montar con Claude un embudo de captación de propietarios entero, de la idea a la campaña de Meta, con las herramientas que ya use (su CRM, su valorador o un formulario). Primero le ayuda a pensar qué embudo quiere montar (sin ponerle trabas); después pregunta cuál monta (formulario instantáneo + página «Hablemos», valorador, landing de registro o landing con vídeo → valorador), su marca, su zona y cómo trabaja; propone 2-4 ángulos de campaña, escribe un BRIEF.md común y le va dando las piezas una a una - anuncios (copys, guiones y diseños), landing en zip lista para publicar, guion del vídeo de la landing, vídeo corto de WhatsApp, mensajes rápidos y plan de seguimiento, secuencia de emails y la presentación de la videollamada - y termina con el orden de montaje en sus herramientas y en Meta. Si tiene Claude Code, cada pieza va en su propia conversación. Disparadores - «monta mi embudo», «quiero un embudo completo», «embudo de captación», «embudo del valorador», «embudo con vídeo», «empieza por valorar tu casa», «campaña para captar propietarios», «quiero captar exclusivas con anuncios», «landing + valorador», «qué piezas necesito para mi campaña», «brief de campaña», «haz la pieza de… de mi embudo», o un BRIEF.md de embudo en la carpeta.
---

# Embudo completo

**Le das:** qué embudo quieres, tu marca, tu zona y cómo trabajas.
**Te devuelve:** una carpeta con el `BRIEF.md` y todas las piezas del embudo (anuncios, landing, vídeos, WhatsApp, emails y videollamada) y, al final, el orden para montarlo en tus herramientas y en Meta.
**Cuándo:** antes de lanzar una campaña para captar propietarios.

Funciona con un brief común y una conversación por pieza, para que todas digan lo mismo. En cada guía verás «el ejemplo»: es un embudo real, «Empieza por valorar tu casa» (anuncio → landing con vídeo → valorador), que sirve para ver cómo queda cada parte. Con ese mismo camino montas **el tuyo**.

Archivos de la skill (léelos cuando toque, no todos de golpe):
- [referencias/embudos.md](referencias/embudos.md): los 4 embudos, el recorrido de cada uno y qué piezas lleva. **Léelo en el paso 1.**
- [referencias/brief.md](referencias/brief.md): cómo proponer ángulos y la plantilla del `BRIEF.md`, con uno de ejemplo. **Léelo en el paso 2.**
- [referencias/piezas/](referencias/piezas/): una guía por pieza (`anuncios.md`, `landing.md`, `video-landing.md`, `whatsapp.md`, `emails.md`, `videollamada.md`), con su estructura, sus reglas y un ejemplo real. **Lee solo la de la pieza que estás haciendo.**
- [referencias/sesiones.md](referencias/sesiones.md): cómo repartir las piezas en conversaciones y el mensaje que el agente pega en cada una.
- [referencias/montaje.md](referencias/montaje.md): el orden de montaje en sus herramientas y en Meta. **Léelo en el paso 4.**
- [referencias/ric.md](referencias/ric.md): **solo si el agente te dice que usa la RIC** (un CRM inmobiliario que trae valorador y publica landings): dónde se hace allí cada paso. Si no la usa, no la leas ni se la nombres.
- [plantillas/landing/](plantillas/landing/): la landing (`index.html`), que vale para «botón al valorador» y para «formulario propio».
- [plantillas/anuncios/](plantillas/anuncios/): `disenos.html`, cinco diseños de anuncio en foto a 4:5 y 9:16 con las zonas seguras de Meta.
- [plantillas/videollamada/](plantillas/videollamada/): `presentacion.html`, la presentación para compartir pantalla en la videollamada.
- [scripts/](scripts/): `empaquetar-landing.sh` (el zip de la landing) y `capturar-anuncios.sh` (los PNG de los anuncios).

## Reglas (no se negocian)

Estas reglas salen de lo que ya ha fallado en embudos reales. Van en el `BRIEF.md` para que todas las conversaciones las respeten.

1. **No inventes cifras, casos ni testimonios.** Ni «+200 casas vendidas», ni «el 97 % de mis clientes», ni «María vendió en 15 días», ni estrellas. Solo las cifras que el agente te dé y pueda demostrar. Si un texto pide un caso real y no lo hay, deja un `[HUECO: caso real]` y di que, si no lo tiene, se borra el párrafo. Una cifra inventada en un anuncio es publicidad engañosa y, delante de un propietario, mata la confianza.
2. **Nunca «asesor inmobiliario».** Siempre «agente inmobiliario» (o «agente inmobiliario online» si trabaja así).
3. **La valoración nunca se da por escrito.** Ni precio ni horquilla por WhatsApp, email o en la landing: se enseña en la videollamada, con el plan al lado. Si el propietario tiene la cifra antes, compara con la de otro y ya no hace falta la videollamada. Todos los mensajes empujan a la llamada y de ahí a la videollamada.
4. **Asuntos de email sin cifras ni €** (ni «3 claves», ni «50.000 €»), sin mayúsculas enteras y con versión en texto plano: así no caen en spam.
5. **En el móvil, la primera pantalla de la landing lleva promesa, subpromesa y botón.** Nada encima: ni barra de logo, ni etiqueta, ni menú. Es lo único que ve quien llega del anuncio.
6. **La landing se entrega en zip**, con el `index.html` en la raíz del zip y rutas relativas: así se puede publicar en cualquier sitio.
7. **La campaña de Meta es de clientes potenciales, con conversión en «Sitio web» y evento Lead** del píxel. (La excepción es el embudo de formulario instantáneo: ahí el formulario está dentro de Meta; ver [referencias/montaje.md](referencias/montaje.md).)
8. **Una pieza, una llamada a la acción.** Y la misma promesa en todas las piezas: la del `BRIEF.md`.
9. **Escribe como se habla:** frases cortas, sin coletillas («a día de hoy», «o sea», «pues»), sin palabras de folleto. Corrige solo faltas reales en lo que escribe el agente.

## Paso 0 · La marca

1. Lee `~/.claude/mi-marca-inmobiliaria.md` (en la app de Claude, el archivo `mi-marca-inmobiliaria.md` del Proyecto o adjunto). De ahí salen nombre, agencia, teléfono, WhatsApp, email, zona, colores, tipografías, logo, foto y tono.
2. Si no existe, **lanza la skill `mi-marca`** («Antes, configuremos tu marca: son dos minutos y todas las piezas saldrán con tu nombre y tus colores»).
3. Si dice «ahora no», pide en un mensaje: nombre, agencia (o «independiente»), teléfono, email y un color oscuro. Tipografías por defecto: Newsreader (títulos) + Hanken Grotesk (texto).

## Paso 1 · Pensar el embudo y cómo trabaja

Lee [referencias/embudos.md](referencias/embudos.md). Este paso tiene dos mensajes: primero **pensar** (1A) y después **los datos** (1B).

### 1A · Antes de elegir, que piense qué quiere hacer

Esta skill es para montar un embudo **propio**, no uno de serie. Antes de empezar, ayuda al agente a pensar qué quiere montar, para que lo haga siendo consciente. **Es una reflexión, no un filtro:** no le pongas trabas, no le hagas justificarse y no le niegues nada. Si quiere su landing o su embudo, se lo montas.

Ábrelo así, con tus palabras: «Vamos a crear un embudo tuyo, diferente a los de siempre. Antes de empezar, cuéntame qué quieres hacer. Dos líneas por pregunta bastan». Y pregunta, en un solo mensaje:

1. **A quién quieres captar.** ¿Al propietario que todavía se lo está pensando, al que ya ha decidido vender y está eligiendo agencia, o al que ya la tiene en venta y no la vende? Cada uno pide un embudo distinto.
2. **Qué has probado ya.** ¿Tienes en marcha un formulario de Facebook o Instagram, o un valorador en tu web o en tu CRM? ¿Cómo te fue? Si no ha probado ninguno, que lo diga.
3. **Qué quieres montar** y por qué. ¿Qué idea tienes en la cabeza? «Quiero el del ejemplo» (landing con vídeo y valorador) también vale.
4. **Qué puedes enseñar o cumplir tú** que no enseñen los demás agentes (tu forma de trabajar, un plan, un tour, una guía, una charla). Un agente inmobiliario online no compite solo con los de su zona: compite con los de toda España.
5. **Con qué cuentas:** cuánto tiempo tienes para llamar cada día, si vas a grabar vídeo y si puedes mantener la campaña al menos una semana sin tocarla.

Con sus respuestas, devuélvele en tres o cuatro líneas **lo que has entendido y una recomendación**, y sigue adelante con lo que él quiera:

- **Si no ha probado nada todavía:** recomiéndale probar antes lo más sencillo, su valorador (si su CRM trae uno) o un formulario instantáneo, tal como salen, porque es más rápido y con datos reales sabrá qué cambiar. Dilo una vez, como consejo («te aconsejo probar antes algo sencillo y venir después a hacer el tuyo»). Si aun así quiere montar el suyo ahora, adelante: se lo montas, landing incluida.
- **Si le entran contactos y no los convierte:** hazle ver que ahí hay más que ganar (llamar antes, seguimiento, videollamada) y propónle cuidar esas piezas dentro de este mismo embudo. No le frenes.
- **Si la estructura que ya tiene le vale y lo que quiere es decir otra cosa:** propónle quedarse con su valorador o su formulario y trabajar aquí el ángulo, los anuncios y el seguimiento.
- **Si tiene una idea propia:** dile qué estructura le encaja mejor y por qué.

Usa sus propias respuestas para explicarlo. Después pregúntale «¿seguimos con esto?» y pasa a 1B con lo que decida. La decisión es suya siempre: no insistas ni repitas la recomendación más adelante.

Si el agente ya trae todo esto pensado en su primer mensaje, no le repitas las preguntas: dale la recomendación en dos líneas y sigue.

### 1B · Los datos (un solo mensaje)

Pregunta, juntas y solo lo que no sepas ya:

1. **Qué embudo va a montar**, ya decidido en 1A. Si aún duda entre dos, enséñale los 4 en una tabla corta (qué ve el propietario, para qué sirve, cuánto cuesta montarlo) y recomiéndale uno según lo que tenga:
   - **Formulario instantáneo + página «Hablemos»** (la que ve al terminar el formulario, con un botón de WhatsApp): el más rápido de montar y el que más leads trae; los menos cualificados.
   - **Valorador**: el propietario deja la dirección y las características; buen equilibrio.
   - **Landing de registro**: landing propia con formulario; para un ángulo que hay que explicar.
   - **Landing con vídeo → valorador** (el del ejemplo): el más completo; los leads llegan sabiendo cómo trabaja.

   **Antes de hacer páginas, mira si le vale lo que ya tiene.** Muchos CRM inmobiliarios traen hechos el valorador y la página de gracias: si le gustan como salen, no hay landing que hacer y de esta skill coge el ángulo, los anuncios, el seguimiento, los emails y la videollamada. La landing se hace aquí (y se entrega en zip) cuando lo suyo no lo cubre: una landing de registro propia, una «Hablemos» con vídeo, la landing con vídeo antes del valorador, otro diseño o un embudo que su herramienta no tiene. **Si no tiene valorador**, los embudos 2 y 4 se hacen igual con un formulario en su lugar (ver [referencias/embudos.md](referencias/embudos.md)). Díselo así para que lo sepa; si aun así quiere su landing, se la haces.
2. **Su zona:** dónde capta (ciudad, barrios o «toda España»). La zona va en la segmentación y, si quiere, en una línea pequeña: nunca como gancho principal si trabaja en toda España.
3. **Cómo trabaja:** qué hace de verdad para vender una casa (fotos profesionales, tour virtual, plano 3D, web propia de la casa, publicidad a compradores, red de agentes, home staging…), si pide exclusiva, cómo cobra (solo para la videollamada) y si la valoración es gratis y sin compromiso.
4. **Qué puede demostrar:** cifras propias (años, casas vendidas, días medios de venta), casos con permiso del cliente, reseñas reales. Si no tiene, no pasa nada: el embudo se hace sin ellas.
5. **Lo que ya tiene:** ¿qué CRM usa, si usa alguno? ¿Tiene valorador (su dirección) o usará un formulario? ¿Dónde puede publicar una página (su web, su CRM, un hosting)? ¿Píxel de Meta? ¿Enlace de agenda para que el propietario elija hora (Calendly, Google Calendar…) y con qué hace las videollamadas (Meet, Zoom…)? ¿Va a grabar vídeos él mismo o prefiere anuncios en foto? Lo que conteste aquí no se vuelve a preguntar en las piezas (si dice «anuncios en foto», no hay guiones a cámara).
6. **Fotos:** una suya (de cintura para arriba, fondo limpio, mirando a cámara) y 2-3 de casas que haya vendido o tenga en venta. Míralas antes de usarlas: si no valen (foto de escenario, manchas, un paisaje que no es de su zona, poca luz), díselo y pide otras o usa los diseños de solo texto.

Si el agente da casi todo en su primer mensaje, no le interrogues: pregunta solo lo que falte.

## Paso 2 · Ángulos y BRIEF.md

Lee [referencias/brief.md](referencias/brief.md).

1. **Propón entre 2 y 4 ángulos de campaña**, distintos de verdad (no el mismo con otras palabras). Cada uno con: la idea en una frase, la promesa, la llamada a la acción, el enemigo y a qué propietario le habla. Marca tu recomendado y por qué.
2. Que elija uno (o mezcle). Ajusta lo que pida.
3. Crea la carpeta del embudo donde trabaje el agente: `embudo-<nombre-corto>-<aaaa-mm-dd>/`, con una subcarpeta por pieza (`anuncios/`, `landing/`, `video-landing/`, `whatsapp/`, `emails/`, `videollamada/`; solo las del embudo elegido).
4. Escribe `BRIEF.md` con la plantilla. **Lo que más importa** es dejar fijado lo que las piezas tienen que compartir, porque cada una se hará en su conversación y si no está escrito cada una lo inventa distinto: la promesa con sus palabras exactas, la llamada a la acción, los nombres de las piezas del plan, las cifras permitidas, el recorrido paso a paso, el calendario de seguimiento (días de llamadas, WhatsApp y emails) y el mensaje del botón de WhatsApp.
5. Enséñale el brief resumido y pide un «sí» antes de seguir.

## Paso 3 · Las piezas, una a una

Lee [referencias/sesiones.md](referencias/sesiones.md) y decide cómo repartirlas:

- **Con Claude Code** (terminal o app de escritorio): una conversación por pieza, en la misma carpeta del embudo. Dale al agente, por cada pieza, el mensaje para pegar en una conversación nueva (está en `sesiones.md`). Pueden ir a la vez. Cada conversación lee el `BRIEF.md`, hace su pieza en su subcarpeta y deja en `<pieza>/NOTAS.md` lo que las demás deban saber.
- **En la app de Claude** (sin terminal): pieza por pieza en esta misma conversación, en el orden de abajo. Al acabar cada una, resume en dos líneas lo decidido y pasa a la siguiente cuando el agente diga «sí».

**Modo pieza:** si te invocan con «haz la pieza X» y ya hay un `BRIEF.md`, sáltate los pasos 1 y 2: lee el brief, lee la guía de esa pieza y hazla.

Orden recomendado (las del embudo elegido; ver la tabla de [referencias/embudos.md](referencias/embudos.md)):

| # | Pieza | Guía | Qué entrega |
|---|---|---|---|
| 1 | Anuncios | [piezas/anuncios.md](referencias/piezas/anuncios.md) | 3 copys → guiones a cámara → 3-5 diseños en foto (PNG 4:5 y 9:16), nombre de campaña y UTM |
| 2 | Vídeo de la landing | [piezas/video-landing.md](referencias/piezas/video-landing.md) | Guion de 2-3 min para teleprompter, con rótulos |
| 3 | Landing | [piezas/landing.md](referencias/piezas/landing.md) | `index.html` + `landing.zip` listo para publicar (o los textos del valorador / de la página «Hablemos») |
| 4 | WhatsApp y seguimiento | [piezas/whatsapp.md](referencias/piezas/whatsapp.md) | Mensaje del botón, primera respuesta, guion del vídeo corto, mensajes rápidos y plan día a día |
| 5 | Emails | [piezas/emails.md](referencias/piezas/emails.md) | Secuencia de 5-7 emails con asuntos, preheader y texto plano |
| 6 | Videollamada | [piezas/videollamada.md](referencias/piezas/videollamada.md) | `presentacion.html` + guion de la videollamada |

En cada pieza:
- **Primero el texto, después el diseño.** En anuncios: copys → guiones → diseños; lo que no valga se cambia antes de pasar a lo siguiente.
- Usa la plantilla de la skill cuando la haya, con los colores y tipografías de su marca.
- Revisa contra las reglas antes de entregar: sin cifras inventadas, sin «asesor», sin precio por escrito.
- Lo que falte (enlace del valorador, píxel, foto, caso real) va como `[HUECO: …]` y en la lista de «lo que falta» del final.

## Paso 4 · Montaje en sus herramientas y en Meta

Lee [referencias/montaje.md](referencias/montaje.md) y escribe `MONTAJE.md` en la carpeta del embudo: la lista ordenada, con casillas, de lo que el agente tiene que hacer él (valorador o formulario, landing, píxel y conexiones, mensajes rápidos, emails, prueba completa y campaña), con los datos ya puestos (su dirección, el nombre de la campaña, las UTM, el mensaje de WhatsApp) y lo que falta.

Termina con un resumen corto: qué hay en la carpeta, qué tiene que hacer ahora (los 3 primeros pasos del montaje) y lo que falta.

## Comprobaciones antes de dar el embudo por terminado

- [ ] Todas las piezas dicen la misma promesa y la misma llamada a la acción del `BRIEF.md`.
- [ ] Ninguna cifra, caso ni testimonio inventado; los huecos, marcados.
- [ ] Ni una vez «asesor inmobiliario».
- [ ] Ningún precio ni horquilla por escrito (WhatsApp, emails, landing).
- [ ] Asuntos sin cifras ni €; cada email con su texto plano.
- [ ] Landing: a 375 px, la primera pantalla es promesa + subpromesa + botón, sin nada encima; el zip tiene `index.html` en la raíz; los botones llevan las UTM al valorador.
- [ ] El calendario de WhatsApp y el de los emails es el mismo (el del brief).
- [ ] Campaña: clientes potenciales, «Sitio web», evento Lead (o formulario instantáneo si ese es el embudo).
- [ ] `MONTAJE.md` escrito, con lo que falta.
