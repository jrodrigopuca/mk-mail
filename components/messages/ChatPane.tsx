'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import {
  AddIcon,
  ArrowBackIcon,
  ArrowDropDownIcon,
  Button,
  ChipGroup,
  DividerSubhead,
  IconButton,
  LoadingIndicator,
  Menu,
  MenuContent,
  MenuDivider,
  MenuItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  MoreVertIcon,
  Pane,
  SplitButton,
  SplitButtonAction,
  SplitButtonTrigger,
  SuggestionChip,
  TextField,
  TextFieldTextarea,
  Toolbar,
  ToolbarDock,
  Tooltip,
  TopAppBar,
  TopAppBarLeading,
  TopAppBarSubtitle,
  TopAppBarTitle,
  useSnackbar,
  VisuallyHidden,
} from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { useRouteSignal } from '@/components/RouteSignal'
import { formatTime } from '@/components/compose/ComposeProvider'
import { ScheduleTimeDialog } from '@/components/compose/ScheduleTimeDialog'
import { fullName, people } from '@/lib/data'
import type { Chat, ChatMessage } from '@/lib/chats'

import { useChatStore } from './ChatStore'

/** How close to the end (px) still counts as "at the bottom" for following new messages. */
const NEAR_BOTTOM = 80
/** The typing demo delivers its message this long after the chat opens. */
const TYPING_MS = 4000

interface Day {
  day: string
  groups: { from: ChatMessage['from']; messages: ChatMessage[] }[]
}

// Days, then runs of consecutive messages by the same sender (one avatar and name per run).
function groupMessages(messages: ChatMessage[]): Day[] {
  const days: Day[] = []
  for (const m of messages) {
    let day = days[days.length - 1]
    if (!day || day.day !== m.day) days.push((day = { day: m.day, groups: [] }))
    const group = day.groups[day.groups.length - 1]
    if (group && group.from.id === m.from.id) group.messages.push(m)
    else day.groups.push({ from: m.from, messages: [m] })
  }
  return days
}

/**
 * The conversation (detail pane of Direct Messages). Client component: the message list, the
 * composer, the typing demo and the per-message actions are all interaction state. The chat data
 * comes from the server page as props. `isCurrent`: the route opened this chat (it is marked read);
 * the `main` landmark is matekit's (0.5.0).
 */
export function ChatPane({ chat, isCurrent }: { chat: Chat; isCurrent: boolean }) {
  const store = useChatStore()
  const snackbar = useSnackbar()
  const routeSignal = useRouteSignal()
  const paneRef = useRef<HTMLElement>(null)
  const dockRef = useRef<HTMLDivElement>(null)
  const [text, setText] = useState('')
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [newBelow, setNewBelow] = useState(false)
  // What the polite live region says: only messages from others (own messages are not announced;
  // the user just sent them).
  const [announcement, setAnnouncement] = useState('')

  const messages = store.messagesOf(chat)
  const typing = chat.typing && !store.typingDone(chat) ? chat.typing.who : null
  const lastOwn = [...messages].reverse().find((m) => m.from.isCurrentAccount)
  const lastMessage = messages[messages.length - 1]
  // "Read" for the sample's last own message when the others read it; "Sent" for one just sent.
  const receipt = !lastOwn || lastOwn !== lastMessage ? null : lastOwn.id.startsWith('sent-') ? 'Sent' : chat.readByOthers ? 'Read' : 'Delivered'


  const isNearBottom = () => {
    const el = paneRef.current
    return !el || el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM
  }
  const scrollToBottom = (behavior: ScrollBehavior = 'auto') => {
    const el = paneRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior })
    setNewBelow(false)
  }

  // Open at the latest message, and mark the chat as read.
  useLayoutEffect(() => {
    scrollToBottom()
    if (isCurrent) store.markRead(chat)
  }, [chat.id, isCurrent])

  // Keep the end in view when the room for messages changes: the field grows with the text, or the on-screen
  // keyboard opens. Only for who was at the end. Engines with scroll anchoring already do it for the field.
  const atEnd = useRef(true)
  useEffect(() => {
    const pane = paneRef.current
    const dock = dockRef.current
    if (!pane || !dock) return
    const onScroll = () => {
      atEnd.current = isNearBottom()
    }
    const observer = new ResizeObserver(() => {
      if (atEnd.current) scrollToBottom()
    })
    pane.addEventListener('scroll', onScroll, { passive: true })
    observer.observe(pane)
    observer.observe(dock)
    return () => {
      pane.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [chat.id])

  // The typing demo: after a moment the message arrives. Follow it only if the user is at the
  // bottom; otherwise keep the position and offer "New messages".
  useEffect(() => {
    if (!chat.typing || store.typingDone(chat)) return
    const timer = window.setTimeout(() => {
      const follow = isNearBottom()
      store.deliverTyping(chat)
      setAnnouncement(`${chat.typing!.who.firstName}: ${chat.typing!.arrives}`)
      if (follow) requestAnimationFrame(() => scrollToBottom('smooth'))
      else setNewBelow(true)
    }, TYPING_MS)
    return () => window.clearTimeout(timer)
  }, [chat.id])

  const send = (value = text, notice?: string) => {
    const body = value.trim()
    if (!body) return
    store.send(chat, body)
    if (value === text) setText('')
    requestAnimationFrame(() => scrollToBottom('smooth'))
    if (notice) void snackbar.show({ message: notice })
  }

  // Enter sends and Shift+Enter adds a line, with a physical keyboard. With a touch keyboard
  // (coarse pointer) Enter adds a line and the Send button sends, as in Google Messages: there is
  // no Shift on a soft keyboard. IME composition (Japanese, Chinese…) is never interrupted.
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
    if (window.matchMedia('(pointer: coarse)').matches) return
    e.preventDefault()
    send()
  }

  const remove = async (message: ChatMessage) => {
    const undo = store.remove(chat, message.id)
    // Undo only while the user stays in this conversation (matekit's signal recipe).
    const result = await snackbar.show({ message: 'Message deleted', action: 'Undo', signal: routeSignal() })
    if (result === 'action') undo()
  }

  const copy = async (message: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(message.text)
      void snackbar.show({ message: 'Copied to clipboard' })
    } catch {
      void snackbar.show({ message: 'Could not copy the message' })
    }
  }

  const subtitle = chat.isGroup
    ? `${chat.members.map((m) => m.firstName).join(', ')} and you`
    : typing
      ? 'Typing…'
      : chat.members[0]?.email

  const empty = text.trim() === ''

  return (
    <Pane
      name="detail"
      ref={paneRef}
      // matekit's landmark recipe (0.1.1): every pane a named section; the scaffold's `pane` is main.
      render={<section aria-labelledby="chat-title" />}
      className="chat-pane"
      onScroll={() => {
        if (newBelow && isNearBottom()) setNewBelow(false)
      }}
    >
      <TopAppBar>
        <TopAppBarLeading className="detail-back">
          <Tooltip>
            <IconButton label="Back to conversations" render={<Link href="/messages/" />}>
              <ArrowBackIcon />
            </IconButton>
          </Tooltip>
        </TopAppBarLeading>
        <TopAppBarTitle level={2} id="chat-title">
          {chat.title}
        </TopAppBarTitle>
        <TopAppBarSubtitle>{subtitle}</TopAppBarSubtitle>
      </TopAppBar>

      {/* The conversation is a log (APG/ARIA: new entries in order, older ones never change). Its
          own live region is off so the user's own messages are not read back; incoming messages
          are announced once through the status region below. */}
      <div role="log" aria-live="off" aria-labelledby="chat-title" className="chat-log">
        {groupMessages(messages).map((day) => (
          <section key={day.day} aria-label={day.day} className="chat-day">
            <DividerSubhead className="chat-day-divider">
              <h3>{day.day}</h3>
            </DividerSubhead>
            {day.groups.map((group, gi) => {
              const own = !!group.from.isCurrentAccount
              const last = group.messages[group.messages.length - 1]!
              return (
                <div key={`${gi}-${group.messages[0]!.id}`} className="msg-group" data-own={own || undefined}>
                  {!own && (
                    <span className="msg-avatar">
                      <Avatar account={group.from} size={32} />
                    </span>
                  )}
                  <div className="msg-stack">
                    {!own && chat.isGroup && (
                      <span className="msg-sender" aria-hidden="true">
                        {group.from.firstName}
                      </span>
                    )}
                    {group.messages.map((m) => (
                      <div key={m.id} className="msg-row">
                        <p className="bubble">
                          <VisuallyHidden>{own ? 'You' : fullName(m.from)}, {m.time}: </VisuallyHidden>
                          {m.text}
                        </p>
                        <MessageMenu
                          message={m}
                          onCopy={() => void copy(m)}
                          onForward={(name) => void snackbar.show({ message: `Forwarded to ${name}` })}
                          onDelete={() => void remove(m)}
                        />
                      </div>
                    ))}
                    <span className="msg-meta" aria-hidden="true">
                      {last.time}
                      {receipt && last === lastOwn && ` · ${receipt}`}
                    </span>
                    {receipt && last === lastOwn && <VisuallyHidden>{receipt}</VisuallyHidden>}
                  </div>
                </div>
              )
            })}
          </section>
        ))}
        {typing && (
          <div className="typing" aria-hidden="true">
            <Avatar account={typing} size={32} />
            <LoadingIndicator contained size={32} label={`${typing.firstName} is typing`} />
            <span className="typing-text">{typing.firstName} is typing…</span>
          </div>
        )}
      </div>

      <VisuallyHidden render={<p role="status" />}>{announcement}</VisuallyHidden>

      {/* matekit's ToolbarDock: the sticky bottom of the pane, with the suggestions and the
          "New messages" button right above the docked composer. */}
      <ToolbarDock ref={dockRef}>
        {newBelow && (
          <div className="new-below">
            <Button variant="tonal" size="sm" onClick={() => scrollToBottom('smooth')}>
              <ArrowDropDownIcon />
              New messages
            </Button>
          </div>
        )}
        {!store.hasSent(chat) && chat.suggestions.length > 0 && (
          <ChipGroup layout="scroll" aria-label="Suggested replies" className="smart-replies">
            {chat.suggestions.map((s) => (
              <SuggestionChip key={s} onClick={() => send(s)}>
                {s}
              </SuggestionChip>
            ))}
          </ChipGroup>
        )}
        <Toolbar variant="docked" label="Message composer" className="composer">
          <Tooltip>
            <IconButton
              label="Attach a file"
              onClick={() => void snackbar.show({ message: 'Attachments are not part of this demo' })}
            >
              <AddIcon />
            </IconButton>
          </Tooltip>
          <TextField className="composer-field">
            <TextFieldTextarea
              rows={1}
              // Grows with the text up to 5 lines, then scrolls (matekit 0.2.0, CSS only).
              maxRows={5}
              aria-label={`Message ${chat.title}`}
              placeholder="Message"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
            />
          </TextField>
          <SplitButton variant="filled" size="sm" disabled={empty}>
            <SplitButtonAction onClick={() => send()}>Send</SplitButtonAction>
            <Menu>
              <SplitButtonTrigger label="More send options" />
              <MenuContent>
                <MenuItem onSelect={() => setScheduleOpen(true)}>Schedule send…</MenuItem>
                <MenuItem onSelect={() => send(text, 'Sent without notification')}>Send without notification</MenuItem>
              </MenuContent>
            </Menu>
          </SplitButton>
        </Toolbar>
      </ToolbarDock>

      <ScheduleTimeDialog
        open={scheduleOpen}
        initial="08:00"
        onCancel={() => setScheduleOpen(false)}
        onConfirm={(time) => {
          setScheduleOpen(false)
          setText('')
          void snackbar.show({ message: `Message scheduled for ${formatTime(time)}` })
        }}
      />
    </Pane>
  )
}

const FORWARD_TO = Object.values(people)

function MessageMenu({
  message,
  onCopy,
  onForward,
  onDelete,
}: {
  message: ChatMessage
  onCopy: () => void
  onForward: (name: string) => void
  onDelete: () => void
}) {
  return (
    <Menu>
      <MenuTrigger>
        <Tooltip>
          <IconButton label={`Options for "${message.text.slice(0, 40)}"`} size="xs" className="msg-options">
            <MoreVertIcon />
          </IconButton>
        </Tooltip>
      </MenuTrigger>
      <MenuContent>
        <MenuItem onSelect={onCopy}>Copy</MenuItem>
        <MenuSub>
          <MenuSubTrigger>Forward to</MenuSubTrigger>
          <MenuSubContent>
            {FORWARD_TO.filter((p) => p.id !== message.from.id).map((p) => (
              <MenuItem key={p.id} onSelect={() => onForward(fullName(p))}>
                {fullName(p)}
              </MenuItem>
            ))}
          </MenuSubContent>
        </MenuSub>
        <MenuDivider />
        <MenuItem onSelect={onDelete}>Delete</MenuItem>
      </MenuContent>
    </Menu>
  )
}
