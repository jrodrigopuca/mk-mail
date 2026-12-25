'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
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

// matekit's calendar reads globalThis.Temporal, which Safari has only from 27.3. The polyfill is its own file,
// downloaded only by the browsers without it.
async function loadTemporal() {
  if (!('Temporal' in globalThis)) await import('temporalito/global')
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
  const [calendarOpen, setCalendarOpen] = useState(false)
  const isOpen = useRef(open)
  isOpen.current = open

  useEffect(() => {
    if (!open) return
    // Ahead of time, so the calendar opens at once. If it fails, opening the calendar says so.
    loadTemporal().catch(() => {})
    // The local date (toISOString would give the UTC one), without Temporal.
    const now = new Date()
    const two = (n: number) => String(n).padStart(2, '0')
    setToday(`${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`)
  }, [open])

  const close = () => {
    setTitle('')
    setDate('')
    setCalendarOpen(false)
    onClose()
  }

  // The calendar opens once Temporal is there: without it, matekit throws and the whole page goes down.
  const changeCalendar = async (next: boolean) => {
    if (next) {
      try {
        await loadTemporal()
      } catch {
        void snackbar.show({ message: 'The calendar could not load. Type the date instead' })
        return
      }
      if (!isOpen.current) return
    }
    setCalendarOpen(next)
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
                <DateInputCalendar open={calendarOpen} onOpenChange={(next) => void changeCalendar(next)} />
                <DateInputSupporting>Today or later</DateInputSupporting>
              </DateInput>
            </Stack>
          </form>
        </DialogContent>
      </Dialog>

    </>
  )
}
