import Link from 'next/link'
import {
  ArrowBackIcon,
  AttachFileIcon,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardHeadline,
  CardSubhead,
  IconButton,
  List,
  ListItem,
  ListItemDetails,
  ListItemHeadline,
  ListItemLeading,
  ListItemOverline,
  ListItemSummary,
  ListItemSupporting,
  Pane,
  TopAppBar,
  TopAppBarActions,
  TopAppBarLeading,
  TopAppBarSubtitle,
  TopAppBarTitle,
} from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { StarToggle } from '@/components/StarToggle'
import { fullName, participants, type Account, type Attachment, type Email, type Message } from '@/lib/data'

import { EmailActionsMenu } from './EmailActionsMenu'
import { ReplyButtons } from './ReplyButtons'

/**
 * Reply's ReplyEmailDetail: the detail app bar and the thread. A Server Component: everything here
 * is rendered at build time; only the star, the reply buttons and the more-options menu hydrate.
 *
 * Unlike Reply, which expands every message, the earlier messages are collapsed rows (matekit's List
 * accordion, native <details>) and the newest one is open: it is the one the list previewed and the
 * reason to open the thread (UX review, finding 16).
 */
export function EmailDetailPane({ email }: { email: Email }) {
  const count = email.threads.length
  const everyone = participants(email)
  const earlier = email.threads.slice(0, -1)
  const latest = email.threads[email.threads.length - 1]!
  return (
    // matekit's landmark recipe (0.1.1): every pane is a named <section>, and the one that is the
    // scaffold's `pane` is the `main`. On "/" that is the list; on "/inbox/<id>/", this detail.
    // `id`: the target of the list's "Skip to message" link.
    <Pane name="detail" render={<section id="email-detail" aria-labelledby="email-title" />}>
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
          <EmailActionsMenu id={email.id} subject={email.subject} />
        </TopAppBarActions>
      </TopAppBar>

      <div className="thread">
        {earlier.length > 0 && (
          <List variant="segmented" aria-label={`${earlier.length} earlier ${earlier.length === 1 ? 'message' : 'messages'}`}>
            {earlier.map((message) => (
              <ListItem key={message.id} align="top" className="thread-earlier">
                <ListItemDetails>
                  <ListItemSummary>
                    <ListItemLeading variant="avatar">
                      <Avatar account={message.sender} />
                    </ListItemLeading>
                    <ListItemOverline>{message.createdAt}</ListItemOverline>
                    <ListItemHeadline>{senderName(message.sender)}</ListItemHeadline>
                    <ListItemSupporting className="thread-earlier-preview">{message.body || 'This message has no text.'}</ListItemSupporting>
                  </ListItemSummary>
                  <MessageBody message={message} />
                </ListItemDetails>
              </ListItem>
            ))}
          </List>
        )}
        <ThreadItem message={latest} subject={email.subject} everyone={everyone} />
      </div>
    </Pane>
  )
}

/** Reply's ReplyEmailThreadItem, with matekit's Card parts: one message of the thread. */
function ThreadItem({ message, subject, everyone }: { message: Message; subject: string; everyone: Account[] }) {
  // Reply answers the sender; when the sender is the signed-in user, the people it was sent to.
  const replyTo = message.sender.isCurrentAccount ? message.recipients : [message.sender]
  return (
    // Each message is an <article> (matekit 0.2.0's Card render), named by its sender's heading.
    <Card variant="filled" adaptive={false} className="thread-item" render={<article aria-labelledby={`msg-${message.id}`} />}>
      <CardHeader>
        <Avatar account={message.sender} />
        <CardHeadline id={`msg-${message.id}`}>{senderName(message.sender)}</CardHeadline>
        <CardSubhead>{message.createdAt}</CardSubhead>
        <StarToggle initial={false} label={`Star message from ${fullName(message.sender)}`} />
      </CardHeader>
      <CardContent>
        <MessageBody message={message} />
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

const senderName = (a: Account) => (a.isCurrentAccount ? `${fullName(a)} (me)` : fullName(a))

/** A message's recipients, text and attachments: in the open card and in an expanded earlier row. */
function MessageBody({ message }: { message: Message }) {
  const to = message.recipients.map((r) => (r.isCurrentAccount ? 'me' : r.firstName)).join(', ')
  return (
    <>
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
      {message.attachments.length > 0 && <Attachments files={message.attachments} />}
    </>
  )
}

/**
 * matekit's "Attachments as rows" recipe (Chips, 0.5.0): a file is a List row with the attach icon,
 * the name and the size. This demo has no files to download, so each row is the facts as text and
 * says why: no border, container, end icon or state that would invite a tap (UX review, finding 10).
 * A real file would be a `ListItemAction` with `href` and `download` and a `DownloadIcon` at the end.
 */
function Attachments({ files }: { files: Attachment[] }) {
  return (
    <List aria-label="Attachments" className="attachments">
      {files.map((a) => (
        <ListItem key={a.name}>
          <ListItemLeading>
            <AttachFileIcon />
          </ListItemLeading>
          <ListItemHeadline>{a.name}</ListItemHeadline>
          <ListItemSupporting>{a.size} · Not included in this demo</ListItemSupporting>
        </ListItem>
      ))}
    </List>
  )
}
