'use client'

import { Button } from '@matekit/react'

import { useCompose } from '@/components/compose/ComposeProvider'
import { currentAccount } from '@/lib/data'

interface ReplyTarget {
  subject: string
  senderEmail: string
  allEmails: string[]
}

/** Reply's "Reply" and "Reply All" buttons (TODOs in the sample): they open the compose dialog. */
export function ReplyButtons(email: ReplyTarget) {
  const { openCompose } = useCompose()
  const subject = email.subject.startsWith('Re: ') ? email.subject : `Re: ${email.subject}`
  const all = [...new Set(email.allEmails)].filter((a) => a !== currentAccount.email)
  return (
    <>
      <Button variant="tonal" onClick={() => openCompose({ to: email.senderEmail, subject })}>
        Reply
      </Button>
      <Button variant="tonal" onClick={() => openCompose({ to: all.join(', '), subject })}>
        Reply All
      </Button>
    </>
  )
}
