# Hallazgos en matekit (@matekit/react 0.1.0)

Lo que encontró mk-mail al armar el port de Reply con matekit (ítem 24a del plan). Ordenado por
importancia. Cada uno dice cómo se vio (nivel de evidencia) y, si hubo que rodearlo, dónde está el
rodeo en el código (buscar "matekit finding").

Entorno: Next.js 16.4.6 (App Router, Turbopack, `output: 'export'`), React 19.3.1, TypeScript 7.0.2.
Verificado en Chromium headless (Playwright 1.65) a 320, 390, 840, 844×390, 1440 y 1600 px, claro y
oscuro. **No** probado en Safari/WebKit, Firefox, táctil real ni lectores de pantalla.

## Errores

### 1. Search: `SearchBarTrailing` queda antes del input en el orden de tabulación

- **Qué:** las partes `SearchBarLeading`/`SearchBarTrailing` se dibujan en el DOM antes del
  `<input>`, y la grilla las ubica visualmente. Con un botón en `SearchBarTrailing` (el avatar de
  cuentas, como en Reply), Tab va primero al botón del final y después al campo.
- **Evidencia:** recorrido con Tab en 1440 px: `… Groups > button "Accounts" > input "Search emails" > …`.
  En `out/index.html`: `<span class="mk-search-bar-trailing"><button …>` antes de `<input type="search">`.
- **Impacto:** orden de foco distinto del visual (WCAG 2.4.3). En el teclado de un teléfono, "siguiente"
  salta en el orden equivocado.
- **Rodeo:** ninguno (queda visible para corregirlo en la librería).
- **Sugerencia:** dibujar leading, input, trailing en ese orden en el DOM.

### 2. PaneScaffold: un solo panel deja una columna vacía desde 840 px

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

### 12. Landmarks de `Pane`: sin `main` en el teléfono

La doc sugiere `render={<main />}` para el detalle y `<nav>`/`<section>` para la lista. En un teléfono
en `/` el detalle está oculto (`visibility: hidden`), así que la página queda **sin landmark `main`**
(verificado: `main visible=false`). No hay una receta en la doc para esto; quizás conviene que la doc
proponga `<main>` en la raíz del scaffold (con la suite como `nav` adentro) o cambiar el landmark según
el panel actual.

### 13. Snackbar con acción: `indefinite` cruza la navegación

Por diseño (WCAG 2.2.1) un snackbar con acción no se va solo. En una app con rutas queda visible al
cambiar de destino (ej. "Conversation archived · Undo" sigue en Groups). La doc podría sugerir
cancelarlo con `signal` al navegar. No se cambió.

## Lo que anduvo bien (para no perderlo)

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
