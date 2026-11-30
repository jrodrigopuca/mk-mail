'use client'

import { useSyncExternalStore } from 'react'

// Saved articles: a tiny external store over localStorage (try/catch; in memory when storage is
// blocked). The server snapshot is "nothing saved", what the static HTML shows; the client one is
// read after hydration without a mismatch.
const KEY = 'mk-mail:saved-articles'
const EMPTY: readonly string[] = []
let current: readonly string[] | null = null
const listeners = new Set<() => void>()

function read(): readonly string[] {
  if (current) return current
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    current = Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : EMPTY
  } catch {
    current = EMPTY
  }
  return current
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useSaved(): [readonly string[], (slug: string) => boolean] {
  const saved = useSyncExternalStore(subscribe, read, () => EMPTY)
  /** Toggles a slug; returns whether it is saved now. */
  const toggle = (slug: string) => {
    const list = read()
    const next = list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list]
    current = next
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Private window or blocked storage: saved for this visit only.
    }
    for (const l of listeners) l()
    return next.includes(slug)
  }
  return [saved, toggle]
}
