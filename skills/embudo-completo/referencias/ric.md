# Si usas la RIC

Solo para quien ya la usa. La RIC es un CRM inmobiliario que trae hechos el valorador y la página «Hablemos», y que publica landings. Todo lo demás de esta skill vale igual; aquí está dónde se hace allí cada paso.

## Antes de hacer una landing
El valorador y la página «Hablemos» los hace la RIC sola. Si al agente le valen como salen, no hay landing que hacer. La landing a medida es para lo que la RIC no cubre: una de registro propia, una «Hablemos» con vídeo, la landing con vídeo antes del valorador u otro diseño.

## 1. Lo que recibe al lead (cambia el paso 1 de [montaje.md](montaje.md))

**Valorador** (embudos 2 y 4): RIC → Embudos → Crear embudo → Valorador.
- [ ] Versión: 3, 6 u 8 preguntas (recomendado: 6).
- [ ] Estilo y colores de su marca; textos de la portada y de «Solicitud recibida» (de `landing/` o del brief).
- [ ] Paso «Mensaje de WhatsApp» → «Escribir el mío» → el mensaje del brief (≤ 300 caracteres; la RIC añade sola «Mi casa está en …»).
- [ ] Copiar su dirección (`<tu-nombre>.tuinmo.es/…`) y ponerla en `URL_VALORADOR` de la landing (embudo 4).

**Formulario instantáneo + «Hablemos»** (embudo 1):
- [ ] RIC → Embudos → «Página post-formulario de Meta»: plantilla, colores, textos y mensaje de WhatsApp. Copiar su dirección.
- [ ] En Meta (Business Suite → Formularios instantáneos): el formulario con los textos de `landing/`; en la pantalla final, botón a la «Hablemos».
- [ ] RIC → Ajustes → «Conexión con Meta»: conectar la página para que los leads del formulario entren solos.

**Mensajes rápidos:** RIC → CRM → Mensajes rápidos → WhatsApp → uno por cada mensaje de `whatsapp/`. Variables: `{{nombre}}`, `{{zona}}`, `{{mi_nombre}}`, `{{mi_empresa}}`, `{{mi_telefono}}` (si falta un dato sale en blanco). La RIC trae mensajes de base: si alguno manda «el precio que te propongo» por WhatsApp, en este embudo no se usa.

**Vídeo corto de WhatsApp:** grabarlo y guardarlo en el móvil (o en la galería de WhatsApp Business).

**Emails:** en Correos / Secuencias si lo tiene activo (el pie legal y la baja los pone la RIC). Si no, desde su herramienta de email o a mano.

**Pipeline:** comprobar que tiene las etapas del plan (Por contactar → En conversación → Llamada confirmada → No se presenta → Exclusiva cerrada / En seguimiento / Descartado).

## 2. La landing (cambia el paso 2)

La RIC recoge el formulario de una landing subida en zip, pero solo si cumple sus reglas. Dos caminos:

1. **El formulario de la RIC (recomendado).** El agente lo crea en RIC → Embudos → **Formularios** (elige las preguntas, a qué pipeline va, el botón y el mensaje de gracias) y pulsa «Copiar para mi IA». Te pega ese código: va **tal cual** en lugar del `<form>` de la plantilla. Puedes cambiarle el diseño para que encaje, pero nunca el `data-aio-form`, los `name`, el párrafo `data-aio-gracias` ni los textos de privacidad (son obligatorios). Si quiere otra pregunta, la añade en la RIC y te pasa el código nuevo. Al subir el zip sale «Formulario reconocido».
2. **El de la plantilla (o uno tuyo).** Tiene que ser una etiqueta `<form>` con `name="nombre"`, `name="telefono"` (`type="tel"`) y `name="email"` (`type="email"`), cada campo con su `<label>`, botón `type="submit"`, **sin `action` ni Formspree ni Google Forms ni JavaScript que envíe** (de eso se encarga la RIC; si lo envías tú también, el lead llega dos veces) y que al enviar no recargue la página. Sin teléfono ni email, la RIC no crea el contacto. Al subirlo, la RIC lo detecta y ofrece «Guardarlo como formulario» para elegir su pipeline.

En los dos casos, **sin pie legal ni política de privacidad propios**: los añade la RIC en el paso «Pie legal». En el embudo 4 borra siempre el `<form>` de la plantilla, porque la RIC recogería también ese.

- [ ] Vídeo puesto en `landing/video/vsl.mp4` (o enlace de YouTube) y zip rehecho.
- [ ] RIC → Embudos → Crear embudo → **Subir .zip**: elegir `landing/landing.zip` (máximo 30 MB y 500 archivos) → dirección → formulario («El de mi página» si la landing lo lleva: tiene que salir «Formulario reconocido» o «Guardarlo como formulario»; «Añadir el vuestro» si quiere el de la RIC sin tocar la landing; «Sin formulario» en el embudo 4) → pie legal → Publicar.
- [ ] Abrir la dirección publicada en el móvil: primera pantalla = promesa + subpromesa + botón; el botón lleva al valorador.
- [ ] Si la landing lleva formulario: enviarlo con tus datos y mirar que el contacto aparece en la RIC.

## 3. Las conexiones (cambia el paso 3)
- [ ] Si no tiene píxel, créalo como dice [montaje.md](montaje.md).
- [ ] RIC → Ajustes → «Conexión con Meta»: el ID del píxel y el token de la API de conversiones. Con eso la RIC manda el **Lead** cuando el propietario deja sus datos en el valorador o en el formulario de la landing, y el PageView en las páginas subidas. Por eso `PIXEL_ID` de la landing se deja vacío y la landing no manda ningún Lead.
- [ ] Si el valorador o la landing están en tuinmo.es y Meta lo pide para optimizar a Lead, verificar el dominio en el Business Manager (o usar una dirección propia).
- [ ] La prueba completa de [montaje.md](montaje.md): el lead tiene que aparecer en la RIC con su origen.

Después, la campaña y los primeros días, como en [montaje.md](montaje.md). Si mueve cada lead de etapa el mismo día, Métricas le dice qué anuncio trae videollamadas y no solo leads.
