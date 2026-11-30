'use client'

import { useSyncExternalStore } from 'react'

import { applyAppearance, DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from '@/lib/settings'

// A tiny external store: the server snapshot is the defaults (what the static HTML shows), the
// client one what localStorage has. useSyncExternalStore switches between them after hydration
// without a mismatch warning.
let current: Settings | null = null
const listeners = new Set<() => void>()

function getSnapshot(): Settings {
  current ??= loadSettings()
  return current
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useSettings(): [Settings, (update: (s: Settings) => Settings) => void] {
  const settings = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_SETTINGS)
  const update = (fn: (s: Settings) => Settings) => {
    current = fn(getSnapshot())
    saveSettings(current)
    applyAppearance(current.appearance)
    for (const l of listeners) l()
  }
  return [settings, update]
}
