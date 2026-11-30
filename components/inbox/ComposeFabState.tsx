'use client'

import { createContext, use, useState, type ReactNode } from 'react'

/**
 * Whether the inbox list is scrolled to the top. The list pane writes it on scroll and the
 * `NavigationSuiteBarFab` (in AppShell, outside the pane) reads it: Reply's extended FAB collapses
 * to an icon once the list scrolls.
 */
const ComposeFabContext = createContext<{ atTop: boolean; setAtTop: (atTop: boolean) => void }>({
  atTop: true,
  setAtTop: () => {},
})

export function ComposeFabState({ children }: { children: ReactNode }) {
  const [atTop, setAtTop] = useState(true)
  return <ComposeFabContext value={{ atTop, setAtTop }}>{children}</ComposeFabContext>
}

export const useComposeFab = () => use(ComposeFabContext)
