'use client'

import { useEffect, useId, useState, type FormEvent } from 'react'
import {
  Button,
  DateInput,
  DateInputCalendar,
  DateInputLabel,
  DateInputSupporting,
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogHeadline,
  Select,
  SelectContent,
  SelectLabel,
  SelectOption,
  Stack,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  parseDateValue,
  useSnackbar,
} from '@matekit/react'

import { groups } from '@/lib/groups'

const JOINED = groups.filter((g) => g.joined)

// "Mon, Dec 7": the date value has no time zone, so it is formatted as a UTC date.
function formatEventDate(value: string): string {
  const parts = parseDateValue(value)
  if (!parts) return value
  return new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    Date.UTC(parts.year, parts.month - 1, parts.day),
  )
}

/**
 * "New event" from the Groups FAB menu: matekit's date picker in a real form (0.4.0). The date is a
 * `DateInput` (typed in the locale's order, validated, submitted as "YYYY-MM-DD") with matekit's
 * `DateInputCalendar` (0.6.0): the calendar button in the field opens the docked calendar right below it on
 * a wide window, and the modal date picker on a phone; OK writes the date, Cancel and Escape leave it.
 */
export function EventDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const formId = useId()
  const snackbar = useSnackbar()
  const [title, setTitle] = useState('')
  const [group, setGroup] = useState(JOINED[0]?.id ?? '')
  const [date, setDate] = useState('')
  // Today comes from the browser when the dialog opens (the static HTML is built on another day).
  const [today, setToday] = useState('')
  // The calendar needs Temporal, and Safari before 27.3 has none: there, the date is only typed.
  const [hasCalendar, setHasCalendar] = useState(false)

  useEffect(() => {
    if (!open) return
    // The local date (toISOString would give the UTC one), without Temporal.
    const now = new Date()
    const two = (n: number) => String(n).padStart(2, '0')
    setToday(`${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`)
    setHasCalendar('Temporal' in globalThis)
  }, [open])

  const close = () => {
    setTitle('')
    setDate('')
    onClose()
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const name = JOINED.find((g) => g.id === group)?.name ?? 'the group'
    void snackbar.show({ message: `"${title}" added to ${name} on ${formatEventDate(date)}` })
    close()
  }

  return (
    <>
      <Dialog view="auto" open={open} onClose={close} className="event-dialog">
        <DialogHeader>
          <DialogClose label="Discard event" />
          <DialogHeadline>New event</DialogHeadline>
          <Button variant="text" type="submit" form={formId}>
            Create
          </Button>
        </DialogHeader>
        <DialogContent>
          <form id={formId} onSubmit={submit}>
            <Stack gap={200}>
              <TextField variant="outlined" className="compose-field">
                <TextFieldLabel>Title</TextFieldLabel>
                <TextFieldInput required value={title} onChange={(e) => setTitle(e.target.value)} data-autofocus />
              </TextField>
              <Select variant="outlined" name="group" value={group} onValueChange={setGroup} className="compose-field">
                <SelectLabel>Group</SelectLabel>
                <SelectContent>
                  {JOINED.map((g) => (
                    <SelectOption key={g.id} value={g.id}>
                      {g.name}
                    </SelectOption>
                  ))}
                </SelectContent>
              </Select>
              <DateInput name="date" required value={date} onValueChange={setDate} min={today || undefined} className="compose-field">
                <DateInputLabel>Date</DateInputLabel>
                {hasCalendar && <DateInputCalendar />}
                <DateInputSupporting>Today or later</DateInputSupporting>
              </DateInput>
            </Stack>
          </form>
        </DialogContent>
      </Dialog>

    </>
  )
}
