'use client'

import { useId, useState, type FormEvent } from 'react'
import {
  Button,
  DialogActions,
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogHeadline,
  IconButton,
  InputChip,
  KeyboardIcon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  MoreVertIcon,
  Stack,
  SwipeVerticalIcon,
  TextField,
  TextFieldInput,
  TextFieldLabel,
  TextFieldTextarea,
  TimeInput,
  TimePickerDialog,
  TimeScroll,
  type DialogCloseReason,
} from '@matekit/react'

import { formatTime } from './ComposeProvider'

export interface Draft {
  to: string
  subject: string
  body: string
  /** `"HH:MM"` (24 h) when the message is scheduled, `null` to send now. */
  sendAt: string | null
}

interface ComposeDialogProps {
  open: boolean
  initial: Draft
  headline: string
  /** A close request (X, Escape, scrim, back): the provider saves the draft if it has content. */
  onClose: (draft: Draft) => void
  /** The explicit "Discard" from the header menu. */
  onDiscard: (draft: Draft) => void
  onSend: (draft: Draft) => void
}

/**
 * Reply's compose action, which in the sample is a TODO: a full-screen dialog on phones (matekit's
 * `view="auto"`), a basic one with the same header elsewhere. "Schedule send" opens matekit's time
 * picker (scroll wheel, switchable to keyboard entry).
 */
export function ComposeDialog({ open, initial, headline, onClose, onDiscard, onSend }: ComposeDialogProps) {
  const formId = useId()
  const [draft, setDraft] = useState(initial)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerMode, setPickerMode] = useState<'scroll' | 'input'>('scroll')
  const [pickerDraft, setPickerDraft] = useState('08:00')

  const set = (field: keyof Omit<Draft, 'sendAt'>) => (e: { target: { value: string } }) =>
    setDraft((d) => ({ ...d, [field]: e.target.value }))

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSend(draft)
  }

  // matekit's Dialog only asks to close (`onClose(reason)`); every reason (the X, Escape, the scrim,
  // Android's back, which arrives as a cancel) means "put it away", never "throw it away".
  const requestClose = (_reason: DialogCloseReason) => onClose(draft)

  const Picker = pickerMode === 'scroll' ? TimeScroll : TimeInput

  return (
    <>
      <Dialog view="auto" open={open} onClose={requestClose} className="compose-dialog">
        <DialogHeader>
          <DialogClose label="Save draft and close" />
          <DialogHeadline>{headline}</DialogHeadline>
          <Button variant="text" type="submit" form={formId}>
            {draft.sendAt ? 'Schedule' : 'Send'}
          </Button>
          <Menu>
            <MenuTrigger>
              <IconButton label="More options">
                <MoreVertIcon />
              </IconButton>
            </MenuTrigger>
            <MenuContent>
              <MenuItem onClick={() => onDiscard(draft)}>Discard</MenuItem>
            </MenuContent>
          </Menu>
        </DialogHeader>
        <DialogContent>
          <form id={formId} onSubmit={submit}>
            <Stack gap={200}>
              <TextField variant="outlined" className="compose-field">
                <TextFieldLabel>To</TextFieldLabel>
                <TextFieldInput
                  type="email"
                  multiple
                  required
                  autoComplete="email"
                  value={draft.to}
                  onChange={set('to')}
                  data-autofocus={initial.to ? undefined : true}
                />
              </TextField>
              <TextField variant="outlined" className="compose-field">
                <TextFieldLabel>Subject</TextFieldLabel>
                <TextFieldInput value={draft.subject} onChange={set('subject')} />
              </TextField>
              <TextField variant="outlined" className="compose-field">
                <TextFieldLabel>Message</TextFieldLabel>
                <TextFieldTextarea
                  rows={8}
                  value={draft.body}
                  onChange={set('body')}
                  data-autofocus={initial.to ? true : undefined}
                />
              </TextField>
              <Stack direction="row" gap={200} align="center" wrap>
                {draft.sendAt ? (
                  <InputChip
                    removeLabel="Send now instead"
                    onRemove={() => setDraft((d) => ({ ...d, sendAt: null }))}
                    onClick={() => {
                      setPickerDraft(draft.sendAt ?? '08:00')
                      setPickerOpen(true)
                    }}
                  >
                    Send at {formatTime(draft.sendAt)}
                  </InputChip>
                ) : (
                  <Button
                    variant="tonal"
                    size="sm"
                    onClick={() => {
                      setPickerDraft('08:00')
                      setPickerOpen(true)
                    }}
                  >
                    Schedule send
                  </Button>
                )}
              </Stack>
            </Stack>
          </form>
        </DialogContent>
      </Dialog>

      <TimePickerDialog open={pickerOpen} onClose={() => setPickerOpen(false)}>
        <DialogHeadline>{pickerMode === 'scroll' ? 'Schedule send' : 'Enter time'}</DialogHeadline>
        <DialogContent>
          <Picker value={pickerDraft} onValueChange={setPickerDraft} hourCycle={12} />
        </DialogContent>
        <DialogActions>
          <IconButton
            label={pickerMode === 'scroll' ? 'Switch to text input mode' : 'Switch to scroll mode'}
            onClick={() => setPickerMode(pickerMode === 'scroll' ? 'input' : 'scroll')}
            style={{ marginInlineEnd: 'auto' }}
          >
            {pickerMode === 'scroll' ? <KeyboardIcon /> : <SwipeVerticalIcon />}
          </IconButton>
          <Button variant="text" onClick={() => setPickerOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="text"
            disabled={pickerDraft === ''}
            onClick={() => {
              setDraft((d) => ({ ...d, sendAt: pickerDraft }))
              setPickerOpen(false)
            }}
          >
            OK
          </Button>
        </DialogActions>
      </TimePickerDialog>
    </>
  )
}
