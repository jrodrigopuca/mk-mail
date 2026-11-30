# Hallazgos en matekit (@matekit/react 0.1.0 → 0.1.1)

> **Estado (0.1.1, 2026-11-30):** los hallazgos 1, 2 y 12 y el M13 (abajo) están **resueltos** en
> `@matekit/react@0.1.1`; mk-mail ya usa esa versión, sin el rodeo del 2 y con la receta nueva del 12.
> Los demás siguen abiertos. Los 14 a 19 (Direct Messages) y 20 a 26 (Settings) son de la 0.1.1.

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

### 3. List: no hay estado "seleccionado" público para multiselección

- **Qué:** un `ListItem` se ve seleccionado solo con `ListItemAction current` o con un
  `Checkbox`/`RadioButton` marcado adentro. Reply selecciona correos tocando el avatar (y los pinta
  con Primary Container) mientras la fila sigue siendo un enlace al detalle; no hay forma pública de
  pedir ese aspecto.
- **Rodeo:** `app/app.css`, `.email-item[data-selected]` pisa las variables privadas del ítem
  (`--_container`, `--_headline`, …).
- **Sugerencia:** `ListItem selected` (o `aria-selected` en un contexto de selección) con los colores
  del kit, y quizás una parte `ListItemLeading` de tipo "avatar que alterna".

## Faltantes y API

### 4. No hay navigation drawer (ni rail expandido permanente)

Reply usa un drawer permanente desde 1200 px y un drawer modal desde el rail. matekit decidió no
tenerlo (ADR-0029): `NavigationSuite` nunca se expande y el equivalente es `ModalNavigationRail`.
Se usó eso; a 1440 la app muestra rail colapsado + dos paneles en lugar del drawer de Reply.
Diferencia con Compose, no error.

### 5. NavigationSuite no permite ocultar las etiquetas

Reply muestra solo íconos en la barra y el rail. `NavigationRail` tiene `collapsedLabels="hidden"`,
pero `NavigationSuite` no lo expone. Con la etiqueta "Direct Messages" se ve truncada con elipsis en
la barra (390, 320) y en el rail ("Direct Mess…"). Se dejó así.

### 6. Saber si la suite es barra o rail exige repetir el media query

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

### 7. Íconos: faltan los de una app de correo

El set (36) no tiene inbox, article, chat, group, send, schedule, attach. Se usaron los paths de
Material Symbols dentro de `Icon` (funciona bien, `components/icons.tsx`), pero esos íconos propios no
pueden tener `filled` para el destino actual. Esperable por ADR-0006; anotado porque Reply es el caso
de muestra.

### 8. Sin chip estático

`AssistChip` siempre es botón o enlace. Los adjuntos (sin acción en la demo) quedaron como `<li>` con
CSS propio; un chip sin acción habría sido un botón muerto.

### 9. Card no acepta `render`

No se puede pedir `<article>` para cada mensaje del hilo. Se usó `Card` (div) con `CardHeadline` (h3),
que alcanza para navegar por encabezados. Menor.

### 10. No hay utilidad "visually hidden"

Cuando `Search` reemplaza al título dentro de `TopAppBar`, la pantalla se queda sin encabezado visible;
hizo falta un `h1` oculto y la clase `.visually-hidden` es propia (`app/app.css`).

### 11. `ListItemLeading variant="avatar"` es un contenedor fijo de 40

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

### 13. Snackbar con acción: `indefinite` cruza la navegación

Por diseño (WCAG 2.2.1) un snackbar con acción no se va solo. En una app con rutas queda visible al
cambiar de destino (ej. "Conversation archived · Undo" sigue en Groups). La doc podría sugerir
cancelarlo con `signal` al navegar. No se cambió.

## Direct Messages (0.1.1, 2026-11-30)

Hallazgos al construir `/messages/` (chat) con componentes que el inbox no usaba: `Toolbar`,
`SplitButton`, `SuggestionChip` en `ChipGroup`, `Badge`, `LoadingIndicator`, `DividerSubhead`,
`Tooltip`, `MenuSub`. Verificado en Chromium headless a 390, 390×500, 840 y 1440, claro y oscuro.

### 14. Toolbar con un campo de texto: el botón Enviar queda fuera del Tab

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

### 15. NavigationSuite no se puede ocultar en una pantalla inmersiva

- **Qué:** en un teléfono, dentro de la conversación la barra de navegación sigue debajo del composer
  (Google Messages la oculta). Compose tiene `NavigationSuiteType.None`; `NavigationSuite` solo acepta
  `auto | bar | rail`.
- **Evidencia:** captura a 390×500: quedan unos 200 px para los mensajes entre la barra superior, las
  respuestas sugeridas, el composer y la barra de navegación. Con el teclado abierto
  (`interactive-widget=resizes-content`) queda menos.
- **Rodeo:** ninguno.
- **Sugerencia:** `layout="none"` (o `hidden`) que la quite y le devuelva la zona segura de abajo al
  scaffold.

### 16. Toolbar docked: nada encima, y la zona segura de abajo puede duplicarse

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

### 17. TextFieldTextarea no crece solo

No tiene `maxRows`/auto-grow. El composer crece hasta 5 líneas con un `useLayoutEffect` que mide
`scrollHeight` ("matekit finding" en `ChatPane.tsx`). `field-sizing: content` resolvería en Chromium,
pero no está en todos los motores. Tampoco hay una variante compacta del campo sin etiqueta: el campo
filled de 56 px sin `TextFieldLabel` (con `aria-label` y `placeholder`) anda, pero la doc no lo muestra.

### 18. LoadingIndicator sin tamaño

Como indicador de "escribiendo…" el contenido (48 px, `contained`) queda grande al lado de un avatar de
32. No hay prop ni variable pública de tamaño. Se dejó así.

### 19. Doc: patrón de "log" para un chat

No es de un componente, pero la librería no dice nada sobre listas que crecen (chat, registro). Se
decidió `role="log"` con `aria-live="off"` y una región `role="status"` aparte que anuncia **solo** los
mensajes de otros (los propios no se leen dos veces). Podría ser una receta en la doc.

## Settings (0.1.1, 2026-11-30)

Hallazgos al construir `/settings/` con `RadioGroup`, `Select`, `ButtonGroup`, `Slider`, `Switch`,
`Checkbox`, `TimeInput`, `LinearProgressIndicator`, `CircularProgressIndicator`, `Card`, `Divider` y
un `Dialog` de alerta, más el tema, la paleta y el contraste de matekit aplicados a toda la app.
Verificado en Chromium headless a 390, 840 y 1440, claro y oscuro, con la paleta naranja y verde y
contraste alto.

### 20. No hay receta para aplicar el tema guardado antes de pintar (SSR / export estático)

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

### 21. ButtonGroup conectado: en contraste alto lo elegido apenas se distingue

- **Qué:** con `data-contrast="high"` el ítem elegido y los otros tienen casi el mismo color y el mismo
  texto blanco.
- **Evidencia (colores calculados, paleta naranja, claro):** estándar: elegido `rgb(118, 88, 71)` contra
  `rgb(255, 219, 200)` (se distingue bien). Alto: elegido `rgb(62, 39, 24)` contra `rgb(94, 67, 51)`,
  los dos con texto `rgb(255, 255, 255)`: una diferencia de alrededor de 1,4:1 entre estados. Captura
  `contrast-high.png`.
- **Rodeo:** ninguno. Es justo el modo para quien necesita más contraste.

### 22. Button sin color destructivo ni variables públicas de color

"Sign out" (en la tarjeta y en el diálogo) pide el color de error. `Button` no tiene `color` y sus
únicas variables públicas son las de toggle (`--mk-button-selected-*`, `--mk-button-unselected-*`).
Rodeo: "matekit finding" en `app/app.css` (`.mk-button.danger-button` pisa las privadas `--_content` y
`--_outline`).

### 23. Slider sin etiqueta visible

`TextField`, `Select` y `TimeInput` tienen una parte de etiqueta; `Slider` solo tiene `label` como
nombre accesible, que no se ve. En un formulario de ajustes hace falta verlo. Rodeo: un `<span>`
visible con `aria-labelledby` ("matekit finding" en `components/settings/SettingsPane.tsx`).

### 24. No hay grupo de casillas con etiqueta y texto de ayuda/error

`RadioGroup` tiene `RadioGroupLabel`; para varias `Checkbox` ("Accounts that notify") no hay
equivalente con supporting/error. Se usó `<fieldset>`/`<legend>` nativos con un texto de ayuda que pasa
a error (y `error` en cada casilla). "matekit finding" en `SettingsPane.tsx`.

### 25. TimeInput solo tiene el formato grande

Dos `TimeInput` (desde/hasta) ocupan unos 330 px de alto en un teléfono: es el campo grande del time
picker de Material. Para una fila de ajustes falta una forma compacta (o la receta de un ítem de lista
que abre el `TimePickerDialog`). Se dejó así.

### 26. Pruebas: Playwright no puede hacer click en el input de un Switch

`getByRole('switch').click()` se queda en "scrolling into view if needed" hasta el timeout: el
`<input>` tiene `opacity: 0` debajo del `<label>`, que es lo que recibe el click (`elementFromPoint`
da `LABEL.mk-switch`). Con el mouse real anda (verificado con `page.mouse.click`). Afecta a quien pruebe
su app con Playwright (matekit también lo usa); `click({ force: true })` lo resuelve. Quizás documentarlo.

## Lo que anduvo bien (para no perderlo)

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
- Next.js agregó `esModuleInterop: true` al `tsconfig.json` en el primer build (requisito de Next).
