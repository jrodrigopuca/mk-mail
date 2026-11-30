# Checklist de pruebas en dispositivos

Para el sitio publicado (`https://<owner>.github.io/mk-mail/`) o `pnpm serve` en la red local
(`http://<ip>:4173/mk-mail/`). Marcar cada punto y anotar el dispositivo, el sistema y el navegador.
Lo que falle va a `docs/matekit-findings.md` si es de matekit.

Nada de esto se probó todavía: la verificación automática fue solo en Chromium de escritorio.

## iPhone, Safari

- [ ] **Zonas seguras (retrato):** la barra de navegación no queda debajo del indicador de inicio; la
      barra de búsqueda no queda debajo de la isla/muesca.
- [ ] **Zonas seguras (apaisado):** a los costados de la muesca no se corta el contenido ni la barra.
- [ ] **Apaisado:** se ve la barra con destinos horizontales, dos paneles si el ancho llega a 840, y el
      botón Compose flotante.
- [ ] **Search:** tocar la barra abre la vista a pantalla completa; el teclado no tapa los resultados;
      "Atrás" cierra y devuelve el foco; elegir un resultado abre el correo.
- [ ] **Search con el teclado en pantalla:** la página no queda corrida ni con zoom al enfocar el campo
      (Safari hace zoom en campos de menos de 16 px).
- [ ] **Compose (pantalla completa):** con el teclado abierto se puede llegar a "Message" y a
      "Schedule send"; "Send" sigue visible arriba; el cuerpo hace scroll.
- [ ] **Rueda del time picker con el dedo:** se arrastra, encaja en cada valor, AM/PM cambia; no
      desplaza la página de fondo.
- [ ] **VoiceOver en la rueda:** cada columna se anuncia como ajustable (hora, minuto) y se cambia
      deslizando arriba/abajo; OK confirma la hora y aparece "Send at …".
- [ ] **Bottom sheet de cuentas:** se arrastra con el dedo desde la manija; arrastrar hacia abajo lo
      cierra; el scroll de adentro no pelea con el arrastre.
- [ ] **Rail modal** (en iPad o iPhone apaisado grande): se abre con el menú; arrastrar hacia el borde
      lo cierra.
- [ ] **Volver:** el gesto de borde (atrás) desde un correo vuelve a la lista con el scroll intacto.
- [ ] **Claro/oscuro:** cambiar el modo del sistema con la app abierta; todo cambia sin recargar.
- [ ] **PWA en pantalla de inicio** ("Agregar a inicio"): abre sin la barra de Safari; las zonas
      seguras siguen bien; los enlaces internos no abren Safari. (No hay manifest ni ícono propio
      todavía: el ícono será una captura; anotarlo si molesta.)

## Android, Chrome

- [ ] **Barra de gestos / botones del sistema:** la barra de navegación de la app no queda debajo.
- [ ] **Botón Atrás del sistema:** desde un correo vuelve a la lista; con el diálogo de redacción
      abierto lo cierra (y aparece "Draft discarded · Undo" si había texto); con el bottom sheet
      abierto lo cierra.
- [ ] **Search y teclado:** el teclado no tapa los resultados; la tecla de acción del teclado dice
      "Buscar".
- [ ] **Compose con el teclado:** el campo enfocado queda visible al escribir (el viewport se achica).
- [ ] **Rueda del time picker con el dedo** (igual que en iPhone).
- [ ] **TalkBack en la rueda:** se anuncia el valor y se cambia con los gestos de ajuste.
- [ ] **TalkBack en la lista:** cada correo se lee con remitente, asunto y vista previa; el botón del
      avatar se anuncia como "Select email from …" con estado presionado/no presionado.
- [ ] **Arrastre del bottom sheet** y del rail modal.
- [ ] **Instalar como app** (si Chrome lo ofrece): anotar si no lo ofrece (falta manifest).

## Tablet (iPad y/o Android)

- [ ] **Retrato (~768–834 px):** rail a la izquierda y **un** panel (menos de 840); al abrir un
      correo aparece el botón Atrás.
- [ ] **Apaisado (≥ 1024 px):** rail y **dos** paneles; sin botón Atrás; el correo abierto se marca en
      la lista.
- [ ] **Rotar con un correo abierto:** al pasar de uno a dos paneles y de vuelta, el correo y el scroll
      de la lista se mantienen.
- [ ] **Teclado físico:** Tab recorre rail, búsqueda, lista y detalle; anotar el orden del avatar de
      cuentas y la búsqueda (hallazgo 1).
- [ ] **Puntero (trackpad):** hover en ítems de la lista, menú de más opciones, tooltips si los hay.
- [ ] **Split view / Stage Manager:** achicar la ventana y ver el cambio a barra y a un panel.

## En cualquier dispositivo

- [ ] Abrir un enlace profundo (`/mk-mail/inbox/4/`) directo: carga el correo, sin 404.
- [ ] Recargar en `/mk-mail/groups/`: carga "Coming soon".
- [ ] Estrella y selección responden al primer toque (no hace falta doble toque).
- [ ] Snackbar de "Archive": aparece por encima de la barra de navegación, "Undo" vuelve al correo.
- [ ] Texto grande del sistema (accesibilidad): nada se superpone en la lista ni en el diálogo.

## Direct Messages (`/mk-mail/messages/`) — Android Chrome primero

Se pidió `interactive-widget=resizes-content` en el viewport: en Chrome Android el teclado achica la
ventana (y `100dvh`), así el composer queda arriba del teclado. Safari lo ignora.

- [ ] **Teclado y composer (Android):** al tocar el campo, el teclado no tapa el composer ni las
      respuestas sugeridas; el último mensaje sigue visible o queda a un desplazamiento.
- [ ] **Teclado y composer (iPhone):** lo mismo en Safari (sin `interactive-widget`): anotar si el
      composer queda detrás del teclado o si la página se corre.
- [ ] **Enter en el teclado en pantalla:** agrega una línea (no envía); se envía con el botón Send.
      Con teclado físico (tablet, Chromebook): Enter envía y Mayús+Enter agrega línea.
- [ ] **El campo crece** hasta 5 líneas y después hace scroll adentro.
- [ ] **Zona segura de abajo (iPhone):** sin la barra, el composer respeta el indicador de inicio y no
      deja un hueco doble (hallazgo 16, resuelto en 0.2.0).
- [ ] **Abrir una conversación:** arranca al final (último mensaje visible).
- [ ] **"Escribiendo…":** en Ilan Okafor aparece el indicador y a los 4 s llega "Found it!…". Si antes
      se desplazó hacia arriba, no salta: aparece "New messages" y al tocarlo baja.
- [ ] **TalkBack/VoiceOver:** el mensaje que llega se anuncia una vez ("Ilan: Found it!…"); los propios
      no se anuncian; cada burbuja se lee con quién y la hora.
- [ ] **Respuestas sugeridas:** se desplazan con el dedo si no entran; tocar una la envía y desaparecen.
- [ ] **Menú de un mensaje (⋮):** Copy copia (pegar en otra app); "Forward to ›" abre el submenú con
      el dedo; Delete borra y Undo lo devuelve.
- [ ] **Send ▾:** "Schedule send…" abre la rueda del time picker; "Send without notification" envía.
- [ ] **Tooltips:** una pulsación larga en Adjuntar o en ⋮ muestra el nombre.
- [ ] **Sin barra de navegación** dentro de una conversación en el teléfono (0.2.0, `compactLayout="none"`):
      se sale con la flecha de atrás; en la lista de conversaciones la barra vuelve. En tablet el rail
      sigue.
- [ ] **Badge** de no leídos en la lista: desaparece al abrir la conversación.
- [ ] **Apaisado:** el composer y el teclado juntos dejan ver algún mensaje.

## Settings (`/mk-mail/settings/`)

Se entra desde el avatar del buscador (hoja de cuentas → Settings) o desde el menú ☰ del rail (en
tablet o apaisado). No está en la barra de navegación.

- [ ] **Tema sin parpadeo:** elegir Dark (o Light distinto del sistema), cerrar la pestaña y volver a
      abrir el sitio (y un enlace profundo, `/mk-mail/inbox/4/`): la primera imagen ya sale en el tema
      elegido, sin destello blanco. Repetir desde el ícono de la pantalla de inicio en iPhone.
- [ ] **Paleta y contraste:** cambiar a Green/Orange y a High; el cambio llega a diálogos, menús, la
      hoja de cuentas y el snackbar. Con contraste High, anotar si el botón elegido de "Contrast" se
      distingue (hallazgo 21).
- [ ] **System:** con Theme = System y Contrast = System, cambiar el modo oscuro y "aumentar contraste"
      del sistema con la app abierta: sigue al sistema sin recargar.
- [ ] **Tamaño de texto:** el slider con el dedo (y con TalkBack/VoiceOver: ajustable, anuncia el
      porcentaje); el texto de los correos y de los mensajes del chat cambia.
- [ ] **Switches:** tocar la fila entera alterna el switch; "mentions only" se deshabilita sin
      Direct messages.
- [ ] **Do not disturb:** las filas "From" y "Until" abren la rueda del time picker (0.2.0: receta
      "Compact rows"); con la misma hora en las dos aparece el error en "Until".
- [ ] **Cuentas:** desmarcar todas muestra el error; el lector de pantalla lee la leyenda del grupo.
- [ ] **Select de paleta:** se abre y se elige con el dedo; con TalkBack se anuncia como lista.
- [ ] **Clear cache:** se ve el indicador circular y después el snackbar; la barra de almacenamiento baja.
- [ ] **Sign out:** abre la alerta; atrás/Escape la cierra sin hacer nada.
- [ ] **Ventana privada:** los ajustes funcionan en la sesión y no rompen nada si no se pueden guardar.

## Cambios de 0.2.0 para mirar

- [ ] **Barra de navegación solo con íconos** (como Reply): ¿se entiende qué es cada destino? Con
      TalkBack/VoiceOver cada uno se anuncia con su nombre.
- [ ] **Selección en el inbox:** tocar el avatar lo marca (círculo con ✓) sin abrir el correo; tocar el
      resto de la fila lo abre. Con dos paneles, anotar si se distingue el correo abierto de los
      elegidos (hallazgo 28).
- [ ] **FAB "Compose" sobre la barra:** al desplazar la lista se achica a ícono; un snackbar aparece
      por encima del FAB, no encima de la barra.
- [ ] **"Undo" no sigue al usuario:** archivar un correo y cambiar de destino: el snackbar se va.

## Articles (`/mk-mail/articles/`)

- [ ] **Featured con el dedo:** la fila se desliza y encaja en cada ítem; no arrastra la página hacia
      los costados; el gesto vertical sigue desplazando la página.
- [ ] **Featured con TalkBack/VoiceOver:** se anuncia como carrusel y cada ítem como "slide, 1 of 3";
      los botones anterior/siguiente se deshabilitan en los extremos.
- [ ] **Pestañas:** For you / Following / Saved cambian de página (atrás vuelve a la anterior);
      abrir `/mk-mail/articles/saved/` directo funciona.
- [ ] **Filtros:** los chips se desplazan si no entran; marcar varios filtra; "Clear filters" aparece
      cuando no hay resultados. Al cambiar de pestaña los filtros se mantienen.
- [ ] **Guardar:** el marcador en una tarjeta o en el artículo lo agrega a Saved; recargar lo mantiene;
      en una ventana privada funciona en la sesión.
- [ ] **Artículo:** la barra superior grande colapsa al leer; la barra de progreso queda debajo y avanza;
      el texto respeta Settings > Reading > Text size.
- [ ] **Compartir:** en Android/iPhone abre la hoja de compartir del sistema; en escritorio copia el
      enlace ("Link copied").
- [ ] **Tapas:** las formas se ven bien en claro, oscuro, cada paleta y contraste alto.

## Groups (`/mk-mail/groups/`)

- [ ] **Joined / Discover:** el grupo de botones conectado cambia la lista; con TalkBack/VoiceOver se
      anuncia cuál está elegido.
- [ ] **Join / Joined:** tocar une o deja el grupo y aparece el snackbar con Undo; el lector anuncia
      "Joined, <grupo>, presionado".
- [ ] **FAB "+" (teléfono):** abre New group / New event / Invite people encima de la barra; el último
      botón de la grilla queda por encima del FAB al llegar al final (hallazgo 34).
- [ ] **FAB "+" (tablet, rail):** anotar cómo se ve el menú que se abre hacia abajo desde el rail
      (hallazgo 35).
- [ ] **Invite people:** la hoja lateral entra desde el borde; se cierra con atrás, la X o tocando
      afuera; con el teclado en pantalla no tapa los botones.
- [ ] **Página del grupo (teléfono):** "Details" (ⓘ) abre "About this group"; atrás (la flecha o el
      gesto del sistema) vuelve a la actividad.
- [ ] **Página del grupo (tablet apaisada):** actividad y detalles lado a lado, sin el botón ⓘ.
- [ ] **Menú de un miembro:** "Mute ›" abre el submenú con el dedo; Message lleva a Direct Messages.
- [ ] **Highlights (ⓘ):** la ayuda enriquecida se abre al tocar y se cierra al tocar afuera.
- [ ] **Mute:** con el switch encendido, las opciones de notificación quedan deshabilitadas.
- [ ] **Leave group:** la alerta pide confirmar; "Leave" en rojo; después aparece "Join group".
