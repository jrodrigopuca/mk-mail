'use client'

import { Button } from '@matekit/react'

import { useCompose } from '@/components/compose/ComposeProvider'

interface ReplyButtonsProps {
  subject: string
  /** Addresses for "Reply". */
  replyTo: string[]
  /** Addresses for "Reply All": everyone in the thread but the signed-in user. */
  replyAll: string[]
}

/** Reply's "Reply" and "Reply All" buttons (TODOs in the sample): they open the compose dialog. */
export function ReplyButtons({ subject, replyTo, replyAll }: ReplyButtonsProps) {
  const { openCompose } = useCompose()
  const re = subject.startsWith('Re: ') ? subject : `Re: ${subject}`
  return (
    <>
      <Button variant="tonal" onClick={() => openCompose({ to: replyTo.join(', '), subject: re })}>
        Reply
      </Button>
      <Button variant="tonal" onClick={() => openCompose({ to: replyAll.join(', '), subject: re })}>
        Reply All
      </Button>
    </>
  )
}
