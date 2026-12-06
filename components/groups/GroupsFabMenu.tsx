'use client'

import { AddIcon, EventIcon, FabMenu, FabMenuContent, FabMenuItem, FabMenuTrigger, GroupAddIcon, PersonAddIcon, useSnackbar } from '@matekit/react'

/**
 * The Groups section's primary action: a FAB menu (New group, New event, Invite). AppShell puts it
 * where the section's FAB goes: in the NavigationSuiteBarFab with the bar, in the
 * NavigationSuiteHeader with the rail (instead of Compose, which belongs to mail). The icons are
 * matekit 0.5.0's "add" ones (GroupAdd, Event, PersonAdd): the menu creates things.
 */
export function GroupsFabMenu({ onInvite, onNewEvent, size }: { onInvite: () => void; onNewEvent: () => void; size?: 'sm' | 'md' }) {
  const snackbar = useSnackbar()
  return (
    <FabMenu color="tertiary-container">
      <FabMenuTrigger label="Create" size={size}>
        <AddIcon />
      </FabMenuTrigger>
      <FabMenuContent>
        <FabMenuItem onSelect={() => void snackbar.show({ message: 'Creating groups is not part of this demo' })}>
          <GroupAddIcon />
          New group
        </FabMenuItem>
        <FabMenuItem onSelect={onNewEvent}>
          <EventIcon />
          New event
        </FabMenuItem>
        <FabMenuItem onSelect={onInvite}>
          <PersonAddIcon />
          Invite people
        </FabMenuItem>
      </FabMenuContent>
    </FabMenu>
  )
}
