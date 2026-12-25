# Checklist de pruebas en dispositivos

Solo lo que necesita un equipo real: el teclado en pantalla, los gestos, las zonas seguras y los lectores de
pantalla. El resto lo prueban las pruebas automáticas (`tests/`, en el CI antes de publicar el sitio).

Para el sitio publicado (`https://<owner>.github.io/mk-mail/`) o `pnpm serve` en la red local
(`http://<ip>:4173/mk-mail/`). Marcar cada punto y anotar el dispositivo, el sistema y el navegador. Lo que falle va a
`docs/matekit-findings.md` si es de matekit.

Con poco tiempo: los puntos en **negrita**, en un solo teléfono.

## Teclado en pantalla

- [ ] **Chat** (`/messages/ilan/`): al tocar el campo, el teclado no tapa el campo ni las respuestas sugeridas, y el
      último mensaje sigue a la vista. En Android la ventana se achica (`interactive-widget=resizes-content`); Safari lo
      ignora: anotar si el campo queda detrás o si la página se corre.
- [ ] **Compose** (Inbox, el botón flotante): se llega a "Message" y a "Schedule send", "Send" sigue visible arriba y el
      campo enfocado queda a la vista al escribir.
- [ ] **New event** (Groups, el botón "+"): con el teclado abierto se llega a la fecha; el calendario se abre encima y,
      al cerrarlo, el formulario sigue como estaba.
- [ ] Search: el teclado no tapa los resultados y su tecla de acción dice "Buscar".
- [ ] Invite people: la hoja lateral no deja sus botones debajo del teclado.
- [ ] Chat en apaisado: con el teclado abierto se ve algún mensaje.

## Gestos con el dedo

- [ ] **La rueda de la hora** (Compose, "Schedule send"): se arrastra, encaja en cada valor y no mueve la página de fondo.
- [ ] **La hoja de cuentas** (el avatar del buscador): se despliega y se cierra arrastrando, y su contenido se
      desplaza sin pelear con el arrastre.
- [ ] **El carrusel de Articles:** encaja en cada ítem, y el gesto vertical sigue desplazando la página.
- [ ] **Volver con el sistema** (el botón o el gesto): cierra la búsqueda, Compose ("Draft saved" si había texto), la hoja
      de cuentas y el calendario, sin salir de la página. Desde un correo vuelve a la lista.
- [ ] El rail expandido (tablet): arrastrarlo hacia el borde lo cierra.
- [ ] Los chips y las respuestas sugeridas se desplazan de costado si no entran.
- [ ] Una pulsación larga en un botón de ícono muestra su nombre. En iPhone, si el ícono es un enlace ("Back to
      conversations"), sale el menú del sistema: es lo esperado.
- [ ] El control de tamaño de texto (Settings) se mueve con el dedo.

## Deslizar una fila (prototipo de matekit)

Todavía no está en mk-mail: se prueba en el prototipo del ADR-0061 de matekit. En ese repositorio,
`pnpm exec vite --config playground/vite.config.ts --port 5189 --host --open false`, y en el teléfono
`http://<ip>:5189/prototypes/swipe/`. Ya anduvo en Android y en un iPad (2026-12-25); falta el iPhone. Copiar las líneas del
registro, al final de la página: "página adelante: no" quiere decir que la prueba del borde no vale.

- [ ] **Borde derecho:** abrir un correo, "Volver" y deslizar una fila hacia la izquierda empezando bien pegado al borde. Se
      mueve la fila y Safari no pasa al correo. Si gana Safari, repetir empezando un poco más adentro.
- [ ] **De derecha a izquierda:** abrir un correo desde la lista, "Volver", activar la opción y deslizar hacia la derecha desde
      el borde izquierdo. Tiene que haber una página anterior (la flecha de volver de Safari, activa). Safari no vuelve atrás.
- [ ] Deslizar poco muestra los botones; más de la mitad archiva, y "Deshacer" lo trae de vuelta. Anotar si la distancia
      para archivar es cómoda, también con el teléfono acostado.
- [ ] Pasar la mitad y volver antes de soltar: no archiva.
- [ ] Con una fila abierta, tocar otra solo la cierra.
- [ ] Desplazar la página con el dedo sobre las filas no abre ninguna.

## Pantalla y sistema

- [ ] **Zonas seguras:** la barra de navegación y el campo del chat no quedan debajo del indicador de inicio ni dejan un
      hueco doble; nada queda debajo de la isla o la muesca, tampoco en apaisado.
- [ ] **Teléfono acostado:** la barra sigue abajo y hay dos paneles si el ancho llega a 840.
- [ ] En la pantalla de inicio: se abre sin la barra del navegador, los enlaces quedan adentro y el tema elegido sale sin
      destello. No hay manifest: anotar si Android no ofrece instalarla o si el ícono molesta.
- [ ] Texto grande del sistema: nada se superpone en la lista, en Compose ni en Settings.
- [ ] El contraste alto del sistema se sigue con Contrast en "System".
- [ ] Compartir un artículo abre la hoja del sistema.
- [ ] Tablet: Split View o Stage Manager pasan a la barra y a un panel al achicar la ventana.
- [ ] Tablet con teclado físico: Enter envía en el chat y Mayús+Enter agrega una línea.

## Lector de pantalla (TalkBack o VoiceOver)

- [ ] **Navegación:** los cuatro destinos, que son solo íconos, se anuncian con su nombre y se sabe cuál es el actual.
- [ ] **Región principal:** el salto a "main" lleva al panel a la vista: la lista en `/`, el correo en `/inbox/4/`.
- [ ] **La rueda de la hora:** cada columna se anuncia como ajustable y se cambia deslizando arriba o abajo.
- [ ] **Chat:** un mensaje que llega se anuncia una vez ("Ilan: Found it!…") y los propios no.
- [ ] Lista de correos: cada uno se lee con quién, el asunto, "unread" y el texto; la casilla, como "Select …".
- [ ] Carrusel: se anuncia como carrusel, y cada ítem con su título.
- [ ] Settings: el tamaño de texto es ajustable y dice el porcentaje; el error de las cuentas se lee con su grupo.

## Qué cubren las pruebas automáticas

Corren en un Android emulado (Chromium), un iPhone y un iPad emulados (WebKit de Playwright, que no es Safari) y una
ventana de escritorio:

- uno o dos paneles, barra o rail, rotación con el correo abierto, enlaces directos, 404, un solo `main` y nada cortado de
  costado (también a 320 px);
- Inbox: volver a la misma altura de la lista, estrella, selección, Archive con Undo, búsqueda y cuentas;
- Compose: destinatario obligatorio, borradores, Discard con Undo y envío programado;
- Direct Messages: Enter con teclado o táctil, mensajes que llegan, respuestas sugeridas, menú de un mensaje y formas de
  enviar;
- Articles: pestañas, filtros, guardados, carrusel y compartir;
- Groups: unirse y salir, New event con el calendario, Invite people y los detalles;
- Settings: tema antes de React, tema del sistema, paleta, contraste, tamaño de texto, errores y almacenamiento bloqueado;
- campos con texto de 16 px o más (Safari hace zoom si es menor), y ningún error ni aviso en la consola.
