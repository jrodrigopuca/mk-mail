'use client'

import { usePathname } from 'next/navigation'
import { createContext, use, useCallback, useEffect, useRef, type ReactNode } from 'react'

/**
 * matekit's recipe for action snackbars (0.2.0, `SnackbarOptions.signal`): abort them when the user
 * leaves the screen, so "Undo" does not follow them to the next one. One AbortController per screen
 * visit, aborted when the pathname changes.
 *
 * `routeSignal(path)` returns a signal that aborts when the pathname stops being `path` (the current
 * one by default). An action that navigates on purpose (Archive goes back to the inbox) asks for the
 * signal of the screen it lands on.
 */
const RouteSignalContext = createContext<(path?: string) => AbortSignal>(() => new AbortController().signal)

const trim = (p: string) => (p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p)

export function RouteSignal({ children }: { children: ReactNode }) {
  const pathname = trim(usePathname() ?? '/')
  const current = useRef(pathname)
  const controllers = useRef(new Map<string, AbortController>())

  useEffect(() => {
    current.current = pathname
    for (const [path, controller] of controllers.current) {
      if (path !== pathname) {
        controller.abort()
        controllers.current.delete(path)
      }
    }
  }, [pathname])

  const routeSignal = useCallback((path?: string) => {
    const key = trim(path ?? current.current)
    let controller = controllers.current.get(key)
    if (!controller) controllers.current.set(key, (controller = new AbortController()))
    return controller.signal
  }, [])

  return <RouteSignalContext value={routeSignal}>{children}</RouteSignalContext>
}

export const useRouteSignal = () => use(RouteSignalContext)
