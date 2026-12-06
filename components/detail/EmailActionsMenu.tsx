'use client'

import { useRouter } from 'next/navigation'
import { IconButton, Menu, MenuContent, MenuDivider, MenuItem, MenuTrigger, MoreVertIcon, usePaneScaffold, useSnackbar } from '@matekit/react'

import { useInboxStore } from '@/components/inbox/InboxStore'
import { useRouteSignal } from '@/components/RouteSignal'
import { emailHref } from '@/lib/data'

/**
 * Reply's more-options button (a TODO in the sample). It acts on the inbox's client state, like the
 * list's selection bar: "Mark as unread" keeps the thread open; "Archive" and "Delete" take it out of
 * the list and leave it, with Undo.
 */
export function EmailActionsMenu({ id, subject }: { id: number; subject: string }) {
  const snackbar = useSnackbar()
  const router = useRouter()
  const routeSignal = useRouteSignal()
  const store = useInboxStore()
  const twoPanes = (usePaneScaffold()?.panes ?? 1) > 1

  const markUnread = async () => {
    const undo = store.setRead([id], false)
    const result = await snackbar.show({ message: `"${subject}" marked as unread`, action: 'Undo', signal: routeSignal() })
    if (result === 'action') undo()
  }

  const takeOut = async (message: string) => {
    // With two panes the detail moves to the next thread still in the inbox; with one, back to the list.
    const next = twoPanes ? store.emails.find((e) => e.id !== id) : undefined
    const landing = next ? emailHref(next.id) : '/'
    const undo = store.remove([id])
    router.push(landing)
    // Undo lives as long as the user stays where it landed (matekit's signal recipe).
    const result = await snackbar.show({ message, action: 'Undo', signal: routeSignal(landing) })
    if (result === 'action') {
      undo()
      router.back()
    }
  }

  return (
    <Menu>
      <MenuTrigger>
        <IconButton label="More options">
          <MoreVertIcon />
        </IconButton>
      </MenuTrigger>
      <MenuContent>
        <MenuItem onClick={() => void markUnread()}>Mark as unread</MenuItem>
        <MenuItem onClick={() => void takeOut('Conversation archived')}>Archive</MenuItem>
        <MenuDivider />
        <MenuItem onClick={() => void takeOut('Conversation deleted')}>Delete</MenuItem>
      </MenuContent>
    </Menu>
  )
}
