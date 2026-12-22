# mk-mail

A web port of **Reply**, the adaptive email sample from
[Jetpack Compose samples](https://github.com/android/compose-samples/tree/main/Reply), built with
**Next.js (App Router)** and **[@matekit/react](https://www.npmjs.com/package/@matekit/react)**, a
React component library for Material 3 Expressive.

It is the showcase app for matekit: one screen that puts the adaptive pieces together and can be
watched from 320 to 1600 px wide and on real devices.

- **Navigation:** `NavigationSuite` (a bar on phones, a rail from 600 px) plus a `ModalNavigationRail`
  opened from the rail's menu button.
- **List-detail:** `PaneScaffold` shows one pane under 840 px of width and two from 840. Each pane has
  its own `TopAppBar`.
- **Inbox:** a `List` of emails with unread threads in bold, stars and multi-selection: while rows are
  selected the list's `TopAppBar` turns into a selection bar (Archive, Mark as read, Delete, each with
  an Undo `Snackbar`; Escape clears it). A `Search` matches subjects, names and message text
  (full screen on phones, docked below the bar elsewhere), and an `ExtendedFab` collapses on scroll
  (and stays collapsed in a landscape phone with two panes). A "Skip to message" link sits before the
  list for keyboard users, and the arrow keys move between rows and through each row's controls.
- **Detail:** the newest message as a `Card`, earlier ones as collapsed rows (the `List` accordion),
  attachments as plain `List` rows, and a more-options `Menu` (mark as unread, archive, delete) with
  Undo.
- **Compose:** a `Dialog` with `view="auto"` (full screen on phones), with "Schedule send" through
  `TimePickerDialog` (scroll wheel or keyboard entry).
- **Accounts:** a modal `BottomSheet` opened from the avatar in the search bar.
- **Direct Messages:** a chat in the same list-detail layout: conversations with unread `Badge`s,
  message bubbles grouped by sender with `DividerSubhead` date separators, a typing
  `LoadingIndicator`, smart replies as `SuggestionChip`s, a per-message `Menu` with a submenu, and a
  docked `Toolbar` composer with a growing text field and a `SplitButton` (send, schedule, send
  silently). Enter sends with a physical keyboard; on touch keyboards Enter adds a line.
- **Articles:** `TabNav` feeds (For you, Following, Saved: one static page each), topic
  `FilterChip`s (client state: in a static export the query string only exists in the browser), a
  "Featured" `Carousel` in the hero layout, article `Card`s with abstract
  cover art made of matekit's Expressive `Shape`s (no photos), and article pages with a centered reading column (the
  title inside it, under a small `TopAppBar` with back and the actions), reading progress and related articles.
- **Groups:** a `ButtonGroup` filter (Joined / Discover), group `Card`s with stacked member avatars
  and unread `Badge`s (a joined group's card opens it; one to discover has a tonal "Join"), and group pages with `PaneScaffold variant="supporting"` (posts
  as the main pane, details as the supporting one, its own URL on phones). The section's primary
  action is a `FabMenu` (New group; New event, a form with a `DateInput` and the `DatePickerDialog`;
  Invite people, a form in a modal `SideSheet`). Leaving a group is in its details, behind a
  confirmation; notifications are one `RadioGroup`.
- **Settings** (`/settings/`, from the accounts sheet or the modal rail): theme, palette and
  contrast for the whole app (matekit's `data-theme`, `data-palette`, `data-contrast` on `<html>`,
  restored before the first paint), message text size, notifications, storage and sign out.
- **Primary action per section:** Compose in the inbox and the FAB menu in Groups, the same with the
  rail and with the bar; Articles and Direct Messages have none (Compose stays in the expanded rail).
- Light and dark follow the system unless Settings says otherwise; every color comes from matekit's
  tokens. Wide content keeps a maximum width and starts at the top app bar title's edge.

Pages render at build time as Server Components; only the interactive parts (navigation state,
search, selection, dialogs, menus) are client components and hydrate in the browser.

## Run

Requires Node 26 or newer and pnpm.

```sh
pnpm install
pnpm dev          # http://localhost:3000/mk-mail/
```

## Build

The app is a static export (`output: 'export'`) served under `/mk-mail/`.

```sh
pnpm typecheck    # next typegen + tsc --noEmit
pnpm build        # writes out/, one HTML file per route and per email
pnpm serve        # serves out/ at http://localhost:4173/mk-mail/, like GitHub Pages
```

## Test

[Playwright](https://playwright.dev/) runs the flows of the app on the static export, in an emulated
Android phone (Chromium), iPhone and iPad (WebKit) and a desktop window. Any error or warning in the
console fails the test too.

```sh
pnpm exec playwright install chromium webkit   # once
pnpm build        # the tests use out/
pnpm test         # or: pnpm test --project iphone, pnpm test inbox
```

What emulation cannot show (the on-screen keyboard, safe areas, screen readers, the feel of a drag) is in
`docs/device-checklist.md`.

## Deploy

`.github/workflows/pages.yml` builds and tests on every push to `main` and deploys `out/` to GitHub Pages.
Enable it once in the repository: **Settings → Pages → Build and deployment → Source: GitHub
Actions**. The site is then published at `https://<owner>.github.io/mk-mail/`.

The base path is set in `next.config.ts` (`basePath`); change it there if the repository name
changes.

## Project layout

```
app/
  layout.tsx                 root: styles, viewport, AppShell
  icon.svg                   the favicon
  (inbox)/layout.tsx         the inbox list pane, shared by "/" and every email
  (inbox)/page.tsx           "/": the first email next to the list (two panes)
  (inbox)/inbox/[id]/page.tsx one static page per email (deep links)
  messages/layout.tsx        Direct Messages: conversation list + client chat store
  messages/[id]/page.tsx     one static page per conversation
  settings/page.tsx          Settings (one centered column)
  articles/(feed)/           Articles feeds (tabs + filters); articles/[slug]/ one page per article
  groups/                    Groups grid; groups/[id]/ (posts) and groups/[id]/about/ (details)
components/
  AppShell.tsx               PaneScaffold + NavigationSuite + modal rail (client)
  inbox/                     list pane, selection bar, inbox store (read, archived), account sheet
  detail/                    email detail pane (server) with small client islands
  compose/                   compose dialog and time picker
  messages/                  conversation list, conversation view, chat store
tests/                       Playwright tests, one file per section
lib/data.ts                  sample accounts and emails (fictional)
lib/chats.ts                 sample conversations (fictional)
lib/articles.ts              sample articles (fictional)
lib/groups.ts                sample groups (fictional)
lib/settings.ts              settings, storage and the pre-paint appearance script
docs/
  matekit-findings.md        what this app found in matekit (Spanish)
  device-checklist.md        manual testing on devices (Spanish)
```

## Credits and license

mk-mail is licensed under the [Apache License 2.0](LICENSE).

- The UI and structure are ported from / inspired by the **Reply** sample of
  [android/compose-samples](https://github.com/android/compose-samples) (Apache-2.0, Copyright The
  Android Open Source Project). The sample data is original: fictional people on the reserved
  `example.com` domain.
- The four destination icons (inbox, article, chat bubble, group) are Material Symbols outlines
  (Apache-2.0), taken from Reply's vector drawables.
- The avatars in `public/avatars/` were made for this project.

See [NOTICE](NOTICE). This project is not affiliated with or endorsed by Google.
