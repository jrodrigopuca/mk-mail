'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, type ReactNode } from 'react'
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
  NavigationSuiteHeader,
  NavigationSuiteItem,
  NavigationSuiteItemIcon,
  NavigationSuiteItemLabel,
  PaneScaffold,
  SettingsIcon,
  SnackbarHost,
} from '@matekit/react'

import { ComposeProvider, useCompose } from './compose/ComposeProvider'
import { DESTINATIONS } from './destinations'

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
      <ComposeProvider>
        <Frame>{children}</Frame>
      </ComposeProvider>
    </SnackbarHost>
  )
}

function Frame({ children }: { children: ReactNode }) {
  const pathname = normalize(usePathname())
  const { openCompose } = useCompose()
  const [railOpen, setRailOpen] = useState(false)

  // Inbox and Direct Messages are list-detail; "/inbox/<id>/" and "/messages/<id>/" look at the detail.
  const listDetail = DESTINATIONS[0]!.matches(pathname) || pathname.startsWith('/messages')
  const pane = /^\/(inbox|messages)\/[^/]+/.test(pathname) ? 'detail' : 'list'

  return (
    <>
      {listDetail ? (
        <PaneScaffold pane={pane}>
          <Navigation pathname={pathname} onMenu={() => setRailOpen(true)} onCompose={() => openCompose()} />
          {children}
        </PaneScaffold>
      ) : (
        // The "coming soon" destinations have a single pane, which fills the width (matekit 0.1.1).
        <PaneScaffold variant="supporting" pane="main">
          <Navigation pathname={pathname} onMenu={() => setRailOpen(true)} onCompose={() => openCompose()} />
          {children}
        </PaneScaffold>
      )}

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
              <Icon />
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
}

function Navigation({ pathname, onMenu, onCompose }: NavigationProps) {
  return (
    <NavigationSuite aria-label="Main">
      <NavigationSuiteHeader>
        <IconButton label="Open navigation" aria-haspopup="dialog" size="md" shape="square" onClick={onMenu}>
          <MenuIcon />
        </IconButton>
        <Fab label="Compose" color="tertiary-container" onClick={onCompose}>
          <EditIcon />
        </Fab>
      </NavigationSuiteHeader>
      {DESTINATIONS.map(({ href, label, Icon, matches }) => (
        <NavigationSuiteItem key={href} current={matches(pathname)} render={<Link href={href} />}>
          <NavigationSuiteItemIcon>
            <Icon />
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
