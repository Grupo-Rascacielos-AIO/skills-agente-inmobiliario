# El montaje en sus herramientas y en Meta

Escribe `MONTAJE.md` en la carpeta del embudo con esta lista, **solo los pasos de su embudo**, con casillas `- [ ]` y los datos ya puestos (su dirección, el nombre de la campaña, las UTM, el mensaje de WhatsApp). Antes, lee todas las `<pieza>/NOTAS.md` y comprueba que cuadran: misma promesa, mismas cifras, mismo calendario, mismo mensaje de WhatsApp. Si algo no cuadra, díselo al agente antes de escribir el montaje.

El orden importa: **de atrás hacia delante**. Primero lo que recibe al lead (valorador, WhatsApp, mensajes), después lo que lo trae (landing) y lo último la campaña. Si se lanza la campaña antes, los primeros leads llegan a un embudo a medias y se pierden.

Donde pone «su CRM», escribe el nombre del que use. Si no usa ninguno, los contactos le llegan por email y los apunta en una hoja. **Si usa la RIC**, cambia los pasos 1 a 3 por los de [ric.md](ric.md).

## 1. Lo que recibe al lead

**Valorador** (embudos 2 y 4), en su CRM o en la herramienta que use:
- [ ] Número de preguntas, si lo deja elegir (recomendado: unas 6).
- [ ] Estilo y colores de su marca; textos de la portada y de «Solicitud recibida» (de `landing/` o del brief).
- [ ] Botón de WhatsApp de la pantalla final, con el mensaje del brief.
- [ ] Comprobar dónde avisa cuando entra un contacto (CRM, email o móvil).
- [ ] Copiar su dirección y ponerla en `URL_VALORADOR` de la landing (embudo 4).

**Formulario instantáneo + «Hablemos»** (embudo 1):
- [ ] Publicar la página «Hablemos» (la de su CRM o una página sencilla de su web) con los textos de `landing/` y el botón de WhatsApp. Copiar su dirección.
- [ ] En Meta (Business Suite → Formularios instantáneos): el formulario con los textos de `landing/`; en la pantalla final, botón a la «Hablemos».
- [ ] Conectar su página de Facebook con su CRM para que los leads del formulario entren solos. Si no se puede, mirarlos varias veces al día en Meta Business Suite, en el apartado de clientes potenciales.

**Mensajes rápidos** (todos): uno por cada mensaje de `whatsapp/`, en su CRM o en las respuestas rápidas de WhatsApp Business.
**Vídeo corto de WhatsApp:** grabarlo y guardarlo en el móvil (o en la galería de WhatsApp Business).
**Emails:** la secuencia de `emails/` en su CRM o en su herramienta de email, o a mano siguiendo el calendario.
**Etapas** (en su CRM o en una hoja): comprobar que están las del plan (Por contactar → En conversación → Llamada confirmada → No se presenta → Exclusiva cerrada / En seguimiento / Descartado).

## 2. Lo que trae al lead

**Landing** (embudos 3 y 4):
- [ ] Vídeo puesto en `landing/video/vsl.mp4` (o enlace de YouTube) y zip rehecho.
- [ ] Si la landing lleva formulario (embudo 3): está **conectado** a su CRM o a su email. Sin conectar, los contactos se pierden.
- [ ] Publicar `landing/landing.zip` en su web, en su CRM o en un hosting de páginas estáticas. Que tenga enlace a su política de privacidad.
- [ ] Abrir la dirección publicada en el móvil: primera pantalla = promesa + subpromesa + botón; el botón lleva al valorador (embudo 4) o baja al formulario (embudo 3).

## 3. Las conexiones

- [ ] **Si no tiene píxel:** Meta → Administrador de eventos → «Conectar orígenes de datos» → Web → ponle nombre (`<su marca> web`) → Crear. Copia el ID del píxel (un número largo). Para el token: dentro del píxel → Configuración → API de conversiones → «Generar token de acceso». Los menús de Meta cambian a menudo: si no los ve, que busque «Administrador de eventos» y «API de conversiones».
- [ ] El ID del píxel, donde nace el lead: en los ajustes de su valorador o su CRM (si pide el token de la API de conversiones, también) y en `PIXEL_ID` de la landing. El **Lead** se manda **una sola vez**, al dejar los datos: o lo manda la herramienta o lo manda el formulario de la landing, no los dos.
- [ ] Si su valorador no deja poner el píxel, Meta no verá el Lead: pregunta a su proveedor cómo conectarlo o usa el formulario de la landing (embudo 3).
- [ ] Si Meta lo pide para optimizar a Lead, verificar el dominio en el Business Manager.
- [ ] **Prueba completa** antes de gastar un euro: entrar en la landing (o en el valorador) con `?utm_source=prueba`, dejar los datos de una casa de prueba con su propio teléfono, comprobar que le llega el lead con el origen, que sale «Solicitud recibida» con el WhatsApp bien escrito, que el Lead aparece en el Administrador de eventos (pestaña Probar eventos) y que el email 1 llega. Después borrar el lead de prueba.

## 4. La campaña en Meta

- [ ] Administrador de anuncios → Crear → **Clientes potenciales**.
- [ ] Nombre: `<EMBUDO> - <ZONA> - VIVIENDA` (el de `anuncios/`).
- [ ] Ubicación de la conversión: **Sitio web**; píxel: el suyo; evento: **Lead**. (Embudo 1: **Formularios instantáneos** y el formulario creado.)
- [ ] Categoría especial: **Vivienda** si Meta la pide (sin segmentar por edad, sexo ni código postal).
- [ ] Conjunto: `<Zona> · Todos los anuncios`; ubicación: su zona (o España entera), sin exclusiones; ubicaciones automáticas.
- [ ] Presupuesto: el que decida el agente. No lo propongas tú como cifra cerrada; si pregunta, que empiece con lo que pueda mantener al menos 7 días sin tocar.
- [ ] Un anuncio por diseño y copy, con los nombres de `anuncios/` (`A-FOTO1`…), cada uno con sus dos formatos. Enlace: la landing (embudo 4) o el valorador (embudo 2), **sin UTM escritas a mano**. En «Parámetros de URL»:
  `utm_source=meta&utm_medium=paid&utm_campaign={{campaign.id}}&utm_term={{adset.id}}&utm_content={{ad.id}}`
- [ ] Botón: el de `anuncios/`.
- [ ] Publicar. Los primeros 3-5 días no se toca nada.

## 5. Los primeros días
- [ ] Contestar cada lead en menos de 5 minutos en horario (es lo que más sube las videollamadas).
- [ ] Mover cada lead de etapa el mismo día: así se ve qué anuncio trae videollamadas y no solo leads.
- [ ] A la semana, mirar el coste por lead y, sobre todo, por videollamada, por anuncio. Apagar los que no traen videollamadas, no los que traen leads caros.

## Lo que falta
Al final de `MONTAJE.md`, la lista de huecos que quedan en las piezas (enlace del valorador, píxel, vídeo, casos reales, honorarios…), cada uno con en qué archivo está.
