'use client'

import { useSyncExternalStore } from 'react'

import { groups } from '@/lib/groups'

// Joined groups: client state over the sample's `joined` flags (in memory: the sample data is
// static, so a reload starts over). The server snapshot is the sample's, what the build renders.
const INITIAL: ReadonlySet<string> = new Set(groups.filter((g) => g.joined).map((g) => g.id))
let current = INITIAL
const listeners = new Set<() => void>()

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useMembership(): [ReadonlySet<string>, (id: string, join: boolean) => void] {
  const joined = useSyncExternalStore(subscribe, () => current, () => INITIAL)
  const set = (id: string, join: boolean) => {
    const next = new Set(current)
    if (join) next.add(id)
    else next.delete(id)
    current = next
    for (const l of listeners) l()
  }
  return [joined, set]
}
