'use client'

import { useEffect, useId, useState, type FormEvent } from 'react'
import {
  Button,
  DateInput,
  DateInputLabel,
  DateInputSupporting,
  DatePicker,
  DatePickerDialog,
  DatePickerHeader,
  DatePickerHeadline,
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogHeadline,
  EditIcon,
  IconButton,
  Select,
  SelectContent,
  SelectLabel,
  SelectOption,
  Stack,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  TodayIcon,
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
 * `DateInput` (typed in the locale's order, validated, submitted as "YYYY-MM-DD") with a button next
 * to it that opens the `DatePickerDialog`, whose header switches between the calendar and text entry.
 *
 * matekit finding: `DateInput` has no trailing slot, so the calendar button cannot go inside the
 * field (Compose's `OutlinedTextField` with a trailing icon that opens `DatePickerDialog`); it sits
 * beside it.
 */
export function EventDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const formId = useId()
  const snackbar = useSnackbar()
  const [title, setTitle] = useState('')
  const [group, setGroup] = useState(JOINED[0]?.id ?? '')
  const [date, setDate] = useState('')
  // Today comes from the browser when the dialog opens (the static HTML is built on another day).
  const [today, setToday] = useState('')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)

  useEffect(() => {
    if (open) setToday(Temporal.Now.plainDateISO().toString())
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

  // A date before today (shown as an error in the field) does not carry over: the calendar would open on
  // that month with every day disabled, and the header would show a date it cannot select.
  const openPicker = () => {
    setDraft(date && (!today || date >= today) ? date : '')
    setTyping(false)
    setPickerOpen(true)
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
              <div className="event-date">
                <DateInput name="date" required value={date} onValueChange={setDate} min={today || undefined}>
                  <DateInputLabel>Date</DateInputLabel>
                  <DateInputSupporting>Today or later</DateInputSupporting>
                </DateInput>
                <IconButton label="Choose from calendar" aria-haspopup="dialog" onClick={openPicker}>
                  <TodayIcon />
                </IconButton>
              </div>
            </Stack>
          </form>
        </DialogContent>
      </Dialog>

      <DatePickerDialog open={pickerOpen} onClose={() => setPickerOpen(false)}>
        <DatePickerHeader>
          <DialogHeadline>Select date</DialogHeadline>
          <DatePickerHeadline value={draft} placeholder={typing ? 'Enter date' : 'Selected date'} />
          <IconButton width={typing ? 'wide' : 'default'} label={typing ? 'Switch to calendar' : 'Switch to text input'} onClick={() => setTyping(!typing)}>
            {typing ? <TodayIcon /> : <EditIcon />}
          </IconButton>
        </DatePickerHeader>
        <DialogContent>
          {typing ? (
            <DateInput value={draft} onValueChange={setDraft} min={today || undefined} />
          ) : (
            <DatePicker value={draft} onValueChange={setDraft} min={today || undefined} />
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => setPickerOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="text"
            disabled={!draft}
            onClick={() => {
              setDate(draft)
              setPickerOpen(false)
            }}
          >
            OK
          </Button>
        </DialogActions>
      </DatePickerDialog>
    </>
  )
}
