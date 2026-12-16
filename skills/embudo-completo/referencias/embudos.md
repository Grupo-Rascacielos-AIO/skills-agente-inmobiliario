# Los 4 embudos

Todos acaban igual: **llamada corta → videollamada con la valoración y el plan → exclusiva**. Lo que cambia es cómo llega el propietario hasta la llamada.


## Primero, lo que ya trae la RIC

La RIC hace sola el valorador y la página «Hablemos» (la que se ve tras el formulario instantáneo). Si al agente le valen como salen, no hace falta landing: de esta skill coge el ángulo, los anuncios, los textos de esas páginas, el seguimiento, los emails y la videollamada. La landing a medida (en zip) es para lo que la RIC no cubre:
- una landing de registro propia, con su formulario (con el formulario de la RIC o uno que la RIC recoja: ver [piezas/landing.md](piezas/landing.md));
- una «Hablemos» con vídeo u otro diseño;
- la landing con vídeo antes del valorador (el de la clase);
- cualquier embudo que la RIC no tenga (una charla, una guía, herencias…).

## Resumen para enseñar al agente

| Embudo | Qué ve el propietario | Leads | Calidad | Montarlo |
|---|---|---|---|---|
| **1. Formulario instantáneo + «Hablemos»** | Anuncio → formulario dentro de Facebook/Instagram → página «Hablemos» con botón de WhatsApp | Muchos y baratos | La más baja: muchos no recuerdan haberlo rellenado | Lo más rápido (1 tarde) |
| **2. Valorador** | Anuncio → valorador (dirección, tipo, metros, estado…) → «Solicitud recibida» + WhatsApp | Medio | Buena: ha dado la dirección de su casa | Rápido (la RIC lo trae hecho) |
| **3. Landing de registro** | Anuncio → landing propia con formulario → gracias + WhatsApp | Medio-bajo | Buena si el ángulo está bien explicado | Medio (landing en zip) |
| **4. Landing con vídeo → valorador** | Anuncio → landing con vídeo y botón → valorador → «Solicitud recibida» + WhatsApp | Menos | La mejor: llega sabiendo cómo trabajas | El más completo (landing + vídeo + valorador) |

Recomendación por defecto:
- Empieza o tiene poco presupuesto → **2. Valorador**.
- Quiere volumen y tiene tiempo para llamar mucho → **1. Formulario instantáneo**.
- Tiene un método diferente que hay que contar (y se ve capaz de grabar o generar un vídeo) → **4. Landing con vídeo → valorador**.
- Tiene una oferta concreta (guía, informe de zona, evento) → **3. Landing de registro**.

## Qué piezas lleva cada uno

| Pieza | 1. Formulario | 2. Valorador | 3. Registro | 4. Vídeo → valorador |
|---|---|---|---|---|
| Anuncios | Sí | Sí | Sí | Sí |
| Vídeo de la landing (guion) | Opcional (vídeo de la «Hablemos») | No | Opcional | **Sí** |
| Landing en zip | No (textos del formulario y de la «Hablemos») | No (textos del valorador) | **Sí, con formulario** | **Sí, con botón al valorador** |
| WhatsApp y seguimiento | Sí | Sí | Sí | Sí |
| Emails | Sí | Sí | Sí | Sí |
| Videollamada | Sí | Sí | Sí | Sí |

Cuando una pieza dice «textos de…», la guía [piezas/landing.md](piezas/landing.md) tiene la parte para escribir los textos del formulario instantáneo, de la página «Hablemos» o del valorador en lugar de una landing.

## El recorrido de cada uno

### 1. Formulario instantáneo + «Hablemos»
1. Anuncio en Meta con formulario instantáneo (3-4 preguntas: nombre, teléfono, email, y una de cualificación: «¿Cuándo quieres vender?»).
2. Pantalla final del formulario: botón a la página «Hablemos» del agente (en la RIC: Embudos → «Página post-formulario de Meta»).
3. «Hablemos»: «Ya tengo tus datos. Último paso: escríbeme por WhatsApp». Un solo botón.
4. El lead entra en la RIC (si Meta está conectada) → WhatsApp + llamada en menos de 5 minutos.

### 2. Valorador
1. Anuncio en Meta → enlace al valorador de la RIC (`<tu-nombre>.tuinmo.es/<valorador>`).
2. El valorador pide la dirección (con el Catastro), las características y los datos de contacto. En la RIC se elige entre 3, 6 u 8 preguntas: más leads, equilibrado o más cualificados.
3. Pantalla final «Solicitud recibida»: «te llamamos» y botón «Escribir por WhatsApp» con el mensaje ya escrito.
4. El valorador dispara el evento Lead en el píxel y crea el lead en la RIC.

### 3. Landing de registro
1. Anuncio → landing propia (zip subido a la RIC) con su formulario.
2. La RIC recoge cualquier `<form>` de la landing (necesita teléfono o email): crea el contacto y manda el Lead a Meta.
3. Gracias + botón de WhatsApp.

### 4. Landing con vídeo → valorador (el de la clase)
1. Anuncio en Meta.
2. Landing de ventas corta: titular, vídeo y botón «Empieza por valorar tu casa». **Sin formulario propio.** El píxel aquí solo manda PageView.
3. El botón lleva al valorador de la RIC **copiando las UTM del anuncio** (si no, el lead llega a la RIC sin saber de qué anuncio viene).
4. El valorador crea el lead y dispara el Lead. Pantalla «Solicitud recibida» con WhatsApp. El vídeo también pide escribir por WhatsApp.
5. Vídeo corto por WhatsApp, emails, llamada y videollamada.

## Si el agente no usa la RIC

Todo vale igual con otras herramientas, cambiando dónde se monta:
- Valorador: el de su CRM o un formulario de varios pasos en la landing (embudo 3).
- Landing: cualquier hosting de páginas estáticas (el zip sirve tal cual).
- Mensajes rápidos: respuestas rápidas de WhatsApp Business.
- Emails: su herramienta de email (con la secuencia programada por días).
Díselo en `MONTAJE.md`, sin nombrarle herramientas de pago concretas salvo que pregunte.
