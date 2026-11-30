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
import { fullName, type Email } from '@/lib/data'

import { EmailActionsMenu } from './EmailActionsMenu'
import { ReplyButtons } from './ReplyButtons'

/**
 * Reply's ReplyEmailDetail: the detail app bar and the thread. A Server Component: everything here
 * is rendered at build time; only the star, the reply buttons and the more-options menu hydrate.
 */
export function EmailDetailPane({ email }: { email: Email }) {
  const count = email.threads.length
  return (
    <Pane name="detail" render={<main aria-labelledby="email-title" />}>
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
            <ThreadItem email={message} />
          </li>
        ))}
      </ol>
    </Pane>
  )
}

/** Reply's ReplyEmailThreadItem, with matekit's Card parts. */
function ThreadItem({ email }: { email: Email }) {
  return (
    <Card variant="filled" adaptive={false} className="thread-item">
      <CardHeader>
        <Avatar account={email.sender} />
        <CardHeadline>{fullName(email.sender)}</CardHeadline>
        <CardSubhead>{email.createdAt}</CardSubhead>
        <StarToggle initial={!!email.isStarred} subject={email.subject} />
      </CardHeader>
      <CardContent>
        <p className="thread-item-subject">{email.subject}</p>
        {email.body ? (
          <div className="thread-item-body">
            {email.body.split('\n\n').map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        ) : (
          <p className="thread-item-empty">This message has no text.</p>
        )}
        {email.attachments.length > 0 && (
          // Plain items, not chips: an AssistChip is always a button or a link, and there is
          // nothing to open in this demo (matekit finding: no static chip).
          <ul className="attachments" aria-label="Attachments">
            {email.attachments.map((a) => (
              <li key={a.name} className="attachment">
                {a.name} <span className="attachment-size">{a.size}</span>
              </li>
            ))}
          </ul>
        )}
        <CardActions>
          <ReplyButtons
            subject={email.subject}
            senderEmail={email.sender.email}
            allEmails={[email.sender, ...email.recipients].map((r) => r.email)}
          />
        </CardActions>
      </CardContent>
    </Card>
  )
}
