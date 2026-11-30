'use client'

import { AddIcon, FabMenu, FabMenuContent, FabMenuItem, FabMenuTrigger, GroupIcon, PersonIcon, ScheduleIcon, useSnackbar } from '@matekit/react'

/**
 * The Groups section's primary action: a FAB menu (New group, New event, Invite). AppShell puts it
 * where the section's FAB goes: in the NavigationSuiteBarFab with the bar, in the
 * NavigationSuiteHeader with the rail (instead of Compose, which belongs to mail).
 */
export function GroupsFabMenu({ onInvite, size }: { onInvite: () => void; size?: 'sm' | 'md' }) {
  const snackbar = useSnackbar()
  return (
    <FabMenu color="tertiary-container">
      <FabMenuTrigger label="Create" size={size}>
        <AddIcon />
      </FabMenuTrigger>
      <FabMenuContent>
        <FabMenuItem onSelect={() => void snackbar.show({ message: 'Creating groups is not part of this demo' })}>
          <GroupIcon />
          New group
        </FabMenuItem>
        <FabMenuItem onSelect={() => void snackbar.show({ message: 'Events are not part of this demo' })}>
          <ScheduleIcon />
          New event
        </FabMenuItem>
        <FabMenuItem onSelect={onInvite}>
          <PersonIcon />
          Invite people
        </FabMenuItem>
      </FabMenuContent>
    </FabMenu>
  )
}
