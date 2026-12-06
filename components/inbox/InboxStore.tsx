'use client'

import { createContext, use, useMemo, useState, type ReactNode } from 'react'

import type { Email } from '@/lib/data'

/**
 * Client state of the inbox, shared by the list pane and the detail's more-options menu (both under
 * app/(inbox)/layout.tsx, so it survives moving between emails): which threads are read and which
 * were archived or deleted. Nothing is persisted: the sample data is static, and a reload starts
 * over from its `isRead` flags (what the build renders). Same shape as Direct Messages' ChatStore.
 */
interface InboxStoreApi {
  /** The threads still in the inbox, in the sample's order. */
  emails: Email[]
  /** The thread "/" shows next to the list with two panes (the sample's first, a static page). */
  homeId: number | undefined
  isRead: (id: number) => boolean
  /** Marks threads read or unread; returns a function that restores what they were (Undo). */
  setRead: (ids: readonly number[], read: boolean) => () => void
  /** Takes threads out of the list (archive, delete); returns a function that puts them back (Undo). */
  remove: (ids: readonly number[]) => () => void
}

const InboxStoreContext = createContext<InboxStoreApi | null>(null)

export function useInboxStore(): InboxStoreApi {
  const api = use(InboxStoreContext)
  if (!api) throw new Error('useInboxStore must be used inside <InboxStore>')
  return api
}

export function InboxStore({ emails, children }: { emails: Email[]; children: ReactNode }) {
  const [read, setReadIds] = useState<ReadonlySet<number>>(() => new Set(emails.filter((e) => e.isRead).map((e) => e.id)))
  const [removed, setRemoved] = useState<ReadonlySet<number>>(new Set())

  const api = useMemo<InboxStoreApi>(
    () => ({
      emails: emails.filter((e) => !removed.has(e.id)),
      homeId: emails[0]?.id,
      isRead: (id) => read.has(id),
      setRead: (ids, value) => {
        // Undo puts back only these threads, as they were: others may have changed since.
        const wasRead = ids.filter((id) => read.has(id))
        const apply = (add: readonly number[], drop: readonly number[]) =>
          setReadIds((r) => {
            const next = new Set(r)
            for (const id of add) next.add(id)
            for (const id of drop) next.delete(id)
            return next
          })
        if (value) apply(ids, [])
        else apply([], ids)
        return () => apply(wasRead, ids.filter((id) => !read.has(id)))
      },
      remove: (ids) => {
        setRemoved((r) => new Set([...r, ...ids]))
        return () =>
          setRemoved((r) => {
            const next = new Set(r)
            for (const id of ids) next.delete(id)
            return next
          })
      },
    }),
    [emails, read, removed],
  )

  return <InboxStoreContext value={api}>{children}</InboxStoreContext>
}
