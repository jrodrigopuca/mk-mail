'use client'

import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { useSnackbar } from '@matekit/react'

import { useRouteSignal } from '@/components/RouteSignal'

import { ComposeDialog, type Draft } from './ComposeDialog'

/** A draft kept in the Drafts mailbox (client state only: the sample data is static). */
export interface SavedDraft extends Draft {
  id: string
}

interface ComposeApi {
  /** Opens the compose dialog: empty, with a reply prefilled, or with a saved draft. */
  openCompose: (draft?: Partial<Draft>, draftId?: string) => void
  /** Saved drafts, newest first. */
  drafts: SavedDraft[]
}

const ComposeContext = createContext<ComposeApi | null>(null)

export function useCompose(): ComposeApi {
  const api = use(ComposeContext)
  if (!api) throw new Error('useCompose must be used inside <ComposeProvider>')
  return api
}

const EMPTY: Draft = { to: '', subject: '', body: '', sendAt: null }

export const isEmptyDraft = (d: Draft) => !d.to.trim() && !d.subject.trim() && !d.body.trim()

/**
 * Owns the compose dialog (one for the whole app, like Reply's single compose action), the saved
 * drafts and the messages they show in the snackbar. Must be inside `SnackbarHost`.
 *
 * Closing follows Gmail: closing (X, Escape, the scrim, Android's back) never loses text: a draft
 * with content is saved ("Draft saved", no action, so the snackbar times out) and an empty one just
 * closes. Discarding is explicit, from the dialog's menu, and offers Undo.
 */
export function ComposeProvider({ children }: { children: ReactNode }) {
  const snackbar = useSnackbar()
  const routeSignal = useRouteSignal()
  const [open, setOpen] = useState(false)
  // A new key per opening resets the dialog's fields (state that must reset resets by key).
  const [session, setSession] = useState(0)
  const [initial, setInitial] = useState<Draft>(EMPTY)
  // The saved draft being edited, if the dialog was opened from one (or saved during this session).
  const [draftId, setDraftId] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<SavedDraft[]>([])
  const nextId = useRef(1)
  // "Draft saved" is informational: a newer compose message replaces it instead of waiting behind it
  // in the queue (matekit's `signal` takes a snackbar out of the queue or off the screen).
  const savedToast = useRef<AbortController | null>(null)
  const show = (options: Parameters<typeof snackbar.show>[0]) => {
    savedToast.current?.abort()
    savedToast.current = null
    return snackbar.show(options)
  }

  const openCompose = useCallback((draft?: Partial<Draft>, id?: string) => {
    setInitial({ ...EMPTY, ...draft })
    setDraftId(id ?? null)
    setSession((s) => s + 1)
    setOpen(true)
  }, [])

  const removeDraft = (id: string | null) => {
    if (id) setDrafts((ds) => ds.filter((d) => d.id !== id))
  }

  const close = useCallback(
    (draft: Draft) => {
      setOpen(false)
      if (isEmptyDraft(draft)) {
        // Emptied a saved draft: nothing left to keep.
        removeDraft(draftId)
        return
      }
      const id = draftId ?? `draft-${nextId.current++}`
      setDrafts((ds) => [{ ...draft, id }, ...ds.filter((d) => d.id !== id)])
      savedToast.current?.abort()
      const controller = new AbortController()
      savedToast.current = controller
      void snackbar.show({ message: 'Draft saved', signal: controller.signal })
    },
    [snackbar, draftId],
  )

  const discard = useCallback(
    async (draft: Draft) => {
      setOpen(false)
      const id = draftId
      removeDraft(id)
      if (isEmptyDraft(draft)) return
      // With an action matekit keeps the snackbar until it is used or closed (WCAG 2.2.1): Undo has
      // to stay reachable by keyboard and screen readers.
      // Undo for this screen only (matekit's signal recipe): leaving it dismisses the snackbar.
      const result = await show({ message: 'Draft discarded', action: 'Undo', signal: routeSignal() })
      if (result === 'action') openCompose(draft, id ?? undefined)
    },
    [snackbar, draftId, openCompose, routeSignal],
  )

  const send = useCallback(
    (draft: Draft) => {
      setOpen(false)
      removeDraft(draftId)
      void show({
        message: draft.sendAt ? `Message scheduled for ${formatTime(draft.sendAt)}` : 'Message sent',
      })
    },
    [snackbar, draftId],
  )

  const api = useMemo(() => ({ openCompose, drafts }), [openCompose, drafts])

  return (
    <ComposeContext value={api}>
      {children}
      <ComposeDialog
        key={session}
        open={open}
        initial={initial}
        headline={draftId ? 'Draft' : initial.subject ? 'Reply' : 'New message'}
        onClose={close}
        onDiscard={discard}
        onSend={send}
      />
    </ComposeContext>
  )
}

/** `"14:05"` -> `"2:05 PM"`, in the browser's locale. */
export function formatTime(hhmm: string): string {
  const [h = 0, m = 0] = hhmm.split(':').map(Number)
  return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}
