'use client'

import { useRouter } from 'next/navigation'
import { IconButton, Menu, MenuContent, MenuDivider, MenuItem, MenuTrigger, MoreVertIcon, useSnackbar } from '@matekit/react'

/**
 * Reply's more-options button (a TODO in the sample). The data is static, so the actions only
 * report what they would do; "Archive" and "Delete" offer Undo, as a mail app would.
 */
export function EmailActionsMenu({ subject }: { subject: string }) {
  const snackbar = useSnackbar()
  const router = useRouter()
  const act = async (message: string, leave: boolean) => {
    if (leave) router.push('/')
    const result = await snackbar.show({ message, action: leave ? 'Undo' : undefined })
    if (result === 'action') router.back()
  }
  return (
    <Menu>
      <MenuTrigger>
        <IconButton label="More options">
          <MoreVertIcon />
        </IconButton>
      </MenuTrigger>
      <MenuContent>
        <MenuItem onClick={() => void act(`"${subject}" marked as unread`, false)}>Mark as unread</MenuItem>
        <MenuItem onClick={() => void act('Conversation archived', true)}>Archive</MenuItem>
        <MenuDivider />
        <MenuItem onClick={() => void act('Conversation deleted', true)}>Delete</MenuItem>
      </MenuContent>
    </Menu>
  )
}
