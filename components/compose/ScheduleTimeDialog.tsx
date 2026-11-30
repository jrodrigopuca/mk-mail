'use client'

import { useState } from 'react'
import {
  Button,
  DialogActions,
  DialogContent,
  DialogHeadline,
  IconButton,
  KeyboardIcon,
  SwipeVerticalIcon,
  TimeInput,
  TimePickerDialog,
  TimeScroll,
} from '@matekit/react'

interface ScheduleTimeDialogProps {
  open: boolean
  /** `"HH:MM"` the picker starts at. */
  initial: string
  /** Headline in scroll mode. Defaults to "Schedule send". */
  title?: string
  onCancel: () => void
  onConfirm: (time: string) => void
}

/**
 * A time picker dialog ("Schedule send", or Settings' quiet hours): matekit's time picker dialog, scroll wheel or keyboard entry sharing one draft
 * (Compose's display-mode toggle). Used by the compose dialog and the chat composer.
 */
export function ScheduleTimeDialog({ open, initial, title = 'Schedule send', onCancel, onConfirm }: ScheduleTimeDialogProps) {
  const [mode, setMode] = useState<'scroll' | 'input'>('scroll')
  const [draft, setDraft] = useState(initial)
  // A new opening starts from `initial` again (adjusting state while rendering, React's pattern for
  // resetting on a prop change).
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setDraft(initial)
  }
  const Picker = mode === 'scroll' ? TimeScroll : TimeInput
  return (
    <TimePickerDialog open={open} onClose={onCancel}>
      <DialogHeadline>{mode === 'scroll' ? title : 'Enter time'}</DialogHeadline>
      <DialogContent>
        <Picker value={draft} onValueChange={setDraft} hourCycle={12} />
      </DialogContent>
      <DialogActions>
        <IconButton
          label={mode === 'scroll' ? 'Switch to text input mode' : 'Switch to scroll mode'}
          onClick={() => setMode(mode === 'scroll' ? 'input' : 'scroll')}
          style={{ marginInlineEnd: 'auto' }}
        >
          {mode === 'scroll' ? <KeyboardIcon /> : <SwipeVerticalIcon />}
        </IconButton>
        <Button variant="text" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="text" disabled={draft === ''} onClick={() => onConfirm(draft)}>
          OK
        </Button>
      </DialogActions>
    </TimePickerDialog>
  )
}
