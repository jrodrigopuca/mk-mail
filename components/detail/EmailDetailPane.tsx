import Link from 'next/link'
import {
  ArrowBackIcon,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardHeadline,
  CardSubhead,
  IconButton,
  Pane,
  TopAppBar,
  TopAppBarActions,
  TopAppBarLeading,
  TopAppBarSubtitle,
  TopAppBarTitle,
} from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { StarToggle } from '@/components/StarToggle'
import { fullName, participants, type Account, type Email, type Message } from '@/lib/data'

import { EmailActionsMenu } from './EmailActionsMenu'
import { ReplyButtons } from './ReplyButtons'

/**
 * `isCurrent`: whether the route shows this pane as the scaffold's `pane` (see AppShell).
 *
 * Reply's ReplyEmailDetail: the detail app bar and the thread. A Server Component: everything here
 * is rendered at build time; only the star, the reply buttons and the more-options menu hydrate.
 */
export function EmailDetailPane({ email, isCurrent }: { email: Email; isCurrent: boolean }) {
  const count = email.threads.length
  const everyone = participants(email)
  return (
    // matekit's landmark recipe (0.1.1): every pane is a named <section>, and the one that is the
    // scaffold's `pane` is the `main`. On "/" that is the list; on "/inbox/<id>/", this detail.
    <Pane name="detail" render={<section aria-labelledby="email-title" />} role={isCurrent ? 'main' : undefined}>
      <TopAppBar>
        {/* Back is only needed with a single pane: hidden from two panes up (app.css). */}
        <TopAppBarLeading className="detail-back">
          <IconButton label="Back to Inbox" render={<Link href="/" />}>
            <ArrowBackIcon />
          </IconButton>
        </TopAppBarLeading>
        <TopAppBarTitle level={2} id="email-title">
          {email.subject}
        </TopAppBarTitle>
        <TopAppBarSubtitle>
          {count} {count === 1 ? 'message' : 'messages'}
        </TopAppBarSubtitle>
        <TopAppBarActions>
          <EmailActionsMenu subject={email.subject} />
        </TopAppBarActions>
      </TopAppBar>

      <ol className="thread" aria-label="Messages">
        {email.threads.map((message) => (
          <li key={message.id}>
            <ThreadItem message={message} subject={email.subject} everyone={everyone} />
          </li>
        ))}
      </ol>
    </Pane>
  )
}

/** Reply's ReplyEmailThreadItem, with matekit's Card parts: one message of the thread. */
function ThreadItem({ message, subject, everyone }: { message: Message; subject: string; everyone: Account[] }) {
  const to = message.recipients.map((r) => (r.isCurrentAccount ? 'me' : r.firstName)).join(', ')
  // Reply answers the sender; when the sender is the signed-in user, the people it was sent to.
  const replyTo = message.sender.isCurrentAccount ? message.recipients : [message.sender]
  return (
    // Each message is an <article> (matekit 0.2.0's Card render), named by its sender's heading.
    <Card variant="filled" adaptive={false} className="thread-item" render={<article aria-labelledby={`msg-${message.id}`} />}>
      <CardHeader>
        <Avatar account={message.sender} />
        <CardHeadline id={`msg-${message.id}`}>{message.sender.isCurrentAccount ? `${fullName(message.sender)} (me)` : fullName(message.sender)}</CardHeadline>
        <CardSubhead>{message.createdAt}</CardSubhead>
        <StarToggle initial={false} label={`Star message from ${fullName(message.sender)}`} />
      </CardHeader>
      <CardContent>
        <p className="thread-item-to">to {to}</p>
        {message.body ? (
          <div className="thread-item-body">
            {message.body.split('\n\n').map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        ) : (
          <p className="thread-item-empty">This message has no text.</p>
        )}
        {message.attachments.length > 0 && (
          // Plain items, not chips: matekit's "Attachments" recipe (0.2.0 docs) says a chip always
          // acts (AssistChip with href + download); a read-only value is text or a list, and this
          // demo has no files to download.
          <ul className="attachments" aria-label="Attachments">
            {message.attachments.map((a) => (
              <li key={a.name} className="attachment">
                {a.name} <span className="attachment-size">{a.size}</span>
              </li>
            ))}
          </ul>
        )}
        <CardActions>
          <ReplyButtons
            subject={subject}
            replyTo={replyTo.map((a) => a.email)}
            replyAll={everyone.map((a) => a.email)}
          />
        </CardActions>
      </CardContent>
    </Card>
  )
}
