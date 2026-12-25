# Hallazgos en matekit (@matekit/react 0.1.0 → 0.1.1 → 0.2.0 → 0.3.0 → 0.4.0 → 0.4.1 → 0.5.0 → 0.6.1 → 0.7.0 → 0.7.1 → 0.7.2 → 0.8.0 → 0.9.0 → 0.10.1 → 0.11.0)

> **Estado con 0.11.0 (2026-12-25).** mk-mail usa `@matekit/react@0.11.0`. Los números entre
> corchetes son los del plan de matekit (M…).
>
> | Hallazgo | Estado | Cómo se verificó / qué quedó |
> |---|---|---|
> | 1 Search, orden de foco [M1] | Resuelto en 0.1.1 | Tab: Search emails antes que Accounts |
> | 2 PaneScaffold, un panel [M2] | Resuelto en 0.1.1 | `/groups/` a todo el ancho |
> | 3 List, multiselección [M4] | **Resuelto en 0.2.0** | `ListItemCheckbox` en el avatar; sin `SelectAvatar` ni variables privadas. Ver 27 y 28 |
> | 4 Sin drawer | Rechazado por diseño (ADR-0029) | Rail modal desde el menú |
> | 5 Etiquetas de la suite [M5] | **Resuelto en 0.2.0** | `labels="hidden"`, solo íconos como Reply; los nombres siguen siendo los accesibles |
> | 6 Media query de la barra [M6] | **Resuelto en 0.2.0** | `NavigationSuiteBarFab` reemplaza el slot sticky y su media query |
> | 7 Íconos de correo [M7] | **Resuelto en 0.2.0** | `InboxIcon`, `ArticleIcon`, `ChatBubbleIcon`, `GroupIcon` con `filled` en el destino actual; se borró `components/icons.tsx` |
> | 8 Chip estático [M8] | Rechazado (receta "Attachments") | Los adjuntos quedan como texto (la receta: valor de solo lectura = texto o lista) |
> | 9 Card `render` [M9] | **Resuelto en 0.2.0** | Cada mensaje del hilo es un `<article>` nombrado por su `CardHeadline` |
> | 10 Visually hidden [M10] | **Resuelto en 0.2.0** | `VisuallyHidden` en el h1 del inbox, "coming soon" y el chat; se borró `.visually-hidden` |
> | 11 Tamaño del avatar [M11] | **Resuelto en 0.2.0** | `--mk-list-item-avatar-size: 32px` en las sugerencias de búsqueda |
> | 12 Landmarks [M3] | Resuelto en 0.1.1 | Un solo `main` visible |
> | M13 Search apaisado | Resuelto en 0.1.1 | `<dialog>` modal a 844×390 |
> | 13 Snackbar cruza la navegación [M12] | **Resuelto en 0.2.0 (receta)** | `signal` por visita a la ruta (`components/RouteSignal.tsx`): "Undo" se va al salir de la pantalla (verificado: archivar → Groups, borrar mensaje → volver) |
> | 14 Toolbar y Tab [M15] | **Resuelto en 0.2.0** | Desde el campo, Tab llega a Send; "More send options" con → desde Send. Ver 29 |
> | 15 Ocultar la suite [M16] | **Resuelto en 0.2.0** | `compactLayout="none"` en una conversación: a 390×500 la barra no está (`--mk-navigation-suite-layout: none`); en `/messages/` sí |
> | 16 ToolbarDock y zona segura [M17] | **Resuelto en 0.2.0** | `ToolbarDock` reemplaza `div.composer-dock`; la zona segura doble no se puede ver en escritorio (checklist) |
> | 17 Textarea que crece [M18] | **Resuelto en 0.2.0** | `maxRows={5}`: con 7 líneas el campo mide 152 px (5 × 24 + relleno) y hace scroll; se borró el `useLayoutEffect` |
> | 18 Tamaño del LoadingIndicator [M19] | **Resuelto en 0.2.0** | `size={32}` en "escribiendo…" |
> | 19 Receta de log [M20] | Resuelto (doc de 0.2.0, pantalla Chat) | Igual a lo que hace mk-mail |
> | 20 Tema antes de pintar [M22] | Resuelto (receta de 0.2.0) | El script de mk-mail es el de la receta (misma forma, más la escala de texto) |
> | 21 Contraste alto del ButtonGroup [M21] | **Resuelto en 0.2.0** | Alto, naranja: elegido `rgb(62,39,24)`/blanco contra `rgb(211,195,188)`/negro |
> | 22 Button de error [M23] | **Resuelto en 0.2.0** | `color="error"` en Sign out; se borró `.danger-button` |
> | 23 SliderLabel [M24] | **Resuelto en 0.2.0** | `SliderLabel` reemplaza el span + `aria-labelledby` |
> | 24 Grupo de casillas [M25] | **Resuelto en 0.2.0** | `CheckboxGroup` + `CheckboxGroupLabel` + `CheckboxGroupSupporting`; se fue el `aria-invalid` inválido en el fieldset |
> | 25 TimeInput compacto [M26] | Rechazado (receta "Compact rows") | Las horas de "Do not disturb" son ahora filas de lista que abren el time picker |
> | 26 Playwright y Switch [M27] | **Resuelto en 0.2.0** | Las pruebas de mk-mail son scripts locales; ya no hace falta `force` |
> | M28 atributo `hidden` | **Resuelto en 0.3.0** | mk-mail no lo usa (renderiza condicionalmente) |
> | M29 error/ayuda de RadioGroup | **Resuelto en 0.3.0** | `RadioGroupSupporting` en las notificaciones de un grupo ("Applies to this group only" / el aviso de silenciado) |
> | 27 ListItemCheckbox tapado [M30] | **Resuelto en 0.3.0** | La marca tiene su propio apilado; el avatar de mk-mail sigue con grid (funciona igual, no hizo falta volver) |
> | 28 Elegido = actual [M31] | **Resuelto en 0.3.0** | 1440, paleta base: elegidos `rgb(234,221,255)` (primary-container, texto primario) y abierto `rgb(232,222,248)` (secondary-container); se distinguen por la marca y el color del texto, no tanto por el fondo (lo advierte el CHANGELOG) |
> | 29 Toolbar, una parada por lado [M32] | Resuelto (doc 0.3.0) | Receta "In a toolbar" de SplitButton |
> | Composer: el campo no llenaba la toolbar [M33] | **Resuelto en 0.3.0** | Se borró `.composer-field { flex: 1 }`: a 390 la toolbar mide 390 y el campo 183 (adjuntar 40 + campo + split 111 + márgenes); a 1440, 892 y 685 |
> | Dialog a pantalla completa en ventana muy baja [M34] | **Resuelto en 0.3.0** | Prueba del dueño en Android. El mensaje arranca con `rows={3}` y crece hasta `maxRows={10}`; a 844×170, al enfocar "Message" el encabezado se va (top −56) y la etiqueta queda visible (top 65) |
> | 30 Carousel | **Resuelto en 0.4.0** | `FeaturedStrip` es `<Carousel layout="hero">` con `CarouselPrevious`/`CarouselNext` y un enlace por ítem; se borraron la fila con `scroll-snap`, el estado de los botones y `.rtl-flip`. A 390: el grande de 310 y el chico recortado a la derecha (foco 1 y 0,1), "Next item" lleva al segundo; la fila es una parada de Tab y la flecha derecha pasa al siguiente artículo; a 1440 los tres grandes. Sin desborde horizontal ni avisos |
> | 31 Altura colapsada del TopAppBar [M36] | **Resuelto en 0.3.0** | `var(--mk-top-app-bar-collapsed-height, 0px)` (vale 64px en el panel del artículo); la barra de progreso queda pegada debajo a 390 (top 64) y a 1440 (88 = 24 del panel + 64) |
> | 32 Progreso con el scroll [M37] | **Resuelto en 0.3.0** | `<LinearProgressIndicator timeline="scroll" />` decorativo: sin estado ni `onScroll`; `animation-timeline: scroll()` aplicado |
> | 33 Título de la tarjeta [M38] | Resuelto (receta 0.3.0) | Clase `.article-title` con los tokens de Title Medium, como el ejemplo "A stronger title in the content" |
> | 34 Espacio del FAB de la barra [M39] | **Resuelto en 0.3.0** | Se borró el relleno a mano; con `--mk-navigation-suite-fab-inset` (88px) el último ítem del inbox y de la grilla de grupos termina 16 px arriba del FAB a 390×844 (692 vs 708) |
> | 35 FabMenu en el rail [M40] | **Resuelto en 0.3.0** | Se abre debajo y alineado al inicio |
> | 36 DialogSupporting fuera de lugar [M41] | **Resuelto en 0.3.0** | Aviso `MK_PART_MISPLACED`; mk-mail ya estaba corregido (ningún aviso en desarrollo) |
> | 37 Panel de apoyo en el teléfono [M42] | Resuelto (doc 0.3.0) | Receta "Reaching the supporting pane on a phone": una URL por panel, lo que hace mk-mail |
> | 38 Toggle con texto que cambia [M43] | Resuelto (doc 0.3.0) | Receta "Toggle whose text changes": lo que hace mk-mail |
> | 39 DateInput sin lugar para un ícono al final [M44] | **Resuelto en 0.5.0** | `DateInputTrailing` con el `IconButton` de calendario dentro del campo; se borró la fila `.event-date`. A 390 el botón queda adentro, al final, y al enviar vacío el foco va al campo |
> | 40 Tipos de `Temporal` en la app [M45] | **Resuelto en 0.4.1** | Se sacó `"esnext.temporal"` del `tsconfig.json` (`lib` vuelve a `dom`, `dom.iterable`, `es2023`): `Temporal.Now` en `EventDialog` compila y el build pasa; los tipos llegan por la referencia de `dist/date-value.d.ts` |
> | 41 Título de la barra con la flecha oculta [M46] | **Resuelto en 0.5.0** | Sin cambios en la app: el título sigue al ícono que se dibuja |
> | 42 Hero del Carousel con pocos ítems [M48] | Documentado en matekit (sin publicar); el modo que reparta el ancho, sin decidir | Un cuarto artículo destacado |
> | 43 Escape y tooltip en la barra de selección [M49] | Abierto (doc) | Sin rodeo: el comportamiento es correcto |
> | 44 Adjuntos como filas dentro de una Card [M50] | Abierto (doc) | Margen negativo con el token en `.attachments` |
> | 45 Falta `MarkEmailUnreadIcon` [M51] | **Resuelto en 0.6.0** | La barra de selección usa `MarkEmailUnreadIcon` |
> | 46 Diálogo anidado que cierra al de afuera | **Resuelto en 0.6.1** | Sin rodeo: hallado al pasar "New event" a `DateInputCalendar` |
> | 47 `DateInputCalendar` con una fecha que no se puede elegir | **Resuelto en 0.6.1** | Sin rodeo: el mismo caso que mk-mail corregía a mano |
> | 48 `Text adaptive` en el título de un artículo | Documentado en 0.7.0 (página Text) | Sin `adaptive`: `headline-medium` fijo |
> | 49 `Tooltip` con el hijo como `React.lazy` | **Resuelto en 0.7.1** | Rompía "Group details" en el teléfono. `GroupMainPane` vuelve a ser un Server Component |
> | 50 `ButtonGroup` connected más ancho que la ventana | **Resuelto en 0.8.0** | "Contrast" pasa a dos filas a 320 px; sin rodeo |
> | 51 `DateInputCalendar` rompe la página sin `Temporal` | **Resuelto en 0.10.0** | matekit trae `temporalito`; se borró la carga de `EventDialog`. Falta verlo en el iPhone |
> | 52 `Tooltip` de un enlace en iPhone: sale el menú del sistema | Cerrado: es lo esperado (ADR-0021) | iPhone 16 real; documentado en matekit |

Lo que encontró mk-mail al armar el port de Reply con matekit (ítem 24a del plan). Ordenado por
importancia. Cada uno dice cómo se vio (nivel de evidencia) y, si hubo que rodearlo, dónde está el
rodeo en el código (buscar "matekit finding").

Entorno: Next.js 16.4.6 (App Router, Turbopack, `output: 'export'`), React 19.3.1, TypeScript 7.0.2.
Verificado en Chromium headless (Playwright 1.65) a 320, 390, 840, 844×390, 1440 y 1600 px, claro y
oscuro. **No** probado en Safari/WebKit, Firefox, táctil real ni lectores de pantalla.

## Errores

### 1. Search: `SearchBarTrailing` queda antes del input en el orden de tabulación — RESUELTO en 0.1.1

- **Qué:** las partes `SearchBarLeading`/`SearchBarTrailing` se dibujan en el DOM antes del
  `<input>`, y la grilla las ubica visualmente. Con un botón en `SearchBarTrailing` (el avatar de
  cuentas, como en Reply), Tab va primero al botón del final y después al campo.
- **Evidencia:** recorrido con Tab en 1440 px: `… Groups > button "Accounts" > input "Search emails" > …`.
  En `out/index.html`: `<span class="mk-search-bar-trailing"><button …>` antes de `<input type="search">`.
- **Impacto:** orden de foco distinto del visual (WCAG 2.4.3). En el teclado de un teléfono, "siguiente"
  salta en el orden equivocado.
- **Rodeo:** ninguno (queda visible para corregirlo en la librería).
- **Resuelto en 0.1.1 (M1):** verificado con Tab a 1440 px: `… Groups > Search emails > Accounts`. Sin
  cambios en mk-mail (las partes ya eran hijas directas de `SearchBar`).
- **Sugerencia:** dibujar leading, input, trailing en ese orden en el DOM.

### 2. PaneScaffold: un solo panel deja una columna vacía desde 840 px — RESUELTO en 0.1.1

- **Qué:** con `variant="supporting"` y solo `<Pane name="main">` (las pantallas "coming soon"), desde
  840 px la grilla reserva la pista del panel `supporting` aunque no exista: queda una franja vacía de
  360 px (412 desde 1200). Lo mismo pasa en `list-detail` con un solo panel. Las reglas usan `:has()`
  para el `extra`, pero no para los paneles principales.
- **Evidencia:** captura de `/groups/` a 1440 antes del rodeo; el CSS de `pane-scaffold` asigna
  `--_panes: var(--_main-supporting)` sin mirar si hay `supporting`.
- **Rodeo:** `app/app.css`, `.single-pane > .mk-pane-scaffold-grid { --_panes: … }`: pisa una
  **variable privada** de la grilla. Frágil ante cualquier cambio interno.
- **Sugerencia:** `:has(> .mk-pane[data-pane='supporting'])` (y `detail`) en las reglas de dos y tres
  paneles, o una variante/prop para "un solo panel".

- **Resuelto en 0.1.1 (M2):** se quitó el rodeo (la regla `.single-pane` de `app/app.css` y su clase en
  `AppShell.tsx`). Verificado en `/groups/`: el panel mide 728 px en una ventana de 840 y 1328 en una de
  1440 (todo el ancho menos el rail de 96 y los márgenes), sin columna vacía.

### 3. List: no hay estado "seleccionado" público para multiselección — RESUELTO en 0.2.0

- **Qué:** un `ListItem` se ve seleccionado solo con `ListItemAction current` o con un
  `Checkbox`/`RadioButton` marcado adentro. Reply selecciona correos tocando el avatar (y los pinta
  con Primary Container) mientras la fila sigue siendo un enlace al detalle; no hay forma pública de
  pedir ese aspecto.
- **Rodeo:** `app/app.css`, `.email-item[data-selected]` pisa las variables privadas del ítem
  (`--_container`, `--_headline`, …).
- **Sugerencia:** `ListItem selected` (o `aria-selected` en un contexto de selección) con los colores
  del kit, y quizás una parte `ListItemLeading` de tipo "avatar que alterna".

## Faltantes y API

### 4. No hay navigation drawer (ni rail expandido permanente) — RECHAZADO por diseño

Reply usa un drawer permanente desde 1200 px y un drawer modal desde el rail. matekit decidió no
tenerlo (ADR-0029): `NavigationSuite` nunca se expande y el equivalente es `ModalNavigationRail`.
Se usó eso; a 1440 la app muestra rail colapsado + dos paneles en lugar del drawer de Reply.
Diferencia con Compose, no error.

### 5. NavigationSuite no permite ocultar las etiquetas — RESUELTO en 0.2.0

Reply muestra solo íconos en la barra y el rail. `NavigationRail` tiene `collapsedLabels="hidden"`,
pero `NavigationSuite` no lo expone. Con la etiqueta "Direct Messages" se ve truncada con elipsis en
la barra (390, 320) y en el rail ("Direct Mess…"). Se dejó así.

### 6. Saber si la suite es barra o rail exige repetir el media query — RESUELTO en 0.2.0

El `ExtendedFab` de Reply solo aparece con la barra. matekit no expone en qué forma está la suite
(`data-layout` queda en `auto`), así que la app repite `(width >= 37.5rem) and (height >= 30rem)` en
`app/app.css` (`.compose-fab-slot`). Si matekit cambia los cortes, la app se desincroniza.
Sugerencia: un atributo con la forma resuelta no sirve sin JS; quizás documentar el media query como
constante exportada (como `WINDOW_WIDTH`) en forma de cadena lista para `@media`, o una clase utilitaria
"solo con barra / solo con rail".

**Lo mismo con el snackbar (0.1.1):** sobre la barra de navegación el snackbar la tapaba; matekit
ofrece `--mk-snackbar-offset` (público, bien), pero la app tiene que repetir el media query de la barra
para darle 64 px (`app/app.css`). Además el snackbar queda encima del `ExtendedFab` del inbox en el
teléfono (Compose sube el FAB por encima del snackbar); no hay coordinación entre los dos y se dejó así.

### 7. Íconos: faltan los de una app de correo — RESUELTO en 0.2.0

El set (36) no tiene inbox, article, chat, group, send, schedule, attach. Se usaron los paths de
Material Symbols dentro de `Icon` (funciona bien, `components/icons.tsx`), pero esos íconos propios no
pueden tener `filled` para el destino actual. Esperable por ADR-0006; anotado porque Reply es el caso
de muestra.

### 8. Sin chip estático — RECHAZADO (receta "Attachments")

`AssistChip` siempre es botón o enlace. Los adjuntos (sin acción en la demo) quedaron como `<li>` con
CSS propio; un chip sin acción habría sido un botón muerto.

### 9. Card no acepta `render` — RESUELTO en 0.2.0

No se puede pedir `<article>` para cada mensaje del hilo. Se usó `Card` (div) con `CardHeadline` (h3),
que alcanza para navegar por encabezados. Menor.

### 10. No hay utilidad "visually hidden" — RESUELTO en 0.2.0

Cuando `Search` reemplaza al título dentro de `TopAppBar`, la pantalla se queda sin encabezado visible;
hizo falta un `h1` oculto y la clase `.visually-hidden` es propia (`app/app.css`).

### 11. `ListItemLeading variant="avatar"` es un contenedor fijo de 40 — RESUELTO en 0.2.0

Reply usa avatares de 32 px en las sugerencias de búsqueda; dentro del contenedor de 40 se ve un anillo.
Se usó 40. Menor.

## Documentación

### 12. Landmarks de `Pane`: sin `main` en el teléfono — RESUELTO en 0.1.1

La doc sugiere `render={<main />}` para el detalle y `<nav>`/`<section>` para la lista. En un teléfono
en `/` el detalle está oculto (`visibility: hidden`), así que la página queda **sin landmark `main`**
(verificado: `main visible=false`). No hay una receta en la doc para esto; quizás conviene que la doc
proponga `<main>` en la raíz del scaffold (con la suite como `nav` adentro) o cambiar el landmark según
el panel actual.

- **Resuelto en 0.1.1 (M3), con receta nueva:** cada panel es un `<section aria-labelledby>` y el que
  es el `pane` del scaffold lleva `role="main"`. En mk-mail la lista lo lleva en `/` y el detalle en
  `/inbox/<id>/` (`EmailDetailPane` recibe `isCurrent`, porque lo comparten las dos rutas). Verificado:
  exactamente un `main` visible a 390 y 1440 en `/` (la lista), `/inbox/4/` (el detalle) y `/groups/`.

### M13. Search: en un teléfono apaisado la vista no era a pantalla completa — RESUELTO en 0.1.1

- **Qué:** `view="auto"` elegía solo por el ancho, así que un teléfono apaisado (≈ 844×390) recibía la
  lista acoplada, y con el teclado abierto quedaba una franja mínima. Lo encontró el dueño probando en
  Android (no salió en las pruebas de Chromium de escritorio, que eran a 390 de ancho).
- **Resuelto en 0.1.1:** `auto` también es pantalla completa en ventanas bajas (< 480 px de alto).
  Verificado a 844×390: la vista de búsqueda es un `<dialog>` modal de 844×390.

### 13. Snackbar con acción: `indefinite` cruza la navegación — RESUELTO en 0.2.0 (receta)

Por diseño (WCAG 2.2.1) un snackbar con acción no se va solo. En una app con rutas queda visible al
cambiar de destino (ej. "Conversation archived · Undo" sigue en Groups). La doc podría sugerir
cancelarlo con `signal` al navegar. No se cambió.

## Direct Messages (0.1.1, 2026-11-30)

Hallazgos al construir `/messages/` (chat) con componentes que el inbox no usaba: `Toolbar`,
`SplitButton`, `SuggestionChip` en `ChipGroup`, `Badge`, `LoadingIndicator`, `DividerSubhead`,
`Tooltip`, `MenuSub`. Verificado en Chromium headless a 390, 390×500, 840 y 1440, claro y oscuro.

### 14. Toolbar con un campo de texto: el botón Enviar queda fuera del Tab — RESUELTO en 0.2.0

- **Qué:** el composer es un `Toolbar` (como pidió el dueño) con Adjuntar, el `TextFieldTextarea` y el
  `SplitButton`. El foco itinerante de la toolbar deja una sola parada de Tab entre sus botones (la de
  Adjuntar, que va antes del campo) y el campo, que no es una parada, queda aparte. Desde el campo,
  Tab **sale** de la toolbar: Enviar y "More send options" tienen `tabindex="-1"`. Para llegar hay que
  hacer Mayús+Tab hasta Adjuntar y seguir con las flechas (que saltean el campo).
- **Evidencia:** Tab desde el campo con texto → `BODY` → "Open navigation". Los `tabindex` de la
  toolbar: `Attach a file 0 | Send -1 | More send options -1`.
- **Impacto:** con teclado, Enter envía (así que se puede usar), pero "Schedule send" y "Send without
  notification" quedan escondidos detrás de un recorrido que nadie adivina.
- **Rodeo:** ninguno (queda tal cual para la librería).
- **Sugerencia:** que la toolbar trate un campo de texto como límite (los botones de cada lado del
  campo con su propia parada), o documentar que un `Toolbar` no lleva campos y mostrar el patrón del
  composer (campo afuera, botones adentro).

### 15. NavigationSuite no se puede ocultar en una pantalla inmersiva — RESUELTO en 0.2.0

- **Qué:** en un teléfono, dentro de la conversación la barra de navegación sigue debajo del composer
  (Google Messages la oculta). Compose tiene `NavigationSuiteType.None`; `NavigationSuite` solo acepta
  `auto | bar | rail`.
- **Evidencia:** captura a 390×500: quedan unos 200 px para los mensajes entre la barra superior, las
  respuestas sugeridas, el composer y la barra de navegación. Con el teclado abierto
  (`interactive-widget=resizes-content`) queda menos.
- **Rodeo:** ninguno.
- **Sugerencia:** `layout="none"` (o `hidden`) que la quite y le devuelva la zona segura de abajo al
  scaffold.

### 16. Toolbar docked: nada encima, y la zona segura de abajo puede duplicarse — RESUELTO en 0.2.0

- **Qué:** la doc pide la toolbar como último hijo del contenedor que se desplaza, pegada sola con
  `position: sticky`. No hay lugar para lo que va encima de ella (las respuestas sugeridas, el botón
  "New messages"). Además la docked suma `env(safe-area-inset-bottom)` aunque abajo esté la barra de
  navegación de la suite, que ya la toma: en un iPhone el composer podría tener ese relleno de más.
- **Rodeo:** "matekit finding" en `components/messages/ChatPane.tsx`: un `div.composer-dock` sticky
  envuelve las sugerencias y la toolbar (el sticky propio de la toolbar queda sin efecto). La zona
  segura duplicada **no se pudo verificar** (Chromium de escritorio da `env() = 0`): está en
  `docs/device-checklist.md`.
- **Sugerencia:** documentar el caso o aceptar contenido "accessory" encima; y que la docked no sume la
  zona segura cuando hay una barra de navegación debajo (el scaffold ya sabe con `:has()`).

### 17. TextFieldTextarea no crece solo — RESUELTO en 0.2.0

No tiene `maxRows`/auto-grow. El composer crece hasta 5 líneas con un `useLayoutEffect` que mide
`scrollHeight` ("matekit finding" en `ChatPane.tsx`). `field-sizing: content` resolvería en Chromium,
pero no está en todos los motores. Tampoco hay una variante compacta del campo sin etiqueta: el campo
filled de 56 px sin `TextFieldLabel` (con `aria-label` y `placeholder`) anda, pero la doc no lo muestra.

### 18. LoadingIndicator sin tamaño — RESUELTO en 0.2.0

Como indicador de "escribiendo…" el contenido (48 px, `contained`) queda grande al lado de un avatar de
32. No hay prop ni variable pública de tamaño. Se dejó así.

### 19. Doc: patrón de "log" para un chat — RESUELTO (doc 0.2.0)

No es de un componente, pero la librería no dice nada sobre listas que crecen (chat, registro). Se
decidió `role="log"` con `aria-live="off"` y una región `role="status"` aparte que anuncia **solo** los
mensajes de otros (los propios no se leen dos veces). Podría ser una receta en la doc.

## Settings (0.1.1, 2026-11-30)

Hallazgos al construir `/settings/` con `RadioGroup`, `Select`, `ButtonGroup`, `Slider`, `Switch`,
`Checkbox`, `TimeInput`, `LinearProgressIndicator`, `CircularProgressIndicator`, `Card`, `Divider` y
un `Dialog` de alerta, más el tema, la paleta y el contraste de matekit aplicados a toda la app.
Verificado en Chromium headless a 390, 840 y 1440, claro y oscuro, con la paleta naranja y verde y
contraste alto.

### 20. No hay receta para aplicar el tema guardado antes de pintar (SSR / export estático) — RESUELTO (receta 0.2.0)

- **Qué:** matekit decide el tema con atributos en `<html>`, pero no dice cómo restaurar uno guardado
  sin parpadeo cuando el HTML viene del servidor. El propio sitio de docs lo aplica en un `useEffect`
  (`playground/site/appearance.ts`): en una app con SSR eso pinta primero el tema del sistema y
  después cambia.
- **Lo que hizo mk-mail:** un `<script>` en el `<head>` del layout raíz que lee `localStorage` y pone
  `data-theme`, `data-palette`, `data-contrast` (y la escala de texto) antes de que se lea el `<body>`,
  y `suppressHydrationWarning` en `<html>` (solo silencia los atributos de ese elemento). El
  formulario lee lo guardado con `useSyncExternalStore` (el snapshot del servidor son los valores por
  defecto), sin aviso de hidratación. `lib/settings.ts` (`APPEARANCE_SCRIPT`) y `app/layout.tsx`.
- **Evidencia:** con oscuro + verde guardados, en `DOMContentLoaded` (antes de hidratar)
  `data-theme=dark data-palette=green` y el fondo del `<body>` ya es `rgb(17, 20, 14)`; consola sin
  avisos ni errores.
- **Sugerencia:** una sección en la guía de temas con este script (o un helper exportado que devuelva
  el texto del script) y la nota de `suppressHydrationWarning`.

### 21. ButtonGroup conectado: en contraste alto lo elegido apenas se distingue — RESUELTO en 0.2.0

- **Qué:** con `data-contrast="high"` el ítem elegido y los otros tienen casi el mismo color y el mismo
  texto blanco.
- **Evidencia (colores calculados, paleta naranja, claro):** estándar: elegido `rgb(118, 88, 71)` contra
  `rgb(255, 219, 200)` (se distingue bien). Alto: elegido `rgb(62, 39, 24)` contra `rgb(94, 67, 51)`,
  los dos con texto `rgb(255, 255, 255)`: una diferencia de alrededor de 1,4:1 entre estados. Captura
  `contrast-high.png`.
- **Rodeo:** ninguno. Es justo el modo para quien necesita más contraste.

### 22. Button sin color destructivo ni variables públicas de color — RESUELTO en 0.2.0

"Sign out" (en la tarjeta y en el diálogo) pide el color de error. `Button` no tiene `color` y sus
únicas variables públicas son las de toggle (`--mk-button-selected-*`, `--mk-button-unselected-*`).
Rodeo: "matekit finding" en `app/app.css` (`.mk-button.danger-button` pisa las privadas `--_content` y
`--_outline`).

### 23. Slider sin etiqueta visible — RESUELTO en 0.2.0

`TextField`, `Select` y `TimeInput` tienen una parte de etiqueta; `Slider` solo tiene `label` como
nombre accesible, que no se ve. En un formulario de ajustes hace falta verlo. Rodeo: un `<span>`
visible con `aria-labelledby` ("matekit finding" en `components/settings/SettingsPane.tsx`).

### 24. No hay grupo de casillas con etiqueta y texto de ayuda/error — RESUELTO en 0.2.0

`RadioGroup` tiene `RadioGroupLabel`; para varias `Checkbox` ("Accounts that notify") no hay
equivalente con supporting/error. Se usó `<fieldset>`/`<legend>` nativos con un texto de ayuda que pasa
a error (y `error` en cada casilla). "matekit finding" en `SettingsPane.tsx`.

### 25. TimeInput solo tiene el formato grande — RECHAZADO (receta "Compact rows")

Dos `TimeInput` (desde/hasta) ocupan unos 330 px de alto en un teléfono: es el campo grande del time
picker de Material. Para una fila de ajustes falta una forma compacta (o la receta de un ítem de lista
que abre el `TimePickerDialog`). Se dejó así.

### 26. Pruebas: Playwright no puede hacer click en el input de un Switch — RESUELTO en 0.2.0

`getByRole('switch').click()` se queda en "scrolling into view if needed" hasta el timeout: el
`<input>` tiene `opacity: 0` debajo del `<label>`, que es lo que recibe el click (`elementFromPoint`
da `LABEL.mk-switch`). Con el mouse real anda (verificado con `page.mouse.click`). Afecta a quien pruebe
su app con Playwright (matekit también lo usa); `click({ force: true })` lo resuelve. Quizás documentarlo.

## Al actualizar a 0.2.0 (2026-11-30)

### 27. ListItemCheckbox: un hijo posicionado tapa la marca — RESUELTO en 0.3.0

- **Qué:** el avatar de mk-mail apilaba iniciales y foto con `position: relative`/`absolute`. Dentro de
  `ListItemCheckbox`, el contenido y la marca comparten la celda de la grilla y la marca no tiene
  posición propia, así que un hijo posicionado se pinta encima: al marcar, el ítem tomaba el aspecto
  elegido pero seguía mostrando la foto, sin la marca.
- **Evidencia:** captura a 390 con dos correos elegidos (fondo de elegido, sin la marca); el HTML del
  build tiene `.mk-list-item-checkbox-content > .avatar` y la marca después, sin `z-index`.
- **Rodeo en mk-mail:** ninguno sobre matekit; el `Avatar` apila con grid (`app/app.css`, comentario
  en `.avatar`), y con eso la marca se ve.
- **Sugerencia:** `position: relative; z-index: 1` en `.mk-list-item-checkbox-check`, o documentar que el
  contenido no debe estar posicionado.

### 28. Elegido y actual se ven igual en la lista — RESUELTO en 0.3.0

Un ítem marcado con `ListItemCheckbox` y el ítem `current` (el correo abierto en el detalle) usan el
mismo `secondary-container`. Con dos paneles no se distingue el correo abierto de los elegidos salvo
por la marca del avatar (captura 1440, el primer correo es el actual y los dos siguientes están
elegidos). Reply usa `primaryContainer` para los elegidos y `secondaryContainer` para el abierto. Abierto;
sin rodeo.

### 29. Toolbar: una parada por lado, no por botón — RESUELTO (doc 0.3.0)

Con 0.2.0, desde el campo Tab llega a Send; "More send options" (el otro botón del `SplitButton`, del
mismo lado) se alcanza con → desde Send, y Tab sale de la toolbar. Es lo que dice el CHANGELOG (una
parada por lado del campo), pero conviene que la doc del `SplitButton` dentro de una `Toolbar` lo diga.
Verificado: Tab → Send, → → More send options, Mayús+Tab → campo, Mayús+Tab → Attach.

## Articles (0.2.0, 2026-11-30)

Hallazgos al construir `/articles/` con `TabNav`/`TabLink`, `FilterChip` en `ChipGroup`, `Card` con
`CardMedia` y `CardPrimaryAction`, `Shape`, `TopAppBar size="md"` y `LinearProgressIndicator`.
Verificado en Chromium headless a 390, 840 y 1440, claro y oscuro.

### 30. No hay Carousel: requisitos para el ítem 29 del plan

- **Qué:** la franja "Featured" pide un carrusel de Material 3. matekit 0.2.0 no tiene uno. La
  aproximación de mk-mail (`components/articles/FeaturedStrip.tsx`, "matekit finding") es una fila
  con `scroll-snap`, ítems de ancho fijo (`min(85%, 26rem)`), botones anterior/siguiente con `Tooltip`
  que desplazan un ítem, y la semántica de APG (región `aria-roledescription="carousel"`, cada ítem un
  grupo `aria-roledescription="slide"` con "n of N").
- **Lo que falta y tendría que dar un Carousel de matekit:**
  1. **Los cuatro tipos de Material 3:** multi-browse (un ítem grande, uno mediano y uno chico que
     cambian de tamaño al desplazar), uncontained (ítems del mismo ancho que pasan el borde), hero (uno
     grande y uno chico, centrado o al inicio) y full-screen (un ítem por pantalla, vertical en
     teléfonos).
  2. **Keylines**: el cambio de tamaño y de recorte de los ítems al desplazar (lo que hace
     `HorizontalMultiBrowseCarousel` y `HorizontalUncontainedCarousel` de Compose), con el tamaño mínimo
     del ítem chico (40–56 dp) y el máximo del grande; con CSS solo no se logra (hace falta
     `animation-timeline: view()` o JavaScript por ítem), y no hay forma de expresarlo hoy.
  3. **Ítem del carrusel** con el radio del kit (28), el recorte del contenido al encogerse, y el texto
     que se oculta o se desvanece en los ítems chicos (el título solo en el grande).
  4. **Teclado:** el carrusel como una sola parada de Tab, flechas entre ítems (APG "Carousel": o
     botones anterior/siguiente), Inicio/Fin; el foco dentro de un ítem desplaza para mostrarlo entero.
  5. **Lectores de pantalla:** `aria-roledescription="carousel"`/`"slide"`, "n of N" con textos
     traducibles (`MatekitStrings`), y que los ítems fuera de vista no queden ocultos para el lector
     (en multi-browse se ven, aunque recortados).
  6. **Botones anterior/siguiente opcionales** que se deshabilitan en los extremos y respetan RTL (acá
     se invierten las flechas con CSS y se mide `scrollLeft`).
  7. **Arrastre con puntero** en escritorio (el mouse no desplaza una fila con `overflow` sin rueda
     horizontal) y el desplazamiento con rueda/trackpad sin capturar el vertical.
  8. **Reducción de movimiento:** sin animación de keylines con `prefers-reduced-motion`.
  9. **Universal o cliente:** la fila y los ítems pueden salir del servidor; los keylines y los botones
     necesitan JS. Una parte cliente aislada, como el `TopAppBar` (ADR-0024), encaja.
- **Evidencia:** capturas `featured-390.png` y `featured-1440.png` (ítems iguales, sin keylines); a
  1440 los tres ítems casi entran y el desplazamiento es de 24 px.

### 31. TopAppBar: la altura colapsada no es una variable — RESUELTO en 0.3.0

La barra de progreso de lectura va `sticky` justo debajo de la barra colapsada de un `TopAppBar
size="md"`. Esa altura (64 px) no se expone, así que está escrita en `app/app.css` (`.reading-progress`;
"matekit finding" en `ArticleReader.tsx`). Sugerencia: una variable pública
(`--mk-top-app-bar-collapsed-height`, o la altura actual mientras colapsa) o un lugar para "contenido
debajo de la barra" (como `ToolbarDock`, pero arriba).

### 32. LinearProgressIndicator no puede seguir el desplazamiento con CSS — RESUELTO en 0.3.0

El progreso de lectura se calcula en `onScroll` y se pasa como `value` (un render por evento). Con un
modo `timeline` (una `animation-timeline: scroll()` sobre su relleno) sería CSS puro y saldría del
servidor sin JavaScript. Menor; anotado por si el Carousel suma timelines de desplazamiento.

### 33. El título de una tarjeta en `CardContent` es Body Large — RESUELTO (doc 0.3.0)

`CardHeadline` dentro de `CardContent` toma Body Large (el kit), así que en una grilla de artículos el
título pesa lo mismo que el resumen. Para tarjetas de contenido editorial convendría poder pedir el
estilo del encabezado (Title Medium/Large) sin pasar a `CardHeader`. Se dejó el del kit.

## Groups (0.2.0, 2026-11-30)

Hallazgos al construir `/groups/` con `ButtonGroup`, `Card`, `Badge`, `Button` toggle, `PaneScaffold
variant="supporting"`, `SideSheet`, `FabMenu`, `RadioGroup`, `Switch`, `RichTooltip`, `Menu` con
`MenuSub` y un `Dialog` de alerta. Verificado en Chromium headless a 390, 840 y 1440, claro y oscuro.

### 34. El final del contenido queda debajo del NavigationSuiteBarFab — RESUELTO en 0.3.0

- **Qué:** los paneles quedan arriba de la barra, pero nada aparta el final de su contenido del FAB
  de la barra: desplazado hasta el fondo, el botón "Join" de la última tarjeta seguía debajo del FAB.
- **Evidencia (390×844, desplazado al final):** el botón termina en y=724 y llega a x=358; el FAB
  empieza en y=708 desde x=318: se tapan. En el inbox pasaba lo mismo con la estrella del último correo.
- **Rodeo:** "matekit finding" en `app/app.css`: relleno inferior con la variable pública
  `--mk-navigation-suite-bottom-inset` **menos 64** (el alto de la barra, escrito a mano). Con eso, el
  último botón termina en 676 (grupos) y 642 (inbox).
- **Sugerencia:** una variable solo para el espacio del FAB (`--mk-navigation-suite-fab-inset`), o
  que `PaneScaffold` agregue ese espacio al final de cada panel mientras hay un `NavigationSuiteBarFab`
  (Compose lo deja a la app, pero acá el scaffold ya reserva la zona segura del final).

### 35. FabMenu en el encabezado del rail: se abre hacia abajo y alineado al final — RESUELTO en 0.3.0

Con el rail, la acción de Groups es un `FabMenu` en `NavigationSuiteHeader`. Al abrirlo, la columna
aparece **debajo** del FAB (no entra arriba), encima del rail y del contenido, y los ítems quedan
alineados al borde final (escalonados: "Invite people" sobresale a la izquierda de los otros dos), como
si el FAB estuviera en la esquina inferior derecha. Captura `1440-fabmenu.png`. En la barra (390) se ve
bien. Falta la guía (¿un `FabMenu` va en el rail?) o una alineación al inicio cuando el FAB está al
inicio. Sin rodeo.

### 36. DialogSupporting fuera de DialogContent: sin márgenes y sin aviso (error mío) — RESUELTO en 0.3.0

En Settings y Groups puse `DialogSupporting` como hijo directo del `Dialog`: el texto quedó pegado al
borde del diálogo (relleno 0). La doc dice que va dentro de `DialogContent`; lo corregí en los dos
lugares. matekit avisa en desarrollo otros usos (`MK_*`) pero no este, que es fácil de cometer porque
`DialogHeadline` sí va directo. Sugerencia: un aviso en desarrollo, o márgenes propios.

### 37. Doc: cómo llegar al panel de apoyo en un teléfono — RESUELTO (doc 0.3.0)

Por debajo de 840 el scaffold muestra un solo panel (el `pane`). mk-mail le da al panel de apoyo su
propia URL (`/groups/<id>/about/`), con un botón "Details" que se oculta desde 840 y un "atrás" en el
apoyo; así cambia `pane` y el atrás del navegador funciona. ADR-0030 descarta el `SideSheet` standard
como panel, pero la doc no muestra esta receta (Compose la resuelve con su navegador de paneles).

### 38. Doc: Button toggle con texto que cambia — RESUELTO (doc 0.3.0)

"Join" → "Joined" es un `Button` toggle (`selected`) cuyo texto cambia. Para que el nombre contenga el
texto visible (WCAG 2.5.3) y diga de qué grupo es, se agregó el nombre del grupo con `VisuallyHidden`
dentro del botón. La doc del toggle no dice si el texto debe quedar fijo (lo que recomienda APG para
`aria-pressed`) o puede cambiar.

## Groups: New event con el date picker (0.4.0, 2026-12-05)

"New event" del menú del FAB abre `components/groups/EventDialog.tsx`: un `Dialog view="auto"` con
título, grupo (`Select`) y fecha (`DateInput` con `min` de hoy, `required`), y un botón que abre el
`DatePickerDialog` con los dos modos (calendario y texto). Verificado en Chromium headless a 390 y
1440, `en-US`: una fecha pasada ("1/5/26" → "01/05/2026") muestra "Enter a date from 12/05/2026 to
12/31/2100" y el formulario no se envía; el calendario abre en el mes de hoy, con los días anteriores
deshabilitados; el 20 elegido llega al campo como "12/20/2026" y "Create" muestra el snackbar
`"Night walk" added to Coast crew on Sun, Dec 20`. Sin desborde horizontal ni avisos `MK_*`.

### 39. `DateInput` no tiene lugar para un ícono al final

- **Qué:** el patrón de Compose para una fecha en un formulario es un `OutlinedTextField` con un ícono
  de calendario al final que abre el `DatePickerDialog`. El `TextField` de matekit tiene
  `TextFieldTrailing`, pero `DateInput` solo acepta `DateInputLabel` y `DateInputSupporting`, así que
  el botón no puede ir dentro del campo.
- **Rodeo:** el `IconButton` va al lado del campo, en una fila flex (`.event-date` en `app/app.css`),
  con 4 px arriba para centrarlo con los 56 px del campo y no con el texto de ayuda.
- **Pedido:** una parte `DateInputTrailing` (o aceptar un `IconButton` como hijo) que se ubique como el
  ícono final del `TextField`, con el foco y el estado de error del campo.

### 40. Los tipos de `Temporal` no vienen con el paquete — RESUELTO en 0.4.1

- **Qué:** para usar `Temporal` en la app (hoy, con `Temporal.Now.plainDateISO()`, como el ejemplo
  "DateInputInAForm" de la documentación), TypeScript necesita la librería `esnext.temporal`. mk-mail
  tenía `lib: ["dom", "dom.iterable", "es2023"]` y daba `Cannot find name 'Temporal'`. Con
  `skipLibCheck`, el tipo de retorno de `dateValueToPlainDate` (`Temporal.PlainDate`) tampoco se
  resuelve, sin ningún error.
- **Rodeo:** `"esnext.temporal"` en `lib` de `tsconfig.json`.
- **Resuelto en 0.4.1 (M45):** mejor que documentarlo, matekit trae los tipos: `dist/date-value.d.ts`
  empieza con `/// <reference lib="esnext.temporal" preserve="true" />`, así que importar el paquete
  alcanza. mk-mail sacó `"esnext.temporal"` de su `tsconfig.json`.
- **Nota que no es de matekit:** después de cambiar `lib`, el `tsc` incremental de TypeScript 7.0.2
  siguió dando el mismo error hasta borrar `tsconfig.tsbuildinfo`.

### 41. Con la flecha de volver oculta, el título de la barra no se alinea con el contenido

- **Qué:** en escritorio, con dos paneles, el correo abierto, la conversación y "About this group" ocultan la flecha
  de volver con `display: none` en `@container mk-pane-scaffold (width >= 52.5rem)` (`.detail-back` en
  `app/app.css`), la receta de la documentación de `PaneScaffold`. El título y el subtítulo de la barra quedaban a 8 px
  del borde del panel y el contenido a 16 (medido a 1243 px: "Your order has shipped" y "4 messages" a 8, las
  tarjetas a 16). Lo vio el dueño en una captura.
- **Causa (matekit):** la regla que corre el título a 16 sin ícono de inicio miraba si existía
  `TopAppBarLeading`, no si se veía; oculto, seguía contando.
- **Arreglo en matekit para 0.5.0 (M46):** el título sigue al ícono que se dibuja, como Compose (56 con la flecha, 16
  sin ella). mk-mail no cambia nada: al actualizar, los títulos quedan alineados.

## La revisión de UX/UI y matekit 0.5.0 (2026-12-06)

La revisión de UX/UI del 2026-12-05 (27 hallazgos; la mayoría de la app) pidió a matekit lo que salió en la 0.5.0 (M47
del plan). Lo que cambió en mk-mail al actualizar, verificado en Chromium headless:

- **Sin navegación con el teléfono acostado (severidad alta):** se arregla solo. `compactLayout="none"` deja la barra en una
  ventana baja de 840 o más (ADR-0053): a 844 × 390, en `/messages/coast-crew/`, la barra mide 844 × 64.
- **El `main` automático (ADR-0057):** se borraron los `isCurrent` de `EmailDetailPane`, `GroupMainPane`,
  `GroupDetailsPane` y sus páginas, la prop `current` de `GroupPanes` y la deducción por ruta de `ChatListPane`;
  `ChatPane` conserva `isCurrent` solo para marcar el chat como leído. Un solo `main` visible en cada vista medida.
- **La fila "abierta" en el teléfono:** las listas de correos y de chats marcan `current` solo con el detalle a la vista
  (`usePaneScaffold()?.isShown('detail')`): a 390 en el inbox, ninguna fila; a 1440, el correo abierto.
- **Los valores con tipo (ADR-0055):** sin las seis conversiones (`v as ThemeChoice`, `PaletteChoice`, `ContrastChoice`,
  `NotifyLevel`, `Topic[]` y `View` con su `v &&`) ni el `value={topics as string[]}` de los filtros.
- **La style query de paneles:** `.detail-back` y `.details-button` usan `@container not style(--mk-pane-scaffold-panes:
  1)` en lugar de repetir el corte de 52.5rem.
- **Sin la burbuja del navegador (ADR-0054):** Redactar y New event muestran un solo error, el del campo; sin cambios en la
  app.
- **Lo que quedaba de la revisión era de mk-mail:** está en la sección siguiente.

## Los arreglos de la app de la revisión de UX/UI (2026-12-06)

Lo que la revisión le asignó a mk-mail (o a "ambos", en su parte de la app), hecho con piezas y recetas de matekit 0.5.0.
Verificado sobre el export estático con Playwright (Chrome del sistema) a 390, 840, 1440 y 844 × 390, claro y oscuro,
sin desborde horizontal de 320 a 1440 y sin avisos en la consola.

- **8, contraste:** "to me", el mensaje sin texto y el texto de la 404 pasan de `outline` a `on-surface-variant`. Medido
  en "to me" sobre la tarjeta: de 3,51:1 a 7,21:1 en claro y de 3,87:1 a 7,20:1 en oscuro.
- **4, leídos:** cada hilo tiene `isRead` y la lista usa la regla de Direct Messages: `data-unread` en el `ListItem`, peso
  *emphasized* en el titular y el resumen, y el resumen en `on-surface`. El nombre del enlace suma ", unread". Abrir un
  hilo lo marca leído, solo al cambiar de hilo, para que "Mark as unread" sobre el abierto se mantenga. Sin punto ni
  `Badge`: el `Badge` es `error` (un aviso) y DM lo usa para contar mensajes, que un hilo no cuenta.
- **3, selección múltiple:** la receta "Acting on the selection". Con filas elegidas, la `TopAppBar` de la lista cambia
  la búsqueda por cerrar, el conteo y Archive (`ArchiveIcon`), Mark as read (`MarkEmailReadIcon`; con todo leído, Mark as
  unread con `MailIcon`) y Delete. Cada acción termina en un snackbar con Undo. Escape limpia, el foco vuelve a la lista
  con `flushSync` y el conteo sale de un `role="status"` que está siempre en la página. Si se archiva el hilo abierto
  con dos paneles, el detalle pasa al siguiente. El estado vive en `components/inbox/InboxStore.tsx`, que comparte el
  menú "More options" del detalle: ahora sí marca como no leído, archiva y borra.
- **5, búsqueda:** `includes` en asunto, nombres y cuerpos. Cada resultado muestra el fragmento que coincide, con la
  coincidencia en `<mark>` (`primary`, peso *emphasized*). El vacío dice `No emails match "…"` y qué probar.
- **9, teclado:** un enlace "Skip to message" (`Button` tonal dentro de `VisuallyHidden revealOnFocus`) antes de la
  lista, solo con el detalle a la vista. Lleva el punto de partida del foco a `#email-detail`.
- **10 (hallazgo 8 reabierto), adjuntos:** la receta "Attachments as rows". Cada archivo es una fila de `List` con
  `AttachFileIcon`, el nombre y "84 KB · Not included in this demo". No tiene borde, contenedor, ícono final ni estados,
  porque no se puede tocar. La regla `.attachment` con forma de chip se borró.
- **16, el hilo:** los mensajes anteriores son filas plegadas (el acordeón de `List`, `<details>` nativo, en el Server
  Component), con la hora, el remitente y la primera línea. El más nuevo queda abierto en su `Card`.
- **7, "Joined":** en Joined, la tarjeta no tiene botón: toda la tarjeta abre el grupo y salir queda en About, con su
  confirmación, como único camino. En Discover, "Join" es un `Button` tonal (énfasis medio, debajo del título) que actúa
  enseguida y ofrece Undo. Unirse es barato y se puede deshacer; salir no lleva toggle.
- **14, notificaciones:** un solo `RadioGroup` (Every post, Highlights, Off), como Google Chat. Se fue el switch "Mute",
  que pisaba a "Off". La explicación de Highlights pasa a `RadioGroupSupporting`, siempre visible, en lugar del
  `RichTooltip` lejos de la opción. La app ya no usa `RichTooltip`.
- **11, un borde de inicio:** `.articles` y `.groups` conservan su ancho máximo, pero dejan de centrarse. Medido a 1440:
  el título de la barra, las pestañas, "Featured", el filtro de Groups y las tarjetas arrancan en x = 112. **El artículo
  es la excepción** (decidido con el dueño el 2026-12-06): un texto largo se lee mejor en una columna centrada, así que
  `.reader` y `.related` se centran en 42rem, con el título como `h1` dentro de la columna y una `TopAppBar` small solo
  con volver y las acciones. A 1440, el título queda a 344 de cada lado del panel.
- **12, el carrusel:** las flechas se ocultan solas y el texto ya no se corta (las dos cosas vienen en matekit 0.5.0). Para
  el espacio vacío, un cuarto artículo destacado: a 1440, el hero muestra cuatro ítems grandes y deja libre solo el lugar
  del chico, como Compose (ver el hallazgo 42).
- **B9:** con la fila Featured a la vista, Latest no repite sus artículos.
- **13, teléfono acostado:** con dos paneles y la barra, el `ExtendedFab` de la barra queda contraído a su ícono
  (`usePaneScaffold().panes`).
- **17, el FAB por sección:** `DESTINATIONS[i].fab` lo leen el rail y la barra: Compose en Inbox, el menú en Groups y
  ninguno en Articles y DM. Compose sigue en el rail expandido, como el cajón de Reply.
- **15:** los posts del grupo, enteros (`--mk-list-item-supporting-lines: none`).
- **B1:** `align="top"` en las filas de DM: la hora queda en la línea del titular, con badge o sin él.
- **B2:** `GroupAddIcon`, `EventIcon` y `PersonAddIcon` en el menú del FAB.
- **B5:** Invite people sigue la receta "A form in a side sheet": el formulario con 24 a los lados (el `Select` y las
  casillas comparten el borde de las acciones, x = 1144 a 1440), el botón de enviar con `form` y un `Select` de grupo.
  Se abre desde la grilla, así que el texto dice a qué grupo.
- **B6:** en Saved vacío no se muestran los filtros, y "Browse articles" es tonal.
- **B7:** `app/icon.svg` (la marca del mate de los avatares); Next lo publica con el `basePath`.
- **B8:** una sola regla de tiempo (`formatTime` en `lib/data.ts`, con un "ahora" fijo, miércoles 10:40):
  - relativo hasta una hora;
  - después, la hora;
  - "Yesterday";
  - el día de la semana.

  Los posts de los grupos siguen la misma regla.
- **Sin cambios:**
  - **B4:** es gusto, y Settings muestra a propósito tres controles distintos.
  - **B10:** Compose tampoco pone scrim.
  - **6:** resuelto por matekit 0.5.0, sin tocar la app.
  - **B3:** resuelto por matekit 0.5.0, sin tocar la app.

### 42. El hero del `Carousel` no llena la fila con pocos ítems, y `itemSize` solo acepta px

- **Qué:** con 3 ítems a 1440, el hero arma 4 lugares grandes y uno chico y deja vacío lo que sobra. Compose hace lo mismo
  (`heroKeylineList`), así que no es un error. Pero para llenar la fila, la app tendría que medir el ancho y pasar un
  `itemSize` en px desde JavaScript: no hay un valor relativo ni una opción para que los grandes crezcan.
- **Rodeo:** ninguno en el componente. mk-mail destaca un artículo más (4).
- **Pedido (baja):** documentar en el Carousel qué pasa con pocos ítems en ventanas anchas. A decidir con un ADR: un modo
  que reparta el ancho cuando todo entra, que sería apartarse de Compose.

### 43. Doc: en la barra de selección, el primer Escape lo toma el tooltip

- **Qué:** la receta "Acting on the selection" dice que Escape limpia la selección. Con el foco en un botón de la barra
  que tiene `Tooltip` (como el resto de los `IconButton` de mk-mail), el primer Escape cierra el tooltip (WCAG 1.4.13) y
  recién el segundo limpia. Desde una casilla de la lista limpia al primero. Es correcto, pero la receta no lo cuenta y
  su ejemplo no lleva tooltips.
- **Pedido:** una línea en la receta.

### 44. Doc: "Attachments as rows" dentro de una `Card` o de un acordeón

- **Qué:** la receta muestra la `List` suelta. Dentro de `CardContent`, que trae 16 de relleno, las filas suman sus
  propios 16, y el ícono queda 16 más adentro que el texto del mensaje. En el contenido de un `ListItemDetails` pasa lo
  mismo.
- **Rodeo:** `.attachments { margin-inline: -16px }` (con el token), y solo al inicio dentro del acordeón.
- **Pedido:** decirlo en la receta, o una variable pública para el relleno de las filas.

### 45. Falta un ícono para "Mark as unread"

- **Qué:** la 0.5.0 sumó `MarkEmailReadIcon`, pero no su par, `mark_email_unread`. La barra de selección pasa a "Mark as
  unread" cuando todo lo elegido está leído.
- **Rodeo:** `MailIcon` (el sobre cerrado, como Gmail en la web).
- **Pedido (baja):** `MarkEmailUnreadIcon`.

## New event con `DateInputCalendar` (matekit 0.6.0 y 0.6.1, 2026-12-06)

"New event" pasó del `DateInputTrailing` con un `DatePickerDialog` armado a mano (borrador, modo de texto y la corrección
del borrador con una fecha pasada) a un solo `<DateInputCalendar />`: en escritorio, el calendario pegado debajo del campo
(ADR-0058); en el teléfono, el modal. La barra de selección del inbox usa `MarkEmailUnreadIcon` (hallazgo 45).

### 46. Cerrar un diálogo modal dentro de otro cerraba también el de afuera — RESUELTO en 0.6.1

- **Qué:** con la 0.6.0, en el teléfono, elegir una fecha y tocar OK dejaba el campo vacío. El modal del calendario vive
  dentro del formulario de "New event", y React propaga el `onClose` del `<dialog>` por el árbol de componentes: el
  `onClose` de "New event" (que limpia el formulario) recibía `native` al cerrarse el de adentro.
- **Arreglo en matekit 0.6.1:** `useModalDialog` ignora el `close` de un diálogo anidado, como ya hacía con `cancel`
  (actualización del ADR-0025). Antes no aparecía porque el `DatePickerDialog` iba al lado del formulario.

### 47. `DateInputCalendar` llevaba al calendario una fecha que no se puede elegir — RESUELTO en 0.6.1

- **Qué:** con una fecha pasada escrita en el campo (`min` es hoy), la cabecera del modal decía "Mon, Jan 5" y el
  calendario abría en un mes sin días elegibles: el caso que mk-mail corregía a mano antes.
- **Arreglo en matekit 0.6.1:** el borrador arranca en el valor solo si el calendario lo deja elegir.
- **Verificado:** a 390, con y sin fecha previa, la cabecera dice "Selected date", el 20 llega como "12/20/2026" y Create
  muestra el snackbar; a 1440, la tarjeta pegada hace lo mismo.

## Títulos con `Text` (matekit 0.7.0, 2026-12-21)

Los 13 títulos que mk-mail armaba con `<h1>` a `<h3>` y los tokens en `app/app.css` pasaron a `Text` (ADR-0059): los de
Settings, Groups, Articles y "Page not found". El CSS conserva solo el color y los márgenes.

- **Verificado** en Chrome contra la 0.6.1, en 12 rutas a 390, 700, 1000 y 1440 (claro) y a 390 y 1440 (oscuro): cambiar
  solo la versión no cambia nada (los paneles son ahora contenedores, y mk-mail no tiene `@container` de tamaño sin
  nombre). Con `Text`, lo único que cambia es el espaciado entre letras de Title Medium: 0,15 px, el del kit, que el
  `font:` a mano omitía.
- **Sin pasar a `Text`:** los textos dentro de otro texto (autor y fecha), los que escalan con "Text size" y los
  subtítulos del cuerpo del artículo.

### 48. `adaptive` en el título de un artículo pierde la jerarquía en el teléfono

- **Qué:** con `variant="display-small" adaptive`, el título del artículo mide 36 px con el panel de 888 y de 1328, y
  22 px con el de 390 y de 588: lo mismo que los subtítulos del cuerpo (`title-large`).
- **Es lo esperado:** la escalera termina en `title-large`, y la página de `Text` pide `title-medium` o menos debajo de un
  título adaptable. Acá se prefirió dejar los subtítulos y un título fijo en `headline-medium`.

## Las pruebas automáticas (matekit 0.7.0, 2026-12-21)

Al sumar Playwright (`tests/`, en el CI antes de publicar el sitio) aparecieron dos cosas.

### 49. `Tooltip` lanza un error si el hijo llega como `React.lazy` — RESUELTO en 0.7.1

- **Qué:** en un teléfono, tocar "Group details" en un grupo cambiaba la página por "This page couldn't load", con
  `MK_TRIGGER_NOT_ELEMENT` del `Tooltip`. Abrir la URL directamente andaba bien.
- **Por qué:** `GroupMainPane` era un Server Component con `<Tooltip><IconButton … /></Tooltip>`. En una navegación
  del cliente, React puede entregar el elemento envuelto en un `lazy` si el módulo del hijo todavía no está listo, y
  `isValidElement` da falso. Depende de cómo Next reparte los módulos: no pasaba con la 0.6.1, ni con la 0.7.0 sola, y
  empezó al sumar `Text` en siete archivos. El sitio publicado no lo tuvo.
- **Verificado:** registrando el hijo se vio `Symbol(react.lazy)`; fallaba 4 de 4 veces, y 0 de 4 con el `Tooltip`
  desenvolviéndolo (`use(child._payload)`) o con el panel como cliente.
- **Rodeo, ya sacado:** `'use client'` en `GroupMainPane`, el único Server Component de la app con un `Tooltip`.
- **Arreglo en matekit 0.7.1:** los disparadores (`Tooltip`, `RichTooltipTrigger`, `MenuTrigger`), la prop `render` y el
  `Pane` actual resuelven el `lazy`. Las pruebas de `render` y de los otros dos disparadores mostraron el mismo error.
- **Verificado:** sin el rodeo, la prueba de los detalles de un grupo falla con la 0.7.0 y pasa con la 0.7.1.

### 50. El `ButtonGroup` connected no entra en 320 px con cuatro opciones — RESUELTO en 0.8.0

- **Qué:** "Contrast" mide 322 px y en una ventana de 320 hay 288: Settings se desplazaba 18 px hacia el costado
  (WCAG 1.4.10).
- **Rodeo, ya sacado:** en `app/app.css`, relleno de 8 px en esos botones por debajo de 24rem. Con el texto al 200 % no
  alcanzaba: las etiquetas se pisaban.
- **Arreglo en matekit 0.8.0:** lo que no entra pasa a otra fila, como en Compose (ADR-0031).

## Lo que anduvo bien (para no perderlo)

- **Groups (0.2.0):** un FAB por sección sale limpio: `NavigationSuiteHeader` y
  `NavigationSuiteBarFab` aceptan cualquier contenido, así que Groups pone su `FabMenu` y el inbox su
  `ExtendedFab` con un condicional por ruta, y los snackbars suben sobre cualquiera de los dos.
  `PaneScaffold variant="supporting"` con dos paneles y `pane` desde la URL; `SideSheet` modal
  ("Invite people") con `CheckboxGroup`; `ButtonGroup` conectado de selección única como filtro;
  `RichTooltip` junto a un `RadioGroup`; `Menu` con `MenuSub` en una fila de miembro; `Dialog` de
  alerta con `Button color="error"`. Sin errores de consola.

- **Articles (0.2.0):** `TabNav` + `TabLink` con el `Link` de Next (una página estática por pestaña, con
  `current` desde la ruta); `ChipGroup selectionMode="multiple" layout="scroll"` con `FilterChip`
  (flechas y Espacio); `Card render={<article />}` con `CardMedia` y `CardPrimaryAction` (el
  `IconButton` de guardar sigue siendo su propio control); `Shape` con las formas Expressive como arte
  de tapa (colores del esquema, siguen tema, paleta y contraste); `TopAppBar size="md"` con el título
  que se parte y colapsa. Sin errores de consola.

- **Settings (0.1.1):** las paletas (`palettes/index.css`) y los tres niveles de contraste se aplican a
  toda la app con un atributo en `<html>`, también dentro de diálogos, menús y el snackbar (capa
  superior); `RadioGroup` con `RadioGroupLabel` (un `fieldset` con `legend`); `Select` con supporting;
  `Switch` envolviendo las partes de `ListItem`; `Checkbox` con `error`; `LinearProgressIndicator`
  determinado; `CircularProgressIndicator`; `Dialog alert` (`alertdialog`). Sin errores de consola.

- **Direct Messages (0.1.1):** `Badge` suelto en el contenido final de un ítem de lista (fluye sin
  ajustes); `Tooltip` dentro de `MenuTrigger` (como dice la doc); `MenuSub` ("Forward to ›") con
  puntero; `SplitButton` con `Menu` y `TimePickerDialog`; `ChipGroup layout="scroll"` con
  `SuggestionChip`; `DividerSubhead` como separador de fecha con su `<h3>`; la receta de landmarks de
  la 0.1.1 con un segundo list-detail. Sin avisos `MK_*` en `next dev` ni errores de hidratación.

- **SSR / hidratación:** ninguna advertencia ni error de hidratación en `next build` + navegador, ni
  en `next dev` (donde salen los avisos `MK_*`): cero avisos de matekit.
- **`render={<Link />}`** de Next funciona en `NavigationSuiteItem`, `NavigationRailItem`,
  `ListItemAction`, `IconButton` y `Button`, con `basePath` incluido.
- **Universales en Server Components:** `PaneScaffold`, `Pane`, `TopAppBar`, `Card`, `List`, `Button`,
  `NavigationSuite` se renderizan en el build; el detalle de cada correo es un Server Component con
  islas cliente (estrella, responder, menú).
- **Container queries del scaffold:** la regla `@container mk-pane-scaffold (width >= 52.5rem)` para
  ocultar el botón Atrás funciona tal cual dice la doc.
- **`Dialog view="auto"`** (pantalla completa a 390, básico a 1440), **`TimePickerDialog`** con rueda y
  teclado, **`BottomSheet`** modal, **`Menu`**, **`ModalNavigationRail`** y **`Search view="auto"`**
  (pantalla completa / docked) anduvieron a la primera en Chromium.
- **`--mk-card-content-gap`** (variable pública) alcanzó para el espaciado de Reply.
- **Tipos:** las declaraciones (con imports `.tsx`) compilan sin problema con TypeScript 7 y con el
  chequeo de tipos de `next build`.
- **RTL:** con `dir="rtl"` el rail, los paneles y las listas se espejan bien.

## Diferencias con Reply que no son de matekit

- La selección por pulsación larga no se portó: sin equivalente de teclado y choca con el menú
  contextual del navegador. Se selecciona tocando el avatar, como Reply también permite.
- Reply arma cada hilo con correos ajenos mezclados al azar (`shuffled()`); acá cada hilo es una
  conversación propia, ordenada por tiempo y determinista (el HTML del build coincide con el de la
  hidratación).
- Los TODO de Reply (estrella, responder, componer, más opciones) están implementados con estado
  local, snackbars y el diálogo de redacción.
- Desde la revisión de UX/UI (2026-12-06), mk-mail se aparta de Reply en cuatro cosas:
  - el inbox distingue leídos;
  - la selección tiene acciones;
  - el hilo pliega los mensajes anteriores;
  - el contenido ancho arranca en el borde del título en lugar de centrarse.

  Además, el FAB depende de la sección y no del ancho: Articles y DM no tienen, pero Compose sigue en el rail
  expandido.
- Next.js agregó `esModuleInterop: true` al `tsconfig.json` en el primer build (requisito de Next).

## Actualización a matekit 0.7.2 (2026-12-21)

Solo la versión: no hay API nueva ni rodeos que sacar. Los dos arreglos no salieron de esta app, que no los sufría
(ninguna barra ni grupo tiene acciones ocultas o `inert`), sino de una revisión de matekit: un grupo cuya primera acción
no se puede enfocar ya no queda fuera del alcance de Tab, y una capa cuya animación de salida se pausa se cierra igual.

## Actualización a matekit 0.8.0 (2026-12-22)

Se sacó el rodeo del hallazgo 50. En Safari, el deslizador del tamaño de letra ya no pierde el indicador al arrastrar
(arreglo del `Slider`, que no se había visto en esta app).

En el CI de la 0.7.2 falló en el iPhone emulado la prueba que reenvía y borra un mensaje. Era de la prueba: el clic en
"Delete" dejaba el mouse sobre el aviso "Forwarded…", que detiene su tiempo con el puntero encima, y "Message deleted"
esperaba en la cola. Con el dedo no pasa.

## Actualización a matekit 0.9.0 (2026-12-22)

La bandeja usa `List arrowKeys` (pedido de la revisión de UX/UI, M47): ↑ y ↓ van de correo en correo, y ← y → recorren
la casilla, el enlace y la estrella. Tab sigue parando en cada control: cruzar los 12 correos sin flechas son 36.

La barra fija tapaba la fila enfocada al subir, también con Mayús+Tab y desde antes. Se arregló en `app/app.css` con
`scroll-padding-block-start` en el panel, con el alto que publica la `TopAppBar`.

## Prueba en un iPhone real (2026-12-23)

iPhone 16 con Chrome y Safari, manejado con iPhone Mirroring: no muestra el teclado en pantalla, no gira y no dejó
comprobar VoiceOver, así que esos puntos siguen pendientes en el teléfono en la mano.

- **"New event" no abría** ("This page couldn't load"): ese Safari no tiene `Temporal`, y el diálogo lo usaba para la
  fecha de hoy. Es de la app: ahora usa `Date` y el formulario abre. El calendario necesita `Temporal`, que ahora carga la app (hallazgo 51).
- **El campo del chat tapaba el último mensaje al crecer.** Es de la app: contaba con que el navegador mantuviera el final
  a la vista (*scroll anchoring*), y ese Safari no lo hace. `ChatPane` lo hace ahora, también si el teclado quita lugar.
- Las dos tienen prueba, que imita a ese Safari en los cuatro dispositivos.
- Con la letra al máximo, Compose flota sobre la lista (es un botón flotante; la lista se desplaza) y "New message" ocupa
  dos renglones. Las dos cosas son a propósito.
- La app agregada a la pantalla de inicio no comparte los ajustes con el navegador: iOS les da almacenamientos distintos.

### 51. `DateInputCalendar` rompe la página en un navegador sin `Temporal`

- **Qué:** el campo de fecha anda sin `Temporal`, pero al abrir el calendario el `DatePicker` lanza
  `MK_TEMPORAL_UNAVAILABLE` y, sin un límite de error, cae la página entera.
- **Decisión del autor (2026-12-23):** el botón no se oculta, ni en matekit ni acá; el autor crea aparte un polyfill de
  `Temporal`.
- **Primero acá (2026-12-24):** `EventDialog` cargaba `temporalito/global` si faltaba `Temporal`; el autor eligió una fecha
  en Safari 27.0.1 de macOS.
- **Resuelto en 0.10.0:** matekit depende de `temporalito` y el calendario anda solo. Se borraron la carga, el aviso si
  fallaba y la dependencia. Costo: el polyfill viaja con el calendario también si hay `Temporal` nativo.
- **0.10.1:** en la 0.10.0, Next.js llevaba el polyfill con un `DateInput` aunque no tuviera calendario. Acá además
  `AppShell` traía "New event" a todas las páginas: ahora se carga solo en Groups.

### 52. La pulsación larga en un enlace con `Tooltip` abre el menú del sistema en iPhone

- **Qué:** en "Back to conversations" sale el menú del enlace y no la etiqueta. El `Tooltip` cancela el evento
  `contextmenu`, que Safari de iOS no parece emitir (falta confirmarlo en el equipo).
- **Decisión del autor (2026-12-25):** gana el menú del sistema, que deja abrir el enlace en otra pestaña. Quedó documentado
  en matekit (ADR-0021 y la página de `Tooltip`).

## Actualización a matekit 0.11.0 (2026-12-25)

`components/Avatar.tsx` usa el `Avatar` de matekit (M47) y se borró su CSS. Solo queda lo de la app: de dónde sale la foto y
cómo se arman las iniciales.

- **Arregla un error propio:** si una foto no cargaba, Chrome y Safari dibujaban su icono de imagen rota sobre las
  iniciales. El comentario del componente decía lo contrario; no se había comprobado.
- **Cambia el color de las iniciales:** Primary Container, el del kit, en lugar de Secondary Container.
- **La pareja de un chat de grupo** mide 28, que no es uno de los tres tamaños de Material (24, 32 y 40): va con `style`.
- Las fotos ya no llevan `loading="lazy"`: son un fondo CSS (ADR-0060 de matekit).
