# Ver la propuesta y, después de la llamada, publicarla (para quien no es técnico)

> **La propuesta es para compartir en pantalla durante la llamada.** No se manda antes. Si después de la llamada
> quieres mandarla por enlace, sigue estos pasos.

## Verla en tu ordenador
Haz doble clic en `propuesta.html`: se abre en el navegador, sin instalar nada. Para la llamada, déjala abierta en
una pestaña, ya cargada, junto a la de tu valoración.

Si alguna foto no carga, ábrela con un mini servidor:
1. Abre la app **Terminal** (Mac) o **PowerShell** (Windows).
2. Escribe `npx serve ` (con un espacio al final), arrastra la carpeta de la propuesta a la ventana y pulsa Intro.
   La primera vez puede preguntar «Ok to proceed?»: escribe `y` e Intro.
3. Abre la dirección que aparece (normalmente `http://localhost:3000`) y entra en `propuesta.html`.
4. Para pararlo: `Ctrl + C` en esa ventana.

Si no tienes `npx`, instala **Node.js** (versión LTS) desde nodejs.org: es gratis. O pídeselo a Claude: «ábreme la
propuesta en local».

## Antes de publicar
- La página ya lleva `noindex`: no sale en buscadores.
- **Sin datos del propietario en la dirección web**: ni su nombre ni la calle con número en el nombre del proyecto.
  Usa algo como `piso-ruzafa`.
- **Limpia `datos.js`: borra el bloque `guion` entero.** Son tus notas (lo que dices, las objeciones) y, aunque no se
  vean sin pulsar G, cualquiera podría leerlas en el archivo publicado.
- Decide si quieres que los honorarios sigan en la página publicada. Si no, borra el bloque `honorarios`.
- Renombra `propuesta.html` a `index.html` para que el enlace abra directamente la propuesta.

## Publicarla gratis · opción A: Netlify Drop (sin instalar nada)
1. Entra en **app.netlify.com/drop** (pide crear una cuenta gratuita la primera vez).
2. Arrastra **la carpeta entera** a la página.
3. En unos segundos te da un enlace tipo `https://nombre-raro-123.netlify.app`. Ese es el que envías.
4. Puedes cambiar el nombre en *Site configuration → Change site name* (sin datos del propietario).

## Publicarla gratis · opción B: Vercel (desde la Terminal)
1. En la Terminal, entra en la carpeta: escribe `cd `, arrastra la carpeta e Intro.
2. Escribe `npx vercel` e Intro. La primera vez te pide iniciar sesión (cuenta gratuita).
3. Responde pulsando Intro (valen las opciones por defecto). Ponle un nombre sin datos del propietario.
4. Para la versión definitiva: `npx vercel --prod`. Te da el enlace definitivo.

## Antes de enviarla
- Ábrela desde el móvil con el enlace publicado.
- Pulsa G: no debe salir ningún guion (lo has borrado).
- Envíala con una frase corta: «Os dejo la propuesta que vimos para que la tengáis a mano. ¿Os viene bien que hablemos
  el jueves?».
