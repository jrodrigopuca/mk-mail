'use client'

import { useState } from 'react'
import {
  Button,
  Checkbox,
  CheckboxGroup,
  CheckboxGroupLabel,
  CheckboxGroupSupporting,
  SideSheet,
  SideSheetActions,
  SideSheetClose,
  SideSheetContent,
  SideSheetHeader,
  SideSheetTitle,
  useSnackbar,
} from '@matekit/react'

import { fullName } from '@/lib/data'
import { INVITABLE } from '@/lib/groups'

/**
 * "Invite people" from the FAB menu: a modal SideSheet (matekit's SideSheet is modal by default and
 * enters from the end edge; it is not used as the group's supporting pane, see ADR-0030).
 */
export function InviteSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const snackbar = useSnackbar()
  const [picked, setPicked] = useState<string[]>([])
  const close = () => {
    setPicked([])
    onClose()
  }
  return (
    <SideSheet open={open} onClose={close}>
      <SideSheetHeader>
        <SideSheetTitle>Invite people</SideSheetTitle>
        <SideSheetClose />
      </SideSheetHeader>
      <SideSheetContent>
        <CheckboxGroup>
          <CheckboxGroupLabel>People</CheckboxGroupLabel>
          {INVITABLE.map((p) => (
            <Checkbox
              key={p.id}
              checked={picked.includes(p.email)}
              onChange={(e) => setPicked((x) => (e.target.checked ? [...x, p.email] : x.filter((y) => y !== p.email)))}
            >
              {fullName(p)}
            </Checkbox>
          ))}
          <CheckboxGroupSupporting>They get a link to join your groups.</CheckboxGroupSupporting>
        </CheckboxGroup>
      </SideSheetContent>
      <SideSheetActions>
        <Button
          disabled={picked.length === 0}
          onClick={() => {
            void snackbar.show({ message: `${picked.length} ${picked.length === 1 ? 'invitation' : 'invitations'} sent` })
            close()
          }}
        >
          Send invites
        </Button>
        <Button variant="outlined" onClick={close}>
          Cancel
        </Button>
      </SideSheetActions>
    </SideSheet>
  )
}
