'use client'

import { useId, useState, type FormEvent } from 'react'
import {
  Button,
  Checkbox,
  CheckboxGroup,
  CheckboxGroupLabel,
  CheckboxGroupSupporting,
  Select,
  SelectContent,
  SelectLabel,
  SelectOption,
  SideSheet,
  SideSheetActions,
  SideSheetClose,
  SideSheetContent,
  SideSheetHeader,
  SideSheetTitle,
  useSnackbar,
} from '@matekit/react'

import { useMembership } from '@/components/groups/membership'
import { fullName } from '@/lib/data'
import { groups, INVITABLE } from '@/lib/groups'

/**
 * "Invite people" from the FAB menu: a modal SideSheet (matekit's SideSheet is modal by default and
 * enters from the end edge; it is not used as the group's supporting pane, see ADR-0030).
 *
 * matekit's "A form in a side sheet" recipe (0.5.0): the form in SideSheetContent with 24 px at the
 * sides, so the fields share the actions' edge (UX review, B5), and the submit button in
 * SideSheetActions pointing at it with `form`. It opens from the grid, so it asks which group.
 */
export function InviteSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const formId = useId()
  const snackbar = useSnackbar()
  const [joined] = useMembership()
  const mine = groups.filter((g) => joined.has(g.id))
  const [group, setGroup] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const chosen = mine.find((g) => g.id === group) ?? mine[0]
  const close = () => {
    setPicked([])
    setGroup('')
    onClose()
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const n = picked.length
    void snackbar.show({ message: `${n} ${n === 1 ? 'invitation' : 'invitations'} to ${chosen?.name ?? 'your group'} sent` })
    close()
  }
  return (
    <SideSheet open={open} onClose={close}>
      <SideSheetHeader>
        <SideSheetTitle>Invite people</SideSheetTitle>
        <SideSheetClose />
      </SideSheetHeader>
      <SideSheetContent>
        <form id={formId} onSubmit={submit} className="sheet-form">
          {chosen && (
            <Select variant="outlined" value={chosen.id} onValueChange={(v) => setGroup(v ?? '')} className="sheet-field">
              <SelectLabel>Group</SelectLabel>
              <SelectContent>
                {mine.map((g) => (
                  <SelectOption key={g.id} value={g.id}>
                    {g.name}
                  </SelectOption>
                ))}
              </SelectContent>
            </Select>
          )}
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
            <CheckboxGroupSupporting>They get a link to join {chosen?.name ?? 'the group'}.</CheckboxGroupSupporting>
          </CheckboxGroup>
        </form>
      </SideSheetContent>
      <SideSheetActions>
        <Button type="submit" form={formId} disabled={picked.length === 0}>
          Send invites
        </Button>
        <Button variant="outlined" onClick={close}>
          Cancel
        </Button>
      </SideSheetActions>
    </SideSheet>
  )
}
