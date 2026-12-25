'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import {
  EditIcon,
  ExtendedFab,
  Fab,
  IconButton,
  MenuIcon,
  ModalNavigationRail,
  ModalNavigationRailClose,
  NavigationRailHeader,
  NavigationRailItem,
  NavigationRailItemIcon,
  NavigationRailItemLabel,
  NavigationSuite,
  NavigationSuiteBarFab,
  NavigationSuiteHeader,
  NavigationSuiteItem,
  NavigationSuiteItemIcon,
  NavigationSuiteItemLabel,
  PaneScaffold,
  SettingsIcon,
  SnackbarHost,
  usePaneScaffold,
  useSnackbar,
} from '@matekit/react'

import { ComposeProvider, useCompose } from './compose/ComposeProvider'
import { ComposeFabState, useComposeFab } from './inbox/ComposeFabState'
import { DESTINATIONS } from './destinations'
import { GroupsFabMenu } from './groups/GroupsFabMenu'
import type { EventDialog as EventDialogType } from './groups/EventDialog'
import { InviteSheet } from './groups/InviteSheet'
import { RouteSignal } from './RouteSignal'

// "New event" brings the calendar and its Temporal polyfill (about 30 kB gzip), and only Groups uses it.
const loadEventDialog = () => import('./groups/EventDialog')

/**
 * The app frame (Reply's ReplyNavigationWrapper + NavHost): matekit's PaneScaffold with the
 * NavigationSuite as a child, so the suite places itself (bar at the bottom on phones, rail at the
 * start otherwise). The panes come from the routes as `children`, rendered on the server.
 *
 * It is a client component only because it reads the pathname: which destination is current, and
 * which pane is the one the user is looking at on a single-pane screen.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SnackbarHost>
      <RouteSignal>
      <ComposeProvider>
        <ComposeFabState>
          <Frame>{children}</Frame>
        </ComposeFabState>
      </ComposeProvider>
      </RouteSignal>
    </SnackbarHost>
  )
}

function Frame({ children }: { children: ReactNode }) {
  const pathname = normalize(usePathname())
  const { openCompose } = useCompose()
  const [railOpen, setRailOpen] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [eventOpen, setEventOpen] = useState(false)
  const [EventDialog, setEventDialog] = useState<typeof EventDialogType | null>(null)
  const snackbar = useSnackbar()

  // Ahead of time in Groups, so the dialog opens at once. If it fails, opening it tries again and says so.
  const inGroups = pathname.startsWith('/groups')
  useEffect(() => {
    if (inGroups) loadEventDialog().catch(() => {})
  }, [inGroups])

  const openEvent = async () => {
    try {
      const loaded = await loadEventDialog()
      setEventDialog(() => loaded.EventDialog)
      setEventOpen(true)
    } catch {
      void snackbar.show({ message: 'New event could not load. Check your connection' })
    }
  }

  // Inbox and Direct Messages are list-detail; "/inbox/<id>/" and "/messages/<id>/" look at the detail.
  const listDetail = DESTINATIONS[0]!.matches(pathname) || pathname.startsWith('/messages')
  const pane = /^\/(inbox|messages)\/[^/]+/.test(pathname) ? 'detail' : 'list'
  // A group page is "supporting": posts (main) and details (supporting, "/groups/<id>/about/").
  const groupPane = /^\/groups\/[^/]+\/about$/.test(pathname) ? 'supporting' : 'main'

  return (
    <>
      {listDetail ? (
        <PaneScaffold pane={pane}>
          <Navigation pathname={pathname} onMenu={() => setRailOpen(true)} onCompose={() => openCompose()} onInvite={() => setInviteOpen(true)} onNewEvent={() => void openEvent()} />
          {children}
        </PaneScaffold>
      ) : (
        // Single-pane screens (Articles, Settings, the groups grid) fill the width (matekit 0.1.1); a
        // group page adds the supporting pane.
        <PaneScaffold variant="supporting" pane={groupPane}>
          <Navigation pathname={pathname} onMenu={() => setRailOpen(true)} onCompose={() => openCompose()} onInvite={() => setInviteOpen(true)} onNewEvent={() => void openEvent()} />
          {children}
        </PaneScaffold>
      )}

      <InviteSheet open={inviteOpen} onClose={() => setInviteOpen(false)} />
      {EventDialog && <EventDialog open={eventOpen} onClose={() => setEventOpen(false)} />}

      {/* Reply's modal navigation drawer, opened from the rail's menu button. matekit has no
          drawer; its equivalent is the modal (expanded) rail, like Compose's ModalWideNavigationRail. */}
      <ModalNavigationRail label="Reply" open={railOpen} onClose={() => setRailOpen(false)}>
        <NavigationRailHeader>
          <ModalNavigationRailClose label="Close navigation" />
          <ExtendedFab
            color="tertiary-container"
            onClick={() => {
              setRailOpen(false)
              openCompose()
            }}
          >
            <EditIcon />
            Compose
          </ExtendedFab>
        </NavigationRailHeader>
        {DESTINATIONS.map(({ href, label, Icon, matches }) => (
          <NavigationRailItem key={href} current={matches(pathname)} render={<Link href={href} />}>
            <NavigationRailItemIcon>
              <Icon filled={matches(pathname)} />
            </NavigationRailItemIcon>
            <NavigationRailItemLabel>{label}</NavigationRailItemLabel>
          </NavigationRailItem>
        ))}
        {/* Settings is not a destination of the suite (it would be the bar's 5th, and Material
            and Gmail keep settings out of the main navigation); it lives in the expanded
            navigation, like Gmail's drawer, and in the accounts sheet. */}
        <NavigationRailItem current={pathname.startsWith('/settings')} render={<Link href="/settings/" />}>
          <NavigationRailItemIcon>
            <SettingsIcon filled={pathname.startsWith('/settings')} />
          </NavigationRailItemIcon>
          <NavigationRailItemLabel>Settings</NavigationRailItemLabel>
        </NavigationRailItem>
      </ModalNavigationRail>
    </>
  )
}

interface NavigationProps {
  pathname: string
  onMenu: () => void
  onCompose: () => void
  onInvite: () => void
  onNewEvent: () => void
}

function Navigation({ pathname, onMenu, onCompose, onInvite, onNewEvent }: NavigationProps) {
  const { atTop } = useComposeFab()
  // Each section has one primary action, the same with the rail and with the bar (destinations.tsx).
  const fab = DESTINATIONS.find((d) => d.matches(pathname))?.fab
  // A phone in landscape has the bar and two panes: the bar's FAB floats over the detail, so it stays
  // collapsed to its icon there (UX review, finding 13). Reply's FAB belongs to the list.
  const twoPanes = (usePaneScaffold()?.panes ?? 1) > 1
  // In a conversation on a phone the bar goes away (Google Messages does the same): with the
  // on-screen keyboard open it would leave almost no room for the messages. The rail stays in
  // wider windows, and so does the bar in a landscape phone with two panes (matekit 0.5.0).
  const inConversation = /^\/messages\/[^/]+/.test(pathname)
  return (
    // Icons only, like Reply's bar and rail; each label stays as the destination's name.
    <NavigationSuite aria-label="Main" labels="hidden" compactLayout={inConversation ? 'none' : undefined}>
      <NavigationSuiteHeader>
        <IconButton label="Open navigation" aria-haspopup="dialog" size="md" shape="square" onClick={onMenu}>
          <MenuIcon />
        </IconButton>
        {fab === 'groups' && <GroupsFabMenu onInvite={onInvite} onNewEvent={onNewEvent} />}
        {fab === 'compose' && (
          <Fab label="Compose" color="tertiary-container" onClick={onCompose}>
            <EditIcon />
          </Fab>
        )}
      </NavigationSuiteHeader>
      {fab === 'groups' && (
        <NavigationSuiteBarFab>
          <GroupsFabMenu onInvite={onInvite} onNewEvent={onNewEvent} />
        </NavigationSuiteBarFab>
      )}
      {/* Reply's extended FAB with the bar; it collapses once the list scrolls. matekit places it
          above the bar and raises snackbars above both. */}
      {fab === 'compose' && (
        <NavigationSuiteBarFab>
          <ExtendedFab color="tertiary-container" expanded={atTop && !twoPanes} onClick={onCompose}>
            <EditIcon />
            Compose
          </ExtendedFab>
        </NavigationSuiteBarFab>
      )}
      {DESTINATIONS.map(({ href, label, Icon, matches }) => (
        <NavigationSuiteItem key={href} current={matches(pathname)} render={<Link href={href} />}>
          <NavigationSuiteItemIcon>
            <Icon filled={matches(pathname)} />
          </NavigationSuiteItemIcon>
          <NavigationSuiteItemLabel>{label}</NavigationSuiteItemLabel>
        </NavigationSuiteItem>
      ))}
    </NavigationSuite>
  )
}

// usePathname() has no basePath; with trailingSlash it can end in "/". Compare without it.
function normalize(pathname: string | null): string {
  if (!pathname || pathname === '/') return '/'
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
}
