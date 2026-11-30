'use client'

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react'
import { useSnackbar } from '@matekit/react'

import { ComposeDialog, type Draft } from './ComposeDialog'

interface ComposeApi {
  /** Opens the compose dialog, empty or with a draft (a reply). */
  openCompose: (draft?: Partial<Draft>) => void
}

const ComposeContext = createContext<ComposeApi | null>(null)

export function useCompose(): ComposeApi {
  const api = use(ComposeContext)
  if (!api) throw new Error('useCompose must be used inside <ComposeProvider>')
  return api
}

const EMPTY: Draft = { to: '', subject: '', body: '', sendAt: null }

const isEmpty = (d: Draft) => !d.to.trim() && !d.subject.trim() && !d.body.trim()

/**
 * Owns the compose dialog (one for the whole app, like Reply's single compose action) and the
 * messages it shows in the snackbar. Must be inside `SnackbarHost`.
 */
export function ComposeProvider({ children }: { children: ReactNode }) {
  const snackbar = useSnackbar()
  const [open, setOpen] = useState(false)
  // A new key per opening resets the dialog's fields (state that must reset resets by key).
  const [session, setSession] = useState(0)
  const [initial, setInitial] = useState<Draft>(EMPTY)

  const openCompose = useCallback((draft?: Partial<Draft>) => {
    setInitial({ ...EMPTY, ...draft })
    setSession((s) => s + 1)
    setOpen(true)
  }, [])

  const discard = useCallback(
    async (draft: Draft) => {
      setOpen(false)
      if (isEmpty(draft)) return
      const result = await snackbar.show({ message: 'Draft discarded', action: 'Undo' })
      if (result === 'action') openCompose(draft)
    },
    [snackbar, openCompose],
  )

  const send = useCallback(
    (draft: Draft) => {
      setOpen(false)
      void snackbar.show({
        message: draft.sendAt ? `Message scheduled for ${formatTime(draft.sendAt)}` : 'Message sent',
      })
    },
    [snackbar],
  )

  const api = useMemo(() => ({ openCompose }), [openCompose])

  return (
    <ComposeContext value={api}>
      {children}
      <ComposeDialog key={session} open={open} initial={initial} onDiscard={discard} onSend={send} />
    </ComposeContext>
  )
}

/** `"14:05"` -> `"2:05 PM"`, in the browser's locale. */
export function formatTime(hhmm: string): string {
  const [h = 0, m = 0] = hhmm.split(':').map(Number)
  return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}
