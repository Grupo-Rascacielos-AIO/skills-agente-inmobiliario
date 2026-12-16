# El montaje en la RIC y en Meta

Escribe `MONTAJE.md` en la carpeta del embudo con esta lista, **solo los pasos de su embudo**, con casillas `- [ ]` y los datos ya puestos (su dirección, el nombre de la campaña, las UTM, el mensaje de WhatsApp). Antes, lee todas las `<pieza>/NOTAS.md` y comprueba que cuadran: misma promesa, mismas cifras, mismo calendario, mismo mensaje de WhatsApp. Si algo no cuadra, díselo al agente antes de escribir el montaje.

El orden importa: **de atrás hacia delante**. Primero lo que recibe al lead (valorador, WhatsApp, mensajes), después lo que lo trae (landing) y lo último la campaña. Si se lanza la campaña antes, los primeros leads llegan a un embudo a medias y se pierden.

## 1. Lo que recibe al lead

**Valorador** (embudos 2 y 4), en la RIC → Embudos → Crear embudo → Valorador:
- [ ] Versión: 3, 6 u 8 preguntas (recomendado: 6).
- [ ] Estilo y colores de su marca; textos de la portada y de «Solicitud recibida» (de `landing/` o del brief).
- [ ] Paso «Mensaje de WhatsApp» → «Escribir el mío» → el mensaje del brief.
- [ ] Copiar su dirección (`<tu-nombre>.tuinmo.es/…`) y ponerla en `URL_VALORADOR` de la landing (embudo 4).

**Formulario instantáneo + «Hablemos»** (embudo 1):
- [ ] RIC → Embudos → «Página post-formulario de Meta»: plantilla, colores, textos y mensaje de WhatsApp. Copiar su dirección.
- [ ] En Meta (Business Suite → Formularios instantáneos): el formulario con los textos de `landing/`; en la pantalla final, botón a la «Hablemos».
- [ ] RIC → Ajustes → «Conexión con Meta»: conectar la página para que los leads del formulario entren solos.

**Mensajes rápidos** (todos): RIC → CRM → Mensajes rápidos → WhatsApp → uno por cada mensaje de `whatsapp/`.
**Vídeo corto de WhatsApp:** grabarlo y guardarlo en el móvil (o en la galería de WhatsApp Business).
**Emails:** la secuencia de `emails/` en Correos / Secuencias de la RIC si lo tiene activo; si no, en su herramienta de email, o a mano siguiendo el calendario.
**Pipeline:** comprobar que tiene las etapas del plan (Por contactar → En conversación → Llamada confirmada → No se presenta → Exclusiva cerrada / En seguimiento / Descartado).

## 2. Lo que trae al lead

**Landing** (embudos 3 y 4):
- [ ] Vídeo puesto en `landing/video/vsl.mp4` (o enlace de YouTube) y zip rehecho.
- [ ] Si la landing lleva formulario y vas a usar el de la RIC: créalo antes en RIC → Embudos → **Formularios** y pásale a Claude su código («Copiar para mi IA») para meterlo en la landing.
- [ ] RIC → Embudos → Crear embudo → **Subir .zip**: elegir `landing/landing.zip` → dirección → formulario («El de mi página» si la landing lo lleva: tiene que salir «Formulario reconocido» o «Guardarlo como formulario»; «Añadir el vuestro» si quiere el de la RIC sin tocar la landing; «Sin formulario» en el embudo 4) → pie legal → Publicar.
- [ ] Abrir la dirección publicada en el móvil: primera pantalla = promesa + subpromesa + botón; el botón lleva al valorador.

## 3. Las conexiones

- [ ] **Si no tiene píxel:** Meta → Administrador de eventos → «Conectar orígenes de datos» → Web → ponle nombre (`<su marca> web`) → Crear. Copia el ID del píxel (un número largo). Para el token: dentro del píxel → Configuración → API de conversiones → «Generar token de acceso». Los menús de Meta cambian a menudo: si no los ve, que busque «Administrador de eventos» y «API de conversiones».
- [ ] RIC → Ajustes → «Conexión con Meta»: el ID del píxel y el token de la API de conversiones. Con eso la RIC manda el **Lead** cuando el propietario deja sus datos en el valorador o en el formulario de la landing, y el PageView en las páginas subidas.
- [ ] Si el valorador o la landing están en tuinmo.es y Meta lo pide para optimizar a Lead, verificar el dominio en el Business Manager (o usar una dirección propia).
- [ ] **Prueba completa** antes de gastar un euro: entrar en la landing con `?utm_source=prueba`, valorar una casa de prueba con su propio teléfono, comprobar que llega el lead a la RIC con el origen, que sale «Solicitud recibida» con el WhatsApp bien escrito, que el Lead aparece en el Administrador de eventos (pestaña Probar eventos) y que el email 1 llega. Después borrar el lead de prueba.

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
- [ ] Mover cada lead de etapa en la RIC el mismo día: así Métricas dice qué anuncio trae videollamadas y no solo leads.
- [ ] A la semana, mirar el coste por lead y, sobre todo, por videollamada, por anuncio. Apagar los que no traen videollamadas, no los que traen leads caros.

## Lo que falta
Al final de `MONTAJE.md`, la lista de huecos que quedan en las piezas (enlace del valorador, píxel, vídeo, casos reales, honorarios…), cada uno con en qué archivo está.
